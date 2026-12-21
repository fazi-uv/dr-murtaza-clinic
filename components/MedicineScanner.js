"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { suggestMedicines } from "../lib/medicineSuggestions";

// Proper glassmorphism matching the site theme (navy glass vars in globals.css).
const glass = {
  background: "var(--glass)",
  border: "1px solid var(--stroke)",
  backdropFilter: "blur(18px) saturate(170%)",
  WebkitBackdropFilter: "blur(18px) saturate(170%)",
  boxShadow: "inset 0 1px 0 rgba(255,255,255,.14), 0 24px 55px rgba(0,0,0,.35)",
};
const glassSoft = { ...glass, background: "var(--glass-soft)" };
const box = { ...glass, borderRadius: 28, padding: 20, margin: "16px auto", maxWidth: 640, color: "var(--ink)" };
const primary = { background: "linear-gradient(145deg, rgba(47,111,208,.85), rgba(18,58,107,.85))", color: "#fff", border: "1px solid rgba(147,197,253,.45)", backdropFilter: "blur(14px) saturate(170%)", WebkitBackdropFilter: "blur(14px) saturate(170%)", boxShadow: "inset 0 1px 0 rgba(255,255,255,.25), 0 14px 34px rgba(0,0,0,.35)", borderRadius: 20, padding: "18px 26px", minHeight: 64, fontSize: 20, fontWeight: 800, cursor: "pointer", width: "100%" };
const secondary = { ...glassSoft, color: "var(--sky)", borderRadius: 20, padding: "16px 20px", minHeight: 58, fontSize: 18, fontWeight: 800, cursor: "pointer", width: "100%" };
const input = { ...glassSoft, color: "var(--ink)", width: "100%", boxSizing: "border-box", padding: 16, minHeight: 58, borderRadius: 16, fontSize: 17, margin: "8px 0", outline: "none" };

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
// Faraz 18 Dec: one-time soft English welcome when the scanner opens.
const WELCOME_TEXT = "Welcome to Dr Murtaza Clinic Canada. This AI scanner will help you identify your medicine and learn about its uses and benefits. Choose your language, then upload a photo or take a photo to scan your medicine.";
const WELCOME_KEY = "medicine-scanner-welcome-played-v1";
const TEMPLATES = {
  en: { intro: (n) => `This is ${n}.`, benefits: "Benefits and uses:", how: "When and how it is generally used:", side: "Possible side effects:", warnings: "Warnings:", disclaimer: "This is general information only, not medical advice. Confirm with Dr. Murtaza, your doctor, or a pharmacist before taking any medicine.", consult: "Please consult Dr Murtaza about this medicine." },
  ur: { intro: (n) => `یہ ${n} ہے۔`, benefits: "فوائد اور استعمال:", how: "عام طور پر کب اور کیسے استعمال ہوتی ہے:", side: "ممکنہ مضر اثرات:", warnings: "احتیاط:", disclaimer: "یہ صرف عمومی معلومات ہے، طبی مشورہ نہیں ہے۔ کوئی بھی دوا لینے سے پہلے ڈاکٹر مرتضیٰ، اپنے ڈاکٹر یا فارماسسٹ سے ضرور تصدیق کریں۔", consult: "براہ کرم اس دوا کے بارے میں ڈاکٹر مرتضیٰ سے مشورہ کریں۔" },
  hi: { intro: (n) => `यह ${n} है।`, benefits: "फायदे और उपयोग:", how: "आम तौर पर कब और कैसे इस्तेमाल होती है:", side: "संभव दुष्प्रभाव:", warnings: "चेतावनी:", disclaimer: "यह केवल सामान्य जानकारी है, चिकित्सा सलाह नहीं है। कोई भी दवा लेने से पहले डॉक्टर मुर्तज़ा, अपने डॉक्टर या फार्मासिस्ट से ज़रूर पुष्टि करें।", consult: "कृपया इस दवा के बारे में डॉक्टर मुर्तज़ा से सलाह लें।" },
  pa: { intro: (n) => `ਇਹ ${n} ਹੈ।`, benefits: "ਫਾਇਦੇ ਅਤੇ ਵਰਤੋਂ:", how: "ਆਮ ਤੌਰ 'ਤੇ ਕਦੋਂ ਅਤੇ ਕਿਵੇਂ ਵਰਤੀ ਜਾਂਦੀ ਹੈ:", side: "ਸੰਭਾਵੀ ਮਾੜੇ ਪ੍ਰਭਾਵ:", warnings: "ਚੇਤਾਵਨੀ:", disclaimer: "ਇਹ ਸਿਰਫ਼ ਆਮ ਜਾਣਕਾਰੀ ਹੈ, ਡਾਕਟਰੀ ਸਲਾਹ ਨਹੀਂ ਹੈ। ਕੋਈ ਵੀ ਦਵਾਈ ਲੈਣ ਤੋਂ ਪਹਿਲਾਂ ਡਾਕਟਰ ਮੁਰਤਜ਼ਾ, ਆਪਣੇ ਡਾਕਟਰ ਜਾਂ ਫਾਰਮਾਸਿਸਟ ਤੋਂ ਜ਼ਰੂਰ ਪੁਸ਼ਟੀ ਕਰੋ।", consult: "ਕਿਰਪਾ ਕਰਕੇ ਇਸ ਦਵਾਈ ਬਾਰੇ ਡਾਕਟਰ ਮੁਰਤਜ਼ਾ ਨਾਲ ਸਲਾਹ ਕਰੋ।" },
  zh: { intro: (n) => `这是 ${n}。`, benefits: "功效和用途：", how: "一般何时以及如何使用：", side: "可能的副作用：", warnings: "警告：", disclaimer: "这只是一般信息，不是医疗建议。服用任何药物之前，请务必向穆尔塔扎医生、您的医生或药剂师确认。", consult: "请就这种药物咨询穆尔塔扎医生。" },
};

// Always build the spoken text from ALL sections (never a possibly
// truncated voiceText), with a spoken fallback for any missing section,
// so the voice never stops after the intro.
function resultSections(r) {
  if (!r) return [];
  if (r.message && !r.name) return [r.message];
  return [
    r.name ? `This is ${r.name}.` : "This is the medicine you scanned.",
    `Benefits and uses: ${r.benefits || r.generalUse || "The benefits are not clear from this label. Ask your doctor or pharmacist what this medicine is for."}`,
    `When and how it is generally used: ${r.howUsed || "Use only as directed on the package label or by your doctor or pharmacist."}`,
    `Possible side effects: ${r.sideEffects || "Side effects are not clear from this label. Ask your doctor or pharmacist what to watch for."}`,
    `Warnings: ${r.warnings || "Confirm with your doctor or pharmacist before taking any medicine."}`,
    r.disclaimer || "This is general information only, not medical advice. Confirm with Dr. Murtaza, your doctor, or a pharmacist before taking any medicine.",
    "Please consult Dr Murtaza about this medicine.",
  ];
}
function resultVoice(r) { return resultSections(r).join(" "); }



// UI text in the five listening languages, so choosing a language
// actually switches the scanner screen, not only the voice.
const UI = {
  en: { intro: "Scan or upload a clear photo of the medicine label. We will tell you its name and uses.", listen: "🔊 Listen in which language?", scan: "📷 Scan Medicine", upload: "Upload Photo", takePhoto: "Take Photo", cancel: "Cancel", typeName: "Or type the medicine name:", whatFor: "Search", reading: "Reading the medicine label…", notMedicine: "This is not a medicine. This is a random image. Please use a medicine image.", unclear: "Please give us a clear picture of the medicine. The image is not clear enough to read. Please take a closer, brighter photo with the medicine label clearly visible.", generic: "Generic / ingredient:", about: "About this image:", labelText: "Text read from the image:", benefits: "Benefits / uses:", how: "When / how generally used:", side: "Possible side effects:", warnings: "Warnings:", disclaimer: "Disclaimer:", clear: "✕ Clear — search another medicine" },
  ur: { intro: "Scan Medicine دبائیں، دوا کے لیبل کی واضح تصویر لیں، اور اس کے فوائد، استعمال، ممکنہ مضر اثرات اور احتیاط سنیں۔", listen: "🔊 کس زبان میں سنیں؟", scan: "📷 دوا اسکین کریں", upload: "تصویر اپ لوڈ کریں", takePhoto: "تصویر لیں", cancel: "منسوخ کریں", typeName: "یا دوا کا نام لکھیں:", whatFor: "Search", reading: "دوا کا لیبل پڑھا جا رہا ہے…", notMedicine: "یہ دوا نہیں ہے۔ یہ ایک عام تصویر ہے۔ براہ کرم دوا کی تصویر استعمال کریں۔", unclear: "براہ کرم ہمیں دوا کی واضح تصویر دیں۔ تصویر اتنی واضح نہیں ہے کہ پڑھی جا سکے۔ براہ کرم قریب سے روشن تصویر لیں جس میں دوا کا لیبل صاف نظر آئے۔", generic: "اجزاء:", about: "اس تصویر کے بارے میں:", labelText: "تصویر سے پڑھا گیا متن:", benefits: "فوائد اور استعمال:", how: "عام طور پر کب اور کیسے استعمال ہوتی ہے:", side: "ممکنہ مضر اثرات:", warnings: "احتیاط:", disclaimer: "نوٹ:", clear: "✕ صاف کریں — دوسری دوا تلاش کریں" },
  hi: { intro: "Scan Medicine दबाएं, दवा के लेबल की साफ़ तस्वीर लें, और उसके फायदे, उपयोग, संभव दुष्प्रभाव और चेतावनी सुनें।", listen: "🔊 किस भाषा में सुनें?", scan: "📷 दवा स्कैन करें", upload: "तस्वीर अपलोड करें", takePhoto: "तस्वीर लें", cancel: "रद्द करें", typeName: "या दवा का नाम लिखें:", whatFor: "Search", reading: "दवा का लेबल पढ़ा जा रहा है…", notMedicine: "यह दवा नहीं है। यह एक सामान्य तस्वीर है। कृपया दवा की तस्वीर इस्तेमाल करें।", unclear: "कृपया हमें दवा की साफ़ तस्वीर दें। तस्वीर इतनी साफ़ नहीं है कि पढ़ी जा सके। कृपया पास से रोशनी में तस्वीर लें जिसमें दवा का लेबल साफ़ दिखे।", generic: "घटक:", about: "इस तस्वीर के बारे में:", labelText: "तस्वीर से पढ़ा गया पाठ:", benefits: "फायदे और उपयोग:", how: "आम तौर पर कब और कैसे इस्तेमाल होती है:", side: "संभव दुष्प्रभाव:", warnings: "चेतावनी:", disclaimer: "नोट:", clear: "✕ साफ़ करें — दूसरी दवा खोजें" },
  pa: { intro: "Scan Medicine ਦਬਾਓ, ਦਵਾਈ ਦੇ ਲੇਬਲ ਦੀ ਸਾਫ਼ ਤਸਵੀਰ ਲਓ, ਅਤੇ ਇਸ ਦੇ ਫਾਇਦੇ, ਵਰਤੋਂ, ਸੰਭਾਵੀ ਮਾੜੇ ਪ੍ਰਭਾਵ ਅਤੇ ਚੇਤਾਵਨੀ ਸੁਣੋ।", listen: "🔊 ਕਿਸ ਭਾਸ਼ਾ ਵਿੱਚ ਸੁਣੋ?", scan: "📷 ਦਵਾਈ ਸਕੈਨ ਕਰੋ", upload: "ਤਸਵੀਰ ਅਪਲੋਡ ਕਰੋ", takePhoto: "ਤਸਵੀਰ ਲਓ", cancel: "ਰੱਦ ਕਰੋ", typeName: "ਜਾਂ ਦਵਾਈ ਦਾ ਨਾਮ ਲਿਖੋ:", whatFor: "Search", reading: "ਦਵਾਈ ਦਾ ਲੇਬਲ ਪੜ੍ਹਿਆ ਜਾ ਰਿਹਾ ਹੈ…", notMedicine: "ਇਹ ਦਵਾਈ ਨਹੀਂ ਹੈ। ਇਹ ਇੱਕ ਆਮ ਤਸਵੀਰ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ ਦਵਾਈ ਦੀ ਤਸਵੀਰ ਵਰਤੋ।", unclear: "ਕਿਰਪਾ ਕਰਕੇ ਸਾਨੂੰ ਦਵਾਈ ਦੀ ਸਾਫ਼ ਤਸਵੀਰ ਦਿਓ। ਤਸਵੀਰ ਇੰਨੀ ਸਾਫ਼ ਨਹੀਂ ਹੈ ਕਿ ਪੜ੍ਹੀ ਜਾ ਸਕੇ। ਕਿਰਪਾ ਕਰਕੇ ਨੇੜੇ ਤੋਂ ਰੋਸ਼ਨੀ ਵਿੱਚ ਤਸਵੀਰ ਲਓ ਜਿਸ ਵਿੱਚ ਦਵਾਈ ਦਾ ਲੇਬਲ ਸਾਫ਼ ਦਿਖੇ।", generic: "ਘਟਕ:", about: "ਇਸ ਤਸਵੀਰ ਬਾਰੇ:", labelText: "ਤਸਵੀਰ ਤੋਂ ਪੜ੍ਹਿਆ ਪਾਠ:", benefits: "ਫਾਇਦੇ ਅਤੇ ਵਰਤੋਂ:", how: "ਆਮ ਤੌਰ 'ਤੇ ਕਦੋਂ ਅਤੇ ਕਿਵੇਂ ਵਰਤੀ ਜਾਂਦੀ ਹੈ:", side: "ਸੰਭਾਵੀ ਮਾੜੇ ਪ੍ਰਭਾਵ:", warnings: "ਚੇਤਾਵਨੀ:", disclaimer: "ਨੋਟ:", clear: "✕ ਸਾਫ਼ ਕਰੋ — ਹੋਰ ਦਵਾਈ ਖੋਜੋ" },
  zh: { intro: "点按“扫描药品”，拍一张清晰的药品标签照片，即可听到它的功效、用途、可能的副作用和警告。", listen: "🔊 用哪种语言收听？", scan: "📷 扫描药品", upload: "上传照片", takePhoto: "拍照", cancel: "取消", typeName: "或输入药品名称：", whatFor: "Search", reading: "正在读取药品标签…", notMedicine: "这不是药品。这是一张普通图片。请使用药品图片。", unclear: "请给我们一张清晰的药品照片。图片不够清晰，无法辨认。请近距离在明亮处拍摄，确保药品标签清晰可见。", generic: "成分：", about: "关于这张图片：", labelText: "从图片中读到的文字：", benefits: "功效和用途：", how: "一般何时以及如何使用：", side: "可能的副作用：", warnings: "警告：", disclaimer: "声明：", clear: "✕ 清除 — 搜索其他药品" },
};

const MALE_NAMES = /(male|david|daniel|george|james|ryan|christopher|eric|guy|alex|fred|thomas|arthur|brian|matthew|justin|joey|kevin|aaron|nathan|oliver|liam|noah|william|henry|charles|michael|john|paul|mark|steven|andrew|joshua|adam|sam|ben|tom|jack|harry|leo|oscar|alfie|charlie)/i;
const FEMALE_NAMES = /(female|zira|samantha|karen|moira|fiona|veena|serena|allison|ava|susan|catherine|joanna|salli|kendra|kimberly|amy|emma|aria|jenny|michelle|ana|hazel|heather|lucy|kate|emily|olivia|sophie|isabella|mia|evelyn|abigail|ella|grace|chloe|victoria|riley|lily|aubrey|zoey|penelope|hannah|nora|camila)/i;

function voicesFor(prefix) {
  const voices = window.speechSynthesis.getVoices() || [];
  return voices.filter((v) => new RegExp(`^${prefix}([-_]|$)`, "i").test(v.lang || ""));
}
function pickVoice(langCode) {
  // Soft, gentle voice (Faraz 18 Dec 2026): prefer a soft female voice.
  const prefix = String(langCode || "en-US").split("-")[0].toLowerCase();
  const list = voicesFor(prefix);
  const soft = /(natural|neural|google|microsoft (aria|jenny|ana|michelle|zira)|samantha|karen|moira|fiona|veena|serena|allison|ava)/i;
  const robotic = /(espeak|festival|robot|compact|eloquence)/i;
  return list.find((v) => FEMALE_NAMES.test(v.name) && soft.test(v.name) && !robotic.test(v.name))
    || list.find((v) => FEMALE_NAMES.test(v.name) && !robotic.test(v.name))
    || list.find((v) => soft.test(v.name) && !robotic.test(v.name))
    || list.find((v) => !robotic.test(v.name))
    || list[0] || null;
}
function hasVoiceFor(langCode) {
  return voicesFor(String(langCode || "en").split("-")[0].toLowerCase()).length > 0;
}
// Mobile browsers only allow speech that starts from a user tap. Call this
// synchronously inside every tap handler (Scan / lookup / language change /
// Listen) so the later async result can still speak.
let speechUnlocked = false;
function unlockSpeech() {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  try {
    window.speechSynthesis.getVoices();
    window.speechSynthesis.resume();
    if (!speechUnlocked) {
      const u = new SpeechSynthesisUtterance(" ");
      u.volume = 0; u.rate = 1;
      window.speechSynthesis.speak(u);
      speechUnlocked = true;
    }
  } catch { /* ignore */ }
}
function loadVoices(timeoutMs = 300) {
  return new Promise((resolve) => {
    if (!("speechSynthesis" in window)) return resolve();
    if ((window.speechSynthesis.getVoices() || []).length) return resolve();
    let done = false;
    const finish = () => { if (!done) { done = true; resolve(); } };
    window.speechSynthesis.onvoiceschanged = finish;
    setTimeout(finish, timeoutMs);
  });
}
function chunkText(text) {
  const sentences = String(text).replace(/\s+/g, " ")
    .match(/[^.!?۔।॥。！？]+[.!?۔।॥。！？]+["']?|[^.!?۔।॥。！？]+$/g) || [String(text)];
  const chunks = [];
  for (const raw of sentences) {
    let rest = raw.trim();
    while (rest.length > 180) {
      let cut = rest.lastIndexOf(" ", 180);
      if (cut < 60) cut = 180;
      chunks.push(rest.slice(0, cut).trim());
      rest = rest.slice(cut).trim();
    }
    if (rest) chunks.push(rest);
  }
  return chunks.filter(Boolean);
}
// Speak sequentially (one utterance at a time via onend) — queuing many
// utterances at once is silently dropped by some Android/Chrome builds, and
// cancel()+speak() in the same tick is a known Chrome bug, hence the delay
// and resume(). onStatus(true/false) reports whether speech actually started.
async function speak(text, langCode, onStatus) {
  if (!text || typeof window === "undefined" || !("speechSynthesis" in window)) { onStatus && onStatus(false); return; }
  await loadVoices();
  const synth = window.speechSynthesis;
  synth.cancel();
  const chunks = chunkText(text);
  const voice = pickVoice(langCode);
  let started = false;
  const watchdog = setTimeout(() => { if (!started) onStatus && onStatus(false); }, 2500);
  const resumeTimer = setInterval(() => { try { if (synth.paused) synth.resume(); } catch {} }, 5000);
  const speakChunk = (i) => {
    if (i >= chunks.length) { clearInterval(resumeTimer); clearTimeout(watchdog); onStatus && onStatus("ended"); return; }
    const u = new SpeechSynthesisUtterance(chunks[i]);
    u.lang = (voice && voice.lang) || langCode || "en-US";
    if (voice) u.voice = voice;
    u.rate = 0.92; u.pitch = 1.05; u.volume = 0.85;
    u.onstart = () => { started = true; clearTimeout(watchdog); onStatus && onStatus(true); };
    u.onend = () => speakChunk(i + 1);
    u.onerror = (e) => {
      if (e && (e.error === "interrupted" || e.error === "canceled")) { clearInterval(resumeTimer); return; }
      // Retry this chunk once with the default English voice, then move on.
      if (!u.__retried) {
        u.__retried = true;
        const en = pickVoice("en-US");
        if (en) { u.voice = en; u.lang = en.lang; }
        setTimeout(() => { try { synth.resume(); synth.speak(u); } catch { speakChunk(i + 1); } }, 120);
      } else speakChunk(i + 1);
    };
    try { synth.resume(); synth.speak(u); } catch { speakChunk(i + 1); }
  };
  setTimeout(() => speakChunk(0), 80);
}

// Free browser-side translation fallback (no key): Google Translate web
// endpoint first, then MyMemory. Chunked into sentences.
async function browserTranslate(text, short) {
  const tl = short === "zh" ? "zh-CN" : short;
  const sentences = String(text).match(/[^.!?]+[.!?]+["']?|[^.!?]+$/g) || [text];
  const chunks = [];
  let cur = "";
  for (const snt of sentences) {
    if ((cur + " " + snt).length > 450 && cur) { chunks.push(cur.trim()); cur = snt; }
    else cur += " " + snt;
  }
  if (cur.trim()) chunks.push(cur.trim());
  const out = [];
  for (const chunk of chunks) { // ALL chunks, in order — never capped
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
      // MyMemory caps query length: sub-chunk and join every piece.
      const pieces = [];
      let rest = chunk;
      while (rest.length > 340) {
        let cut = rest.lastIndexOf(" ", 340);
        if (cut < 80) cut = 340;
        pieces.push(rest.slice(0, cut).trim()); rest = rest.slice(cut).trim();
      }
      if (rest) pieces.push(rest);
      const parts = [];
      for (const piece of pieces) {
        const res = await fetch(
          `https://api.mymemory.translated.net/get?q=${encodeURIComponent(piece)}&langpair=${encodeURIComponent("en|" + short)}`
        );
        if (!res.ok) throw new Error("translate failed");
        const data = await res.json();
        const t = data?.responseData?.translatedText;
        if (!t || /MYMEMORY WARNING|INVALID|QUERY LENGTH/i.test(t)) throw new Error("translate failed");
        parts.push(t);
      }
      translated = parts.join(" ");
    }
    if (!translated) throw new Error("translate failed");
    out.push(translated);
  }
  return out.join(" ");
}

// Build the spoken text in the chosen language: Gemini translation on the
// server when configured, else free browser translation, else localised
// headings + disclaimer around the English label text.
async function voiceTextInLanguage(result, lang, sectionsOverride) {
  const allSections = sectionsOverride || resultSections(result);
  const hasConsult = /consult Dr Murtaza/i.test(allSections[allSections.length - 1] || "");
  const sections = hasConsult ? allSections.slice(0, -1) : allSections;
  const english = sections.join(" ");
  if (!lang || lang.short === "en") return allSections.join(" ");
  const consultLine = (TEMPLATES[lang.short] || TEMPLATES.en).consult;
  try {
    const res = await fetch("/api/medicine-translate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: english, language: lang.short }),
    });
    const data = await res.json().catch(() => ({}));
    // Accept only a plausibly complete translation (Chinese is naturally
    // shorter); a truncated one falls through to section-wise translation.
    const minRatio = lang.short === "zh" ? 0.18 : 0.4;
    if (res.ok && data.configured && data.translated && data.translated.length >= english.length * minRatio) return data.translated + " " + consultLine;
  } catch { /* fall through */ }
  // Translate section by section so every section is spoken. If one
  // section fails, speak its localised heading + the English body for
  // that section rather than dropping it or stopping early.
  const t = TEMPLATES[lang.short] || TEMPLATES.en;
  const headings = sectionsOverride ? [t.benefits, t.how, t.side, t.warnings, null] : [null, t.benefits, t.how, t.side, t.warnings, null];
  const out = await Promise.all(sections.map(async (section, i) => {
    try {
      return await browserTranslate(section, lang.short);
    } catch {
      return !sectionsOverride && i === 0 && result.name ? t.intro(result.name)
        : i === sections.length - 1 ? t.disclaimer
        : `${headings[i] || ""} ${section.replace(/^[^:]+:\s*/, "")}`.trim();
    }
  }));
  return out.filter(Boolean).join(" ") + " " + consultLine;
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


// Known brand + generic names (incl. common Pakistani brands) so OCR text
// like "BRUFEN Pediatric Syrup 100mg/5ml" resolves to the full product name.
const KNOWN_MEDICINES = ["brufen","ibuprofen","panadol","calpol","paracetamol","acetaminophen","disprin","aspirin","ponstan","mefenamic","cataflam","voltaren","diclofenac","naproxen","flagyl","metronidazole","augmentin","amoxicillin","cephalexin","azithromycin","ciprofloxacin","levofloxacin","doxycycline","clarithromycin","cefixime","rigix","cetirizine","loratadine","fexofenadine","benadryl","diphenhydramine","gravinate","dimenhydrinate","ventolin","salbutamol","albuterol","montelukast","risek","omeprazole","esomeprazole","famotidine","metformin","amlodipine","bisoprolol","atenolol","furosemide","atorvastatin","rosuvastatin","clopidogrel","levothyroxine","thyroxine","eltrosin","fluconazole","oseltamivir","pregabalin","gabapentin","sertraline","escitalopram","fluoxetine","prednisolone","dexamethasone","albendazole","mebendazole","acyclovir","arinac","febrol","disprol","azomax","dicloran","losartan","valsartan","metoprolol","simvastatin","warfarin","insulin","chlorpheniramine","dextromethorphan","guaifenesin","domperidone","hyoscine","drotaverine","tramadol","codeine"];
const FORM_WORDS = ["pediatric","paediatric","syrup","suspension","tablet","tablets","capsule","capsules","drops","cream","ointment","gel","injection","solution","forte","extra","plus"];
function editDistance(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 0; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i-1][j] + 1, d[i][j-1] + 1, d[i-1][j-1] + (a[i-1] === b[j-1] ? 0 : 1));
  return d[a.length][b.length];
}
function extractMedicineName(text) {
  const lines = String(text || "").split("\n").map((l) => l.trim()).filter(Boolean);
  const cleanLine = (l) => l.replace(/[^A-Za-z0-9 .'-]/g, " ").replace(/\s+/g, " ").trim();
  for (const line of lines) {
    const words = cleanLine(line).toLowerCase().split(" ").filter(Boolean);
    for (let i = 0; i < words.length; i++) {
      const w = words[i].replace(/0/g, "o").replace(/1/g, "l");
      let hit = KNOWN_MEDICINES.includes(w) ? w : null;
      if (!hit && w.length >= 5) hit = KNOWN_MEDICINES.find((k) => Math.abs(k.length - w.length) <= 2 && editDistance(w, k) <= (w.length >= 8 ? 2 : 1)) || null;
      if (hit) {
        // Full name: brand + following form words, e.g. Brufen Pediatric Syrup.
        const parts = [hit[0].toUpperCase() + hit.slice(1)];
        for (let j = i + 1; j < Math.min(words.length, i + 4); j++) {
          if (FORM_WORDS.includes(words[j])) parts.push(words[j][0].toUpperCase() + words[j].slice(1));
          else if (parts.length > 1) break;
        }
        return parts.join(" ");
      }
    }
  }
  // No known medicine name read: do not guess from a random line of text.
  return "";
}

export default function MedicineScanner() {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const fileRef = useRef(null);
  const captureRef = useRef(null);
  const [cameraOn, setCameraOn] = useState(false);
  const [photo, setPhoto] = useState("");
  const [busy, setBusy] = useState("");
  const [result, setResult] = useState(null);
  const [ocrText, setOcrText] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [didYouMean, setDidYouMean] = useState([]);
  const [showSuggest, setShowSuggest] = useState(false);
  const [langCode, setLangCode] = useState("en-US");
  const [voiceNotice, setVoiceNotice] = useState("");
  const spokenCache = useRef({ key: "", text: "" });
  const audioRef = useRef(null);
  const audioCtxRef = useRef(null);
  const audioUnlockedRef = useRef(false);
  const welcomeInFlightRef = useRef(false);
  const sectionRef = useRef(null);
  const welcomeDoneRef = useRef(false);
  const autoScanDoneRef = useRef(false);
  const playToken = useRef(0);
  const [playing, setPlaying] = useState(false);
  const lang = LANGUAGES.find((l) => l.code === langCode) || LANGUAGES[0];
  const ui = UI.en; // Faraz 18 Dec: selector changes ONLY voice language; page UI stays English

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("medicine-scanner-lang");
      if (saved && LANGUAGES.some((l) => l.code === saved)) setLangCode(saved);
    } catch { /* ignore */ }
    // Warm up the voice list so a male voice for the language can be picked.
    if ("speechSynthesis" in window) { window.speechSynthesis.getVoices(); window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices(); }
  }, []);

  // Real-audio TTS (server proxy), soft & gentle (Faraz 18 Dec 2026):
  // ONE persistent <audio> element, preloaded with the short first chunk
  // as soon as a result arrives, so tapping Play starts sound immediately
  // inside the tap gesture — no translate wait, no new element per chunk
  // (mobile Chrome blocks play() on fresh elements outside a gesture).
  const queueRef = useRef({ token: 0, chunks: [], idx: 0, short: "en", pending: false, waiting: false, started: false, fullText: "", langCode: "en-US" });
  const preloadedUrlRef = useRef("");
  const ttsUrl = (short, text) => "/api/medicine-tts?lang=" + encodeURIComponent(short) + "&text=" + encodeURIComponent(text.slice(0, 190));
  function getAudio() {
    if (!audioRef.current) audioRef.current = new Audio();
    const a = audioRef.current;
    a.preload = "auto";
    a.playbackRate = 0.92; // soft, gentle, slightly slower
    a.volume = 0.85;
    try { a.preservesPitch = true; } catch {}
    return a;
  }
  // First-tap sound fix (Faraz 19 Dec 2026: sound did not open on first
  // click, second tap worked). Mobile browsers only unlock audio inside a
  // user gesture, so on the FIRST tap anywhere in the scanner we
  // synchronously resume an AudioContext with a silent buffer and prime
  // the persistent <audio> element with a silent clip. After that, Play /
  // welcome play() calls — even async retries — are allowed immediately.
  const SILENT_CLIP = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=";
  function unlockAudio() {
    unlockSpeech();
    if (audioUnlockedRef.current && audioCtxRef.current && audioCtxRef.current.state === "running") return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        if (!audioCtxRef.current) audioCtxRef.current = new AC();
        const ctx = audioCtxRef.current;
        if (ctx.state === "suspended") ctx.resume().catch(() => {});
        const src = ctx.createBufferSource();
        src.buffer = ctx.createBuffer(1, 1, 22050);
        src.connect(ctx.destination);
        src.start(0);
      }
    } catch {}
    try {
      const a = getAudio();
      if (!audioUnlockedRef.current && !a.src) {
        a.src = SILENT_CLIP;
        const p = a.play();
        if (p && p.then) p.then(() => {
          audioUnlockedRef.current = true;
          try {
            a.pause(); a.currentTime = 0;
            if (a.src === SILENT_CLIP || a.src.startsWith("data:audio")) { a.removeAttribute("src"); preloadedUrlRef.current = ""; }
          } catch {}
        }).catch(() => { try { if (a.src.startsWith("data:audio")) a.removeAttribute("src"); } catch {} });
      }
    } catch {}
  }
  function stopVoice() {
    welcomeInFlightRef.current = false;
    playToken.current += 1;
    queueRef.current.token = playToken.current;
    queueRef.current.pending = false; queueRef.current.waiting = false;
    if (audioRef.current) { try { audioRef.current.pause(); } catch {} }
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setPlaying(false);
  }
  function cacheKeyFor(r, useLang, english) {
    return "v5consult|" + useLang.code + "|" + (r.name || "") + "|" + english.length + "|" + english.slice(0, 80);
  }
  function cachedText(r, useLang, english) {
    const key = cacheKeyFor(r, useLang, english);
    if (spokenCache.current.key === key && spokenCache.current.text) return spokenCache.current.text;
    try {
      const c = window.localStorage.getItem("med-voice:" + key) || "";
      if (c) { spokenCache.current = { key, text: c }; return c; }
    } catch {}
    return "";
  }
  function storeCache(r, useLang, english, text) {
    const key = cacheKeyFor(r, useLang, english);
    spokenCache.current = { key, text };
    try { window.localStorage.setItem("med-voice:" + key, text); } catch {}
  }
  // Short first chunk in the VOICE language, available instantly (no wait).
  function firstChunk(r, useLang, cached) {
    if (cached) return chunkText(cached)[0] || cached.slice(0, 120);
    if (r.message && !r.name) {
      const u = UI[useLang.short] || UI.en;
      return (r.isMedicine === false || /not a medicine/i.test(r.message)) ? u.notMedicine : u.unclear;
    }
    if (useLang.short === "en") return resultSections(r)[0];
    const t = TEMPLATES[useLang.short] || TEMPLATES.en;
    return r.name ? t.intro(r.name) : t.intro("medicine");
  }
  function preloadFirst(r, useLang) {
    if (playing) return;
    const english = resultVoice(r);
    const cached = useLang.short === "en" ? english : cachedText(r, useLang, english);
    const url = ttsUrl(useLang.short, firstChunk(r, useLang, cached));
    try {
      const a = getAudio();
      if (preloadedUrlRef.current !== url) { a.src = url; preloadedUrlRef.current = url; a.load(); }
    } catch {}
  }
  function playNext(token, attempt = 0) {
    const q = queueRef.current;
    if (token !== playToken.current) return;
    if (q.idx >= q.chunks.length) {
      if (q.pending) { q.waiting = true; setVoiceNotice("Preparing voice…"); return; }
      setPlaying(false); setVoiceNotice(""); return;
    }
    q.waiting = false;
    const a = getAudio();
    const url = ttsUrl(q.short, q.chunks[q.idx]);
    if (preloadedUrlRef.current !== url || !a.src) { a.src = url; preloadedUrlRef.current = url; }
    a.onplaying = () => {
      if (token !== playToken.current) return;
      q.started = true; audioUnlockedRef.current = true;
      if (q.isWelcome) welcomeInFlightRef.current = false;
      setPlaying(true); setVoiceNotice("");
      // Warm the next chunk while this one plays — no gap between sections.
      const next = q.chunks[q.idx + 1];
      if (next) { try { fetch(ttsUrl(q.short, next)).catch(() => {}); } catch {} }
    };
    a.onended = () => { if (token === playToken.current) { q.idx += 1; playNext(token); } };
    const fail = () => {
      if (token !== playToken.current) return;
      if (q.isWelcome && !q.started) { welcomeInFlightRef.current = false; setPlaying(false); setVoiceNotice(""); return; } // autoplay blocked: stays armed, next tap retries welcome once
      if (attempt < 1) { preloadedUrlRef.current = ""; setTimeout(() => playNext(token, attempt + 1), 250); return; }
      if (!q.started && q.idx === 0) {
        // Audio blocked/failed: soft speechSynthesis fallback, same tap.
        unlockSpeech();
        speak(q.fullText || q.chunks.join(" "), q.langCode, (sok) => {
          if (sok === "ended") { setPlaying(false); return; }
          if (!sok) { setPlaying(false); setVoiceNotice("▶ Tap Play again to hear the voice."); }
          else setVoiceNotice("");
        });
        return;
      }
      q.idx += 1; playNext(token);
    };
    a.onerror = fail;
    try {
      const pr = a.play(); // synchronous from tap for the first chunk
      if (pr && pr.catch) pr.catch(fail);
    } catch { fail(); }
  }
  function speakResult(r, chosenLang) {
    unlockAudio(); // synchronous in the Play tap: first tap must speak
    if (!welcomeDoneRef.current) markWelcomeDone(); // user chose result voice; don't replay welcome over it
    const useLang = chosenLang || lang;
    const english = resultVoice(r);
    const cached = useLang.short === "en" ? english : cachedText(r, useLang, english);
    const messageOnly = !!(r.message && !r.name);
    playToken.current += 1;
    const token = playToken.current;
    const q = queueRef.current;
    q.token = token; q.idx = 0; q.short = useLang.short; q.langCode = useLang.code;
    q.started = false; q.waiting = false;
    q.fullText = cached || english; q.isWelcome = false;
    if (messageOnly) {
      q.chunks = [firstChunk(r, useLang, "")]; q.pending = false;
    } else if (cached) {
      q.chunks = chunkText(cached); q.pending = false;
    } else {
      // Immediate soft intro in the voice language; the rest translates
      // in the background while the intro is already speaking.
      q.chunks = [firstChunk(r, useLang, "")]; q.pending = true;
      (async () => {
        let rest = "";
        try { rest = await voiceTextInLanguage(r, useLang, resultSections(r).slice(1)); } catch {}
        if (token !== playToken.current) return;
        if (!rest) rest = resultSections(r).slice(1).join(" ");
        storeCache(r, useLang, english, q.chunks[0] + " " + rest);
        q.chunks = q.chunks.concat(chunkText(rest));
        q.pending = false;
        if (q.waiting) playNext(token);
      })();
    }
    setPlaying(true); setVoiceNotice("");
    playNext(token); // first sound starts now, inside the tap
  }
  // Translate + cache + preload in the background as soon as a result
  // arrives (or voice language changes), so Play is instant.
  function prepareVoice(r, chosenLang) {
    const useLang = chosenLang || lang;
    preloadFirst(r, useLang);
    if (useLang.short === "en" || (r.message && !r.name)) return;
    const english = resultVoice(r);
    if (cachedText(r, useLang, english)) { preloadFirst(r, useLang); return; }
    (async () => {
      let text = "";
      try { text = await voiceTextInLanguage(r, useLang); } catch {}
      if (!text) return;
      storeCache(r, useLang, english, text);
      preloadFirst(r, useLang);
    })();
  }


  // One-time welcome voice (Faraz 18 Dec): try to play softly in English
  // as soon as the scanner opens; if the browser blocks autoplay, play on
  // the first tap/interaction inside the scanner. sessionStorage guard so
  // it never repeats in the same visit/session (re-render, language
  // change, scan result, in-page navigation).
  function markWelcomeDone() {
    welcomeDoneRef.current = true;
    try { window.sessionStorage.setItem(WELCOME_KEY, "1"); } catch {}
  }
  function playWelcome() {
    if (welcomeDoneRef.current || welcomeInFlightRef.current) return;
    try { if (window.sessionStorage.getItem(WELCOME_KEY)) { welcomeDoneRef.current = true; return; } } catch {}
    welcomeInFlightRef.current = true;
    playToken.current += 1;
    const token = playToken.current;
    const q = queueRef.current;
    q.token = token; q.idx = 0; q.short = "en"; q.langCode = "en-US";
    q.started = false; q.waiting = false; q.pending = false;
    q.fullText = WELCOME_TEXT; q.isWelcome = true;
    q.chunks = chunkText(WELCOME_TEXT);
    setPlaying(true); setVoiceNotice("");
    playNext(token);
    // Only count it as played once sound actually starts; if autoplay is
    // blocked, the armed first-tap handler below will play it once.
    const check = setInterval(() => {
      if (q.started && token === playToken.current) { markWelcomeDone(); clearInterval(check); }
      else if (token !== playToken.current) { welcomeInFlightRef.current = false; clearInterval(check); }
    }, 200);
    setTimeout(() => { clearInterval(check); if (!q.started) welcomeInFlightRef.current = false; }, 8000);
  }
  useEffect(() => {
    let played = false;
    try { played = !!window.sessionStorage.getItem(WELCOME_KEY); } catch {}
    if (played) { welcomeDoneRef.current = true; return; }
    // Preload first chunk, then attempt autoplay on scanner entry.
    try {
      const a = getAudio();
      const url = ttsUrl("en", chunkText(WELCOME_TEXT)[0]);
      if (preloadedUrlRef.current !== url) { a.src = url; preloadedUrlRef.current = url; a.load(); }
    } catch {}
    const t = setTimeout(() => playWelcome(), 600);
    // Autoplay fallback is the section onPointerDownCapture handler below:
    // it unlocks audio in the tap and retries welcome until it actually
    // starts (the old one-shot listener disarmed after a blocked tap).
    return () => { clearTimeout(t); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function changeLanguage(code) {
    unlockSpeech();
    stopVoice();
    setLangCode(code);
    try { window.localStorage.setItem("medicine-scanner-lang", code); } catch { /* ignore */ }
    const chosen = LANGUAGES.find((l) => l.code === code) || LANGUAGES[0];
    if (result) prepareVoice(result, chosen);
  }

  function stopCamera() {
    if (streamRef.current) streamRef.current.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraOn(false);
  }
  useEffect(() => {
    if (!cameraOn) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => { if (e.key === "Escape") stopCamera(); };
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", onKey); };
  }, [cameraOn]);
  useEffect(() => () => { stopCamera(); if (audioRef.current) { try { audioRef.current.pause(); } catch {} } if ("speechSynthesis" in window) window.speechSynthesis.cancel(); }, []);

  // Homepage floating "Scan Medicine" button (Faraz 22 Dec 2026) links to
  // /product?scan=1 — open the full-screen camera immediately on arrival.
  // Capturing a photo then flows into analyse() / scanner result as usual.
  useEffect(() => {
    if (autoScanDoneRef.current) return;
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get("scan") !== "1") return;
      autoScanDoneRef.current = true;
      params.delete("scan");
      const qs = params.toString();
      window.history.replaceState(null, "", window.location.pathname + (qs ? "?" + qs : "") + window.location.hash);
      startCamera();
    } catch { /* ignore */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function startCamera() {
    unlockSpeech();
    setError(""); setResult(null);
    // No live-camera API (insecure context / old browser): phone camera picker.
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      if (captureRef.current) captureRef.current.click();
      return;
    }
    const attempts = [
      { video: { facingMode: { ideal: "environment" } }, audio: false },
      { video: true, audio: false },
    ];
    let lastErr = null;
    for (const constraints of attempts) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia(constraints);
        streamRef.current = stream;
        setCameraOn(true);
        // Wait for the video element, attach, and confirm frames arrive;
        // mobile browsers can resolve getUserMedia yet never play.
        const ok = await new Promise((resolve) => {
          let tries = 0;
          const attach = () => {
            const v = videoRef.current;
            if (!v) { if (++tries > 40) return resolve(false); return setTimeout(attach, 50); }
            v.srcObject = stream;
            v.setAttribute("playsinline", "true");
            const played = v.play();
            if (played && played.catch) played.catch(() => {});
            const check = () => {
              if (v.videoWidth > 0) return resolve(true);
              if (++tries > 60) return resolve(false);
              setTimeout(check, 100);
            };
            check();
          };
          attach();
        });
        if (ok) return;
        stopCamera();
        lastErr = new Error("camera did not start");
        break;
      } catch (e) { lastErr = e; if (e && (e.name === "NotAllowedError" || e.name === "SecurityError")) break; }
    }
    // Permission denied / camera unavailable / never started: fall back to
    // the phone's own camera (capture input) and explain how to allow it.
    setError(lastErr && (lastErr.name === "NotAllowedError" || lastErr.name === "SecurityError")
      ? "Camera permission is off for this website. Opening your phone camera instead — or allow Camera in your browser site settings, then tap Scan Medicine again."
      : "Live camera could not start on this phone. Opening your phone camera instead.");
    if (captureRef.current) captureRef.current.click();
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
    setBusy(ui.reading);
    try {
      const res = await fetch("/api/medicine-scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64: dataUrl.split(",")[1], mimeType: "image/jpeg", language: "en" }), // display English; voice translates
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.configured && data.result) {
        // Complete image recognition: random image -> immediate
        // not-a-medicine message; blurry medicine -> clearer-photo
        // message; readable medicine -> full information.
        setResult(data.result);
        if (data.result.name) setName(data.result.name);
        prepareVoice(data.result);
        // Faraz 18 Dec: if the picture is unclear/unreadable (or not a
        // medicine), say so straight away in the chosen voice language —
        // e.g. "Please give us a clear picture of the medicine…" — soft
        // and immediate, same as the result voice. Play can repeat it.
        if (data.result.message && !data.result.name) speakResult(data.result);
        return;
      }
      // No Gemini key yet, or AI could not read it: OCR the label instead.
      setBusy("Reading the label text (OCR)…");
      const text = await ocrImage(blob);
      setOcrText(text);
      const found = extractMedicineName(text);
      setName(found);
      if (!found) {
        // OCR found no known medicine name: this is not a readable
        // medicine image — say so immediately, in the chosen language.
        const msg = ui.unclear;
        const r = { isMedicine: true, readable: false, name: "", message: msg, voiceText: msg, disclaimer: TEMPLATES.en.disclaimer };
        setResult(r); prepareVoice(r); speakResult(r);
        return;
      }
      if (found) {
        // Recognised (e.g. Brufen Pediatric Syrup): explain it straight away.
        setBusy("Found " + found + " — looking up general information…");
        const foundResult = await fetchLookup(found);
        if (foundResult && !foundResult.notFound) { setResult(foundResult); prepareVoice(foundResult); return; }
        if (foundResult?.suggestions?.length) setDidYouMean(foundResult.suggestions);
        setError("Found \u201c" + found + "\u201d on the label, but no general information was found for it. Check the name below, or ask the clinic or a pharmacist — do not guess.");
      }
    } catch {
      const r = { isMedicine: true, readable: false, name: "", message: ui.unclear, voiceText: ui.unclear, disclaimer: TEMPLATES.en.disclaimer };
      setResult(r); prepareVoice(r); speakResult(r);
    } finally { setBusy(""); }
  }

  async function fetchLookup(medicineName) {
    try {
      const res = await fetch("/api/medicine-lookup?name=" + encodeURIComponent(medicineName.trim()));
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.result) return data.result;
      return { notFound: true, suggestions: data.suggestions || [] };
    } catch { return null; }
  }

  async function lookup(picked) {
    unlockSpeech();
    const query = (typeof picked === "string" ? picked : name).trim();
    if (!query) return;
    setName(query); setShowSuggest(false);
    setBusy("Looking up general information…"); setError(""); setResult(null); setDidYouMean([]);
    const found = await fetchLookup(query);
    setBusy("");
    if (found && !found.notFound) {
      setResult(found); prepareVoice(found);
      if (found.suggestions?.length) setDidYouMean(found.suggestions);
    } else {
      const sugg = (found?.suggestions?.length ? found.suggestions : suggestMedicines(query));
      setDidYouMean(sugg);
      setError(sugg.length
        ? "No exact information was found for that name. Kya aap in mein se koi medicine search karna chah rahe hain? Tap the correct name:"
        : "No general information was found for that name. Check the spelling on the label, or ask the clinic or a pharmacist — do not guess.");
    }
  }

  function clearAll() {
    setPhoto(""); setResult(null); setOcrText(""); setName(""); setError(""); setDidYouMean([]); setShowSuggest(false); setBusy(""); setVoiceNotice("");
    spokenCache.current = { key: "", text: "" };
    stopVoice();
  }

  const autoSuggestions = showSuggest ? suggestMedicines(name) : [];
  const suggestionList = (items, heading) => items.length > 0 && (
    <div style={{ margin: "4px 0 10px" }}>
      <p style={{ margin: "0 0 8px", fontWeight: 800, fontSize: 16 }}>{heading}</p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {items.map((s) => (
          <button key={s} type="button" onClick={() => lookup(s)}
            style={{ ...glassSoft, color: "var(--sky)", borderRadius: 999, padding: "10px 16px", minHeight: 44, fontSize: 16, fontWeight: 800, cursor: "pointer" }}>
            {s}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <section ref={sectionRef} style={box} aria-label="AI Medicine Scanner"
      onPointerDownCapture={() => {
        // First tap inside scanner: unlock audio synchronously in the
        // gesture, and play the one-time welcome if autoplay was blocked.
        unlockAudio();
        if (!result && !welcomeDoneRef.current && !welcomeInFlightRef.current && !queueRef.current.started) playWelcome();
      }}
      onKeyDownCapture={() => unlockAudio()}>
      <p style={{ marginTop: 0, marginBottom: 16, fontSize: 18, lineHeight: 1.5, fontWeight: 600 }}>
        {ui.intro}
      </p>

      <input ref={captureRef} type="file" accept="image/*" capture="environment" hidden onChange={onFile} />
      <input ref={fileRef} type="file" accept="image/*" hidden onChange={onFile} />
      {!cameraOn && <button type="button" style={primary} onClick={startCamera}>{ui.scan}</button>}
      {cameraOn && typeof document !== "undefined" && createPortal((
        <div role="dialog" aria-modal="true" aria-label="Medicine camera" style={{ position: "fixed", inset: 0, zIndex: 9999, background: "#000", overflow: "hidden" }}>
          <video ref={videoRef} playsInline muted autoPlay style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", background: "#000" }} />
          {/* Top bar: close/back + title */}
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, display: "flex", alignItems: "center", gap: 12, padding: "calc(14px + env(safe-area-inset-top)) 16px 14px", background: "linear-gradient(rgba(0,0,0,.55), rgba(0,0,0,0))" }}>
            <button type="button" aria-label="Close camera" title="Close camera" onClick={stopCamera}
              style={{ flexShrink: 0, width: 46, height: 46, borderRadius: "50%", border: "1px solid rgba(255,255,255,.6)", background: "rgba(10,25,47,.65)", color: "#fff", fontSize: 22, fontWeight: 800, lineHeight: 1, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>✕</button>
            <p style={{ margin: 0, color: "#fff", fontWeight: 800, fontSize: 17, textShadow: "0 2px 10px rgba(0,0,0,.7)" }}>Scan Medicine</p>
          </div>
          {/* Centre guide */}
          <div aria-hidden="true" style={{ position: "absolute", left: "50%", top: "46%", transform: "translate(-50%,-50%)", width: "min(78vw, 340px)", aspectRatio: "4 / 3", border: "2px solid rgba(255,255,255,.75)", borderRadius: 22, boxShadow: "0 0 0 9999px rgba(0,0,0,.18)", pointerEvents: "none" }} />
          <p style={{ position: "absolute", left: 16, right: 16, bottom: "calc(132px + env(safe-area-inset-bottom))", margin: 0, textAlign: "center", color: "#fff", fontWeight: 700, fontSize: 15, textShadow: "0 2px 10px rgba(0,0,0,.8)" }}>
            Keep the medicine label inside the frame, clear and bright
          </p>
          {voiceNotice && <p role="status" style={{ position: "absolute", left: 16, right: 16, bottom: "calc(162px + env(safe-area-inset-bottom))", margin: 0, textAlign: "center", fontWeight: 700, color: "#fde68a" }}>{voiceNotice}</p>}
          {/* Bottom bar: gallery | big round capture (exact centre) | cancel */}
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, display: "grid", gridTemplateColumns: "1fr auto 1fr", alignItems: "center", padding: "16px 20px calc(20px + env(safe-area-inset-bottom))", background: "linear-gradient(rgba(0,0,0,0), rgba(0,0,0,.65))" }}>
            <button type="button" aria-label="Upload photo from gallery" onClick={() => { stopCamera(); if (fileRef.current) fileRef.current.click(); }}
              style={{ justifySelf: "start", width: 54, height: 54, borderRadius: 16, border: "1px solid rgba(255,255,255,.6)", background: "rgba(10,25,47,.65)", color: "#fff", fontSize: 24, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>🖼️</button>
            <button type="button" aria-label="Take photo" title="Take photo" onClick={capture}
              style={{ justifySelf: "center", width: 78, height: 78, borderRadius: "50%", border: "5px solid #fff", background: "rgba(255,255,255,.25)", boxShadow: "0 10px 30px rgba(0,0,0,.5)", cursor: "pointer", padding: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span aria-hidden="true" style={{ width: 58, height: 58, borderRadius: "50%", background: "#fff", display: "block" }} />
            </button>
            <button type="button" onClick={stopCamera}
              style={{ justifySelf: "end", minHeight: 46, padding: "10px 16px", borderRadius: 999, border: "1px solid rgba(255,255,255,.6)", background: "rgba(10,25,47,.65)", color: "#fff", fontSize: 15, fontWeight: 800, cursor: "pointer" }}>{ui.cancel}</button>
          </div>
        </div>
      ), document.body)}
      {!cameraOn && (
        <div style={{ display: "grid", gap: 10, marginTop: 10 }}>
          <button type="button" style={secondary} onClick={() => fileRef.current && fileRef.current.click()}>
            {ui.upload}
          </button>
        </div>
      )}
      <div style={{ ...glassSoft, borderRadius: 20, padding: 14, margin: "14px 0 0" }}>
        <label htmlFor="listen-lang" style={{ fontWeight: 800, display: "block", marginBottom: 8 }}>
          {ui.listen}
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


      {photo && !cameraOn && (
        <div style={{ position: "relative", marginTop: 16 }}>
          <img src={photo} alt="Your medicine photo" style={{ width: "100%", display: "block", borderRadius: 20, border: "1px solid var(--stroke)", boxShadow: "0 18px 40px rgba(0,0,0,.35)" }} />
          <button
            type="button"
            aria-label="Remove photo and upload another image"
            title="Remove photo"
            onClick={clearAll}
            style={{ position: "absolute", top: 10, right: 10, width: 40, height: 40, borderRadius: "50%", border: "1px solid rgba(255,255,255,.55)", background: "rgba(10,25,47,.72)", backdropFilter: "blur(14px) saturate(170%)", WebkitBackdropFilter: "blur(14px) saturate(170%)", boxShadow: "inset 0 1px 0 rgba(255,255,255,.25), 0 10px 24px rgba(0,0,0,.4)", color: "#fff", fontSize: 20, fontWeight: 800, lineHeight: 1, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}
          >
            ✕
          </button>
        </div>
      )}
      {busy && <p role="status" style={{ fontWeight: 700 }}>{busy}</p>}
      {error && <p role="alert" style={{ color: "#fca5a5", fontWeight: 600 }}>{error}</p>}
      {!result && suggestionList(didYouMean, "Did you mean — yeh medicine search karna chah rahe hain?")}

      {ocrText && (
        <div style={{ marginTop: 14 }}>
          <label htmlFor="med-name" style={{ fontWeight: 800 }}>Name read from the label — check / correct it:</label>
          <input id="med-name" value={name} autoComplete="off" onChange={(e) => { setName(e.target.value); setShowSuggest(true); }} onFocus={() => setShowSuggest(true)}
            style={input} />
          {suggestionList(autoSuggestions, "Kya aap yeh medicine search karna chah rahe hain?")}
          <button type="button" style={primary} onClick={lookup} disabled={!!busy}>{ui.whatFor}</button>
          <details style={{ marginTop: 10 }}><summary>Text read from photo (OCR)</summary><pre style={{ whiteSpace: "pre-wrap" }}>{ocrText}</pre></details>
        </div>
      )}
      {!ocrText && (
        <div style={{ marginTop: 14 }}>
          <label htmlFor="med-name2" style={{ fontWeight: 800 }}>{ui.typeName}</label>
          <input id="med-name2" value={name} autoComplete="off" onChange={(e) => { setName(e.target.value); setShowSuggest(true); }} onFocus={() => setShowSuggest(true)} placeholder="e.g. paracetamol — type a new medicine to search again"
            style={input} onKeyDown={(e) => { if (e.key === "Enter") lookup(); }} />
          {suggestionList(autoSuggestions, "Kya aap yeh medicine search karna chah rahe hain?")}
          <button type="button" style={secondary} onClick={lookup} disabled={!!busy || !name.trim()}>{ui.whatFor}</button>
        </div>
      )}

      {result && (
        <article style={{ ...glassSoft, marginTop: 18, borderRadius: 22, padding: 18 }} aria-live="polite">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
            <h2 style={{ margin: "0 0 8px", fontSize: 28, lineHeight: 1.2 }}>{result.name || result.message || "Medicine"}</h2>
            <button type="button" aria-label="Clear result and search another medicine" title="Clear / search again" onClick={clearAll}
              style={{ flexShrink: 0, width: 38, height: 38, borderRadius: "50%", border: "1px solid rgba(255,255,255,.55)", background: "rgba(10,25,47,.72)", color: "#fff", fontSize: 19, fontWeight: 800, lineHeight: 1, cursor: "pointer" }}>✕</button>
          </div>
          <button type="button" aria-label={playing ? "Stop voice" : "Play voice"} onClick={() => { if (playing) stopVoice(); else speakResult(result); }}
            style={{ display: "inline-flex", alignItems: "center", gap: 8, width: "auto", padding: "10px 24px", fontSize: 16, fontWeight: 800, borderRadius: 999, cursor: "pointer", margin: "4px 0 12px", transition: "background .2s ease, color .2s ease, box-shadow .2s ease", color: playing ? "#fff" : "#4ade80", border: playing ? "1px solid rgba(167,243,208,.9)" : "1px solid rgba(74,222,128,.65)", background: playing ? "linear-gradient(145deg, rgba(22,197,94,1), rgba(21,128,61,1))" : "linear-gradient(145deg, rgba(22,163,74,.22), rgba(21,128,61,.14))", backdropFilter: "blur(14px) saturate(170%)", WebkitBackdropFilter: "blur(14px) saturate(170%)", boxShadow: playing ? "inset 0 1px 0 rgba(255,255,255,.35), 0 12px 28px rgba(22,163,74,.55)" : "inset 0 1px 0 rgba(255,255,255,.18), 0 10px 24px rgba(0,0,0,.35)" }}>
            {playing ? "⏸ Playing…" : "▶ Play"}
          </button>
          {voiceNotice && <p role="status" style={{ fontWeight: 800, color: "#fde68a", margin: "0 0 10px" }}>{voiceNotice}</p>}
          {result.message && !result.name && result.isMedicine !== false && (
            <p role="alert" style={{ fontWeight: 800, fontSize: 17, lineHeight: 1.55, margin: "0 0 12px", padding: "12px 14px", borderRadius: 16, background: "linear-gradient(145deg, rgba(245,197,66,.20), rgba(245,197,66,.08))", border: "1px solid rgba(240,212,138,.55)" }}>
              📷 Please give us a clear picture of the medicine — closer, brighter, with the label clearly visible.
            </p>
          )}
          {result.generic && <p style={{ margin: "0 0 8px" }}><b>{ui.generic}</b> {result.generic}</p>}
          {result.description && <p style={{ lineHeight: 1.6 }}><b>{ui.about}</b> {result.description}</p>}
          {result.labelText && <p style={{ lineHeight: 1.6 }}><b>{ui.labelText}</b> {result.labelText}</p>}
          {(result.benefits || result.generalUse) && <p style={{ lineHeight: 1.6, fontSize: 18, fontWeight: 600, padding: "14px 16px", borderRadius: 16, background: "rgba(77,169,245,.14)", border: "1px solid rgba(147,197,253,.4)" }}><b>{ui.benefits}</b> {result.benefits || result.generalUse}</p>}
          {result.howUsed && <p style={{ lineHeight: 1.6 }}><b>{ui.how}</b> {result.howUsed}</p>}
          {result.sideEffects && <p style={{ lineHeight: 1.6 }}><b>{ui.side}</b> {result.sideEffects}</p>}
          {result.warnings && <p style={{ lineHeight: 1.6 }}><b>{ui.warnings}</b> {result.warnings}</p>}
          {result.disclaimer && <p style={{ lineHeight: 1.6, fontSize: 14 }}><b>{ui.disclaimer}</b> {result.disclaimer}</p>}
          {result.source && <p style={{ fontSize: 13, opacity: 0.75 }}>Source: {result.source}</p>}
          {Array.isArray(result.sources) && result.sources.length > 0 && (
            <p style={{ fontSize: 13, lineHeight: 1.6 }}>Sources: {result.sources.map((src, i) => (
              <span key={src.url}>{i > 0 ? " · " : ""}<a href={src.url} target="_blank" rel="noreferrer" style={{ color: "var(--sky)" }}>{src.title}</a></span>
            ))}</p>
          )}
          {suggestionList(didYouMean, "Did you mean — yeh medicine search karna chah rahe hain?")}
          <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
            <button type="button" style={secondary} onClick={clearAll}>{ui.clear}</button>
          </div>
        </article>
      )}

      <p style={{ marginTop: 18, fontSize: 14, lineHeight: 1.55, background: "linear-gradient(145deg, rgba(245,197,66,.16), rgba(245,197,66,.07))", border: "1px solid rgba(240,212,138,.45)", backdropFilter: "blur(18px) saturate(170%)", WebkitBackdropFilter: "blur(18px) saturate(170%)", borderRadius: 18, padding: 12 }}>
        ⚠️ <b>General information only — not medical advice.</b> This tool can misread a label. It does not diagnose, prescribe, or tell you a dose. Always confirm with Dr. Murtaza, your doctor, or a pharmacist before taking any medicine. In an emergency, call 911.
      </p>
    </section>
  );
}
