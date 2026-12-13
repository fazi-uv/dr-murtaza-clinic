# Dr. Murtaza Clinic — Next.js Website

Pure Glass layout (selected), mobile-first, pure glassy panels with a soft green
background animation moving side-to-side behind the glass.

**Clinic:** Dr. Murtaza Clinic, 15388 24 Ave, White Rock, BC V4A 2J2, Canada
**Phone:** +1 778-885-5548 · **Domain:** chclinic.ca (NOT connected yet)

## Run locally
```bash
cd ~/workspace/dr-murtaza-clinic-nextjs
npm install
npm run dev
# open http://localhost:3000
```

## What's included
- Hero with Dr. Murtaza photo (`public/dr-murtaza-portrait.jpg`)
- **Book Consultation** → full-page chatbot, 8 intake questions
  (name, phone, email, main concern, duration, current medication,
  preferred date, online/in-person). Booking/intake only — no medical advice.
- After questions: available **slot boxes on top**.
  30-min consultation + 15-min gap.
  Clinic: 11:00, 11:45, 12:30, 1:15, 2:00, 2:45, 3:30, 4:15, 5:00.
  Online: 9:00–4:30 on the same 45-min cycle.
- One product section at the front: homeopathic drops bottle placeholder,
  **Price to be confirmed** (no price invented), Add to Cart + cart count.
- No reviews section (decide later).

## Not connected yet (honest status)
- Booking email to clinic + customer is **NOT connected** — the chat and
  `/api/booking` say so. Structure is ready in `app/api/booking/route.js`.
- MongoDB not connected. Copy `.env.example` to `.env.local` later and add
  `MONGODB_URI`, `RESEND_API_KEY`, etc. Never commit secrets.
- Domain chclinic.ca is on GoDaddy and must **not** be connected until Faraz says so.
- Opening hours (Sun–Thu & Sat 11am–6pm, Fri closed, online 9am–5pm daily)
  need confirmation — Google profile readings conflicted.

## Deploy plan (later, only on Faraz's instruction)
1. Upload to GitHub first (new repo).
2. Import into Vercel as a **separate project** (separate from Fragrances In /
   American Mega Mart, so their load does not affect this site).
3. Add environment variables in Vercel.
4. Connect chclinic.ca from GoDaddy only when Faraz says to.
5. Set up bookings@chclinic.ca + info@chclinic.ca and connect booking emails.

## Deploy command (once Vercel team access is authorized)
```bash
cd ~/workspace/dr-murtaza-clinic-nextjs
npx vercel --prod
# Project name: dr-murtaza-clinic (separate project). Do NOT add chclinic.ca yet.
```
