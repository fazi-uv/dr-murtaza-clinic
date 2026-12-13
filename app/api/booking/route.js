// Booking API stub — Node.js route handler.
// TODO (later, on Faraz's instruction):
// 1. Save booking to MongoDB (MONGODB_URI in .env.local, never commit secrets).
// 2. Email full intake to clinic (bookings@chclinic.ca) AND confirmation to customer.
//    Suggested: Resend with RESEND_API_KEY + verified domain chclinic.ca.
// 3. Block already-booked slots so slot boxes only show truly available times.
// Until then this honestly returns emailConnected:false — no email is sent.
export async function POST(request) {
  const body = await request.json().catch(() => ({}));
  const required = ["name", "phone", "email", "concern", "duration", "medication", "preferred", "type", "slot"];
  const missing = required.filter((k) => !body[k]);
  if (missing.length) return Response.json({ ok: false, missing }, { status: 400 });
  return Response.json({ ok: true, emailConnected: false, message: "Booking received in preview. Email to clinic and customer is not connected yet." });
}
export async function GET() {
  return Response.json({ ok: true, service: "booking", emailConnected: false });
}
