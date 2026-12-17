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

function pickMaleVoice() {
  const voices = window.speechSynthesis.getVoices() || [];
  const en = voices.filter((v) => /^en([-_]|$)/i.test(v.lang || ""));
  const maleNames = /(male|david|daniel|george|james|ryan|christopher|eric|guy|alex|fred|thomas|arthur|brian|matthew|justin|joey|kevin|aaron|nathan|oliver|liam|noah|william|henry|charles|michael|john|paul|mark|steven|andrew|joshua|adam|sam|ben|tom|jack|harry|leo|oscar|alfie|charlie)/i;
  const femaleNames = /(female|zira|samantha|karen|moira|fiona|veena|serena|allison|ava|susan|catherine|joanna|salli|kendra|kimberly|amy|emma|aria|jenny|michelle|ana|zira|hazel|heather|lucy|kate|emily|olivia|sophie|isabella|mia|evelyn|abigail|ella|grace|chloe|victoria|riley|aria|lily|aubrey|zoey|penelope|hannah|nora|camila)/i;
  return (
    en.find((v) => maleNames.test(v.name) && !femaleNames.test(v.name)) ||
    en.find((v) => /google uk english male/i.test(v.name)) ||
    en.find((v) => !femaleNames.test(v.name)) ||
    en[0] ||
    voices[0] ||
    null
  );
}

function speak(text) {
  if (!text || typeof window === "undefined" || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  // Chunk into sentences so long results are spoken calmly, not rushed.
  const chunks = String(text)
    .replace(/\s+/g, " ")
    .match(/[^.!?]+[.!?]+["']?|[^.!?]+$/g)
    ?.map((s) => s.trim())
    .filter(Boolean) || [String(text)];
  const voice = pickMaleVoice();
  chunks.forEach((chunk) => {
    const u = new SpeechSynthesisUtterance(chunk);
    u.lang = (voice && voice.lang) || "en-US";
    if (voice) u.voice = voice;
    u.rate = 0.85; // slower, soft delivery
    u.pitch = 0.85; // lower, male-leaning pitch
    u.volume = 0.95;
    window.speechSynthesis.speak(u);
  });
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
        speak(resultVoice(data.result));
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
      speak(resultVoice(data.result));
    } catch {
      setError("No general information was found for that name. Check the spelling on the label, or ask the clinic or a pharmacist — do not guess.");
    } finally { setBusy(""); }
  }

  return (
    <section style={box} aria-label="AI Medicine Scanner">
      <p style={{ marginTop: 0, fontSize: 17, lineHeight: 1.55 }}>
        Tap <b>Scan Medicine</b>, take a clear photo of the medicine label, and hear its benefits and uses, when and how it is generally used, possible side effects, and warnings.
      </p>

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

      {photo && !cameraOn && <img src={photo} alt="Your medicine photo" style={{ width: "100%", borderRadius: 20, marginTop: 16, border: "1px solid var(--stroke)", boxShadow: "0 18px 40px rgba(0,0,0,.35)" }} />}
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
          <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
            <button type="button" style={primary} onClick={() => speak(resultVoice(result))}>🔊 Listen Again</button>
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
