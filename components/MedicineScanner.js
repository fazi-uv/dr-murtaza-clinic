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
  ];
}
function resultVoice(r) { return resultSections(r).join(" "); }



// UI text in the five listening languages, so choosing a language
// actually switches the scanner screen, not only the voice.
const UI = {
  en: { intro: "Tap Scan Medicine, take a clear photo of the medicine label, and hear its benefits and uses, when and how it is generally used, possible side effects, and warnings.", listen: "🔊 Listen in which language?", scan: "📷 Scan Medicine", phoneCam: "{ui.phoneCam}", upload: "{ui.upload}", takePhoto: "Take Photo", cancel: "Cancel", typeName: "{ui.typeName}", whatFor: "{ui.whatFor}", reading: "Reading the medicine label…", notMedicine: "This is not a medicine. This is a random image. Please use a medicine image.", unclear: "The image is not clear enough to read. Please take a closer, brighter photo of the medicine label.", generic: "Generic / ingredient:", about: "About this image:", labelText: "Text read from the image:", benefits: "Benefits / uses:", how: "When / how generally used:", side: "Possible side effects:", warnings: "Warnings:", disclaimer: "Disclaimer:", clear: "{ui.clear}" },
  ur: { intro: "Scan Medicine دبائیں، دوا کے لیبل کی واضح تصویر لیں، اور اس کے فوائد، استعمال، ممکنہ مضر اثرات اور احتیاط سنیں۔", listen: "🔊 کس زبان میں سنیں؟", scan: "📷 دوا اسکین کریں", phoneCam: "📸 فون کیمرہ استعمال کریں", upload: "تصویر اپ لوڈ کریں", takePhoto: "تصویر لیں", cancel: "منسوخ کریں", typeName: "یا دوا کا نام لکھیں:", whatFor: "یہ کس کام آتی ہے؟ 🔊", reading: "دوا کا لیبل پڑھا جا رہا ہے…", notMedicine: "یہ دوا نہیں ہے۔ یہ ایک عام تصویر ہے۔ براہ کرم دوا کی تصویر استعمال کریں۔", unclear: "تصویر اتنی واضح نہیں ہے کہ پڑھی جا سکے۔ براہ کرم دوا کے لیبل کی قریب سے روشن تصویر لیں۔", generic: "اجزاء:", about: "اس تصویر کے بارے میں:", labelText: "تصویر سے پڑھا گیا متن:", benefits: "فوائد اور استعمال:", how: "عام طور پر کب اور کیسے استعمال ہوتی ہے:", side: "ممکنہ مضر اثرات:", warnings: "احتیاط:", disclaimer: "نوٹ:", clear: "✕ صاف کریں — دوسری دوا تلاش کریں" },
  hi: { intro: "Scan Medicine दबाएं, दवा के लेबल की साफ़ तस्वीर लें, और उसके फायदे, उपयोग, संभव दुष्प्रभाव और चेतावनी सुनें।", listen: "🔊 किस भाषा में सुनें?", scan: "📷 दवा स्कैन करें", phoneCam: "📸 फ़ोन कैमरा इस्तेमाल करें", upload: "तस्वीर अपलोड करें", takePhoto: "तस्वीर लें", cancel: "रद्द करें", typeName: "या दवा का नाम लिखें:", whatFor: "यह किस काम आती है? 🔊", reading: "दवा का लेबल पढ़ा जा रहा है…", notMedicine: "यह दवा नहीं है। यह एक सामान्य तस्वीर है। कृपया दवा की तस्वीर इस्तेमाल करें।", unclear: "तस्वीर इतनी साफ़ नहीं है कि पढ़ी जा सके। कृपया दवा के लेबल की पास से साफ़ तस्वीर लें।", generic: "घटक:", about: "इस तस्वीर के बारे में:", labelText: "तस्वीर से पढ़ा गया पाठ:", benefits: "फायदे और उपयोग:", how: "आम तौर पर कब और कैसे इस्तेमाल होती है:", side: "संभव दुष्प्रभाव:", warnings: "चेतावनी:", disclaimer: "नोट:", clear: "✕ साफ़ करें — दूसरी दवा खोजें" },
  pa: { intro: "Scan Medicine ਦਬਾਓ, ਦਵਾਈ ਦੇ ਲੇਬਲ ਦੀ ਸਾਫ਼ ਤਸਵੀਰ ਲਓ, ਅਤੇ ਇਸ ਦੇ ਫਾਇਦੇ, ਵਰਤੋਂ, ਸੰਭਾਵੀ ਮਾੜੇ ਪ੍ਰਭਾਵ ਅਤੇ ਚੇਤਾਵਨੀ ਸੁਣੋ।", listen: "🔊 ਕਿਸ ਭਾਸ਼ਾ ਵਿੱਚ ਸੁਣੋ?", scan: "📷 ਦਵਾਈ ਸਕੈਨ ਕਰੋ", phoneCam: "📸 ਫ਼ੋਨ ਕੈਮਰਾ ਵਰਤੋ", upload: "ਤਸਵੀਰ ਅਪਲੋਡ ਕਰੋ", takePhoto: "ਤਸਵੀਰ ਲਓ", cancel: "ਰੱਦ ਕਰੋ", typeName: "ਜਾਂ ਦਵਾਈ ਦਾ ਨਾਮ ਲਿਖੋ:", whatFor: "ਇਹ ਕਿਸ ਕੰਮ ਆਉਂਦੀ ਹੈ? 🔊", reading: "ਦਵਾਈ ਦਾ ਲੇਬਲ ਪੜ੍ਹਿਆ ਜਾ ਰਿਹਾ ਹੈ…", notMedicine: "ਇਹ ਦਵਾਈ ਨਹੀਂ ਹੈ। ਇਹ ਇੱਕ ਆਮ ਤਸਵੀਰ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ ਦਵਾਈ ਦੀ ਤਸਵੀਰ ਵਰਤੋ।", unclear: "ਤਸਵੀਰ ਇੰਨੀ ਸਾਫ਼ ਨਹੀਂ ਹੈ ਕਿ ਪੜ੍ਹੀ ਜਾ ਸਕੇ। ਕਿਰਪਾ ਕਰਕੇ ਦਵਾਈ ਦੇ ਲੇਬਲ ਦੀ ਨੇੜੇ ਤੋਂ ਸਾਫ਼ ਤਸਵੀਰ ਲਓ।", generic: "ਘਟਕ:", about: "ਇਸ ਤਸਵੀਰ ਬਾਰੇ:", labelText: "ਤਸਵੀਰ ਤੋਂ ਪੜ੍ਹਿਆ ਪਾਠ:", benefits: "ਫਾਇਦੇ ਅਤੇ ਵਰਤੋਂ:", how: "ਆਮ ਤੌਰ 'ਤੇ ਕਦੋਂ ਅਤੇ ਕਿਵੇਂ ਵਰਤੀ ਜਾਂਦੀ ਹੈ:", side: "ਸੰਭਾਵੀ ਮਾੜੇ ਪ੍ਰਭਾਵ:", warnings: "ਚੇਤਾਵਨੀ:", disclaimer: "ਨੋਟ:", clear: "✕ ਸਾਫ਼ ਕਰੋ — ਹੋਰ ਦਵਾਈ ਖੋਜੋ" },
  zh: { intro: "点按“扫描药品”，拍一张清晰的药品标签照片，即可听到它的功效、用途、可能的副作用和警告。", listen: "🔊 用哪种语言收听？", scan: "📷 扫描药品", phoneCam: "📸 使用手机相机", upload: "上传照片", takePhoto: "拍照", cancel: "取消", typeName: "或输入药品名称：", whatFor: "它有什么用途？ 🔊", reading: "正在读取药品标签…", notMedicine: "这不是药品。这是一张普通图片。请使用药品图片。", unclear: "图片不够清晰，无法辨认。请近距离拍一张更明亮的药品标签照片。", generic: "成分：", about: "关于这张图片：", labelText: "从图片中读到的文字：", benefits: "功效和用途：", how: "一般何时以及如何使用：", side: "可能的副作用：", warnings: "警告：", disclaimer: "声明：", clear: "✕ 清除 — 搜索其他药品" },
};

const MALE_NAMES = /(male|david|daniel|george|james|ryan|christopher|eric|guy|alex|fred|thomas|arthur|brian|matthew|justin|joey|kevin|aaron|nathan|oliver|liam|noah|william|henry|charles|michael|john|paul|mark|steven|andrew|joshua|adam|sam|ben|tom|jack|harry|leo|oscar|alfie|charlie)/i;
const FEMALE_NAMES = /(female|zira|samantha|karen|moira|fiona|veena|serena|allison|ava|susan|catherine|joanna|salli|kendra|kimberly|amy|emma|aria|jenny|michelle|ana|hazel|heather|lucy|kate|emily|olivia|sophie|isabella|mia|evelyn|abigail|ella|grace|chloe|victoria|riley|lily|aubrey|zoey|penelope|hannah|nora|camila)/i;

function voicesFor(prefix) {
  const voices = window.speechSynthesis.getVoices() || [];
  return voices.filter((v) => new RegExp(`^${prefix}([-_]|$)`, "i").test(v.lang || ""));
}
function pickVoice(langCode) {
  const prefix = String(langCode || "en-US").split("-")[0].toLowerCase();
  const list = voicesFor(prefix);
  const natural = /(natural|neural|google uk english male|microsoft (guy|christopher|eric|brian|roger|steffan)|daniel|arthur|george)/i;
  const robotic = /(espeak|festival|robot|compact|eloquence)/i;
  return list.find((v) => natural.test(v.name) && !FEMALE_NAMES.test(v.name) && !robotic.test(v.name))
    || list.find((v) => MALE_NAMES.test(v.name) && !FEMALE_NAMES.test(v.name) && !robotic.test(v.name))
    || list.find((v) => !FEMALE_NAMES.test(v.name) && !robotic.test(v.name))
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
    u.rate = 0.95; u.pitch = 1; u.volume = 0.95;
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
async function voiceTextInLanguage(result, lang) {
  const sections = resultSections(result);
  const english = sections.join(" ");
  if (!lang || lang.short === "en") return english;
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
    if (res.ok && data.configured && data.translated && data.translated.length >= english.length * minRatio) return data.translated;
  } catch { /* fall through */ }
  // Translate section by section so every section is spoken. If one
  // section fails, speak its localised heading + the English body for
  // that section rather than dropping it or stopping early.
  const t = TEMPLATES[lang.short] || TEMPLATES.en;
  const headings = [null, t.benefits, t.how, t.side, t.warnings, null];
  const out = await Promise.all(sections.map(async (section, i) => {
    try {
      return await browserTranslate(section, lang.short);
    } catch {
      return i === 0 && result.name ? t.intro(result.name)
        : i === sections.length - 1 ? t.disclaimer
        : `${headings[i] || ""} ${section.replace(/^[^:]+:\s*/, "")}`.trim();
    }
  }));
  return out.filter(Boolean).join(" ");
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
  const [langCode, setLangCode] = useState("en-US");
  const [voiceNotice, setVoiceNotice] = useState("");
  const spokenCache = useRef({ key: "", text: "" });
  const audioRef = useRef(null);
  const playToken = useRef(0);
  const [playing, setPlaying] = useState(false);
  const lang = LANGUAGES.find((l) => l.code === langCode) || LANGUAGES[0];
  const ui = UI[lang.short] || UI.en;

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("medicine-scanner-lang");
      if (saved && LANGUAGES.some((l) => l.code === saved)) setLangCode(saved);
    } catch { /* ignore */ }
    // Warm up the voice list so a male voice for the language can be picked.
    if ("speechSynthesis" in window) { window.speechSynthesis.getVoices(); window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices(); }
  }, []);

  // Real-audio TTS (server proxy). Mobile Chrome/Android often silently
  // blocks speechSynthesis; an <audio> element started synchronously from
  // the tap is far more reliable. Chunks play one after another.
  function stopVoice() {
    playToken.current += 1;
    if (audioRef.current) { try { audioRef.current.pause(); } catch {} audioRef.current = null; }
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setPlaying(false);
  }
  function playTts(text, short) {
    stopVoice();
    const token = playToken.current;
    const chunks = chunkText(text).map((c) => c.slice(0, 190));
    if (!chunks.length) return Promise.resolve(false);
    return new Promise((resolve) => {
      let settled = false;
      const done = (ok) => { if (!settled) { settled = true; resolve(ok); } };
      const playChunk = (i, attempt = 0) => {
        if (token !== playToken.current) return; // stopped / superseded
        if (i >= chunks.length) { setPlaying(false); audioRef.current = null; return; }
        const a = new Audio("/api/medicine-tts?lang=" + encodeURIComponent(short) + "&text=" + encodeURIComponent(chunks[i]));
        a.playbackRate = 1;
        audioRef.current = a;
        a.onplaying = () => { setPlaying(true); done(true);
          if (i + 1 < chunks.length) { const n = new Audio("/api/medicine-tts?lang=" + encodeURIComponent(short) + "&text=" + encodeURIComponent(chunks[i + 1])); n.preload = "auto"; n.load(); }
        };
        a.onended = () => playChunk(i + 1);
        a.onerror = () => {
          if (token !== playToken.current) return;
          if (attempt < 2) setTimeout(() => playChunk(i, attempt + 1), 350); // retry, don't skip a section
          else if (i === 0) { setPlaying(false); done(false); }
          else playChunk(i + 1);
        };
        const pr = a.play();
        if (pr && pr.catch) pr.catch(() => {
          if (token !== playToken.current) return;
          if (attempt < 2) setTimeout(() => playChunk(i, attempt + 1), 350);
          else if (i === 0) { setPlaying(false); done(false); }
          else playChunk(i + 1);
        });
      };
      playChunk(0);
      // Only declare failure if nothing started after a generous wait;
      // a slow first chunk must not trigger overlapping fallback speech.
      setTimeout(() => { if (!settled && token === playToken.current) { /* keep waiting; audio may still start */ } }, 6000);
    });
  }

  function speakResult(r, chosenLang) {
    const useLang = chosenLang || lang;
    const english = resultVoice(r);
    const cacheKey = "v3full|" + useLang.code + "|" + (r.name || "") + "|" + english.length + "|" + english.slice(0, 80);
    let cached = spokenCache.current.key === cacheKey ? spokenCache.current.text : "";
    if (!cached) { try { cached = window.localStorage.getItem("med-voice:" + cacheKey) || ""; if (cached) spokenCache.current = { key: cacheKey, text: cached }; } catch {} }
    const play = (text) => {
      // Called synchronously from the Listen tap when cached: audio starts
      // inside the user gesture, which mobile browsers require.
      setPlaying(true); // button turns solid green the moment Play is tapped
      playTts(text, useLang.short).then((ok) => {
        if (ok) { setVoiceNotice(""); return; }
        // Audio blocked/failed: fall back to speechSynthesis, then prompt tap.
        unlockSpeech();
        speak(text, useLang.code, (sok) => {
          if (sok === "ended") { setPlaying(false); return; }
          if (!sok) setPlaying(false);
          setVoiceNotice(sok ? "" : "▶ Tap the green Play button to hear the voice.");
        });
      });
    };
    if (cached) { play(cached); return; }
    // Not cached yet (auto-speak right after a result): translate first,
    // cache it so the LISTEN tap plays instantly, then try to play.
    (async () => {
      if (useLang.short !== "en") setBusy("Preparing voice in " + useLang.label + "…");
      let text = english;
      try { text = await voiceTextInLanguage(r, useLang); } catch {}
      setBusy("");
      spokenCache.current = { key: cacheKey, text };
      try { window.localStorage.setItem("med-voice:" + cacheKey, text); } catch {}
      play(text);
    })();
  }

  // Translate + cache the spoken text in the background as soon as a result
  // arrives (or the language changes), and preload the first audio chunk, so
  // tapping the small green Play button starts the voice immediately.
  function prepareVoice(r, chosenLang) {
    const useLang = chosenLang || lang;
    const english = resultVoice(r);
    const cacheKey = "v3full|" + useLang.code + "|" + (r.name || "") + "|" + english.length + "|" + english.slice(0, 80);
    const preload = (text) => {
      const first = chunkText(text)[0];
      if (!first) return;
      try {
        const a = new Audio("/api/medicine-tts?lang=" + encodeURIComponent(useLang.short) + "&text=" + encodeURIComponent(first.slice(0, 190)));
        a.preload = "auto"; a.load();
      } catch { /* ignore */ }
    };
    let cached = spokenCache.current.key === cacheKey ? spokenCache.current.text : "";
    if (!cached) { try { cached = window.localStorage.getItem("med-voice:" + cacheKey) || ""; } catch {} }
    if (cached) { spokenCache.current = { key: cacheKey, text: cached }; preload(cached); return; }
    (async () => {
      let text = english;
      try { text = await voiceTextInLanguage(r, useLang); } catch {}
      spokenCache.current = { key: cacheKey, text };
      try { window.localStorage.setItem("med-voice:" + cacheKey, text); } catch {}
      preload(text);
    })();
  }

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
  useEffect(() => () => { stopCamera(); if (audioRef.current) { try { audioRef.current.pause(); } catch {} } if ("speechSynthesis" in window) window.speechSynthesis.cancel(); }, []);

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
        body: JSON.stringify({ imageBase64: dataUrl.split(",")[1], mimeType: "image/jpeg", language: lang.short }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.configured && data.result) {
        // Complete image recognition: random image -> immediate
        // not-a-medicine message; blurry medicine -> clearer-photo
        // message; readable medicine -> full information.
        setResult(data.result);
        if (data.result.name) setName(data.result.name);
        prepareVoice(data.result);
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
        const msg = text ? ui.notMedicine : ui.unclear;
        const r = { isMedicine: false, name: "", message: msg, voiceText: msg, disclaimer: TEMPLATES[lang.short].disclaimer };
        setResult(r); prepareVoice(r);
        return;
      }
      if (found) {
        // Recognised (e.g. Brufen Pediatric Syrup): explain it straight away.
        setBusy("Found " + found + " — looking up general information…");
        const foundResult = await fetchLookup(found);
        if (foundResult) { setResult(foundResult); prepareVoice(foundResult); return; }
        setError("Found \u201c" + found + "\u201d on the label, but no general information was found for it. Check the name below, or ask the clinic or a pharmacist — do not guess.");
      }
    } catch {
      setError("The label could not be read this time. Please retake a clear, close photo, or type the medicine name below.");
    } finally { setBusy(""); }
  }

  async function fetchLookup(medicineName) {
    try {
      const res = await fetch("/api/medicine-lookup?name=" + encodeURIComponent(medicineName.trim()));
      const data = await res.json().catch(() => ({}));
      return res.ok && data.result ? data.result : null;
    } catch { return null; }
  }

  async function lookup() {
    unlockSpeech();
    if (!name.trim()) return;
    setBusy("Looking up general information…"); setError(""); setResult(null);
    const found = await fetchLookup(name);
    setBusy("");
    if (found) { setResult(found); prepareVoice(found); }
    else setError("No general information was found for that name. Check the spelling on the label, or ask the clinic or a pharmacist — do not guess.");
  }

  function clearAll() {
    setPhoto(""); setResult(null); setOcrText(""); setName(""); setError(""); setBusy(""); setVoiceNotice("");
    spokenCache.current = { key: "", text: "" };
    stopVoice();
  }

  return (
    <section style={box} aria-label="AI Medicine Scanner">
      <p style={{ marginTop: 0, fontSize: 17, lineHeight: 1.55 }}>
        {ui.intro}
      </p>

      <div style={{ ...glassSoft, borderRadius: 20, padding: 14, margin: "0 0 14px" }}>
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

      <input ref={captureRef} type="file" accept="image/*" capture="environment" hidden onChange={onFile} />
      <input ref={fileRef} type="file" accept="image/*" hidden onChange={onFile} />
      {!cameraOn && <button type="button" style={primary} onClick={startCamera}>{ui.scan}</button>}
      {cameraOn && (
        <div>
          <video ref={videoRef} playsInline muted style={{ width: "100%", borderRadius: 20, background: "rgba(0,0,0,.55)", border: "1px solid var(--stroke)", boxShadow: "0 18px 40px rgba(0,0,0,.35)" }} />
          {voiceNotice && <p role="status" style={{ fontWeight: 700, color: "#fde68a" }}>{voiceNotice}</p>}
          <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
            <button type="button" style={primary} onClick={capture}>{ui.takePhoto}</button>
            <button type="button" style={secondary} onClick={stopCamera}>{ui.cancel}</button>
          </div>
        </div>
      )}
      {!cameraOn && (
        <div style={{ display: "grid", gap: 10, marginTop: 10 }}>
          <button type="button" style={secondary} onClick={() => captureRef.current && captureRef.current.click()}>
            {ui.phoneCam}
          </button>
          <button type="button" style={secondary} onClick={() => fileRef.current && fileRef.current.click()}>
            {ui.upload}
          </button>
        </div>
      )}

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

      {ocrText && (
        <div style={{ marginTop: 14 }}>
          <label htmlFor="med-name" style={{ fontWeight: 800 }}>Name read from the label — check / correct it:</label>
          <input id="med-name" value={name} onChange={(e) => setName(e.target.value)}
            style={input} />
          <button type="button" style={primary} onClick={lookup} disabled={!!busy}>{ui.whatFor}</button>
          <details style={{ marginTop: 10 }}><summary>Text read from photo (OCR)</summary><pre style={{ whiteSpace: "pre-wrap" }}>{ocrText}</pre></details>
        </div>
      )}
      {!ocrText && (
        <div style={{ marginTop: 14 }}>
          <label htmlFor="med-name2" style={{ fontWeight: 800 }}>{ui.typeName}</label>
          <input id="med-name2" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. paracetamol — type a new medicine to search again"
            style={input} onKeyDown={(e) => { if (e.key === "Enter") lookup(); }} />
          <button type="button" style={secondary} onClick={lookup} disabled={!!busy || !name.trim()}>{ui.whatFor}</button>
        </div>
      )}

      {result && (
        <article style={{ ...glassSoft, marginTop: 18, borderRadius: 22, padding: 18 }} aria-live="polite">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
            <h2 style={{ margin: "0 0 6px" }}>{result.name || result.message || "Medicine"}</h2>
            <button type="button" aria-label="Clear result and search another medicine" title="Clear / search again" onClick={clearAll}
              style={{ flexShrink: 0, width: 38, height: 38, borderRadius: "50%", border: "1px solid rgba(255,255,255,.55)", background: "rgba(10,25,47,.72)", color: "#fff", fontSize: 19, fontWeight: 800, lineHeight: 1, cursor: "pointer" }}>✕</button>
          </div>
          <button type="button" aria-label={playing ? "Stop voice" : "Play voice"} onClick={() => { if (playing) stopVoice(); else speakResult(result); }}
            style={{ display: "inline-flex", alignItems: "center", gap: 8, width: "auto", padding: "10px 24px", fontSize: 16, fontWeight: 800, borderRadius: 999, cursor: "pointer", margin: "4px 0 12px", transition: "background .2s ease, color .2s ease, box-shadow .2s ease", color: playing ? "#fff" : "#4ade80", border: playing ? "1px solid rgba(167,243,208,.9)" : "1px solid rgba(74,222,128,.65)", background: playing ? "linear-gradient(145deg, rgba(22,197,94,1), rgba(21,128,61,1))" : "linear-gradient(145deg, rgba(22,163,74,.22), rgba(21,128,61,.14))", backdropFilter: "blur(14px) saturate(170%)", WebkitBackdropFilter: "blur(14px) saturate(170%)", boxShadow: playing ? "inset 0 1px 0 rgba(255,255,255,.35), 0 12px 28px rgba(22,163,74,.55)" : "inset 0 1px 0 rgba(255,255,255,.18), 0 10px 24px rgba(0,0,0,.35)" }}>
            {playing ? "⏸ Playing…" : "▶ Play"}
          </button>
          {voiceNotice && <p role="status" style={{ fontWeight: 800, color: "#fde68a", margin: "0 0 10px" }}>{voiceNotice}</p>}
          {result.generic && <p style={{ margin: "0 0 8px" }}><b>{ui.generic}</b> {result.generic}</p>}
          {result.description && <p style={{ lineHeight: 1.6 }}><b>{ui.about}</b> {result.description}</p>}
          {result.labelText && <p style={{ lineHeight: 1.6 }}><b>{ui.labelText}</b> {result.labelText}</p>}
          {(result.benefits || result.generalUse) && <p style={{ lineHeight: 1.6 }}><b>{ui.benefits}</b> {result.benefits || result.generalUse}</p>}
          {result.howUsed && <p style={{ lineHeight: 1.6 }}><b>{ui.how}</b> {result.howUsed}</p>}
          {result.sideEffects && <p style={{ lineHeight: 1.6 }}><b>{ui.side}</b> {result.sideEffects}</p>}
          {result.warnings && <p style={{ lineHeight: 1.6 }}><b>{ui.warnings}</b> {result.warnings}</p>}
          {result.disclaimer && <p style={{ lineHeight: 1.6, fontSize: 14 }}><b>{ui.disclaimer}</b> {result.disclaimer}</p>}
          {result.source && <p style={{ fontSize: 13, opacity: 0.75 }}>Source: {result.source}</p>}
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
