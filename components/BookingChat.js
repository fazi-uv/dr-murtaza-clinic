"use client";
import { useEffect, useRef, useState } from "react";
import { clinicSlots, onlineSlots } from "../lib/clinic";

const questions = [
  { key: "name", text: "Assalamualaikum, welcome to Dr. Murtaza Clinic. I will help you book a 30-minute consultation. What is your full name?" },
  { key: "phone", text: "Thank you. What is your phone number?" },
  { key: "email", text: "What is your email address? Your booking confirmation will be sent there." },
  { key: "concern", text: "What is your main health concern? (Booking intake only — the doctor will discuss details with you.)" },
  { key: "duration", text: "How long have you had this concern?", quick: ["Less than 1 month", "1–6 months", "6–12 months", "More than 1 year"] },
  { key: "medication", text: "Are you currently taking any medication? If yes, please write its name. If no, write: None", quick: ["None"] },
  { key: "preferred", text: "Which date would you prefer for your consultation? (e.g. Monday, or 20 Dec)" },
  { key: "type", text: "Would you like an online consultation or in-person at the clinic?", quick: ["In-person", "Online"] },
];

export default function BookingChat({ open, onClose }) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [input, setInput] = useState("");
  const [slot, setSlot] = useState("");
  const [done, setDone] = useState(false);
  const [sending, setSending] = useState(false);
  const msgsRef = useRef(null);
  useEffect(() => { const el = msgsRef.current; if (el) requestAnimationFrame(() => { el.scrollTop = el.scrollHeight; }); }, [step, done, slot, open]);
  useEffect(() => { document.body.style.overflow = open ? "hidden" : ""; return () => { document.body.style.overflow = ""; }; }, [open ]);
  if (!open) return null;

  const showSlots = step >= questions.length && !done;
  const slots = (answers.type || "").toLowerCase().includes("online") ? onlineSlots : clinicSlots;

  function answer(value) {
    const v = value.trim(); if (!v) return;
    setAnswers((a) => ({ ...a, [questions[step].key]: v }));
    setInput(""); setStep((s) => s + 1);
  }
  async function confirm() {
    if (!slot || sending) return;
    setSending(true);
    try {
      await fetch("/api/booking", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...answers, slot, durationMinutes: 30, gapMinutes: 15 }) });
    } catch {}
    setSending(false); setDone(true);
  }
  function reset() { setStep(0); setAnswers({}); setInput(""); setSlot(""); setDone(false); onClose(); }

  return (
    <div className="chatOverlay" role="dialog" aria-modal="true" aria-label="Book consultation">
      <div className="chat glass">
        <div className="chatHead">
          <img src="/dr-murtaza-portrait.jpg" alt="Dr. Murtaza" />
          <div><b>Book Consultation</b><br /><small>Dr. Murtaza Clinic · intake assistant</small></div>
          <button onClick={reset} aria-label="Close">✕</button>
        </div>
        <div className="progressWrap">Question {Math.min(step+1,8)} of 8<div className="progress"><i style={{ width: `${Math.min(100, (step / questions.length) * 100)}%` }} /></div></div>

        {showSlots && (
          <div className="slots glassSoft">
            <h3>Available slots — {(answers.type||"In-person")}</h3><p>30 minutes + 15-minute gap. Please select one.</p>
            <div className="slotGrid">
              {slots.map((s) => <button key={s} className={`slotBox ${slot === s ? "sel" : ""}`} onClick={() => setSlot(s)}>{s}</button>)}
            </div>
            <p><small>Each consultation is 30 minutes, with a 15-minute gap after it. The clinic will confirm your selected slot.</small></p>
            <button className="submitBtn" disabled={!slot || sending} onClick={confirm}>{sending ? "Sending…" : slot ? `Confirm ${slot}` : "Select a slot first"}</button>
          </div>
        )}

        <div className="msgs" ref={msgsRef}>
          {questions.slice(0, Math.min(step + 1, questions.length)).map((q, i) => (
            <div key={q.key} style={{ display: "contents" }}>
              <div className="msg bot">{i < questions.length ? `Question ${Math.min(i + 1, 8)} of 8\n${q.text}` : q.text}</div>
              {answers[q.key] && <div className="msg user">{answers[q.key]}</div>}
            </div>
          ))}
          {showSlots && <div className="msg bot">Thank you. Please choose an available slot from the boxes above.</div>}
          {done && <div className="msg bot">{`Thank you, ${answers.name || ""}. Your request is recorded for ${slot} (${answers.type || ""}, ${answers.preferred || ""}).\n\nNote: Booking email is not connected yet, so no email has been sent. Once connected, the clinic will receive your full intake and you will receive a confirmation at ${answers.email || "your email"}. For urgent booking, please call +1 778-885-5548.`}</div>}
        </div>

        <div className="chatFoot glassSoft">{!showSlots && !done && questions[step]?.quick && (
          <div className="quick">{questions[step].quick.map((q) => <button key={q} onClick={() => answer(q)}>{q}</button>)}</div>
        )}
        {!showSlots && !done && (
          <form className="chatForm" onSubmit={(e) => { e.preventDefault(); answer(input); }}>
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Type your answer…" autoFocus />
            <button className="send" type="submit">Send</button>
          </form>
        )}
        {done && <div className="chatForm"><button className="submitBtn" onClick={reset}>Done</button></div>}</div>
      </div>
    </div>
  );
}
