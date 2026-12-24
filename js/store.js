/* Data layer. Two versions with the same methods:
   preview = everything kept in this browser; live = Supabase (accounts, photos, orders) + Paystack. */
(function () {
  const cfg = window.SURPRANO_CONFIG;
  const live = Boolean(cfg.supabaseUrl && cfg.supabasePublishableKey);

  /* ---------- browser database, used for the unfinished order and for the preview version ---------- */
  let dbp;
  const db = () => dbp || (dbp = new Promise((ok, no) => {
    const r = indexedDB.open("surprano-pimp-shop", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("kv");
    r.onsuccess = () => ok(r.result);
    r.onerror = () => no(r.error);
  }));
  const kv = async (mode, fn) => {
    const d = await db();
    return new Promise((ok, no) => {
      const tx = d.transaction("kv", mode), req = fn(tx.objectStore("kv"));
      tx.oncomplete = () => ok(req && req.result);
      tx.onerror = tx.onabort = () => no(tx.error);
    });
  };
  const get = k => kv("readonly", s => s.get(k));
  const set = (k, v) => kv("readwrite", s => s.put(v, k));
  const del = k => kv("readwrite", s => s.delete(k));

  const designOf = id => window.DESIGNS.find(d => d.id === id);
  const uid = () => crypto.randomUUID();
  const fail = m => { throw new Error(m); };

  /* ---------- preview ---------- */
  const hash = async (pw, salt) => {
    const e = new TextEncoder(), key = await crypto.subtle.importKey("raw", e.encode(pw), "PBKDF2", false, ["deriveBits"]);
    const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: e.encode(salt), iterations: 150000 }, key, 256);
    return Array.from(new Uint8Array(bits), b => b.toString(16).padStart(2, "0")).join("");
  };
  let me = null;
  const pub = a => a && { id: a.id, name: a.name, email: a.email, phone: a.phone };
  const preview = {
    live: false,
    async init() { const id = await get("session"); me = id ? pub(await get("account:" + id)) || null : null; },
    async signUp({ name, email, phone, password }) {
      const id = email.toLowerCase();
      if (await get("account:" + id)) fail("There is already an account with this email. Sign in instead.");
      const salt = uid(), a = { id, name, email: id, phone, salt, hash: await hash(password, salt) };
      await set("account:" + id, a); await set("session", id); me = pub(a);
    },
    async signIn(email, password) {
      const a = await get("account:" + email.toLowerCase());
      if (!a || a.hash !== await hash(password, a.salt)) fail("That email and password don't match. Check both and try again.");
      await set("session", a.id); me = pub(a);
    },
    async signOut() { await del("session"); me = null; },
    async zones() { return cfg.deliveryZones; },
    async createOrder(draft) {
      const items = draft.items.map(i => {
        const technique = designOf(i.design).technique;
        return { id: i.id, type: i.type, note: i.note, design: i.design, technique, price: cfg.prices[technique], photo: i.photo };
      });
      const zone = draft.delivery.method === "pickup" ? cfg.deliveryZones.find(z => z.id === draft.delivery.zone) : null;
      const designTotal = items.reduce((t, i) => t + i.price, 0), fee = zone ? zone.fee : 0;
      const o = {
        id: uid(), ref: "SPS-" + uid().slice(0, 6).toUpperCase(), createdAt: new Date().toISOString(), status: "awaiting_payment", items,
        delivery: { method: draft.delivery.method, zoneName: zone && zone.name, address: zone ? draft.delivery.address : "", phone: draft.delivery.phone },
        designTotal, fee, total: designTotal + fee
      };
      const list = (await get("orders:" + me.id)) || [];
      await set("orders:" + me.id, [o, ...list]);
      return o.id;
    },
    async orders() { return (await get("orders:" + me.id)) || []; },
    async order(id) { return (await this.orders()).find(o => o.id === id); },
    async pay(id, ui) {
      const list = await this.orders(), o = list.find(x => x.id === id);
      if (!await ui.previewPayment(o)) return "cancelled";
      o.status = "paid"; await set("orders:" + me.id, list); return "paid";
    }
  };

  /* ---------- live ---------- */
  let sb;
  const load = src => new Promise((ok, no) => {
    const s = document.createElement("script"); s.src = src; s.onload = ok;
    s.onerror = () => { s.remove(); no(new Error("We couldn't load part of the page. Check your connection and try again.")); };
    document.head.append(s);
  });
  const sbUser = u => u ? { id: u.id, email: u.email, name: u.user_metadata.name || "", phone: u.user_metadata.phone || "" } : null;
  const check = r => { if (r.error) fail(r.error.message); return r.data; };
  const invoke = async body => {
    const { data, error } = await sb.functions.invoke("checkout", { body });
    if (error) {
      let m = ""; try { m = (await error.context.json()).error; } catch (e) { /* no readable reply */ }
      fail(m || "We couldn't reach the payment service. Try again in a moment.");
    }
    return data;
  };
  const shape = r => ({
    id: r.id, ref: r.ref, createdAt: r.created_at, status: r.status, designTotal: r.design_total, fee: r.delivery_fee, total: r.total,
    delivery: { method: r.delivery_method, zoneName: r.zone_name, address: r.address, phone: r.phone },
    items: r.order_items.map(i => ({ id: i.id, type: i.item_type, note: i.note, design: i.design_id, technique: i.technique, price: i.price, photo: i.photo_url }))
  });
  const remote = {
    live: true,
    async init(onRecovery) {
      await load("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2");
      sb = window.supabase.createClient(cfg.supabaseUrl, cfg.supabasePublishableKey, { auth: { flowType: "pkce" } });
      sb.auth.onAuthStateChange((ev, s) => { me = sbUser(s && s.user); if (ev === "PASSWORD_RECOVERY") onRecovery(); });
      me = sbUser((check(await sb.auth.getSession()).session || {}).user);
    },
    async signUp({ name, email, phone, password }) {
      const d = check(await sb.auth.signUp({ email, password, options: { data: { name, phone }, emailRedirectTo: location.origin + location.pathname } }));
      me = sbUser(d.session && d.session.user);
      return d.session ? undefined : "confirm";
    },
    async signIn(email, password) { me = sbUser(check(await sb.auth.signInWithPassword({ email, password })).user); },
    async signOut() { await sb.auth.signOut(); me = null; },
    async resetPassword(email) { check(await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname })); },
    async newPassword(password) { check(await sb.auth.updateUser({ password })); },
    async zones() { return check(await sb.from("delivery_zones").select("id,name,fee").eq("active", true).order("sort")); },
    async createOrder(draft) {
      const items = [];
      for (const i of draft.items) {
        const path = me.id + "/" + i.id + ".jpg";
        check(await sb.storage.from("clothes").upload(path, i.photo, { contentType: "image/jpeg", upsert: true }));
        items.push({ type: i.type, note: i.note, design: i.design, photoPath: path });
      }
      return (await invoke({ action: "create", items, delivery: draft.delivery })).orderId;
    },
    async orders() {
      const rows = check(await sb.from("orders").select("*,order_items(*)").order("created_at", { ascending: false }));
      const paths = rows.flatMap(r => r.order_items.map(i => i.photo_path));
      const urls = {};
      if (paths.length) check(await sb.storage.from("clothes").createSignedUrls(paths, 3600)).forEach(u => { urls[u.path] = u.signedUrl; });
      rows.forEach(r => r.order_items.forEach(i => { i.photo_url = urls[i.photo_path]; }));
      return rows.map(shape);
    },
    async order(id) { return (await this.orders()).find(o => o.id === id); },
    async pay(id) {
      const { accessCode } = await invoke({ action: "pay", orderId: id });
      if (!window.PaystackPop) await load("https://js.paystack.co/v2/inline.js");
      const done = await new Promise((ok, no) => new window.PaystackPop().resumeTransaction(accessCode, {
        onSuccess: () => ok(true), onCancel: () => ok(false),
        onError: e => no(new Error(e.message || "The payment window didn't open. Try again."))
      }));
      if (!done) return "cancelled";
      // The order only becomes paid when Paystack tells our server, so wait briefly for that.
      for (let n = 0; n < 10; n++) {
        const o = check(await sb.from("orders").select("status").eq("id", id).single());
        if (o.status !== "awaiting_payment") return "paid";
        await new Promise(r => setTimeout(r, 1500));
      }
      return "confirming";
    }
  };

  const store = live ? remote : preview;
  store.user = () => me;
  store.saveDraft = d => set("draft:" + me.id, d);
  store.loadDraft = () => get("draft:" + me.id);
  store.clearDraft = () => del("draft:" + me.id);
  window.store = store;
})();
