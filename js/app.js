(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const main = $("#main"), cfg = window.SURPRANO_CONFIG, store = window.store;
  const DESIGNS = window.DESIGNS, GARMENTS = window.GARMENTS, TECH = window.TECHNIQUES, STAGES = window.STAGES;
  const MAX_ITEMS = 20;
  const h = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const naira = n => "\u20A6" + Number(n).toLocaleString("en-NG");
  const designOf = id => DESIGNS.find(d => d.id === id);
  const plural = (n, w) => n + " " + w + (n === 1 ? "" : "s");
  const priceOf = id => cfg.prices[designOf(id).technique];

  /* ---------- small pieces ---------- */
  let gid = 0;
  function garment(type, designId, label) {
    const g = GARMENTS[type] || GARMENTS.other, id = "g" + (++gid);
    return `<svg class="garment" viewBox="0 0 300 340" role="img" aria-label="${h(label || g.name)}">
      <defs><clipPath id="${id}"><path d="${g.d}"/></clipPath>
      <linearGradient id="${id}s" x1="0" x2="1"><stop offset="0" stop-opacity=".28"/><stop offset=".3" stop-opacity="0"/><stop offset=".72" stop-opacity="0"/><stop offset="1" stop-opacity=".3"/></linearGradient></defs>
      <g clip-path="url(#${id})"><rect width="300" height="340" fill="#fff"/>
      ${designId ? `<image href="img/designs/${designId}.jpg" x="-20" y="0" width="340" height="340" preserveAspectRatio="xMidYMid slice"/><rect width="300" height="340" fill="url(#${id}s)"/>` : ""}</g>
      <path class="garment-seam" d="${g.seams}"/><path class="garment-edge" d="${g.d}"/></svg>`;
  }
  const QUAD = ["M48 48V6A42 42 0 0 0 6 48Z", "M52 48V6A42 42 0 0 1 94 48Z", "M48 52V94A42 42 0 0 1 6 52Z", "M52 52V94A42 42 0 0 0 94 52Z"];
  // The Surprano mark: a quarter is filled for every finished step.
  const wheel = done => `<svg class="wheel" viewBox="0 0 100 100" aria-hidden="true">${QUAD.map((d, i) => `<path d="${d}" class="q${i} ${i < done ? "on" : ""}"/>`).join("")}</svg>`;
  let toastTimer;
  function toast(m) { const t = $("#toast"); t.textContent = m; t.classList.add("show"); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("show"), 4500); }
  const urls = new Map();
  function photoUrl(i) {
    if (typeof i.photo === "string") return i.photo;
    if (!i.photo) return "";
    if (!urls.has(i.id)) urls.set(i.id, URL.createObjectURL(i.photo));
    return urls.get(i.id);
  }
  function busy(btn, text) { const old = btn.textContent; btn.disabled = true; btn.textContent = text; return () => { btn.disabled = false; btn.textContent = old; }; }
  function show(html, title) {
    const f = document.activeElement && document.activeElement.id;
    main.innerHTML = html;
    document.title = (title ? title + " | " : "") + "Surprano Pimp Shop";
    if (f && f !== "main") { const e = document.getElementById(f); if (e) e.focus({ preventScroll: true }); }
  }

  /* ---------- frame ---------- */
  function frame() {
    const u = store.user();
    $("#top").innerHTML = `<a class="brand" href="#/"><img src="img/logo.png" alt="Surprano" width="58" height="55"><span>Pimp Shop</span></a>
      <nav aria-label="Main">${u ? `<a href="#/orders">My orders</a><button class="link" data-act="signout">Sign out</button>` : `<a href="#/designs">Designs</a><a href="#/signin">Sign in</a>`}
      <a class="btn small" href="#/order">Start<span class="wide-only">&nbsp;an order</span></a></nav>`;
    $("#foot").innerHTML = `<div class="foot-in"><p class="foot-line">Keep the clothes. Change the look.</p>
      <p>Surprano Pimp Shop, Lagos, Nigeria</p></div>`;
  }

  /* ---------- home ---------- */
  let heroDesign = "bt-comb", heroType = "top";
  const swatch = (d, on) => `<button class="swatch" id="hs-${d.id}" data-act="hero" data-id="${d.id}" aria-pressed="${on}" aria-label="${h(d.name)}, ${TECH[d.technique].name}"><img src="img/designs/${d.id}.jpg" alt="" width="64" height="64"></button>`;
  function heroStage() {
    const d = designOf(heroDesign);
    return `<div class="stage-garment">${garment(heroType, heroDesign, GARMENTS[heroType].name + " in " + d.name)}</div>
      <p class="stage-label"><strong>${h(d.name)}</strong><span>${TECH[d.technique].name}, ${naira(cfg.prices[d.technique])}</span></p>`;
  }
  function home(section) {
    const group = t => `<section class="tech" aria-labelledby="t-${t}"><header><h3 id="t-${t}">${TECH[t].name}</h3><p class="price">${naira(cfg.prices[t])} <span>per outfit</span></p><p>${TECH[t].about}</p></header>
      <ul class="library">${DESIGNS.filter(d => d.technique === t).map(d => `<li><img src="img/designs/${d.id}.jpg" alt="" width="280" height="280" loading="lazy"><strong>${h(d.name)}</strong><span>${h(d.about)}</span></li>`).join("")}</ul></section>`;
    const steps = [["Photograph each piece", "Upload one photo per item. Every piece is treated as its own job."], ["Pick a design for each one", "Choose tie-dye or batik, and preview it on the shape of your garment."], ["Choose drop-off or pickup", "Drop off at our collection centre for free, or have a rider pick up and return your clothes."], ["Pay and follow your order", "We dye, wash, iron and pack every piece, and you can check progress any time."]];
    show(`<section class="hero"><div class="hero-in"><div class="hero-copy"><h1>Give your clothes a second life</h1>
      <p>Send us the pieces you've stopped wearing. Choose a tie-dye or batik design for each one, and we'll dye it by hand and bring it back ready to wear.</p>
      <a class="btn sand" href="#/order">Start an order</a></div>
      <div class="hero-try"><div id="stage" class="stage" aria-live="polite">${heroStage()}</div>
      <div class="types" role="group" aria-label="Garment">${["top", "trousers", "dress", "jacket"].map(t => `<button id="ht-${t}" data-act="herotype" data-id="${t}" aria-pressed="${t === heroType}">${GARMENTS[t].name}</button>`).join("")}</div>
      <div class="swatches" role="group" aria-label="Try a design">${DESIGNS.map(d => swatch(d, d.id === heroDesign)).join("")}</div></div></div></section>
      <section class="wrap" id="designs"><h2>Fourteen designs, two techniques</h2>${group("tie-dye")}${group("batik")}
      <p class="fine">Every piece is dyed by hand, so colour and placement will differ slightly from the picture.</p></section>
      <section class="how"><div class="wrap"><h2>How it works</h2><ol>${steps.map((s, i) => `<li>${wheel(i + 1)}<h3>${s[0]}</h3><p>${s[1]}</p></li>`).join("")}</ol>
      <a class="btn" href="#/order">Start an order</a></div></section>`);
    if (section) { const el = document.getElementById(section); if (el) el.scrollIntoView(); }
  }

  /* ---------- account ---------- */
  let after = "#/order";
  const field = (id, label, attrs, hint) => `<div class="field"><label for="${id}">${label}</label><input id="${id}" name="${id}" ${attrs}${hint ? ` aria-describedby="${id}-h"` : ""}>${hint ? `<small id="${id}-h">${hint}</small>` : ""}</div>`;
  function account(mode) {
    const up = mode === "signup", next = mode === "newpassword", reset = mode === "reset";
    const title = up ? "Create your account" : next ? "Choose a new password" : reset ? "Reset your password" : "Sign in";
    const button = up ? "Create account" : next ? "Save password" : reset ? "Email me a link" : "Sign in";
    show(`<section class="account"><div class="patch"><h1>${title}</h1>
      <form id="account-form" data-mode="${mode}" novalidate>
      ${up ? field("name", "Full name", 'autocomplete="name" required') : ""}
      ${next ? "" : field("email", "Email", 'type="email" autocomplete="email" required')}
      ${up ? field("phone", "Phone number", 'type="tel" autocomplete="tel" inputmode="tel" required', "So we can reach you about your clothes") : ""}
      ${reset ? "" : field("password", "Password", `type="password" autocomplete="${up || next ? "new-password" : "current-password"}" required minlength="8"`, up || next ? "At least 8 characters" : "")}
      <p class="error" id="form-error" role="alert"></p><button class="btn wide" id="account-go">${button}</button></form>
      ${up ? '<p>Already have an account? <a href="#/signin">Sign in</a></p>' : next ? "" : `<p>New here? <a href="#/signup">Create an account</a></p>${store.live && !reset ? '<p><a href="#/reset">Forgot your password?</a></p>' : ""}`}
      </div></section>`, title);
  }
  const phoneOk = p => /^(\+?234|0)[789][01]\d{8}$/.test(p.replace(/[\s()-]/g, ""));
  const emailOk = e => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
  async function submitAccount(form) {
    const v = n => form.elements[n] ? form.elements[n].value.trim() : "", mode = form.dataset.mode, err = $("#form-error");
    const pw = form.elements.password ? form.elements.password.value : "";
    const bad = (m, n) => { err.textContent = m; form.elements[n].setAttribute("aria-invalid", "true"); form.elements[n].focus(); };
    form.querySelectorAll("[aria-invalid]").forEach(e => e.removeAttribute("aria-invalid")); err.textContent = "";
    if (mode === "signup" && !v("name")) return bad("Enter your full name.", "name");
    if (mode !== "newpassword" && !emailOk(v("email"))) return bad("Enter an email address like name@example.com.", "email");
    if (mode === "signup" && !phoneOk(v("phone"))) return bad("Enter a Nigerian mobile number, like 0803 123 4567.", "phone");
    if ((mode === "signup" || mode === "newpassword") && pw.length < 8) return bad("Use at least 8 characters for your password.", "password");
    if (mode === "signin" && !pw) return bad("Enter your password.", "password");
    const done = busy($("#account-go"), "One moment");
    try {
      if (mode === "signup") {
        if (await store.signUp({ name: v("name"), email: v("email"), phone: v("phone"), password: pw }) === "confirm") {
          main.innerHTML = `<section class="account"><div class="patch"><h1>Check your email</h1><p>We sent a link to ${h(v("email"))}. Open it to confirm your account, then sign in.</p><a class="btn wide" href="#/signin">Sign in</a></div></section>`; return;
        }
      } else if (mode === "signin") await store.signIn(v("email"), pw);
      else if (mode === "reset") { await store.resetPassword(v("email")); done(); err.textContent = ""; toast("If that email has an account, a reset link is on its way."); return; }
      else { await store.newPassword(pw); toast("Password saved."); }
      draft = null; frame(); const to = after; after = "#/order"; location.hash = to;
    } catch (e) { done(); err.textContent = e.message; }
  }

  /* ---------- order ---------- */
  let draft = null, zones = [], active = null, view = {};
  const blank = () => ({ step: 0, items: [], delivery: { method: "", zone: "", address: "", phone: store.user().phone || "" } });
  const STEPS = ["Clothes", "Designs", "Delivery", "Payment"];
  let saving = Promise.resolve();
  const save = () => { const d = draft; saving = saving.then(() => store.saveDraft(d)).catch(() => toast("This device is out of space, so your order won't be saved if you close the page.")); return saving; };
  const zoneOf = () => draft.delivery.method === "pickup" ? zones.find(z => z.id === draft.delivery.zone) : null;
  const totals = () => {
    const design = draft.items.reduce((t, i) => t + (i.design ? priceOf(i.design) : 0), 0), z = zoneOf();
    return { design, fee: z ? z.fee : 0, total: design + (z ? z.fee : 0) };
  };
  const itemName = i => GARMENTS[i.type].name;

  function ticket() {
    const t = totals(), d = draft.delivery;
    return `<aside class="ticket" aria-label="Your order"><h2>Your order</h2>
      ${draft.items.length ? `<ul>${draft.items.map(i => `<li><img src="${h(photoUrl(i))}" alt="" width="44" height="44"><span>${h(itemName(i))}<small>${i.design ? h(designOf(i.design).name) : "No design yet"}</small></span><b>${i.design ? naira(priceOf(i.design)) : ""}</b></li>`).join("")}</ul>` : "<p>Your clothes will appear here as you add them.</p>"}
      ${draft.items.length ? `<dl><div><dt>Designs</dt><dd>${naira(t.design)}</dd></div><div><dt>Delivery</dt><dd>${d.method === "dropoff" ? "Free" : zoneOf() ? naira(t.fee) : "Not chosen"}</dd></div><div class="total"><dt>Total</dt><dd>${naira(t.total)}</dd></div></dl>` : ""}</aside>`;
  }
  const progress = () => `<nav class="progress" aria-label="Order steps">${wheel(draft.step)}<ol>${STEPS.map((s, i) => `<li${i === draft.step ? ' aria-current="step"' : ""} class="${i < draft.step ? "done" : ""}">${i < draft.step ? `<button data-act="goto" data-step="${i}" id="goto-${i}">${s}</button>` : `<span>${s}</span>`}</li>`).join("")}</ol></nav>`;

  function stepClothes() {
    return `<h1 tabindex="-1">Add your clothes</h1><p class="lead">One photo for each piece. Lay it flat in good light so we can see the whole thing.</p>
      <label class="drop" id="drop"><input type="file" id="files" accept="image/*" multiple><strong>${draft.items.length ? "Add more photos" : "Choose photos"}</strong><span>or drag them here. Each photo becomes a separate item.</span></label>
      <ul class="pieces">${draft.items.map((i, n) => `<li><img src="${h(photoUrl(i))}" alt="Photo of item ${n + 1}"><div>
        <div class="field"><label for="type-${i.id}">Item ${n + 1} is a</label><select id="type-${i.id}" data-field="type" data-item="${i.id}">${Object.keys(GARMENTS).map(k => `<option value="${k}"${k === i.type ? " selected" : ""}>${GARMENTS[k].name}</option>`).join("")}</select></div>
        <div class="field"><label for="note-${i.id}">Anything we should know? (optional)</label><input id="note-${i.id}" data-field="note" data-item="${i.id}" maxlength="200" value="${h(i.note)}" placeholder="Stains, tears, fabric"></div>
        <button class="link danger" data-act="remove" data-id="${i.id}" id="rm-${i.id}" aria-label="Remove item ${n + 1}">Remove</button></div></li>`).join("")}</ul>`;
  }
  function stepDesigns() {
    const i = draft.items.find(x => x.id === active) || draft.items.find(x => !x.design) || draft.items[0]; active = i.id;
    const tech = view[i.id] || (i.design ? designOf(i.design).technique : "tie-dye"), n = draft.items.indexOf(i);
    const nextUp = draft.items.find(x => !x.design && x !== i);
    return `<h1 tabindex="-1">Pick a design for each piece</h1>
      ${draft.items.length > 1 ? `<div class="rail" role="group" aria-label="Your items">${draft.items.map((x, k) => `<button data-act="item" data-id="${x.id}" id="it-${x.id}" aria-pressed="${x === i}"><img src="${h(photoUrl(x))}" alt="" width="56" height="56"><span>Item ${k + 1}<small>${x.design ? h(designOf(x.design).name) : "Choose a design"}</small></span></button>`).join("")}</div>` : ""}
      <div class="bench"><div class="before-after"><figure><img src="${h(photoUrl(i))}" alt="Your photo of item ${n + 1}"><figcaption>Your ${h(itemName(i).toLowerCase())}</figcaption></figure>
      <figure><div class="after">${garment(i.type, i.design, i.design ? itemName(i) + " in " + designOf(i.design).name : itemName(i) + ", no design yet")}</div><figcaption>${i.design ? h(designOf(i.design).name) + " preview" : "Pick a design to preview it"}</figcaption></figure></div>
      <div><div class="tabs" role="group" aria-label="Technique">${Object.keys(TECH).map(t => `<button data-act="tech" data-id="${t}" id="tech-${t}" aria-pressed="${t === tech}"><strong>${TECH[t].name}</strong><span>${naira(cfg.prices[t])}</span></button>`).join("")}</div>
      <fieldset class="pick"><legend class="sr">${TECH[tech].name} designs for item ${n + 1}</legend>${DESIGNS.filter(d => d.technique === tech).map(d => `<label><input type="radio" name="design" id="d-${d.id}" value="${d.id}"${d.id === i.design ? " checked" : ""}><img src="img/designs/${d.id}.jpg" alt="" width="140" height="140"><span>${h(d.name)}</span></label>`).join("")}</fieldset>
      <div class="bench-next">${i.design && nextUp ? `<button class="btn ghost" data-act="item" data-id="${nextUp.id}" id="next-item">Choose for item ${draft.items.indexOf(nextUp) + 1}</button>` : ""}
      ${i.design && draft.items.length > 1 && draft.items.some(x => x.design !== i.design) ? `<button class="link" data-act="all" id="use-all">Use this design on all ${draft.items.length} items</button>` : ""}</div></div></div>`;
  }
  function stepDelivery() {
    const d = draft.delivery, c = cfg.collectionCentre;
    return `<h1 tabindex="-1">How should we get your clothes?</h1>
      <fieldset class="methods"><legend class="sr">Delivery method</legend>
      <label><input type="radio" name="method" id="m-dropoff" value="dropoff"${d.method === "dropoff" ? " checked" : ""}><span><strong>Drop off and collect</strong><small>Bring your clothes to our collection centre, and collect them when they're ready.</small></span><b>Free</b></label>
      <label><input type="radio" name="method" id="m-pickup" value="pickup"${d.method === "pickup" ? " checked" : ""}><span><strong>Pickup and delivery</strong><small>A rider picks up from your address and brings everything back.</small></span><b>${zones.length ? "From " + naira(Math.min(...zones.map(z => z.fee))) : ""}</b></label></fieldset>
      ${d.method === "dropoff" ? `<div class="centre"><h2>${h(c.name)}</h2><p>${c.address ? h(c.address) : "We'll send you the address and opening hours once your order is in."}</p>${c.hours ? `<p>${h(c.hours)}</p>` : ""}</div>` : ""}
      ${d.method === "pickup" ? `<div class="field"><label for="zone">Your area</label><select id="zone" data-delivery="zone"><option value="">Choose your area</option>${zones.map(z => `<option value="${h(z.id)}"${z.id === d.zone ? " selected" : ""}>${h(z.name)} (${naira(z.fee)})</option>`).join("")}</select><small>The fee covers pickup and return. If your area isn't listed, choose drop off for now.</small></div>
      <div class="field"><label for="address">Pickup address</label><textarea id="address" data-delivery="address" rows="3" maxlength="300" autocomplete="street-address" placeholder="House number, street, nearest landmark">${h(d.address)}</textarea></div>` : ""}
      ${d.method ? `<div class="field"><label for="dphone">Phone number</label><input id="dphone" type="tel" inputmode="tel" autocomplete="tel" data-delivery="phone" value="${h(d.phone)}"></div>` : ""}`;
  }
  function stepPayment() {
    const t = totals(), d = draft.delivery, z = zoneOf();
    return `<h1 tabindex="-1">Check and pay</h1><ul class="review">${draft.items.map(i => `<li><img src="${h(photoUrl(i))}" alt=""><div class="after">${garment(i.type, i.design)}</div><div><strong>${h(itemName(i))}</strong><span>${h(designOf(i.design).name)}, ${TECH[designOf(i.design).technique].name.toLowerCase()}</span>${i.note ? `<small>Note: ${h(i.note)}</small>` : ""}</div><b>${naira(priceOf(i.design))}</b></li>`).join("")}</ul>
      <div class="centre"><h2>${d.method === "pickup" ? "Pickup and delivery" : "Drop off and collect"}</h2><p>${d.method === "pickup" ? h(d.address) + "<br>" + h(z.name) + ", " + naira(z.fee) : h(cfg.collectionCentre.name)}</p><p>${h(d.phone)}</p></div>
      <p class="fine">Every piece is dyed by hand, so colour and placement will differ slightly from the preview.</p>
      <p class="pay-line">You'll pay <strong>${naira(t.total)}</strong>${store.live ? " securely with Paystack, by card, bank transfer or USSD." : "."}</p>`;
  }
  function order(focus) {
    const s = draft.step, t = totals();
    show(`<div class="order">${progress()}<div class="order-grid"><div class="order-main">${[stepClothes, stepDesigns, stepDelivery, stepPayment][s]()}
      <p class="error" id="step-error" role="alert"></p>
      <div class="actions">${s ? '<button class="btn ghost" data-act="back" id="back">Back</button>' : ""}<span class="bar-total">${naira(t.total)}</span>
      ${s < 3 ? `<button class="btn" data-act="next" id="next">${["Choose designs", "Choose delivery", "Review order"][s]}</button>` : `<button class="btn" data-act="pay" id="pay">Pay ${naira(t.total)}</button>`}</div></div>${ticket()}</div></div>`, STEPS[s]);
    if (focus) { scrollTo(0, 0); $("h1", main).focus({ preventScroll: true }); }
  }
  function problem(step) {
    const d = draft.delivery;
    if (step === 0 && !draft.items.length) return ["Add at least one photo to continue.", "files"];
    if (step === 1) { const n = draft.items.findIndex(i => !i.design); if (n >= 0) { active = draft.items[n].id; return [`Choose a design for item ${n + 1} to continue.`, null]; } }
    if (step === 2) {
      if (!d.method) return ["Choose drop off or pickup to continue.", "m-dropoff"];
      if (d.method === "pickup" && !zoneOf()) return ["Choose your area so we can work out the fee.", "zone"];
      if (d.method === "pickup" && d.address.trim().length < 8) return ["Enter the full address for the rider.", "address"];
      if (!phoneOk(d.phone)) return ["Enter a Nigerian mobile number, like 0803 123 4567.", "dphone"];
    }
  }
  function firstProblem(upTo) { for (let s = 0; s < upTo; s++) { const p = problem(s); if (p) return [s, p]; } }
  function complain(p) { const e = $("#step-error"); if (e) e.textContent = p[0]; const f = p[1] && document.getElementById(p[1]); if (f) f.focus(); }

  // Photos are resized on the device, which also removes location data stored in them.
  async function shrink(file) {
    const img = await createImageBitmap(file, { imageOrientation: "from-image" });
    const k = Math.min(1, 1400 / Math.max(img.width, img.height)), c = document.createElement("canvas");
    c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height); img.close();
    return new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error("empty")), "image/jpeg", 0.84));
  }
  async function addFiles(list) {
    const failed = [], d = draft; let skipped = 0;
    for (const f of list) {
      if (d.items.length >= MAX_ITEMS) { skipped++; continue; }
      try { if (f.size > 25e6) throw new Error("big"); d.items.push({ id: crypto.randomUUID(), type: "top", note: "", photo: await shrink(f), design: "" }); }
      catch (e) { failed.push(f.name); }
    }
    save(); if (draft !== d || !location.hash.startsWith("#/order") || d.step !== 0) return;
    order();
    if (failed.length) complain([`We couldn't read ${failed.join(", ")}. Use a JPG or PNG photo under 25 MB.`]);
    else if (skipped) complain([`An order can hold ${MAX_ITEMS} items. Place this one, then start another for the rest.`]);
  }

  /* ---------- payment ---------- */
  const ui = {
    previewPayment: o => new Promise(ok => {
      const d = $("#dialog");
      d.innerHTML = `<h2>Preview payment</h2><p>This is where the Paystack payment window opens. No money is taken in the preview.</p><p class="dialog-total">${naira(o.total)}</p><div class="actions"><button class="btn ghost" value="no">Cancel</button><button class="btn" value="yes">Pretend to pay</button></div>`;
      const end = v => { d.onclick = d.oncancel = null; d.close(); ok(v); };
      d.onclick = e => { if (e.target.value === "yes") end(true); if (e.target.value === "no") end(false); };
      d.oncancel = e => { e.preventDefault(); end(false); };
      d.showModal();
    })
  };
  async function payFor(id) {
    const r = await store.pay(id, ui);
    toast(r === "paid" ? "Payment received. Your order is in." : r === "confirming" ? "We're confirming your payment. This page will update when it's done." : "Payment cancelled. Your order is saved, so you can pay when you're ready.");
  }
  async function payDraft(btn) {
    const p = firstProblem(3); if (p) { draft.step = p[0]; order(true); return complain(p[1]); }
    const done = busy(btn, "Placing your order"); let id;
    try { await saving; id = await store.createOrder(draft); } catch (e) { done(); return complain([e.message]); }
    await store.clearDraft().catch(() => {}); draft = null; active = null; view = {};
    try { await payFor(id); } catch (e) { toast(e.message); }
    location.hash = "#/orders/" + id;
  }

  /* ---------- orders ---------- */
  const statusName = s => s === "awaiting_payment" ? "Waiting for payment" : (STAGES.find(x => x.id === s) || {}).name || s;
  const day = d => new Date(d).toLocaleDateString("en-NG", { day: "numeric", month: "long", year: "numeric" });
  async function orders() {
    const list = await store.orders();
    show(`<section class="wrap narrow"><h1>My orders</h1>${list.length ? `<ul class="orders">${list.map(o => `<li><a href="#/orders/${h(o.id)}"><span class="thumbs">${o.items.slice(0, 3).map(i => `<img src="${h(photoUrl(i))}" alt="" width="56" height="56">`).join("")}</span><span><strong>${h(o.ref)}</strong><small>${plural(o.items.length, "item")}, ${day(o.createdAt)}</small></span><span class="status ${o.status === "awaiting_payment" ? "wait" : ""}">${h(statusName(o.status))}</span><b>${naira(o.total)}</b></a></li>`).join("")}</ul>` : `<p class="lead">You haven't placed an order yet. Find something at the back of your wardrobe and start there.</p><a class="btn" href="#/order">Start an order</a>`}</section>`, "My orders");
  }
  async function orderPage(id) {
    const o = await store.order(id);
    if (!o) return show(`<section class="wrap narrow"><h1>We can't find that order</h1><p class="lead">It may belong to a different account.</p><a class="btn" href="#/orders">See my orders</a></section>`, "Order");
    const at = STAGES.findIndex(s => s.id === o.status), wait = o.status === "awaiting_payment";
    show(`<section class="wrap narrow"><p><a href="#/orders">My orders</a></p><header class="order-head">${wheel(wait ? 3 : 4)}<div><h1>${wait ? "Your order is waiting for payment" : at === 0 ? "Your order is in" : h(statusName(o.status))}</h1><p>Order ${h(o.ref)}, ${day(o.createdAt)}</p></div></header>
      ${wait ? `<p class="lead">We'll start once you've paid.</p><button class="btn" id="pay-order" data-act="payorder" data-id="${h(o.id)}">Pay ${naira(o.total)}</button>` : `<ol class="stages">${STAGES.map((s, i) => `<li class="${i <= at ? "done" : ""}"${i === at ? ' aria-current="step"' : ""}><strong>${s.name}</strong><span>${s.about}</span></li>`).join("")}</ol>`}
      <h2>${plural(o.items.length, "item")}</h2><ul class="review">${o.items.map(i => { const d = designOf(i.design) || { name: i.design }; return `<li><img src="${h(photoUrl(i))}" alt=""><div class="after">${garment(i.type, i.design)}</div><div><strong>${h((GARMENTS[i.type] || GARMENTS.other).name)}</strong><span>${h(d.name)}, ${h(TECH[i.technique].name.toLowerCase())}</span>${i.note ? `<small>Note: ${h(i.note)}</small>` : ""}</div><b>${naira(i.price)}</b></li>`; }).join("")}</ul>
      <div class="split"><div><h2>${o.delivery.method === "pickup" ? "Pickup and delivery" : "Drop off and collect"}</h2><p>${o.delivery.method === "pickup" ? h(o.delivery.address) + "<br>" + h(o.delivery.zoneName) : h(cfg.collectionCentre.name) + "<br>" + (h(cfg.collectionCentre.address) || "We'll send you the address and opening hours.")}</p><p>${h(o.delivery.phone)}</p></div>
      <dl><div><dt>Designs</dt><dd>${naira(o.designTotal)}</dd></div><div><dt>Delivery</dt><dd>${o.fee ? naira(o.fee) : "Free"}</dd></div><div class="total"><dt>Total</dt><dd>${naira(o.total)}</dd></div></dl></div></section>`, "Order " + o.ref);
  }

  /* ---------- routes and events ---------- */
  let turn = 0;
  async function route() {
    const mine = ++turn, [, page = "", id] = location.hash.split("/");
    if ($("#dialog").open) $("#dialog").close();
    try {
      if (["order", "orders"].includes(page) && !store.user()) { after = location.hash; history.replaceState(null, "", "#/signup"); account("signup"); }
      else if (page === "order") {
        if (!draft) { const [d, z] = await Promise.all([store.loadDraft(), store.zones()]); zones = z; if (mine !== turn) return; draft = d || blank(); }
        order();
      }
      else if (page === "orders") await (id ? orderPage(id) : orders());
      else if (page === "signin" || page === "signup" || (store.live && page === "reset")) account(page);
      else if (page === "new-password" && store.live) account("newpassword");
      else return home(page === "designs" ? "designs" : "");
      scrollTo(0, 0);
    } catch (e) {
      show(`<section class="wrap narrow"><h1>This page didn't load</h1><p class="lead">${h(e.message)}</p><button class="btn" data-act="retry">Try again</button></section>`);
    }
  }
  const acts = {
    async signout() { await store.signOut(); draft = null; urls.forEach(u => URL.revokeObjectURL(u)); urls.clear(); frame(); location.hash = "#/"; toast("Signed out."); },
    hero(b) { heroDesign = b.dataset.id; heroUpdate(); }, herotype(b) { heroType = b.dataset.id; heroUpdate(); },
    remove(b) { draft.items = draft.items.filter(i => i.id !== b.dataset.id); save(); order(); $("#files").focus(); },
    item(b) { active = b.dataset.id; order(); const e = document.getElementById("it-" + active); if (e) e.focus(); },
    tech(b) { view[active] = b.dataset.id; order(); },
    all() { const d = draft.items.find(i => i.id === active).design; draft.items.forEach(i => { i.design = d; }); view = {}; save(); order(); toast("Design set on all items."); },
    goto(b) { draft.step = Number(b.dataset.step); save(); order(true); },
    back() { draft.step--; save(); order(true); },
    next() { const p = problem(draft.step); if (p) { if (draft.step === 1) order(); return complain(p); } draft.step++; save(); order(true); },
    pay: payDraft,
    async payorder(b) { const done = busy(b, "Opening payment"); try { await payFor(b.dataset.id); await route(); } catch (e) { done(); toast(e.message); } },
    retry: route
  };
  function heroUpdate() {
    $("#stage").innerHTML = heroStage();
    document.querySelectorAll(".swatch").forEach(s => s.setAttribute("aria-pressed", s.dataset.id === heroDesign));
    document.querySelectorAll(".types button").forEach(s => s.setAttribute("aria-pressed", s.dataset.id === heroType));
  }
  document.addEventListener("click", e => { const b = e.target.closest("[data-act]"); if (b) acts[b.dataset.act](b); });
  document.addEventListener("submit", e => { if (e.target.id === "account-form") { e.preventDefault(); submitAccount(e.target); } });
  document.addEventListener("input", e => {
    const t = e.target; if (!draft) return;
    if (t.dataset.field === "note") { draft.items.find(i => i.id === t.dataset.item).note = t.value; save(); }
    if (t.dataset.delivery && t.dataset.delivery !== "zone") { draft.delivery[t.dataset.delivery] = t.value; save(); }
  });
  document.addEventListener("change", e => {
    const t = e.target; if (!draft) return;
    if (t.id === "files") return void addFiles([...t.files]);
    if (t.dataset.field === "type") draft.items.find(i => i.id === t.dataset.item).type = t.value;
    else if (t.name === "design") draft.items.find(i => i.id === active).design = t.value;
    else if (t.name === "method") draft.delivery.method = t.value;
    else if (t.dataset.delivery === "zone") draft.delivery.zone = t.value;
    else return;
    save(); order();
  });
  document.addEventListener("dragover", e => { e.preventDefault(); const d = $("#drop"); if (d) d.classList.toggle("over", !!e.target.closest("#drop")); });
  document.addEventListener("dragleave", () => { const d = $("#drop"); if (d) d.classList.remove("over"); });
  document.addEventListener("drop", e => { e.preventDefault(); if (e.target.closest("#drop")) addFiles([...e.dataTransfer.files]); });
  $(".skip").addEventListener("click", e => { e.preventDefault(); main.focus(); });
  addEventListener("hashchange", route);

  (async function start() {
    $("#preview-note").hidden = store.live;
    try { await store.init(() => { location.hash = "#/new-password"; }); } catch (e) { toast(e.message); }
    frame(); route();
  })();
})();
