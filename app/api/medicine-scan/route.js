export const runtime = "nodejs";

// Complete image recognition for the Medicine Scanner using Gemini vision.
// Requires GEMINI_API_KEY as a server-side secret (Vercel env var).
// Without it, returns { configured: false } and the page falls back to
// in-browser OCR + the medicine-lookup route. The key is never sent to
// the browser and must never be committed to the repo.
//
// Behaviour (Faraz, 18 Dec 2026): recognise the complete image — what the
// thing is and what it is about. If it is NOT a medicine image, say so
// immediately in the selected language. Only for a medicine image give
// the medicine information. General information only: no diagnosis, no
// dosage/prescription advice.
const LANGUAGES = {
  en: "English",
  ur: "Urdu (Urdu script)",
  hi: "Hindi (Devanagari script)",
  pa: "Punjabi (Gurmukhi script)",
  zh: "Simplified Chinese",
};
const NOT_MEDICINE = {
  en: "This is not a medicine. This is a random image. Please use a medicine image.",
  ur: "یہ دوا نہیں ہے۔ یہ ایک عام تصویر ہے۔ براہ کرم دوا کی تصویر استعمال کریں۔",
  hi: "यह दवा नहीं है। यह एक सामान्य तस्वीर है। कृपया दवा की तस्वीर इस्तेमाल करें।",
  pa: "ਇਹ ਦਵਾਈ ਨਹੀਂ ਹੈ। ਇਹ ਇੱਕ ਆਮ ਤਸਵੀਰ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ ਦਵਾਈ ਦੀ ਤਸਵੀਰ ਵਰਤੋ।",
  zh: "这不是药品。这是一张普通图片。请使用药品图片。",
};
const UNCLEAR = {
  en: "Please give us a clear picture of the medicine. The image is not clear enough to read. Please take a closer, brighter photo with the medicine label clearly visible.",
  ur: "براہ کرم ہمیں دوا کی واضح تصویر دیں۔ تصویر اتنی واضح نہیں ہے کہ پڑھی جا سکے۔ براہ کرم قریب سے روشن تصویر لیں جس میں دوا کا لیبل صاف نظر آئے۔",
  hi: "कृपया हमें दवा की साफ़ तस्वीर दें। तस्वीर इतनी साफ़ नहीं है कि पढ़ी जा सके। कृपया पास से रोशनी में तस्वीर लें जिसमें दवा का लेबल साफ़ दिखे।",
  pa: "ਕਿਰਪਾ ਕਰਕੇ ਸਾਨੂੰ ਦਵਾਈ ਦੀ ਸਾਫ਼ ਤਸਵੀਰ ਦਿਓ। ਤਸਵੀਰ ਇੰਨੀ ਸਾਫ਼ ਨਹੀਂ ਹੈ ਕਿ ਪੜ੍ਹੀ ਜਾ ਸਕੇ। ਕਿਰਪਾ ਕਰਕੇ ਨੇੜੇ ਤੋਂ ਰੋਸ਼ਨੀ ਵਿੱਚ ਤਸਵੀਰ ਲਓ ਜਿਸ ਵਿੱਚ ਦਵਾਈ ਦਾ ਲੇਬਲ ਸਾਫ਼ ਦਿਖੇ।",
  zh: "请给我们一张清晰的药品照片。图片不够清晰，无法辨认。请近距离在明亮处拍摄，确保药品标签清晰可见。",
};

export async function POST(req) {
  const key = process.env.GEMINI_API_KEY || process.env.GOOGLE_AI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY;
  if (!key) return Response.json({ configured: false });

  let body;
  try { body = await req.json(); } catch { return Response.json({ configured: true, error: "bad request" }, { status: 400 }); }
  const imageBase64 = String(body.imageBase64 || "").replace(/^data:[^,]+,/, "");
  const mimeType = ["image/jpeg", "image/png", "image/webp"].includes(body.mimeType) ? body.mimeType : "image/jpeg";
  const langShort = LANGUAGES[String(body.language || "").slice(0, 2)] ? String(body.language).slice(0, 2) : "en";
  // Recognition is ALWAYS in English (Faraz 18 Dec 2026): the same image
  // recognised in English said "not a medicine" when Punjabi was selected.
  // The selected language only localises the spoken message; the client
  // translates the voice. Recognition must never depend on voice language.
  const language = "English";
  if (!imageBase64 || imageBase64.length > 8000000) {
    return Response.json({ configured: true, error: "photo too large or missing" }, { status: 400 });
  }

  // gemini-3.5-flash-lite is the current stable vision model. (The previous
  // default "gemini-3.5-flash-lite" is not a valid model name, so every
  // scan would have failed and silently fallen back to OCR.)
  const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
  const prompt = [
    "You are the image recognition system for a clinic website Medicine Scanner.",
    "First recognise the COMPLETE image: what thing is in the image and what it is about.",
    `Write every human-readable field in ${language}, in simple clear sentences. Keep medicine/brand names as printed on the label.`,
    "Reply with ONLY a JSON object, no markdown, with keys:",
    "isMedicine (true only if the image clearly shows a medicine, medicine package, bottle, strip, syrup, tablets, or a medicine label; false for any random/non-medicine image),",
    "readable (true/false: could you actually read a medicine name in the photo?),",
    "description (what is in the image and what it is about, one or two simple sentences),",
    "labelText (the important text readable in the image, or empty string),",
    "name (FULL product name exactly as readable including form, e.g. 'Brufen Pediatric Syrup', or empty string),",
    "generic (generic/ingredient name if readable, else empty string),",
    "benefits (simple sentences: benefits/uses generally stated for this medicine; if not readable/known, say so, do not invent),",
    "howUsed (when/how it is generally used according to the label; NEVER give a dose amount, frequency for this person, or prescription instruction),",
    "sideEffects (possible side effects generally listed for this medicine; if not known, say to ask a pharmacist; do not invent),",
    "warnings (general label warnings/cautions; no specific dosage instructions).",
    "Rules: never diagnose, never prescribe, never give a personal dose. If it is not a medicine, set isMedicine=false, readable=false, name empty, and still describe what the image actually shows in description. If it looks like a medicine but the label is blurry/unreadable, set isMedicine=true, readable=false, name empty. Do not invent a name or facts you cannot see.",
  ].join(" ");

  const recognise = async () => {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }, { inline_data: { mime_type: mimeType, data: imageBase64 } }] }],
          generationConfig: { temperature: 0.1, responseMimeType: "application/json" },
        }),
      }
    );
    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      console.error("medicine-scan Gemini error", res.status, detail.slice(0, 300));
      const err = new Error("identification service unavailable"); err.status = res.status; throw err;
    }
    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") || "";
    return JSON.parse(text.replace(/^```json\s*|\s*```$/g, ""));
  };
  try {
    let parsed = await recognise();
    // Borderline photo: one confirmation look before saying "not a
    // medicine" / unreadable, so the same image gives the same answer.
    if (parsed.isMedicine === false || !parsed.readable || !parsed.name) {
      try {
        const again = await recognise();
        if (again.isMedicine !== false && again.readable && again.name) parsed = again;
        else if (parsed.isMedicine === false && again.isMedicine !== false) parsed = again;
      } catch { /* keep first result */ }
    }
    const disclaimer = "This is general information only, not medical advice and not a prescription or personal dose. Confirm with Dr. Murtaza, your doctor, or a pharmacist before taking any medicine.";

    if (parsed.isMedicine === false) {
      return Response.json({
        configured: true,
        result: {
          isMedicine: false,
          readable: false,
          name: "",
          description: String(parsed.description || "").slice(0, 500),
          labelText: String(parsed.labelText || "").slice(0, 500),
          message: NOT_MEDICINE[langShort],
          voiceText: NOT_MEDICINE[langShort],
          disclaimer,
          source: "AI image recognition (Gemini)",
        },
      });
    }
    if (!parsed.readable || !parsed.name) {
      return Response.json({
        configured: true,
        result: {
          isMedicine: true,
          readable: false,
          name: "",
          description: String(parsed.description || "").slice(0, 500),
          labelText: String(parsed.labelText || "").slice(0, 500),
          message: UNCLEAR[langShort],
          voiceText: UNCLEAR[langShort],
          disclaimer,
          source: "AI image recognition (Gemini)",
        },
      });
    }
    const result = {
      isMedicine: true,
      readable: true,
      name: String(parsed.name || "").slice(0, 120),
      generic: String(parsed.generic || "").slice(0, 160),
      description: String(parsed.description || "").slice(0, 500),
      labelText: String(parsed.labelText || "").slice(0, 700),
      benefits: String(parsed.benefits || parsed.generalUse || "").slice(0, 700),
      generalUse: String(parsed.benefits || parsed.generalUse || "").slice(0, 700),
      howUsed: String(parsed.howUsed || "Use only as directed on the package label or by your doctor or pharmacist.").slice(0, 650),
      sideEffects: String(parsed.sideEffects || "Side effects are not clear from this photo. Ask your doctor or pharmacist what to watch for.").slice(0, 650),
      warnings: String(parsed.warnings || "Confirm with your doctor or pharmacist before taking any medicine.").slice(0, 700),
      disclaimer,
      language: langShort,
      source: "AI image recognition of your photo (Gemini) — general information only",
    };
    result.voiceText = [result.description, result.benefits, result.howUsed, result.sideEffects, result.warnings].filter(Boolean).join(" ");
    return Response.json({ configured: true, result });
  } catch (e) {
    console.error("medicine-scan failed", e && e.message);
    if (e && e.status) return Response.json({ configured: true, error: "identification service unavailable", status: e.status }, { status: 502 });
    return Response.json({ configured: true, error: "identification failed" }, { status: 502 });
  }
}
