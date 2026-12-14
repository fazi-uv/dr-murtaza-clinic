"use client";
import { useState } from "react";
import Link from "next/link";
import BookingChat from "./BookingChat";
import { clinic, clinicSlots, onlineSlots } from "../lib/clinic";

const endTime = (s) => {
  const m = s.match(/(\d+):(\d+) (am|pm)/); let h = +m[1] % 12; if (m[3] === "pm") h += 12;
  const t = h * 60 + +m[2] + 30; const hh = Math.floor(t / 60), mm = t % 60;
  return `${((hh + 11) % 12) + 1}:${String(mm).padStart(2, "0")}${hh >= 12 ? "pm" : "am"}`;
};

export default function BookingForm() {
  const [chatOpen, setChatOpen] = useState(false);
  const [step, setStep] = useState(1); // 1 details, 2 review & confirm, 3 done
  const [type, setType] = useState("inperson");
  const [slot, setSlot] = useState("");
  const [details, setDetails] = useState(null);
  const [error, setError] = useState("");
  const slots = type === "online" ? onlineSlots : clinicSlots;

  function toReview(e) {
    e.preventDefault();
    const f = new FormData(e.target);
    const date = f.get("date");
    if (type === "inperson" && date && new Date(date + "T12:00:00").getDay() === 5) { setError("The clinic is closed on Fridays. Please choose another date, or select Online."); return; }
    if (!slot) { setError("Please select an available slot."); return; }
    setError("");
    setDetails({ name: f.get("name"), phone: f.get("phone"), email: f.get("email"), concern: f.get("concern"), date, type, slot });
    setStep(2);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (step === 3 && details) {
    return (
      <section className="card glass">
        <div className="emptyBox glassSoft">
          <div className="emptyIcon">✓</div>
          <h3>Booking request prepared</h3>
          <p>{details.name} — {details.type === "online" ? "Online" : "In-person"}, {details.date}, {details.slot} to {endTime(details.slot)}.</p>
        </div>
        <div className="note glassSoft">Booking email is not connected yet, so nothing has been sent or stored and this slot is not reserved. Please call <a href={clinic.phoneHref}>{clinic.phone}</a> to confirm your appointment. Once connected, the clinic will receive your full intake and you will receive a confirmation copy at {details.email}.</div>
        <div className="actions">
          <a className="primary" href={clinic.phoneHref}>Call {clinic.phone} <span className="arrow">→</span></a>
          <Link className="secondary" href="/">Back to home</Link>
        </div>
      </section>
    );
  }

  if (step === 2 && details) {
    return (
      <section className="card glass">
        <span className="eyebrow glassSoft">Step 2 of 2 · Review</span>
        <h2>Confirm your <span style={{ color: "var(--accent)" }}>booking</span></h2>
        <dl className="detailList">
          {[["Name",details.name],["Phone",details.phone],["Email",details.email],["Type",details.type === "online" ? "Online" : "In-person — 15388 24 Ave, White Rock"],["Date",details.date],["Time",`${details.slot} to ${endTime(details.slot)} (30 min)`],["Main concern",details.concern || "—"]].map(([k,v]) => (
            <div className="row" key={k}><dt>{k}</dt><dd>{v}</dd></div>
          ))}
        </dl>
        <div className="note glassSoft">Booking email is not connected yet: confirming prepares your request in preview only — nothing is sent, stored or reserved. Please call {clinic.phone} to confirm.</div>
        <div className="actions">
          <button className="primary" type="button" onClick={() => { setStep(3); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Confirm booking request <span className="arrow">→</span></button>
          <button className="secondary" type="button" onClick={() => setStep(1)}>← Back to details</button>
        </div>
      </section>
    );
  }

  return (
    <section className="card glass" id="booking">
      <span className="eyebrow glassSoft">Step 1 of 2 · Your details</span>
      <h2 style={{ fontSize: 30 }}>Book a consultation</h2>
      <p className="lede">Each consultation is 30 minutes, with a 15-minute gap after it — so slots start every 45 minutes. Clinic Sun–Thu &amp; Sat, 11am–6pm (Friday closed, last slot 5:00pm), or online 9am–5pm daily (last slot 4:30pm). Prefer guided booking? The chat assistant asks the intake questions one by one, then shows the available slot boxes at the top for you to choose from.</p>
      <div className="chips" style={{ marginBottom: 14 }}>
        <button className="dark" type="button" onClick={() => setChatOpen(true)}>Book with chat assistant</button>
      </div>
      <form className="bookingForm" onSubmit={toReview}>
        <label>Full name<input name="name" required autoComplete="name" defaultValue={details?.name || ""} /></label>
        <label>Phone<input name="phone" required type="tel" autoComplete="tel" defaultValue={details?.phone || ""} /></label>
        <label>Email<input name="email" required type="email" autoComplete="email" defaultValue={details?.email || ""} /></label>
        <label>Main concern (optional)<input name="concern" placeholder="What would you like help with?" defaultValue={details?.concern || ""} /></label>
        <label>Consultation type
          <select value={type} onChange={e => { setType(e.target.value); setSlot(""); }}>
            <option value="inperson">In-person — 15388 24 Ave, White Rock</option>
            <option value="online">Online</option>
          </select>
        </label>
        <label>Preferred date<input name="date" required type="date" min={new Date().toISOString().slice(0,10)} defaultValue={details?.date || ""} /></label>
        <fieldset>
          <legend>Available slots · 30 min + 15 min gap</legend>
          <div className="slotGrid">
            {slots.map(s => (
              <button type="button" key={s} className={`slotBox ${slot === s ? "sel" : ""}`} onClick={() => setSlot(s)}>
                <b>{s.replace(" ","")}</b><small>to {endTime(s)}</small>
              </button>
            ))}
          </div>
          <p className="hint">{type === "online" ? "Online slots · 9am–5pm daily · 15-minute gap after each consultation" : "Clinic slots · Sun–Thu & Sat, 11am–6pm · 15-minute gap after each consultation"}</p>
        </fieldset>
        {error && <div className="note glassSoft" role="alert">{error}</div>}
        <button className="submitBtn" type="submit">Review &amp; confirm →</button>
      </form>
      <div className="note glassSoft">Booking email to be confirmed: this preview does not send or store your details yet. Once connected, the clinic will receive the full intake and you will receive a confirmation copy at the email you provide.</div>
      <BookingChat open={chatOpen} onClose={() => setChatOpen(false)} />
    </section>
  );
}
