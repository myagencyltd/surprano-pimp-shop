/* Design library and garment shapes. To add a design: put a square image in img/designs/, add a line here,
   and add the same id to DESIGNS in supabase/functions/checkout/index.ts. */
window.DESIGNS = [
  { id: "td-sunset", technique: "tie-dye", name: "Sunset accordion", about: "Orange and yellow, folded in bands" },
  { id: "td-violet-ash", technique: "tie-dye", name: "Violet ash", about: "Purple clouds over grey" },
  { id: "td-ocean", technique: "tie-dye", name: "Ocean marble", about: "Blue washed through white" },
  { id: "td-carnival", technique: "tie-dye", name: "Carnival", about: "Pink running into gold" },
  { id: "td-maroon-stripe", technique: "tie-dye", name: "Maroon side stripe", about: "Deep red with a white bound stripe" },
  { id: "td-rainfall", technique: "tie-dye", name: "Rainfall", about: "Brown and gold streaks" },
  { id: "td-earth", technique: "tie-dye", name: "Earth marble", about: "Coffee brown on cream" },
  { id: "td-smoke", technique: "tie-dye", name: "Smoke marble", about: "Black brushed over white" },
  { id: "bt-comb", technique: "batik", name: "Adire squares", about: "Combed blocks on indigo" },
  { id: "bt-ripple", technique: "batik", name: "Ripple", about: "Rings spreading on blue" },
  { id: "bt-cowrie", technique: "batik", name: "Cowrie", about: "Shells on deep brown" },
  { id: "bt-leaf", technique: "batik", name: "Leaf", about: "Veined leaves on forest green" },
  { id: "bt-sun", technique: "batik", name: "Sunburst", about: "Gold suns on rust" },
  { id: "bt-thread", technique: "batik", name: "Surprano thread", about: "Our own pattern on black" }
];
window.TECHNIQUES = {
  "tie-dye": { name: "Tie-dye", about: "Fabric is folded, bound and dyed, so colour moves through it in bands and clouds." },
  batik: { name: "Batik", about: "Motifs are drawn in wax before dyeing. The wax keeps them pale and leaves fine cracks of colour." }
};
window.GARMENTS = {
  top: { name: "Shirt or top", d: "M102 28C116 56 184 56 198 28L246 46L290 122L246 146L228 116V312H72V116L54 146L10 122L54 46Z", seams: "M94 32C112 68 188 68 206 32M228 116L232 62M72 116L68 62M72 300H228" },
  trousers: { name: "Jeans or trousers", d: "M84 20H216L242 322H168L150 128L132 322H58Z", seams: "M82 42H218M150 42V128M96 42C96 66 90 74 80 76M204 42C204 66 210 74 220 76" },
  shorts: { name: "Shorts", d: "M80 70H220L250 262H162L150 178L138 262H50Z", seams: "M78 94H222M150 94V178M54 246H140M160 246H246" },
  dress: { name: "Dress", d: "M106 20H124C130 62 170 62 176 20H194L208 86L192 142L250 314C200 332 100 332 50 314L108 142L92 86Z", seams: "M108 142C130 150 170 150 192 142M130 150L112 320M170 150L188 320" },
  jacket: { name: "Jacket", d: "M108 24L150 44L192 24L242 44L288 252L246 264L226 144V308H74V144L54 264L12 252L58 44Z", seams: "M150 44V308M108 24L128 78L150 44L172 78L192 24M90 128H132V172H90ZM168 128H210V172H168ZM74 292H226" },
  cap: { name: "Cap", d: "M46 206C42 116 100 76 152 76C212 76 250 118 252 196C284 204 298 222 292 236C230 214 112 210 48 228Z", seams: "M152 76C140 110 136 160 138 212M152 76C184 104 200 150 204 210M50 206C110 192 200 188 252 196" },
  other: { name: "Something else", d: "M60 64L150 40L240 64L262 286L150 304L38 286Z", seams: "M60 64L150 88L240 64M150 88V304M56 108L148 132M244 108L152 132" }
};
/* What happens after payment, in order. */
window.STAGES = [
  { id: "paid", name: "Payment received", about: "We have your order." },
  { id: "received", name: "Clothes received", about: "Every piece is checked against your photos." },
  { id: "with_designer", name: "With the designer", about: "Your designs are being dyed by hand." },
  { id: "finishing", name: "Washed, ironed and packed", about: "Final quality check before it leaves us." },
  { id: "ready", name: "Ready", about: "On its way to you, or waiting at the collection centre." },
  { id: "completed", name: "Back with you", about: "Order complete." }
];
