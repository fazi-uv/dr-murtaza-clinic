"use client";
import { useEffect, useRef, useState } from "react";

// Proper glassmorphism matching the site theme (navy glass vars in globals.css).
const glass = {
  background: "var(--glass)",
  border: "1px solid var(--stroke)",
  backdropFilter: "blur(18px) saturate(170%)",
  WebkitBackdropFilter: "blur(18px) saturate(170%)",
  boxShadow: "inset 0 1px 0 rgba(255,255,255,.14), 0 24px 55px rgba(0,0,0,.35)",
};
const glassSoft = { ...glass, background: "var(--glass-soft)" };
const box = { ...glass, borderRadius: 28, padding: 22, margin: "16px auto", maxWidth: 640, color: "var(--ink)" };
const primary = { background: "linear-gradient(145deg, rgba(47,111,208,.85), rgba(18,58,107,.85))", color: "#fff", border: "1px solid rgba(147,197,253,.45)", backdropFilter: "blur(14px) saturate(170%)", WebkitBackdropFilter: "blur(14px) saturate(170%)", boxShadow: "inset 0 1px 0 rgba(255,255,255,.25), 0 14px 34px rgba(0,0,0,.35)", borderRadius: 999, padding: "16px 26px", fontSize: 18, fontWeight: 800, cursor: "pointer", width: "100%" };
const secondary = { ...glassSoft, color: "var(--sky)", borderRadius: 999, padding: "13px 20px", fontSize: 16, fontWeight: 700, cursor: "pointer", width: "100%" };
const input = { ...glassSoft, color: "var(--ink)", width: "100%", boxSizing: "border-box", padding: 13, borderRadius: 16, fontSize: 16, margin: "8px 0", outline: "none" };

// Listening languages the user can choose. Voice speaks in the chosen
// language; the result is translated (Gemini on the server when its key is
// set, otherwise a free browser translation, otherwise localised headings).
const LANGUAGES = [
  { code: "en-US", short: "en", label: "English" },
  { code: "ur-PK", short: "ur", label: "اردو (Urdu)" },
  { code: "hi-IN", short: "hi", label: "हिन्दी (Hindi)" },
  { code: "pa-IN", short: "pa", label: "ਪੰਜਾਬੀ (Punjabi)" },
  { code: "zh-CN", short: "zh", label: "中文 (Chinese)" },
];
const TEMPLATES = {
  en: { intro: (n) => `This is ${n}.`, benefits: "Benefits and uses:", how: "When and how it is generally used:", side: "Possible side effects:", warnings: "Warnings:", disclaimer: "This is general information only, not medical advice. Confirm with Dr. Murtaza, your doctor, or a pharmacist before taking any medicine." },
  ur: { intro: (n) => `یہ ${n} ہے۔`, benefits: "فوائد اور استعمال:", how: "عام طور پر کب اور کیسے استعمال ہوتی ہے:", side: "ممکنہ مضر اثرات:", warnings: "احتیاط:", disclaimer: "یہ صرف عمومی معلومات ہے، طبی مشورہ نہیں ہے۔ کوئی بھی دوا لینے سے پہلے ڈاکٹر مرتضیٰ، اپنے ڈاکٹر یا فارماسسٹ سے ضرور تصدیق کریں۔" },
  hi: { intro: (n) => `यह ${n} है।`, benefits: "फायदे और उपयोग:", how: "आम तौर पर कब और कैसे इस्तेमाल होती है:", side: "संभव दुष्प्रभाव:", warnings: "चेतावनी:", disclaimer: "यह केवल सामान्य जानकारी है, चिकित्सा सलाह नहीं है। कोई भी दवा लेने से पहले डॉक्टर मुर्तज़ा, अपने डॉक्टर या फार्मासिस्ट से ज़रूर पुष्टि करें।" },
  pa: { intro: (n) => `ਇਹ ${n} ਹੈ।`, benefits: "ਫਾਇਦੇ ਅਤੇ ਵਰਤੋਂ:", how: "ਆਮ ਤੌਰ 'ਤੇ ਕਦੋਂ ਅਤੇ ਕਿਵੇਂ ਵਰਤੀ ਜਾਂਦੀ ਹੈ:", side: "ਸੰਭਾਵੀ ਮਾੜੇ ਪ੍ਰਭਾਵ:", warnings: "ਚੇਤਾਵਨੀ:", disclaimer: "ਇਹ ਸਿਰਫ਼ ਆਮ ਜਾਣਕਾਰੀ ਹੈ, ਡਾਕਟਰੀ ਸਲਾਹ ਨਹੀਂ ਹੈ। ਕੋਈ ਵੀ ਦਵਾਈ ਲੈਣ ਤੋਂ ਪਹਿਲਾਂ ਡਾਕਟਰ ਮੁਰਤਜ਼ਾ, ਆਪਣੇ ਡਾਕਟਰ ਜਾਂ ਫਾਰਮਾਸਿਸਟ ਤੋਂ ਜ਼ਰੂਰ ਪੁਸ਼ਟੀ ਕਰੋ।" },
  zh: { intro: (n) => `这是 ${n}。`, benefits: "功效和用途：", how: "一般何时以及如何使用：", side: "可能的副作用：", warnings: "警告：", disclaimer: "这只是一般信息，不是医疗建议。服用任何药物之前，请务必向穆尔塔扎医生、您的医生或药剂师确认。" },
};

function resultVoice(r) {
  if (!r) return "";
  if (r.voiceText) return r.voiceText;
  return [r.name && `This is ${r.name}.`,
    (r.benefits || r.generalUse) && `Benefits and uses: ${r.benefits || r.generalUse}`,
    r.howUsed && `When and how it is generally used: ${r.howUsed}`,
    r.sideEffects && `Possible side effects: ${r.sideEffects}`,
    r.warnings && `Warnings: ${r.warnings}`,
    r.disclaimer].filter(Boolean).join(" ");
}

function pickMaleVoice(langCode) {
  const voices = window.speechSynthesis.getVoices() || [];
  const prefix = String(langCode || "en-US").split("-")[0].toLowerCase();
  const en = voices.filter((v) => new RegExp(`^${prefix}([-_]|$)`, "i").test(v.lang || ""));
  const maleNames = /(male|david|daniel|george|james|ryan|christopher|eric|guy|alex|fred|thomas|arthur|brian|matthew|justin|joey|kevin|aaron|nathan|oliver|liam|noah|william|henry|charles|michael|john|paul|mark|steven|andrew|joshua|adam|sam|ben|tom|jack|harry|leo|oscar|alfie|charlie)/i;
  const femaleNames = /(female|zira|samantha|karen|moira|fiona|veena|serena|allison|ava|susan|catherine|joanna|salli|kendra|kimberly|amy|emma|aria|jenny|michelle|ana|zira|hazel|heather|lucy|kate|emily|olivia|sophie|isabella|mia|evelyn|abigail|ella|grace|chloe|victoria|riley|aria|lily|aubrey|zoey|penelope|hannah|nora|camila)/i;
  return (
    en.find((v) => maleNames.test(v.name) && !femaleNames.test(v.name)) ||
    en.find((v) => /google uk english male/i.test(v.name)) ||
    en.find((v) => !femaleNames.test(v.name)) ||
    en[0] ||
    null // no voice for this language on the device: let the browser choose by u.lang
  );
}

function speak(text, langCode) {
  if (!text || typeof window === "undefined" || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  // Chunk into sentences so long results are spoken calmly, not rushed.
  // Includes Urdu/Hindi/Punjabi/Chinese sentence enders.
  const chunks = String(text)
    .replace(/\s+/g, " ")
    .match(/[^.!?۔।॥。！？]+[.!?۔।॥。！？]+["']?|[^.!?۔।॥。！？]+$/g)
    ?.map((s) => s.trim())
    .filter(Boolean) || [String(text)];
  const voice = pickMaleVoice(langCode);
  chunks.forEach((chunk) => {
    const u = new SpeechSynthesisUtterance(chunk);
    u.lang = langCode || (voice && voice.lang) || "en-US";
    if (voice) u.voice = voice;
    u.rate = 0.85; // slower, soft delivery
    u.pitch = 0.85; // lower, male-leaning pitch
    u.volume = 0.95;
    window.speechSynthesis.speak(u);
  });
}

// Free browser-side translation fallback (no key): Google Translate web
// endpoint first, then MyMemory. Chunked into sentences.
async function browserTranslate(text, short) {
  const tl = short === "zh" ? "zh-CN" : short;
  const sentences = String(text).match(/[^.!?]+[.!?]+["']?|[^.!?]+$/g) || [text];
  const chunks = [];
  let cur = "";
  for (const s of sentences) {
    if ((cur + " " + s).length > 800 && cur) { chunks.push(cur.trim()); cur = s; }
    else cur += " " + s;
  }
  if (cur.trim()) chunks.push(cur.trim());
  const out = [];
  for (const chunk of chunks.slice(0, 6)) {
    let translated = "";
    try {
      const res = await fetch(
        `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${encodeURIComponent(tl)}&dt=t&q=${encodeURIComponent(chunk)}`
      );
      if (res.ok) {
        const data = await res.json();
        translated = (data?.[0] || []).map((part) => part?.[0] || "").join("").trim();
      }
    } catch { /* try MyMemory below */ }
    if (!translated) {
      const res = await fetch(
        `https://api.mymemory.translated.net/get?q=${encodeURIComponent(chunk.slice(0, 420))}&langpair=${encodeURIComponent("en|" + short)}`
      );
      if (!res.ok) throw new Error("translate failed");
      const data = await res.json();
      const t = data?.responseData?.translatedText;
      if (!t || /MYMEMORY WARNING|INVALID|QUERY LENGTH/i.test(t)) throw new Error("translate failed");
      translated = t;
    }
    out.push(translated);
  }
  return out.join(" ");
}

// Build the spoken text in the chosen language: Gemini translation on the
// server when configured, else free browser translation, else localised
// headings + disclaimer around the English label text.
async function voiceTextInLanguage(result, lang) {
  const english = resultVoice(result);
  if (!lang || lang.short === "en") return english;
  try {
    const res = await fetch("/api/medicine-translate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: english, language: lang.short }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data.configured && data.translated) return data.translated;
  } catch { /* fall through to browser translation */ }
  try {
    return await browserTranslate(english, lang.short);
  } catch { /* fall through to localised template */ }
  const t = TEMPLATES[lang.short] || TEMPLATES.en;
  return [
    result.name && t.intro(result.name),
    (result.benefits || result.generalUse) && `${t.benefits} ${result.benefits || result.generalUse}`,
    result.howUsed && `${t.how} ${result.howUsed}`,
    result.sideEffects && `${t.side} ${result.sideEffects}`,
    result.warnings && `${t.warnings} ${result.warnings}`,
    t.disclaimer,
  ].filter(Boolean).join(" ");
}

async function fileToResizedBase64(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = reject;
      i.src = url;
    });
    const scale = Math.min(1, 1280 / Math.max(img.width, img.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(img.width * scale));
    canvas.height = Math.max(1, Math.round(img.height * scale));
    canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
    return { dataUrl: canvas.toDataURL("image/jpeg", 0.85), blob: await new Promise((r) => canvas.toBlob(r, "image/jpeg", 0.85)) };
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function ocrImage(blob) {
  if (!window.Tesseract) {
    await new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = "https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js";
      s.onload = resolve;
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }
  const { data } = await window.Tesseract.recognize(blob, "eng");
  return (data && data.text ? data.text : "").trim();
}

export default function MedicineScanner() {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const fileRef = useRef(null);
  const [cameraOn, setCameraOn] = useState(false);
  const [photo, setPhoto] = useState("");
  const [busy, setBusy] = useState("");
  const [result, setResult] = useState(null);
  const [ocrText, setOcrText] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [langCode, setLangCode] = useState("en-US");
  const [spokenText, setSpokenText] = useState("");
  const lang = LANGUAGES.find((l) => l.code === langCode) || LANGUAGES[0];

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("medicine-scanner-lang");
      if (saved && LANGUAGES.some((l) => l.code === saved)) setLangCode(saved);
    } catch { /* ignore */ }
    // Warm up the voice list so a male voice for the language can be picked.
    if ("speechSynthesis" in window) window.speechSynthesis.getVoices();
  }, []);

  async function speakResult(r, chosenLang) {
    const useLang = chosenLang || lang;
    if (useLang.short !== "en") setBusy("Translating into " + useLang.label + "…");
    try {
      const text = await voiceTextInLanguage(r, useLang);
      setSpokenText(text);
      speak(text, useLang.code);
    } finally { setBusy(""); }
  }

  function changeLanguage(code) {
    setLangCode(code);
    try { window.localStorage.setItem("medicine-scanner-lang", code); } catch { /* ignore */ }
    const chosen = LANGUAGES.find((l) => l.code === code) || LANGUAGES[0];
    if (result) speakResult(result, chosen);
  }

  function stopCamera() {
    if (streamRef.current) streamRef.current.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraOn(false);
  }
  useEffect(() => () => { stopCamera(); if ("speechSynthesis" in window) window.speechSynthesis.cancel(); }, []);

  async function startCamera() {
    setError(""); setResult(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
      streamRef.current = stream;
      setCameraOn(true);
      requestAnimationFrame(() => { if (videoRef.current) { videoRef.current.srcObject = stream; videoRef.current.play(); } });
    } catch {
      // Camera permission denied / unavailable: fall back to the phone camera picker.
      if (fileRef.current) fileRef.current.click();
    }
  }

  async function capture() {
    const v = videoRef.current;
    if (!v || !v.videoWidth) return;
    const canvas = document.createElement("canvas");
    const scale = Math.min(1, 1280 / Math.max(v.videoWidth, v.videoHeight));
    canvas.width = Math.round(v.videoWidth * scale);
    canvas.height = Math.round(v.videoHeight * scale);
    canvas.getContext("2d").drawImage(v, 0, 0, canvas.width, canvas.height);
    stopCamera();
    const blob = await new Promise((r) => canvas.toBlob(r, "image/jpeg", 0.85));
    await analyse(canvas.toDataURL("image/jpeg", 0.85), blob);
  }

  async function onFile(e) {
    const file = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!file) return;
    stopCamera();
    try {
      const { dataUrl, blob } = await fileToResizedBase64(file);
      await analyse(dataUrl, blob);
    } catch { setError("That photo could not be read. Please try another clear photo of the medicine label."); }
  }

  async function analyse(dataUrl, blob) {
    setPhoto(dataUrl); setResult(null); setOcrText(""); setError("");
    setBusy("Reading the medicine label…");
    try {
      const res = await fetch("/api/medicine-scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64: dataUrl.split(",")[1], mimeType: "image/jpeg" }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.configured && data.result) {
        setResult(data.result);
        await speakResult(data.result);
        return;
      }
      if (data.configured) throw new Error(data.error || "scan failed");
      // No Gemini key on the server yet: OCR the label in the browser instead.
      setBusy("AI photo identification is not connected yet — reading the label text (OCR)…");
      const text = await ocrImage(blob);
      setOcrText(text);
      const firstLine = text.split("\n").map((l) => l.trim()).filter((l) => /[A-Za-z]{3,}/.test(l))[0] || "";
      setName(firstLine.replace(/[^A-Za-z0-9 .'-]/g, "").slice(0, 60));
      if (!text) setError("No text could be read from that photo. Take a closer, brighter photo of the label, or type the medicine name below.");
    } catch {
      setError("The label could not be read this time. Please retake a clear, close photo, or type the medicine name below.");
    } finally { setBusy(""); }
  }

  async function lookup() {
    if (!name.trim()) return;
    setBusy("Looking up general information…"); setError(""); setResult(null);
    try {
      const res = await fetch("/api/medicine-lookup?name=" + encodeURIComponent(name.trim()));
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.result) throw new Error("not found");
      setResult(data.result);
      await speakResult(data.result);
    } catch {
      setError("No general information was found for that name. Check the spelling on the label, or ask the clinic or a pharmacist — do not guess.");
    } finally { setBusy(""); }
  }

  return (
    <section style={box} aria-label="AI Medicine Scanner">
      <p style={{ marginTop: 0, fontSize: 17, lineHeight: 1.55 }}>
        Tap <b>Scan Medicine</b>, take a clear photo of the medicine label, and hear its benefits and uses, when and how it is generally used, possible side effects, and warnings.
      </p>

      <div style={{ ...glassSoft, borderRadius: 20, padding: 14, margin: "0 0 14px" }}>
        <label htmlFor="listen-lang" style={{ fontWeight: 800, display: "block", marginBottom: 8 }}>
          🔊 Listen in which language? / کس زبان میں سنیں؟
        </label>
        <select
          id="listen-lang"
          value={langCode}
          onChange={(e) => changeLanguage(e.target.value)}
          style={{ ...input, margin: 0, fontWeight: 700, cursor: "pointer" }}
          aria-label="Listening language"
        >
          {LANGUAGES.map((l) => (
            <option key={l.code} value={l.code} style={{ color: "#0b1f3a" }}>{l.label}</option>
          ))}
        </select>
      </div>

      <input ref={fileRef} type="file" accept="image/*" capture="environment" hidden onChange={onFile} />
      {!cameraOn && <button type="button" style={primary} onClick={startCamera}>📷 Scan Medicine</button>}
      {cameraOn && (
        <div>
          <video ref={videoRef} playsInline muted style={{ width: "100%", borderRadius: 20, background: "rgba(0,0,0,.55)", border: "1px solid var(--stroke)", boxShadow: "0 18px 40px rgba(0,0,0,.35)" }} />
          <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
            <button type="button" style={primary} onClick={capture}>Take Photo</button>
            <button type="button" style={secondary} onClick={stopCamera}>Cancel</button>
          </div>
        </div>
      )}
      {!cameraOn && (
        <button type="button" style={{ ...secondary, marginTop: 10 }} onClick={() => fileRef.current && fileRef.current.click()}>
          Upload a Photo Instead
        </button>
      )}

      {photo && !cameraOn && (
        <div style={{ position: "relative", marginTop: 16 }}>
          <img src={photo} alt="Your medicine photo" style={{ width: "100%", display: "block", borderRadius: 20, border: "1px solid var(--stroke)", boxShadow: "0 18px 40px rgba(0,0,0,.35)" }} />
          <button
            type="button"
            aria-label="Remove photo and upload another image"
            title="Remove photo"
            onClick={() => {
              setPhoto(""); setResult(null); setOcrText(""); setName(""); setError(""); setSpokenText("");
              if ("speechSynthesis" in window) window.speechSynthesis.cancel();
            }}
            style={{ position: "absolute", top: 10, right: 10, width: 40, height: 40, borderRadius: "50%", border: "1px solid rgba(255,255,255,.55)", background: "rgba(10,25,47,.72)", backdropFilter: "blur(14px) saturate(170%)", WebkitBackdropFilter: "blur(14px) saturate(170%)", boxShadow: "inset 0 1px 0 rgba(255,255,255,.25), 0 10px 24px rgba(0,0,0,.4)", color: "#fff", fontSize: 20, fontWeight: 800, lineHeight: 1, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}
          >
            ✕
          </button>
        </div>
      )}
      {busy && <p role="status" style={{ fontWeight: 700 }}>{busy}</p>}
      {error && <p role="alert" style={{ color: "#fca5a5", fontWeight: 600 }}>{error}</p>}

      {ocrText && (
        <div style={{ marginTop: 14 }}>
          <label htmlFor="med-name" style={{ fontWeight: 800 }}>Name read from the label — check / correct it:</label>
          <input id="med-name" value={name} onChange={(e) => setName(e.target.value)}
            style={input} />
          <button type="button" style={primary} onClick={lookup} disabled={!!busy}>What Is It For? 🔊</button>
          <details style={{ marginTop: 10 }}><summary>Text read from photo (OCR)</summary><pre style={{ whiteSpace: "pre-wrap" }}>{ocrText}</pre></details>
        </div>
      )}
      {!ocrText && !result && !busy && (
        <div style={{ marginTop: 14 }}>
          <label htmlFor="med-name2" style={{ fontWeight: 800 }}>Or type the medicine name:</label>
          <input id="med-name2" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. paracetamol"
            style={input} />
          <button type="button" style={secondary} onClick={lookup} disabled={!!busy || !name.trim()}>What Is It For? 🔊</button>
        </div>
      )}

      {result && (
        <article style={{ ...glassSoft, marginTop: 18, borderRadius: 22, padding: 18 }} aria-live="polite">
          <h2 style={{ margin: "0 0 6px" }}>{result.name || "Medicine"}</h2>
          {result.generic && <p style={{ margin: "0 0 8px" }}><b>Generic / ingredient:</b> {result.generic}</p>}
          {(result.benefits || result.generalUse) && <p style={{ lineHeight: 1.6 }}><b>Benefits / uses:</b> {result.benefits || result.generalUse}</p>}
          {result.howUsed && <p style={{ lineHeight: 1.6 }}><b>When / how generally used:</b> {result.howUsed}</p>}
          {result.sideEffects && <p style={{ lineHeight: 1.6 }}><b>Possible side effects:</b> {result.sideEffects}</p>}
          {result.warnings && <p style={{ lineHeight: 1.6 }}><b>Warnings:</b> {result.warnings}</p>}
          {result.disclaimer && <p style={{ lineHeight: 1.6, fontSize: 14 }}><b>Disclaimer:</b> {result.disclaimer}</p>}
          {result.source && <p style={{ fontSize: 13, opacity: 0.75 }}>Source: {result.source}</p>}
          {spokenText && lang.short !== "en" && (
            <p dir={lang.short === "ur" ? "rtl" : "ltr"} style={{ lineHeight: 1.7, fontSize: 15, ...glassSoft, borderRadius: 16, padding: 12 }}>
              <b>🔊 {lang.label}:</b> {spokenText}
            </p>
          )}
          <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
            <button type="button" style={primary} onClick={() => speakResult(result)}>🔊 Listen Again</button>
            <button type="button" style={secondary} onClick={() => "speechSynthesis" in window && window.speechSynthesis.cancel()}>Stop Voice</button>
          </div>
        </article>
      )}

      <p style={{ marginTop: 18, fontSize: 14, lineHeight: 1.55, background: "linear-gradient(145deg, rgba(245,197,66,.16), rgba(245,197,66,.07))", border: "1px solid rgba(240,212,138,.45)", backdropFilter: "blur(18px) saturate(170%)", WebkitBackdropFilter: "blur(18px) saturate(170%)", borderRadius: 18, padding: 12 }}>
        ⚠️ <b>General information only — not medical advice.</b> This tool can misread a label. It does not diagnose, prescribe, or tell you a dose. Always confirm with Dr. Murtaza, your doctor, or a pharmacist before taking any medicine. In an emergency, call 911.
      </p>
    </section>
  );
}
