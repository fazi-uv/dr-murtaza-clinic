"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { clinic, clinicSlots, onlineSlots, bookingWhatsAppUrl } from "../lib/clinic";

const questions = [
  { key: "name", en: "Name", text: "ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ ਜੀ। ਡਾ. ਮੁਰਤਜ਼ਾ ਕਲੀਨਿਕ ਕੈਨੇਡਾ ਵਿੱਚ ਜੀ ਆਇਆਂ ਨੂੰ। ਮੈਂ ਤੁਹਾਡੀ ਮੁਲਾਕਾਤ ਬੁੱਕ ਕਰਨ ਵਿੱਚ ਮਦਦ ਕਰਾਂਗਾ। ਤੁਹਾਡਾ ਨਾਂ ਕੀ ਹੈ?" },
  { key: "phone", en: "Phone number", text: "ਧੰਨਵਾਦ ਜੀ। ਤੁਹਾਡਾ ਫ਼ੋਨ ਨੰਬਰ ਕੀ ਹੈ?" },
  { key: "email", en: "Email address", text: "ਤੁਹਾਡਾ ਈਮੇਲ ਪਤਾ ਕੀ ਹੈ?" },
  { key: "concern", en: "Health problem", text: "ਤੁਹਾਨੂੰ ਸਿਹਤ ਦੀ ਕੀ ਤਕਲੀਫ਼ ਹੈ? ਸੌਖੇ ਸ਼ਬਦਾਂ ਵਿੱਚ ਦੱਸੋ ਜੀ।" },
  { key: "pain", en: "Pain", text: "ਕੀ ਤੁਹਾਨੂੰ ਦਰਦ ਹੈ? ਜੇ ਹਾਂ, ਤਾਂ ਦਰਦ ਕਿੱਥੇ ਹੈ? ਜੇ ਦਰਦ ਨਹੀਂ, ਤਾਂ ਲਿਖੋ: ਕੋਈ ਦਰਦ ਨਹੀਂ", quick: ["ਕੋਈ ਦਰਦ ਨਹੀਂ (No pain)"] },
  { key: "duration", en: "How long", text: "ਇਹ ਤਕਲੀਫ਼ ਕਿੰਨੇ ਸਮੇਂ ਤੋਂ ਹੈ?", quick: ["1 ਮਹੀਨੇ ਤੋਂ ਘੱਟ (Less than 1 month)", "1 ਤੋਂ 6 ਮਹੀਨੇ (1 to 6 months)", "6 ਤੋਂ 12 ਮਹੀਨੇ (6 to 12 months)", "1 ਸਾਲ ਤੋਂ ਵੱਧ (More than 1 year)"] },
  { key: "medication", en: "Medicine now", text: "ਕੀ ਤੁਸੀਂ ਹੁਣ ਕੋਈ ਦਵਾਈ ਲੈ ਰਹੇ ਹੋ? ਜੇ ਹਾਂ, ਤਾਂ ਦਵਾਈ ਦਾ ਨਾਂ ਲਿਖੋ। ਜੇ ਨਹੀਂ, ਤਾਂ ਲਿਖੋ: ਕੋਈ ਦਵਾਈ ਨਹੀਂ", quick: ["ਕੋਈ ਦਵਾਈ ਨਹੀਂ (No medicine)"] },
  { key: "preferred", en: "Preferred day", text: "ਤੁਸੀਂ ਕਿਸ ਦਿਨ ਆਉਣਾ ਚਾਹੁੰਦੇ ਹੋ? ਜਿਵੇਂ: ਸੋਮਵਾਰ, ਜਾਂ 20 ਦਸੰਬਰ।" },
  { key: "type", en: "Visit type", text: "ਤੁਸੀਂ ਕਲੀਨਿਕ ਆਉਣਾ ਚਾਹੁੰਦੇ ਹੋ, ਜਾਂ ਔਨਲਾਈਨ ਵੀਡੀਓ ਤੇ ਗੱਲ ਕਰਨਾ ਚਾਹੁੰਦੇ ਹੋ?", quick: ["ਕਲੀਨਿਕ ਆਉਣਾ ਹੈ (Come to clinic)", "ਔਨਲਾਈਨ ਵੀਡੀਓ (Online video)"] },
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
    const text = step < questions.length ? questions[step].text : "ਕਿਰਪਾ ਕਰਕੇ ਹੇਠਾਂ ਦਿੱਤੇ ਸਮਿਆਂ ਵਿੱਚੋਂ ਇੱਕ ਸਮਾਂ ਚੁਣੋ। ਫਿਰ ਵਟਸਐਪ ਤੇ ਪੱਕਾ ਕਰੋ ਵਾਲਾ ਬਟਨ ਦਬਾਓ।";
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "pa-IN"; u.rate = 0.92;
    u.onend = () => { if (mode === "voice" && step < questions.length) setTimeout(() => listenRef.current?.(), 350); };
    window.speechSynthesis.speak(u);
    return () => window.speechSynthesis?.cancel();
  }, [open, step, done, voiceOn, mode]);
  if (!open) return null;

  const showSlots = mode && step >= questions.length && !done;
  const transcript = questions.filter(q => answers[q.key]).map(q => `Assistant (${q.en}): ${q.text}\nPatient: ${answers[q.key]}`).join("\n");
  const waUrl = () => bookingWhatsAppUrl({ ...answers, concern: [answers.concern, answers.pain ? `Pain / ਦਰਦ: ${answers.pain}` : ""].filter(Boolean).join(" | "), slot, transcript });
  const urgent = /chest pain|breath|bleeding|faint|unconscious|suicide|heart attack|stroke|ਛਾਤੀ.*ਦਰਦ|ਸਾਹ.*(ਔਖਾ|ਨਹੀਂ|ਰੁਕ)|ਖੂਨ|ਬੇਹੋਸ਼|ਦਿਲ ਦਾ ਦੌਰਾ/i.test(`${answers.concern || ""} ${answers.pain || ""}`);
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
    if (!SR) { setMicMsg("ਇਸ ਫ਼ੋਨ ਤੇ ਆਵਾਜ਼ ਵਾਲੀ ਸਹੂਲਤ ਨਹੀਂ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ ਹੇਠਾਂ ਜਵਾਬ ਲਿਖੋ ਜੀ।"); return; }
    window.speechSynthesis?.cancel(); // assistant voice must not block/confuse the mic
    setMicMsg("");
    // Ask mic permission first (clear prompt); release stream, recognition opens its own.
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((t) => t.stop());
    } catch {
      setMicMsg("ਮਾਈਕ ਬੰਦ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ ਇਸ ਵੈੱਬਸਾਈਟ ਲਈ ਮਾਈਕ ਦੀ ਇਜਾਜ਼ਤ ਦਿਓ, ਫਿਰ ਮਾਈਕ ਦੁਬਾਰਾ ਦਬਾਓ। ਜਾਂ ਹੇਠਾਂ ਜਵਾਬ ਲਿਖੋ ਜੀ।");
      return;
    }
    const rec = new SR();
    recRef.current = rec; heardRef.current = ""; sentRef.current = false;
    rec.lang = "pa-IN"; rec.interimResults = true; rec.continuous = true; rec.maxAlternatives = 1;
    let silenceTimer = null, noSpeechTimer = null;
    const finish = () => {
      clearTimeout(silenceTimer); clearTimeout(noSpeechTimer);
      const t = heardRef.current.trim();
      setListening(false);
      if (t && !sentRef.current) { sentRef.current = true; setMicMsg(""); answer(t); }
      else if (!t) setMicMsg("ਮੈਨੂੰ ਤੁਹਾਡੀ ਆਵਾਜ਼ ਨਹੀਂ ਸੁਣੀ। ਮਾਈਕ ਦਬਾ ਕੇ ਫ਼ੋਨ ਦੇ ਨੇੜੇ ਬੋਲੋ, ਜਾਂ ਹੇਠਾਂ ਲਿਖੋ ਜੀ।");
    };
    rec.onstart = () => { setListening(true); setMicMsg("ਸੁਣ ਰਿਹਾ ਹਾਂ… ਹੁਣ ਬੋਲੋ ਜੀ।"); noSpeechTimer = setTimeout(() => { if (!heardRef.current.trim()) { try { rec.stop(); } catch {} } }, 8000); };
    rec.onresult = (e) => {
      let finalText = "", interim = "";
      for (let i = 0; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) finalText += r[0].transcript + " "; else interim += r[0].transcript;
      }
      heardRef.current = (finalText + interim).trim();
      if (heardRef.current) { setInput(heardRef.current); setMicMsg("ਸੁਣ ਰਿਹਾ ਹਾਂ… " + heardRef.current); }
      clearTimeout(silenceTimer);
      if (heardRef.current) silenceTimer = setTimeout(() => { try { rec.stop(); } catch {} }, 1800); // bolna chhode/pause ho to auto-send
    };
    rec.onerror = (e) => {
      clearTimeout(silenceTimer); clearTimeout(noSpeechTimer); setListening(false);
      if (e.error === "not-allowed" || e.error === "service-not-allowed") setMicMsg("ਮਾਈਕ ਬੰਦ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ ਇਸ ਵੈੱਬਸਾਈਟ ਲਈ ਮਾਈਕ ਦੀ ਇਜਾਜ਼ਤ ਦਿਓ, ਫਿਰ ਮਾਈਕ ਦੁਬਾਰਾ ਦਬਾਓ। ਜਾਂ ਹੇਠਾਂ ਲਿਖੋ ਜੀ।");
      else if (e.error === "no-speech") setMicMsg("ਮੈਨੂੰ ਤੁਹਾਡੀ ਆਵਾਜ਼ ਨਹੀਂ ਸੁਣੀ। ਮਾਈਕ ਦਬਾ ਕੇ ਫ਼ੋਨ ਦੇ ਨੇੜੇ ਬੋਲੋ, ਜਾਂ ਹੇਠਾਂ ਲਿਖੋ ਜੀ।");
      else if (e.error === "language-not-supported") { rec.lang = "en-CA"; try { rec.start(); } catch { setMicMsg("ਆਵਾਜ਼ ਵਿੱਚ ਮੁਸ਼ਕਲ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ ਹੇਠਾਂ ਜਵਾਬ ਲਿਖੋ ਜੀ।"); } }
      else if (e.error !== "aborted") setMicMsg("ਆਵਾਜ਼ ਵਿੱਚ ਮੁਸ਼ਕਲ ਹੈ। ਮਾਈਕ ਦੁਬਾਰਾ ਦਬਾਓ, ਜਾਂ ਹੇਠਾਂ ਲਿਖੋ ਜੀ।");
    };
    rec.onend = finish;
    try { rec.start(); } catch { setListening(false); setMicMsg("ਆਵਾਜ਼ ਸ਼ੁਰੂ ਨਹੀਂ ਹੋਈ। ਮਾਈਕ ਦੁਬਾਰਾ ਦਬਾਓ, ਜਾਂ ਹੇਠਾਂ ਲਿਖੋ ਜੀ।"); }
  }
  listenRef.current = listen;
  function reset() { window.speechSynthesis?.cancel(); setMode(null); setStep(0); setAnswers({}); setInput(""); setSlot(""); setDone(false); onClose(); }

  const currentQ = !mode ? "ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ ਜੀ। ਡਾ. ਮੁਰਤਜ਼ਾ ਕਲੀਨਿਕ ਕੈਨੇਡਾ ਵਿੱਚ ਜੀ ਆਇਆਂ ਨੂੰ। ਤੁਸੀਂ ਲਿਖ ਕੇ ਗੱਲ ਕਰਨਾ ਚਾਹੁੰਦੇ ਹੋ ਜਾਂ ਬੋਲ ਕੇ?" : !done && step < questions.length ? questions[step].text : showSlots ? "ਧੰਨਵਾਦ ਜੀ। ਹੁਣ ਮੈਂ ਤੁਹਾਡੀ ਜਾਣਕਾਰੀ ਡਾਕਟਰ ਸਾਹਿਬ ਨੂੰ ਭੇਜਾਂਗਾ। ਕਿਰਪਾ ਕਰਕੇ ਹੇਠਾਂ ਸਮਾਂ ਚੁਣੋ, ਫਿਰ ਵਟਸਐਪ ਤੇ ਪੱਕਾ ਕਰੋ।" : "";
  return createPortal(
    <div className="chatOverlay" ref={overlayRef} role="dialog" aria-modal="true" aria-label="Book consultation" style={vp ? { height: `${vp.height}px`, maxHeight: `${vp.height}px`, top: `${vp.top}px`, bottom: "auto" } : undefined}>
      <div className="chat glass">
        <div className="chatHead">
          <img src="/dr-murtaza-portrait.jpg" alt="Dr. Murtaza" />
          <div><b>ਮੁਲਾਕਾਤ ਬੁੱਕ ਕਰੋ</b><br /><small>ਬੋਲੋ ਜਾਂ ਲਿਖੋ · ਸੌਖੀ ਪੰਜਾਬੀ</small></div>
          <button onClick={reset} aria-label="Close">✕</button>
        </div>
        <div className="progressWrap">ਸਵਾਲ {Math.min(step+1,questions.length)} / {questions.length}<div className="progress"><i style={{ width: `${Math.min(100, (step / questions.length) * 100)}%` }} /></div></div>
        {currentQ && <div className="currentQ" aria-live="polite">{currentQ}</div>}

        {!mode && (
          <div className="slots glassSoft">
            <h3>ਤੁਸੀਂ ਕਿਵੇਂ ਗੱਲ ਕਰਨਾ ਚਾਹੁੰਦੇ ਹੋ?</h3>
            <p>ਸੌਖੀ ਪੰਜਾਬੀ ਵਿੱਚ ਮੈਂ ਛੋਟੇ-ਛੋਟੇ ਸਵਾਲ ਪੁੱਛਾਂਗਾ। ਫਿਰ ਤੁਹਾਡੀ ਜਾਣਕਾਰੀ ਡਾਕਟਰ ਸਾਹਿਬ ਨੂੰ ਭੇਜਾਂਗਾ।</p>
            <div className="slotGrid">
              <button className="slotBox" onClick={() => { setMode("text"); setVoiceOn(false); }}>💬 ਲਿਖ ਕੇ ਗੱਲ<br /><small>ਮੈਂ ਲਿਖਾਂਗਾ</small></button>
              <button className="slotBox" onClick={() => { setMode("voice"); setVoiceOn(true); }}>🎤 ਬੋਲ ਕੇ ਗੱਲ<br /><small>ਮੈਂ ਬੋਲਾਂਗਾ</small></button>
            </div>
            <p><small>ਮੈਂ ਡਾਕਟਰੀ ਸਲਾਹ ਨਹੀਂ ਦੇ ਸਕਦਾ। ਮੈਂ ਸਿਰਫ਼ ਡਾਕਟਰ ਸਾਹਿਬ ਲਈ ਤੁਹਾਡੀ ਜਾਣਕਾਰੀ ਲੈਂਦਾ ਹਾਂ। ਜੇ ਬਹੁਤ ਜ਼ਰੂਰੀ ਹਾਲਤ ਹੈ, ਤਾਂ ਹੁਣੇ 911 ਤੇ ਫ਼ੋਨ ਕਰੋ ਜਾਂ ਨੇੜਲੇ ਹਸਪਤਾਲ ਜਾਓ।</small></p>
          </div>
        )}
        {urgent && mode && (
          <div className="slots glassSoft" role="alert" style={{ borderColor: "#dc2626" }}>
            <h3>⚠ ਇਹ ਜ਼ਰੂਰੀ ਹਾਲਤ ਹੋ ਸਕਦੀ ਹੈ</h3>
            <p>ਜੇ ਛਾਤੀ ਵਿੱਚ ਦਰਦ ਹੈ, ਸਾਹ ਲੈਣਾ ਔਖਾ ਹੈ, ਬਹੁਤ ਖੂਨ ਵਗ ਰਿਹਾ ਹੈ, ਜਾਂ ਚੱਕਰ ਆ ਰਹੇ ਹਨ, ਤਾਂ ਹੁਣੇ <a href="tel:911">911</a> ਤੇ ਫ਼ੋਨ ਕਰੋ ਜਾਂ ਨੇੜਲੇ ਹਸਪਤਾਲ ਜਾਓ। ਇਸ ਬੁਕਿੰਗ ਦੀ ਉਡੀਕ ਨਾ ਕਰੋ।</p>
          </div>
        )}
        {showSlots && (
          <div className="slots glassSoft">
            <h3>ਸਮਾਂ ਚੁਣੋ — {(answers.type||"ਕਲੀਨਿਕ")}</h3><p>ਹਰ ਮੁਲਾਕਾਤ 30 ਮਿੰਟ ਦੀ ਹੈ। ਇੱਕ ਸਮਾਂ ਚੁਣੋ ਜੀ।</p>
            <div className="slotGrid">
              {slots.map((s) => <button key={s} className={`slotBox ${slot === s ? "sel" : ""}`} onClick={() => setSlot(s)}>{s}</button>)}
            </div>
            <p><small>ਹਰ ਮੁਲਾਕਾਤ 30 ਮਿੰਟ ਦੀ ਹੈ, ਉਸ ਤੋਂ ਬਾਅਦ 15 ਮਿੰਟ ਦਾ ਵਕਫ਼ਾ ਹੈ। ਕਲੀਨਿਕ ਤੁਹਾਡਾ ਚੁਣਿਆ ਸਮਾਂ ਪੱਕਾ ਕਰੇਗਾ।</small></p>
            <button className="submitBtn" disabled={!slot || sending} onClick={confirm}>{sending ? "ਵਟਸਐਪ ਖੁੱਲ੍ਹ ਰਿਹਾ ਹੈ…" : slot ? `${slot} ਵਟਸਐਪ ਤੇ ਪੱਕਾ ਕਰੋ` : "ਪਹਿਲਾਂ ਸਮਾਂ ਚੁਣੋ"}</button>
          </div>
        )}

        <div className="msgs" ref={msgsRef}>
          {mode && questions.slice(0, Math.min(step + 1, questions.length)).map((q, i) => (
            <div key={q.key} style={{ display: "contents" }}>
              <div className="msg bot">{i < questions.length ? `ਸਵਾਲ ${Math.min(i + 1, questions.length)} / ${questions.length}\n${q.text}` : q.text}</div>
              {answers[q.key] && <div className="msg user">{answers[q.key]}</div>}
            </div>
          ))}
          {showSlots && <div className="msg bot">ਧੰਨਵਾਦ ਜੀ। ਕਿਰਪਾ ਕਰਕੇ ਉੱਪਰ ਦਿੱਤੇ ਸਮਿਆਂ ਵਿੱਚੋਂ ਇੱਕ ਸਮਾਂ ਚੁਣੋ।</div>}
          <div aria-hidden="true" style={{ flex: "0 0 8px" }} />
          {done && <div className="msg bot">{`ਧੰਨਵਾਦ ਜੀ, ${answers.name || ""}।

ਅਸੀਂ ਤੁਹਾਡੇ ਲਈ ਵਟਸਐਪ ਖੋਲ੍ਹ ਦਿੱਤਾ ਹੈ। ਤੁਹਾਡੀ ਬੁਕਿੰਗ ਦੀ ਜਾਣਕਾਰੀ ਤੇ ਸਾਡੀ ਸਾਰੀ ਗੱਲਬਾਤ ਉੱਥੇ ਲਿਖੀ ਹੋਈ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ ਵਟਸਐਪ ਵਿੱਚ Send ਦਬਾਓ। ਕਲੀਨਿਕ ਜਵਾਬ ਦੇ ਕੇ ਤੁਹਾਡਾ ਸਮਾਂ ਪੱਕਾ ਕਰੇਗਾ: ${slot} (${answers.type || ""}, ${answers.preferred || ""})।

ਜੇ ਵਟਸਐਪ ਨਹੀਂ ਖੁੱਲ੍ਹਿਆ, ਤਾਂ ਹੇਠਾਂ ਹਰਾ ਬਟਨ ਦਬਾਓ। ਤੁਸੀਂ ${clinic.phone} ਤੇ ਫ਼ੋਨ ਵੀ ਕਰ ਸਕਦੇ ਹੋ।`}</div>}
        </div>

        <div className="chatFoot glassSoft">{mode && !showSlots && !done && questions[step]?.quick && (
          <div className="quick">{questions[step].quick.map((q) => <button key={q} onClick={() => answer(q)}>{q}</button>)}</div>
        )}
        {micMsg && mode && !done && <div role="status" style={{margin:"8px 4px",padding:"10px 12px",borderRadius:12,background:listening?"rgba(220,38,38,.18)":"rgba(250,204,21,.16)",color:"#fff",fontWeight:700,fontSize:14}}>{listening?"🔴 ":""}{micMsg}</div>}
        {mode && !showSlots && !done && (
          mode === "voice" ? (
          <div className="chatForm voiceForm" data-mic-icon="only">
            <input value={input} readOnly placeholder={listening ? "ਸੁਣ ਰਿਹਾ ਹਾਂ… ਹੁਣ ਬੋਲੋ" : "ਮਾਈਕ ਦਬਾਓ ਤੇ ਬੋਲੋ…"} aria-label="ਤੁਹਾਡਾ ਬੋਲਿਆ ਜਵਾਬ" />
            <button className={`micBtn${listening ? " listening" : ""}`} type="button" onClick={listen} aria-label={listening ? "ਰੋਕੋ ਤੇ ਭੇਜੋ" : "ਦਬਾਓ ਤੇ ਬੋਲੋ"} title={listening ? "ਰੋਕੋ ਤੇ ਭੇਜੋ" : "ਦਬਾਓ ਤੇ ਬੋਲੋ"}>
              <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="9" y="2" width="6" height="12" rx="3" fill="currentColor" stroke="none"/><path d="M5 10a7 7 0 0 0 14 0"/><path d="M12 19v3"/></svg>
            </button>
          </div>
          ) : (
          <form className="chatForm" onSubmit={(e) => { e.preventDefault(); answer(input); }}>
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="ਇੱਥੇ ਆਪਣਾ ਜਵਾਬ ਲਿਖੋ…" />
            <button className="send" type="submit" aria-label="ਜਵਾਬ ਭੇਜੋ">ਭੇਜੋ</button>
          </form>
          ))}
        {done && <div className="chatForm" style={{ flexDirection: "column", gap: 8 }}>
          <a className="submitBtn" style={{ background: "#25d366", textDecoration: "none" }} href={waUrl()} target="_blank" rel="noreferrer">ਵਟਸਐਪ ਖੋਲ੍ਹੋ ਤੇ ਬੁਕਿੰਗ ਭੇਜੋ</a>
          <button className="submitBtn" onClick={reset}>ਹੋ ਗਿਆ</button>
        </div>}</div>
      </div>
    </div>,
    document.body
  );
}
