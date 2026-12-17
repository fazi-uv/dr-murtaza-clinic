"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { clinic, clinicSlots, onlineSlots, bookingWhatsAppUrl, consultationFee } from "../lib/clinic";

const questions = [
  { key: "name", en: "Name", text: "Hello and welcome to Dr Murtaza Clinic Canada. I will help you book your visit. What is your name?" },
  { key: "phone", en: "Phone number", text: "Thank you. What is your phone number?" },
  { key: "email", en: "Email address", text: "What is your email address?" },
  { key: "concern", en: "Health problem", text: "What is your health problem? Please tell me in simple words." },
  { key: "pain", en: "Pain", text: "Do you have pain? If yes, where is the pain? If you have no pain, please write: No pain", quick: ["No pain"] },
  { key: "duration", en: "How long", text: "How long have you had this problem?", quick: ["Less than 1 month", "1 to 6 months", "6 to 12 months", "More than 1 year"] },
  { key: "medication", en: "Medicine now", text: "Are you taking any medicine now? If yes, please write the name of the medicine. If not, please write: No medicine", quick: ["No medicine"] },
  { key: "preferred", en: "Preferred day", text: "Which day do you want to come? For example: Monday, or 20 December." },
  { key: "type", en: "Visit type", text: "Do you want to come to the clinic, or talk online by video?", quick: ["Come to clinic", "Online video"] },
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
  const [micMsg, setMicMsg] = useState("");
  const recRef = useRef(null);
  const heardRef = useRef("");
  const sentRef = useRef(false);
  const stepRef = useRef(0); stepRef.current = step;
  const listenRef = useRef(null);
  const [mode, setMode] = useState(null); // "text" | "voice" — asked at chat start
  const msgsRef = useRef(null);
  const overlayRef = useRef(null);
  const [vp, setVp] = useState(null);
  useEffect(() => { window.dispatchEvent(new CustomEvent("clinic-chat", { detail: { open } })); if (!open) { try { recRef.current?.stop(); } catch {} window.speechSynthesis?.cancel(); } }, [open]);
  // Auto-scroll: latest message hamesha poora visible, input/keyboard ke neeche na dhake
  useEffect(() => {
    const el = msgsRef.current; if (!el || !open) return;
    const go = () => { el.scrollTop = el.scrollHeight; el.lastElementChild?.scrollIntoView({ block: "end" }); };
    requestAnimationFrame(() => requestAnimationFrame(go));
    const t1 = setTimeout(go, 120), t2 = setTimeout(go, 400);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [step, done, slot, open, mode, micMsg, answers, vp]);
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
    const text = step < questions.length ? questions[step].text : "Please choose one time below. Then press the button to confirm on WhatsApp.";
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-CA"; u.rate = 0.92;
    u.onend = () => { if (mode === "voice" && step < questions.length) setTimeout(() => listenRef.current?.(), 350); };
    window.speechSynthesis.speak(u);
    return () => window.speechSynthesis?.cancel();
  }, [open, step, done, voiceOn, mode]);
  if (!open) return null;

  const showSlots = mode && step >= questions.length && !done;
  const transcript = questions.filter(q => answers[q.key]).map(q => `Assistant (${q.en}): ${q.text}\nPatient: ${answers[q.key]}`).join("\n");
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
  async function listen() {
    if (listening) { try { recRef.current?.stop(); } catch {} return; }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { setMicMsg("Voice is not available on this phone. Please type your answer below."); return; }
    window.speechSynthesis?.cancel(); // assistant voice must not block/confuse the mic
    setMicMsg("");
    // Ask mic permission first (clear prompt); release stream, recognition opens its own.
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((t) => t.stop());
    } catch {
      setMicMsg("The microphone is off. Please allow the microphone for this website, then press the microphone again. Or type your answer below.");
      return;
    }
    const rec = new SR();
    recRef.current = rec; heardRef.current = ""; sentRef.current = false;
    rec.lang = "en-CA"; rec.interimResults = true; rec.continuous = true; rec.maxAlternatives = 1;
    let silenceTimer = null, noSpeechTimer = null;
    const finish = () => {
      clearTimeout(silenceTimer); clearTimeout(noSpeechTimer);
      const t = heardRef.current.trim();
      setListening(false);
      if (t && !sentRef.current) { sentRef.current = true; setMicMsg(""); answer(t); }
      else if (!t) setMicMsg("I did not hear your voice. Press the microphone and speak close to the phone, or type below.");
    };
    rec.onstart = () => { setListening(true); setMicMsg("Listening… please speak now."); noSpeechTimer = setTimeout(() => { if (!heardRef.current.trim()) { try { rec.stop(); } catch {} } }, 8000); };
    rec.onresult = (e) => {
      let finalText = "", interim = "";
      for (let i = 0; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) finalText += r[0].transcript + " "; else interim += r[0].transcript;
      }
      heardRef.current = (finalText + interim).trim();
      if (heardRef.current) { setInput(heardRef.current); setMicMsg("Listening… " + heardRef.current); }
      clearTimeout(silenceTimer);
      if (heardRef.current) silenceTimer = setTimeout(() => { try { rec.stop(); } catch {} }, 1800); // bolna chhode/pause ho to auto-send
    };
    rec.onerror = (e) => {
      clearTimeout(silenceTimer); clearTimeout(noSpeechTimer); setListening(false);
      if (e.error === "not-allowed" || e.error === "service-not-allowed") setMicMsg("The microphone is off. Please allow the microphone for this website, then press the microphone again. Or type your answer below.");
      else if (e.error === "no-speech") setMicMsg("I did not hear your voice. Press the microphone and speak close to the phone, or type below.");
      else if (e.error === "language-not-supported") { rec.lang = "en-CA"; try { rec.start(); } catch { setMicMsg("There is a problem with voice. Please type your answer below."); } }
      else if (e.error !== "aborted") setMicMsg("There is a problem with voice. Press the microphone again, or type below.");
    };
    rec.onend = finish;
    try { rec.start(); } catch { setListening(false); setMicMsg("Voice did not start. Press the microphone again, or type below."); }
  }
  listenRef.current = listen;
  function reset() { window.speechSynthesis?.cancel(); setMode(null); setStep(0); setAnswers({}); setInput(""); setSlot(""); setDone(false); onClose(); }

  const currentQ = !mode ? "Hello and welcome to Dr Murtaza Clinic Canada. Do you want to type, or speak?" : !done && step < questions.length ? questions[step].text : showSlots ? "Thank you. Now I will send your details to the doctor. Please choose a time below, then confirm on WhatsApp." : "";
  return createPortal(
    <div className="chatOverlay" ref={overlayRef} role="dialog" aria-modal="true" aria-label="Book consultation" style={vp ? { height: `${vp.height}px`, maxHeight: `${vp.height}px`, top: `${vp.top}px`, bottom: "auto" } : undefined}>
      <div className="chat glass">
        <div className="chatHead">
          <img src="/dr-murtaza-portrait.jpg" alt="Dr. Murtaza" />
          <div><b>Book a Consultation</b><br /><small>Speak or type · Simple English</small></div>
          <button onClick={reset} aria-label="Close">✕</button>
        </div>
        <div className="progressWrap">Question {Math.min(step+1,questions.length)} / {questions.length}<div className="progress"><i style={{ width: `${Math.min(100, (step / questions.length) * 100)}%` }} /></div></div>
        {currentQ && <div className="currentQ" aria-live="polite">{currentQ}</div>}

        {!mode && (
          <div className="slots glassSoft">
            <h3>How do you want to talk?</h3>
            <p>I will ask you small questions in simple English. Then I will send your details to the doctor.</p>
            <div className="slotGrid">
              <button className="slotBox" onClick={() => { setMode("text"); setVoiceOn(false); }}>💬 Type<br /><small>I will type</small></button>
              <button className="slotBox" onClick={() => { setMode("voice"); setVoiceOn(true); }}>🎤 Speak<br /><small>I will speak</small></button>
            </div>
            <p><small>I cannot give medical advice. I only take your details for the doctor. If this is an emergency, please call 911 now or go to the nearest hospital.</small></p>
          </div>
        )}
        {urgent && mode && (
          <div className="slots glassSoft" role="alert" style={{ borderColor: "#dc2626" }}>
            <h3>⚠ This may be an emergency</h3>
            <p>If you have chest pain, trouble breathing, heavy bleeding, or you feel faint, please call <a href="tel:911">911</a> now or go to the nearest hospital. Do not wait for this booking.</p>
          </div>
        )}
        {showSlots && (
          <div className="slots glassSoft">
            <h3>Choose a time — {(answers.type||"Clinic")}</h3><p>Each visit is 30 minutes. Please choose one time.</p>
            <div className="slotGrid">
              {slots.map((s) => <button key={s} className={`slotBox ${slot === s ? "sel" : ""}`} onClick={() => setSlot(s)}>{s}</button>)}
            </div>
            <p><b>Consultation fee: {consultationFee}</b></p>
            <p><small>Each visit is 30 minutes, with a 15-minute break after it. When you confirm, WhatsApp will open with all your booking details written — just press Send there. The clinic will confirm your chosen time.</small></p>
            <button className="submitBtn" disabled={!slot || sending} onClick={confirm}>{sending ? "Opening WhatsApp…" : slot ? `Confirm ${slot} on WhatsApp` : "Please choose a time first"}</button>
          </div>
        )}

        <div className="msgs" ref={msgsRef}>
          {mode && questions.slice(0, Math.min(step + 1, questions.length)).map((q, i) => (
            <div key={q.key} style={{ display: "contents" }}>
              <div className="msg bot">{i < questions.length ? `Question ${Math.min(i + 1, questions.length)} / ${questions.length}\n${q.text}` : q.text}</div>
              {answers[q.key] && <div className="msg user">{answers[q.key]}</div>}
            </div>
          ))}
          {showSlots && <div className="msg bot">Thank you. Please choose one time above.</div>}
          <div aria-hidden="true" style={{ flex: "0 0 8px" }} />
          {done && <div className="msg bot">{`Thank you, ${answers.name || ""}.

We have opened WhatsApp for you. Your booking details and our full chat are written there. Please press Send in WhatsApp. The clinic will reply and confirm your time: ${slot} (${answers.type || ""}, ${answers.preferred || ""}).

If WhatsApp did not open, please press the green button below. You can also call ${clinic.phone}.`}</div>}
        </div>

        <div className="chatFoot glassSoft">{mode && !showSlots && !done && questions[step]?.quick && (
          <div className="quick">{questions[step].quick.map((q) => <button key={q} onClick={() => answer(q)}>{q}</button>)}</div>
        )}
        {micMsg && mode && !done && <div role="status" style={{margin:"8px 4px",padding:"10px 12px",borderRadius:12,background:listening?"rgba(220,38,38,.18)":"rgba(250,204,21,.16)",color:"#fff",fontWeight:700,fontSize:14}}>{listening?"🔴 ":""}{micMsg}</div>}
        {mode && !showSlots && !done && (
          mode === "voice" ? (
          <div className="chatForm voiceForm" data-mic-icon="only">
            <input value={input} readOnly placeholder={listening ? "Listening… please speak now" : "Press the microphone and speak…"} aria-label="Your spoken answer" />
            <button className={`micBtn${listening ? " listening" : ""}`} type="button" onClick={listen} aria-label={listening ? "Stop and send" : "Press and speak"} title={listening ? "Stop and send" : "Press and speak"}>
              <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="9" y="2" width="6" height="12" rx="3" fill="currentColor" stroke="none"/><path d="M5 10a7 7 0 0 0 14 0"/><path d="M12 19v3"/></svg>
            </button>
          </div>
          ) : (
          <form className="chatForm" onSubmit={(e) => { e.preventDefault(); answer(input); }}>
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Type your answer here…" />
            <button className="send" type="submit" aria-label="Send answer">Send</button>
          </form>
          ))}
        {done && <div className="chatForm" style={{ flexDirection: "column", gap: 8 }}>
          <a className="submitBtn" style={{ background: "#25d366", textDecoration: "none" }} href={waUrl()} target="_blank" rel="noreferrer">Open WhatsApp and send booking</a>
          <button className="submitBtn" onClick={reset}>Done</button>
        </div>}</div>
      </div>
    </div>,
    document.body
  );
}
