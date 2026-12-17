"use client";
import { useState } from "react";
import Link from "next/link";
import BookingChat from "./BookingChat";
import { clinic, clinicSlots, onlineSlots, bookingWhatsAppUrl, consultationFee } from "../lib/clinic";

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
    setDetails({ name: f.get("name"), phone: f.get("phone"), email: f.get("email"), concern: f.get("concern"), painWhere: f.get("painWhere"), duration: f.get("duration"), medication: f.get("medication"), date, type, slot });
    setStep(2);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (step === 3 && details) {
    return (
      <section className="card glass">
        <div className="emptyBox glassSoft">
          <div className="emptyIcon">✓</div>
          <h3>Almost done — send on WhatsApp</h3>
          <p>{details.name} — {details.type === "online" ? "Online" : "In-person"}, {details.date}, {details.slot} to {endTime(details.slot)}. Consultation fee: <b>{consultationFee}</b>.</p>
        </div>
        <div className="note glassSoft">We opened WhatsApp for you. Your booking details are already written there. Please press Send in WhatsApp. The clinic will reply and confirm your time. If WhatsApp did not open, tap the green button below.</div>
        <div className="actions">
          <a className="primary" style={{ background: "#25d366" }} href={bookingWhatsAppUrl({ ...details, type: details.type === "online" ? "Online" : "In-person" })} target="_blank" rel="noreferrer">Open WhatsApp and send booking <span className="arrow">→</span></a>
          <a className="secondary" href={clinic.phoneHref}>Call {clinic.phone}</a>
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
          {[["Name",details.name],["Phone",details.phone],["Email",details.email],["Type",details.type === "online" ? "Online" : "In-person — 15388 24 Ave, White Rock"],["Date",details.date],["Time",`${details.slot} to ${endTime(details.slot)} (30 min)`],["Health problem",details.concern || "—"],["Pain where",details.painWhere || "—"],["Since when",details.duration || "—"],["Medicines now",details.medication || "—"],["Consultation fee",consultationFee]].map(([k,v]) => (
            <div className="row" key={k}><dt>{k}</dt><dd>{v}</dd></div>
          ))}
        </dl>
        <div className="note glassSoft"><b>Consultation fee: {consultationFee}</b> (30-minute consultation). When you confirm, WhatsApp will open with all your booking details written. Just press Send there — your details will reach the clinic, and the clinic will reply and confirm your time.</div>
        <div className="actions">
          <button className="primary" style={{ background: "#25d366" }} type="button" onClick={() => { const url = bookingWhatsAppUrl({ ...details, type: details.type === "online" ? "Online" : "In-person" }); const win = window.open(url, "_blank"); if (!win) window.location.href = url; setStep(3); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Confirm on WhatsApp <span className="arrow">→</span></button>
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
      <div className="note glassSoft" style={{ fontSize: 18 }}><b>Consultation fee: {consultationFee}</b> · 30-minute consultation</div>
      <div className="chips" style={{ marginBottom: 14 }}>
        <button className="dark" type="button" onClick={() => setChatOpen(true)}>Book with chat assistant</button>
      </div>
      <form className="bookingForm" onSubmit={toReview}>
        <label>Full name<input name="name" required autoComplete="name" defaultValue={details?.name || ""} /></label>
        <label>Phone / WhatsApp number<input name="phone" required type="tel" autoComplete="tel" placeholder="Your WhatsApp number" defaultValue={details?.phone || ""} /></label>
        <label>Email (optional)<input name="email" type="email" autoComplete="email" defaultValue={details?.email || ""} /></label>
        <label>Your health problem<input name="concern" placeholder="What is your problem?" defaultValue={details?.concern || ""} /></label>
        <label>Pain — where? (if any)<input name="painWhere" placeholder="Where is the pain?" defaultValue={details?.painWhere || ""} /></label>
        <label>Since when?<input name="duration" placeholder="How long have you had this problem?" defaultValue={details?.duration || ""} /></label>
        <label>Medicines you take now<input name="medication" placeholder="Medicine names, or write: none" defaultValue={details?.medication || ""} /></label>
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
      <div className="note glassSoft">After you confirm, WhatsApp will open with your details written. Just press Send. The clinic will reply and confirm your time.</div>
      <BookingChat open={chatOpen} onClose={() => setChatOpen(false)} />
    </section>
  );
}
