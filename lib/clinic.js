export const clinic = {
  name: "Dr Murtaza Clinic Canada",
  tagline: "Care, Heal, Inspire",
  address: "15388 24 Ave, White Rock, BC V4A 2J2, Canada",
  phone: "+1 778-885-5548",
  phoneHref: "tel:+17788855548",
  // WhatsApp booking number — currently the same as the site phone.
  // CONFIRM with Dr Murtaza that WhatsApp is on this number (a poster showed a different number).
  whatsapp: "17788855548",
  website: "drmurtaza.ca",
  // NOTE: Hours conflict on Google profile readings — confirm with Dr Murtaza before launch.
  hours: [
    { days: "Sunday – Thursday", time: "11:00 am – 6:00 pm" },
    { days: "Friday", time: "Closed" },
    { days: "Saturday", time: "11:00 am – 6:00 pm" },
    { days: "Online consultations", time: "9:00 am – 5:00 pm daily" },
  ],
};
export const consultationFee = "$120";
// Booking goes to WhatsApp: simple English message with all the details filled in.
export function bookingWhatsAppUrl(d = {}) {
  const lines = [
    "Hello Dr Murtaza Clinic Canada,",
    "I want to book an appointment. Please confirm my booking.",
    "",
    `Name: ${d.name || "-"}`,
    `Phone: ${d.phone || "-"}`,
  ];
  if (d.email) lines.push(`Email: ${d.email}`);
  lines.push(`Visit type: ${d.type || "-"}`);
  lines.push(`Date: ${d.preferred || d.date || "-"}`);
  lines.push(`Time: ${d.slot || "-"} (30 minutes)`);
  lines.push(`Consultation fee: ${consultationFee}`);
  if (d.concern) lines.push(`Health problem: ${d.concern}`);
  if (d.painWhere) lines.push(`Pain where: ${d.painWhere}`);
  if (d.duration) lines.push(`Since when: ${d.duration}`);
  if (d.medication) lines.push(`Medicines now: ${d.medication}`);
  if (d.transcript) lines.push("", "Chat with assistant:", d.transcript);
  lines.push("", "Thank you.");
  return `https://wa.me/${clinic.whatsapp}?text=${encodeURIComponent(lines.join("\n"))}`;
}
// Product order also goes to WhatsApp with order + customer details filled in.
export function orderWhatsAppUrl(d = {}) {
  const lines = [
    "Hello Dr Murtaza Clinic Canada,",
    "I want to order this product. Please confirm my order and price.",
    "",
    `Product: ${d.product || "Homeopathic Drops"}`,
    `Quantity: ${d.qty || 1}`,
    "Price: Please confirm the price",
    "",
    `Name: ${d.name || "-"}`,
    `Phone: ${d.phone || "-"}`,
  ];
  if (d.address) lines.push(`Address: ${d.address}`);
  if (d.note) lines.push(`Note: ${d.note}`);
  lines.push("", "Thank you.");
  return `https://wa.me/${clinic.whatsapp}?text=${encodeURIComponent(lines.join("\n"))}`;
}
// 30-min consultation + 15-min gap = slot every 45 min
export const clinicSlots = ["11:00 am","11:45 am","12:30 pm","1:15 pm","2:00 pm","2:45 pm","3:30 pm","4:15 pm","5:00 pm"];
export const onlineSlots = ["9:00 am","9:45 am","10:30 am","11:15 am","12:00 pm","12:45 pm","1:30 pm","2:15 pm","3:00 pm","3:45 pm","4:30 pm"];
export const product = {
  name: "Homeopathic Drops",
  description: "Clinic product — final name, photo and details to be confirmed by Dr. Murtaza.",
  priceLabel: "Price to be confirmed",
};
