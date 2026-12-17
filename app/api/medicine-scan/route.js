export const runtime = "nodejs";

// Identifies a medicine from a label photo using the free Gemini API.
// Requires GEMINI_API_KEY as a server-side secret (Vercel env var).
// Without it, returns { configured: false } and the page falls back to
// in-browser OCR + the medicine-lookup route. The key is never sent to
// the browser and must never be committed to the repo.
export async function POST(req) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return Response.json({ configured: false });

  let body;
  try { body = await req.json(); } catch { return Response.json({ configured: true, error: "bad request" }, { status: 400 }); }
  const imageBase64 = String(body.imageBase64 || "");
  const mimeType = ["image/jpeg", "image/png", "image/webp"].includes(body.mimeType) ? body.mimeType : "image/jpeg";
  if (!imageBase64 || imageBase64.length > 6000000) {
    return Response.json({ configured: true, error: "photo too large or missing" }, { status: 400 });
  }

  const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
  const prompt = [
    "You are reading a photo of a medicine label for a clinic website tool.",
    "Reply with ONLY a JSON object, no markdown, with keys:",
    "name (FULL product name exactly as readable including form, e.g. 'Brufen Pediatric Syrup', or empty string),",
    "generic (generic/ingredient name if readable, else empty string),",
    "benefits (simple sentences: benefits/uses generally stated for this medicine on its official label; if not readable/known, say so, do not invent),",
    "howUsed (when/how it is generally used according to the label, e.g. with food or as directed on the package; NEVER give a dose amount, frequency for this person, or prescription instruction),",
    "sideEffects (possible side effects generally listed on the official label; if not readable/known, say side effects are not clear from the photo and to ask a pharmacist; do not invent),",
    "warnings (general label warnings/cautions; no specific dosage instructions),",
    "readable (true/false: could you actually read a medicine name in the photo?),",
    "voiceText (spoken version covering ALL of: name, benefits/uses, when/how generally used, possible side effects, warnings, then: 'This is general information only, not medical advice. Confirm with your doctor or pharmacist before taking it.').",
    "Rules: source everything from the label photo / official label information only; never diagnose, never prescribe, never give a personal dose. If the label is unreadable or it is not a medicine, set readable=false, name empty, and benefits to a sentence asking for a clearer photo of the label. Do not invent a name or facts you cannot read.",
  ].join(" ");

  try {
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
    if (!res.ok) return Response.json({ configured: true, error: "identification service unavailable" }, { status: 502 });
    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") || "";
    const parsed = JSON.parse(text.replace(/^```json\s*|\s*```$/g, ""));
    const result = {
      name: String(parsed.name || "").slice(0, 120),
      generic: String(parsed.generic || "").slice(0, 160),
      benefits: String(parsed.benefits || parsed.generalUse || "").slice(0, 700),
      generalUse: String(parsed.benefits || parsed.generalUse || "").slice(0, 700),
      howUsed: String(parsed.howUsed || "Use only as directed on the package label or by your doctor or pharmacist.").slice(0, 650),
      sideEffects: String(parsed.sideEffects || "Side effects are not clear from this photo. Ask your doctor or pharmacist what to watch for.").slice(0, 650),
      warnings: String(parsed.warnings || "Confirm with your doctor or pharmacist before taking any medicine.").slice(0, 700),
      disclaimer: "This is general information only, not medical advice and not a prescription or personal dose. Confirm with Dr. Murtaza, your doctor, or a pharmacist before taking any medicine.",
      voiceText: String(parsed.voiceText || "").slice(0, 2200),
      source: "AI reading of your label photo (Gemini) — general information only",
    };
    if (!result.voiceText && result.name) {
      result.voiceText = `This looks like ${result.name}. Benefits and uses: ${result.benefits} When and how it is generally used: ${result.howUsed} Possible side effects: ${result.sideEffects} Warnings: ${result.warnings} ${result.disclaimer}`;
    }
    if (!parsed.readable || !result.name) {
      result.name = "Label not clear";
      result.benefits = result.generalUse = result.benefits || "The medicine name could not be read clearly. Please take a closer, brighter photo of the front label.";
      result.voiceText = "The label was not clear enough to read. Please take a closer, brighter photo of the front label, or type the medicine name.";
    }
    return Response.json({ configured: true, result });
  } catch {
    return Response.json({ configured: true, error: "identification failed" }, { status: 502 });
  }
}
