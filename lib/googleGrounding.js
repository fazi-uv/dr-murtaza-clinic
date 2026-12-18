// Google Search grounding via Gemini (Faraz 19 Dec 2026): verify the
// EXACT medicine on Google and return factual information close to the
// source wording (short factual sentences, professional English), with
// source names/links. No long verbatim copying. Returns null when
// grounding is unavailable on the key/model so callers fall back to the
// curated homeopathic list / openFDA exact label.
export async function googleGroundedInfo(name, medicineType) {
  const key = process.env.GEMINI_API_KEY || process.env.GOOGLE_AI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY;
  if (!key || !name) return null;
  const models = [...new Set([process.env.GEMINI_MODEL || "gemini-3.5-flash-lite", "gemini-3.5-flash", "gemini-2.5-flash"])];
  const prompt = [
    `Search Google for the exact medicine "${name}"${medicineType ? ` (${medicineType})` : ""} and report factual general information about THIS exact medicine only.`,
    "CRITICAL: If the name is a single homeopathic remedy (for example Ignatia / Ignatia Amara), report that single remedy itself — never a combination product that merely contains it as one ingredient, and never a similarly named different medicine. Only report a combination product if the searched name itself is that combination product's name.",
    "Keep wording close to the source factual description in professional proper English — do not simplify or dumb it down — but use short factual sentences, not long copied passages.",
    "For homeopathic remedies, state traditional use cautiously (traditionally used in homeopathy for ...); no proven-cure claim.",
    "Never give a dose, diagnosis, prescription, or personal instruction.",
    "Reply with ONLY a JSON object, no markdown, keys: exactName (the exact medicine your information is about), benefits (factual uses/benefits as described by sources), howUsed (when/how generally used, no dose amounts), sideEffects (generally listed side effects or cautions), warnings (general warnings). If you cannot verify this exact medicine, set exactName to empty string.",
  ].join(" ");
  try {
    let data = null;
    for (const model of models) {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": key },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            tools: [{ google_search: {} }],
            generationConfig: { temperature: 0.1 },
          }),
        }
      );
      if (!res.ok) {
        console.error("google grounding unavailable", model, res.status, (await res.text().catch(() => "")).slice(0, 200));
        continue;
      }
      data = await res.json();
      if (data?.candidates?.[0]?.content?.parts?.length) break;
      data = null;
    }
    if (!data) return null;
    const cand = data?.candidates?.[0];
    const text = cand?.content?.parts?.map((p) => p.text || "").join("") || "";
    const jsonText = text.replace(/^```json\s*|\s*```$/g, "").trim();
    const start = jsonText.indexOf("{"), end = jsonText.lastIndexOf("}");
    if (start < 0 || end <= start) return null;
    const parsed = JSON.parse(jsonText.slice(start, end + 1));
    if (!parsed.exactName || !parsed.benefits) return null;
    // Exact-name guard: grounded info must be about the searched medicine,
    // not a combination/other product containing it.
    const norm = (t) => String(t || "").toLowerCase().replace(/[^a-z0-9 ]/g, " ")
      .replace(/\b\d+\s*(c|x|ch|lm|mg|ml|g)\b/g, " ")
      .replace(/\b(homeopathic|remedy|tablets?|globules|pellets|drops?)\b/g, " ")
      .replace(/\s+/g, " ").trim();
    const want = norm(name), got = norm(parsed.exactName);
    const aliases = { ignatia: ["ignatia", "ignatia amara"], "ignatia amara": ["ignatia", "ignatia amara"] };
    const ok = (aliases[want] || [want]).includes(got) || got === want ||
      (got.length <= want.length + 12 && (got.includes(want) || want.includes(got)));
    if (!ok) return null;
    const chunks = cand?.groundingMetadata?.groundingChunks || [];
    const sources = [];
    for (const c of chunks) {
      const uri = c?.web?.uri, title = c?.web?.title;
      if (uri && !sources.some((s) => s.url === uri)) sources.push({ title: String(title || uri).slice(0, 120), url: uri });
      if (sources.length >= 5) break;
    }
    const clean = (t, max) => String(t || "").replace(/\s+/g, " ").trim().slice(0, max);
    return {
      exactName: clean(parsed.exactName, 120),
      benefits: clean(parsed.benefits, 700),
      howUsed: clean(parsed.howUsed, 650),
      sideEffects: clean(parsed.sideEffects, 650),
      warnings: clean(parsed.warnings, 700),
      sources,
    };
  } catch (e) {
    console.error("google grounding failed", e && e.message);
    return null;
  }
}
