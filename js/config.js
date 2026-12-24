/* Surprano Pimp Shop settings.
   Leave the two Supabase values empty to run the preview version (nothing leaves the device, no money is taken).
   Fill both in to go live. Both are public values. Never put a secret key in this file. */
window.SURPRANO_CONFIG = {
  supabaseUrl: "",
  supabasePublishableKey: "",

  // Shown to customers. The live price is checked again on the server (supabase/functions/checkout).
  prices: { "tie-dye": 3000, batik: 5000 },

  // Leave address empty until it is confirmed.
  collectionCentre: { name: "Surprano collection centre, Lagos", address: "", hours: "" },

  // PROVISIONAL FEES: confirm with your dispatch rider before launch.
  // Each fee covers pickup and return together. Once live, the delivery_zones table is used instead.
  deliveryZones: [
    { id: "mainland-central", name: "Yaba, Surulere, Ebute Metta, Mushin", fee: 3000 },
    { id: "mainland-north", name: "Ikeja, Maryland, Gbagada, Ogudu, Ketu", fee: 3500 },
    { id: "mainland-west", name: "Festac, Isolo, Egbeda, Ipaja, Agege", fee: 4000 },
    { id: "island", name: "Lagos Island, Ikoyi, Victoria Island", fee: 4500 },
    { id: "lekki-ajah", name: "Lekki, Ajah, Sangotedo", fee: 5500 },
    { id: "outer", name: "Ikorodu, Badagry, Epe", fee: 7000 }
  ]
};
