// Paystack calls this after a payment. It is the only thing that can mark an order as paid.
import { createClient } from "npm:@supabase/supabase-js@2";
import { createHmac, timingSafeEqual } from "node:crypto";

Deno.serve(async (req) => {
  const raw = await req.text();
  const expected = new Uint8Array(createHmac("sha512", Deno.env.get("PAYSTACK_SECRET_KEY")!).update(raw).digest());
  const given = new Uint8Array((req.headers.get("x-paystack-signature") ?? "").match(/[0-9a-f]{2}/g)?.map((b) => parseInt(b, 16)) ?? []);
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return new Response("bad signature", { status: 401 });

  const event = JSON.parse(raw), tx = event.data;
  if (event.event !== "charge.success" || !tx?.metadata?.order_id) return new Response("ignored");

  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: order, error } = await db.from("orders").select("id,total,status,payment_reference").eq("id", tx.metadata.order_id).maybeSingle();
  if (error) return new Response("try again", { status: 500 }); // Paystack will retry
  if (!order) { console.error("payment for unknown order", tx.reference); return new Response("ok"); }
  if (tx.currency !== "NGN" || tx.amount < order.total * 100) { console.error("amount mismatch", tx.reference, order.id); return new Response("ok"); }
  if (order.status !== "awaiting_payment") {
    if (order.payment_reference !== tx.reference) console.error("order paid twice, refund needed", tx.reference, order.id);
    return new Response("ok");
  }
  const saved = await db.from("orders").update({ status: "paid", payment_reference: tx.reference, paid_at: new Date().toISOString() })
    .eq("id", order.id).eq("status", "awaiting_payment");
  return saved.error ? new Response("try again", { status: 500 }) : new Response("ok");
});
