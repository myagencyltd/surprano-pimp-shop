// Creates orders and opens Paystack payments. Prices are worked out here, never taken from the browser.
import { createClient } from "npm:@supabase/supabase-js@2";

const PRICES = { "tie-dye": 3000, batik: 5000 } as const;
const DESIGNS: Record<string, keyof typeof PRICES> = {
  "td-sunset": "tie-dye", "td-violet-ash": "tie-dye", "td-ocean": "tie-dye", "td-carnival": "tie-dye",
  "td-maroon-stripe": "tie-dye", "td-rainfall": "tie-dye", "td-earth": "tie-dye", "td-smoke": "tie-dye",
  "bt-comb": "batik", "bt-ripple": "batik", "bt-cowrie": "batik", "bt-leaf": "batik", "bt-sun": "batik", "bt-thread": "batik",
};
const TYPES = ["top", "trousers", "shorts", "dress", "jacket", "cap", "other"];
const PHONE = /^(\+?234|0)[789][01]\d{8}$/;
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

const cors = {
  "Access-Control-Allow-Origin": Deno.env.get("SITE_ORIGIN") ?? "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const reply = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
class Problem extends Error {}
const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const token = (req.headers.get("Authorization") ?? "").replace("Bearer ", "");
    const { data: { user } } = await db.auth.getUser(token);
    if (!user?.email) return reply({ error: "Sign in again to continue." }, 401);
    const body = await req.json();

    if (body.action === "create") {
      const list = Array.isArray(body.items) ? body.items : [];
      if (list.length < 1 || list.length > 20) throw new Problem("An order needs between 1 and 20 items.");
      const items = list.map((i: Record<string, unknown>) => {
        const technique = Object.hasOwn(DESIGNS, String(i.design)) ? DESIGNS[String(i.design)] : null;
        const [folder, file, extra] = String(i.photoPath).split("/");
        if (!technique) throw new Problem("One of the designs is no longer available. Choose another.");
        if (folder !== user.id || extra !== undefined || !UUID.test(String(file).replace(/\.jpg$/, ""))) throw new Problem("One of the photos didn't upload. Try again.");
        return { item_type: TYPES.includes(String(i.type)) ? i.type : "other", note: text(i.note, 200), design_id: i.design, technique, price: PRICES[technique], photo_path: i.photoPath };
      });

      const d = body.delivery ?? {};
      const phone = text(d.phone, 30).replace(/[\s()-]/g, "");
      if (!PHONE.test(phone)) throw new Problem("Enter a Nigerian mobile number, like 0803 123 4567.");
      let zone: { name: string; fee: number } | null = null;
      if (d.method === "pickup") {
        const { data } = await db.from("delivery_zones").select("name,fee").eq("id", String(d.zone)).eq("active", true).maybeSingle();
        if (!data) throw new Problem("Choose your delivery area again.");
        if (text(d.address, 300).length < 8) throw new Problem("Enter the full address for the rider.");
        zone = data;
      } else if (d.method !== "dropoff") throw new Problem("Choose drop off or pickup.");

      const designTotal = items.reduce((t: number, i: { price: number }) => t + i.price, 0), fee = zone?.fee ?? 0;
      const { data: order, error } = await db.from("orders").insert({
        user_id: user.id, customer_name: text(user.user_metadata?.name, 100), customer_email: user.email, phone,
        delivery_method: d.method, zone_name: zone?.name ?? null, address: zone ? text(d.address, 300) : "",
        design_total: designTotal, delivery_fee: fee, total: designTotal + fee,
      }).select("id").single();
      if (error) throw error;
      const added = await db.from("order_items").insert(items.map((i: object) => ({ ...i, order_id: order.id })));
      if (added.error) { await db.from("orders").delete().eq("id", order.id); throw added.error; }
      return reply({ orderId: order.id });
    }

    if (body.action === "pay") {
      if (!UUID.test(String(body.orderId))) throw new Problem("We can't find that order.");
      const { data: order } = await db.from("orders").select("id,ref,total,status").eq("id", body.orderId).eq("user_id", user.id).maybeSingle();
      if (!order) throw new Problem("We can't find that order.");
      if (order.status !== "awaiting_payment") throw new Problem("This order is already paid.");
      const res = await fetch("https://api.paystack.co/transaction/initialize", {
        method: "POST",
        headers: { Authorization: `Bearer ${Deno.env.get("PAYSTACK_SECRET_KEY")}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          email: user.email, amount: order.total * 100, currency: "NGN", // Paystack counts in kobo
          reference: `${order.ref}-${Date.now()}`, metadata: { order_id: order.id, order_ref: order.ref },
        }),
      });
      const paystack = await res.json();
      if (!res.ok || !paystack.status) { console.error("paystack", res.status, paystack.message); throw new Error("paystack"); }
      return reply({ accessCode: paystack.data.access_code });
    }
    return reply({ error: "Unknown request." }, 400);
  } catch (e) {
    if (e instanceof Problem) return reply({ error: e.message }, 400);
    console.error(e);
    return reply({ error: "Something went wrong on our side. Try again in a moment." }, 500);
  }
});
