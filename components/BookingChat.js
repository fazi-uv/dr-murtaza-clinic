"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { clinic, clinicSlots, onlineSlots, bookingWhatsAppUrl } from "../lib/clinic";

const questions = [
  { key: "name", text: "Hello. Welcome to Dr Murtaza Clinic Canada. I will help you book your visit. What is your name?" },
  { key: "phone", text: "Thank you. What is your phone number?" },
  { key: "email", text: "What is your email address?" },
  { key: "concern", text: "What is your health problem? Please tell me in simple words." },
  { key: "pain", text: "Do you have pain? If yes, where is the pain? If no pain, write: No pain", quick: ["No pain"] },
  { key: "duration", text: "How long do you have this problem?", quick: ["Less than 1 month", "1 to 6 months", "6 to 12 months", "More than 1 year"] },
  { key: "medication", text: "Do you take any medicine now? If yes, write the name. If no, write: No medicine", quick: ["No medicine"] },
  { key: "preferred", text: "Which day do you want to come? For example: Monday, or 20 December." },
  { key: "type", text: "Do you want to come to the clinic, or talk online on video?", quick: ["Come to clinic", "Online video"] },
];

export default function BookingChat({ open, onClose }) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [input, setInput] = useState("");
  const [slot, setSlot] = useState("");
  const [done, setDone] = useState(false);
  const [sending, setSending] = useState(false);
  const [voiceOn, setVoiceOn] = useState(true);
  const [listening, setListening] = useState(false);
  const [mode, setMode] = useState(null); // "text" | "voice" — asked at chat start
  const msgsRef = useRef(null);
  const overlayRef = useRef(null);
  const [vp, setVp] = useState(null);
  useEffect(() => { const el = msgsRef.current; if (el) requestAnimationFrame(() => { el.scrollTop = el.scrollHeight; }); }, [step, done, slot, open]);
  // Hard scroll-lock: pin body at current scroll pos so background cannot move/be touched (iOS ignores overflow:hidden alone)
  useEffect(() => {
    if (!open) return;
    const y = window.scrollY;
    const b = document.body, h = document.documentElement;
    const prev = { position: b.style.position, top: b.style.top, left: b.style.left, right: b.style.right, width: b.style.width, overflow: b.style.overflow, hOverflow: h.style.overflow, overscroll: h.style.overscrollBehavior };
    b.style.position = "fixed"; b.style.top = `-${y}px`; b.style.left = "0"; b.style.right = "0"; b.style.width = "100%"; b.style.overflow = "hidden";
    h.style.overflow = "hidden"; h.style.overscrollBehavior = "none";
    const main = document.querySelector("main");
    if (main) { main.inert = true; main.setAttribute("aria-hidden", "true"); }
    return () => {
      b.style.position = prev.position; b.style.top = prev.top; b.style.left = prev.left; b.style.right = prev.right; b.style.width = prev.width; b.style.overflow = prev.overflow;
      h.style.overflow = prev.hOverflow; h.style.overscrollBehavior = prev.overscroll;
      if (main) { main.inert = false; main.removeAttribute("aria-hidden"); }
      window.scrollTo(0, y);
    };
  }, [open]);
  // Track visual viewport (mobile keyboard) so overlay shrinks instead of page scrolling up / question hiding
  useEffect(() => {
    if (!open || !window.visualViewport) return;
    const vv = window.visualViewport;
    const update = () => setVp({ height: vv.height, top: vv.offsetTop });
    update(); vv.addEventListener("resize", update); vv.addEventListener("scroll", update);
    return () => { vv.removeEventListener("resize", update); vv.removeEventListener("scroll", update); setVp(null); };
  }, [open]);
  // Block touch-scroll everywhere except messages/slots (background untouchable)
  useEffect(() => {
    const el = overlayRef.current; if (!open || !el) return;
    const block = (e) => { if (!e.target.closest(".msgs,.slots")) e.preventDefault(); };
    el.addEventListener("touchmove", block, { passive: false });
    return () => el.removeEventListener("touchmove", block);
  }, [open]);
  // Assistant speaks each question in simple English (patient can turn voice off).
  useEffect(() => {
    if (!open || mode !== "voice" || !voiceOn || done || typeof window === "undefined" || !window.speechSynthesis) return;
    const text = step < questions.length ? questions[step].text : "Please choose a time from the boxes. Then press Confirm on WhatsApp.";
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-CA"; u.rate = 0.92;
    window.speechSynthesis.speak(u);
    return () => window.speechSynthesis?.cancel();
  }, [open, step, done, voiceOn, mode]);
  if (!open) return null;

  const showSlots = mode && step >= questions.length && !done;
  const transcript = questions.filter(q => answers[q.key]).map(q => `Assistant: ${q.text}\nPatient: ${answers[q.key]}`).join("\n");
  const waUrl = () => bookingWhatsAppUrl({ ...answers, concern: [answers.concern, answers.pain ? `Pain: ${answers.pain}` : ""].filter(Boolean).join(" | "), slot, transcript });
  const urgent = /chest pain|breath|bleeding|faint|unconscious|suicide|heart attack|stroke/i.test(`${answers.concern || ""} ${answers.pain || ""}`);
  const slots = (answers.type || "").toLowerCase().includes("online") ? onlineSlots : clinicSlots;

  function answer(value) {
    const v = value.trim(); if (!v) return;
    setAnswers((a) => ({ ...a, [questions[step].key]: v }));
    setInput(""); setStep((s) => s + 1);
  }
  function confirm() {
    if (!slot || sending) return;
    setSending(true);
    // All bookings go to WhatsApp with the full detail filled in.
    const url = waUrl();
    const win = window.open(url, "_blank");
    if (!win) window.location.href = url;
    setSending(false); setDone(true);
  }
  function listen() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { alert("Voice typing is not available on this phone. Please type your answer."); return; }
    const rec = new SR();
    rec.lang = "en-CA"; rec.interimResults = false;
    setListening(true);
    rec.onresult = (e) => { const t = e.results?.[0]?.[0]?.transcript || ""; setListening(false); if (t.trim()) answer(t); };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    try { rec.start(); } catch { setListening(false); }
  }
  function reset() { window.speechSynthesis?.cancel(); setMode(null); setStep(0); setAnswers({}); setInput(""); setSlot(""); setDone(false); onClose(); }

  const currentQ = !mode ? "Hello. Welcome to Dr Murtaza Clinic Canada. Do you want text chat or voice talk?" : !done && step < questions.length ? questions[step].text : showSlots ? "Thank you. Now I will send you to the doctor. Please choose a time below, then press Confirm on WhatsApp." : "";
  return createPortal(
    <div className="chatOverlay" ref={overlayRef} role="dialog" aria-modal="true" aria-label="Book consultation" style={vp ? { height: `${vp.height}px`, maxHeight: `${vp.height}px`, top: `${vp.top}px`, bottom: "auto" } : undefined}>
      <div className="chat glass">
        <div className="chatHead">
          <img src="/dr-murtaza-portrait.jpg" alt="Dr. Murtaza" />
          <div><b>Book Consultation</b><br /><small>Speak or type your answer · simple English</small></div>
          <button onClick={() => { setVoiceOn(v => !v); window.speechSynthesis?.cancel(); }} aria-label="Voice on or off" title="Voice on/off">{voiceOn ? "🔊" : "🔇"}</button>
          <button onClick={reset} aria-label="Close">✕</button>
        </div>
        <div className="progressWrap">Question {Math.min(step+1,questions.length)} of {questions.length}<div className="progress"><i style={{ width: `${Math.min(100, (step / questions.length) * 100)}%` }} /></div></div>
        {currentQ && <div className="currentQ" aria-live="polite">{currentQ}</div>}

        {!mode && (
          <div className="slots glassSoft">
            <h3>How do you want to talk?</h3>
            <p>Simple English. I will ask small questions. Then I will send you to the doctor.</p>
            <div className="slotGrid">
              <button className="slotBox" onClick={() => { setMode("text"); setVoiceOn(false); }}>💬 Text chat<br /><small>I will type</small></button>
              <button className="slotBox" onClick={() => { setMode("voice"); setVoiceOn(true); }}>🎤 Voice talk<br /><small>I will speak</small></button>
            </div>
            <p><small>I cannot give medical advice. I only take your details for the doctor. If this is urgent, please call 911 or go to urgent care now.</small></p>
          </div>
        )}
        {urgent && mode && (
          <div className="slots glassSoft" role="alert" style={{ borderColor: "#dc2626" }}>
            <h3>⚠ This may be urgent</h3>
            <p>If you have chest pain, hard breathing, heavy bleeding, or you feel faint, please call <a href="tel:911">911</a> or go to urgent care now. Do not wait for this booking.</p>
          </div>
        )}
        {showSlots && (
          <div className="slots glassSoft">
            <h3>Available slots — {(answers.type||"In-person")}</h3><p>30 minutes + 15-minute gap. Please select one.</p>
            <div className="slotGrid">
              {slots.map((s) => <button key={s} className={`slotBox ${slot === s ? "sel" : ""}`} onClick={() => setSlot(s)}>{s}</button>)}
            </div>
            <p><small>Each consultation is 30 minutes, with a 15-minute gap after it. The clinic will confirm your selected slot.</small></p>
            <button className="submitBtn" disabled={!slot || sending} onClick={confirm}>{sending ? "Opening WhatsApp…" : slot ? `Confirm ${slot} on WhatsApp` : "Select a time first"}</button>
          </div>
        )}

        <div className="msgs" ref={msgsRef}>
          {mode && questions.slice(0, Math.min(step + 1, questions.length)).map((q, i) => (
            <div key={q.key} style={{ display: "contents" }}>
              <div className="msg bot">{i < questions.length ? `Question ${Math.min(i + 1, questions.length)} of ${questions.length}\n${q.text}` : q.text}</div>
              {answers[q.key] && <div className="msg user">{answers[q.key]}</div>}
            </div>
          ))}
          {showSlots && <div className="msg bot">Thank you. Please choose a time from the boxes above.</div>}
          {done && <div className="msg bot">{`Thank you, ${answers.name || ""}.\n\nWe opened WhatsApp for you. Your booking details and our full chat are already written there. Please press Send in WhatsApp. The clinic will reply and confirm your time: ${slot} (${answers.type || ""}, ${answers.preferred || ""}).\n\nIf WhatsApp did not open, tap the green button below. You can also call ${clinic.phone}.`}</div>}
        </div>

        <div className="chatFoot glassSoft">{mode && !showSlots && !done && questions[step]?.quick && (
          <div className="quick">{questions[step].quick.map((q) => <button key={q} onClick={() => answer(q)}>{q}</button>)}</div>
        )}
        {mode && !showSlots && !done && (
          <form className="chatForm" onSubmit={(e) => { e.preventDefault(); answer(input); }}>
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Type here, or tap the mic and speak…" />
            <button className="send" type="button" onClick={listen} aria-label="Speak your answer" style={listening ? { background: "#dc2626" } : undefined}>{listening ? "Listening…" : "🎤 Speak"}</button>
            <button className="send" type="submit">Send</button>
          </form>
        )}
        {done && <div className="chatForm" style={{ flexDirection: "column", gap: 8 }}>
          <a className="submitBtn" style={{ background: "#25d366", textDecoration: "none" }} href={waUrl()} target="_blank" rel="noreferrer">Open WhatsApp and send booking</a>
          <button className="submitBtn" onClick={reset}>Done</button>
        </div>}</div>
      </div>
    </div>,
    document.body
  );
}
