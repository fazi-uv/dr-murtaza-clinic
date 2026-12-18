export const runtime = "nodejs";

// Translates the scanner's spoken result into the user's chosen listening
// language using Gemini, when GEMINI_API_KEY is set as a server-side secret
// (Vercel env var). Without it, returns { configured: false } and the page
// falls back to a free browser-side translation + localised templates.
// The key is never sent to the browser and must never be committed.
const LANGUAGES = {
  en: "English",
  ur: "Urdu (Urdu script)",
  hi: "Hindi (Devanagari script)",
  pa: "Punjabi (Gurmukhi script)",
  zh: "Simplified Chinese",
};

export async function POST(req) {
  const key = process.env.GEMINI_API_KEY || process.env.GOOGLE_AI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY;
  if (!key) return Response.json({ configured: false });

  let body;
  try { body = await req.json(); } catch { return Response.json({ configured: true, error: "bad request" }, { status: 400 }); }
  const text = String(body.text || "").slice(0, 3000);
  const language = LANGUAGES[String(body.language || "").slice(0, 2)];
  if (!text || !language) return Response.json({ configured: true, error: "text and language required" }, { status: 400 });
  if (String(body.language).startsWith("en")) return Response.json({ configured: true, translated: text });

  const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
  const prompt = [
    `Translate the following medicine general-information text into ${language}, for listening aloud.`,
    "Use simple, clear, spoken sentences. Keep the medicine/brand name unchanged.",
    "Translate everything faithfully, including benefits/uses, when/how generally used, possible side effects, warnings, and the disclaimer.",
    "Do not add any new medical facts, diagnosis, prescription, or dose. Do not add explanations or headings that are not in the text.",
    "Reply with ONLY the translated text, no markdown.",
    "",
    text,
  ].join("\n");

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.1 },
        }),
      }
    );
    if (!res.ok) return Response.json({ configured: true, error: "translation service unavailable" }, { status: 502 });
    const data = await res.json();
    const translated = (data?.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") || "").trim().slice(0, 3500);
    if (!translated) return Response.json({ configured: true, error: "translation empty" }, { status: 502 });
    return Response.json({ configured: true, translated });
  } catch {
    return Response.json({ configured: true, error: "translation failed" }, { status: 502 });
  }
}
