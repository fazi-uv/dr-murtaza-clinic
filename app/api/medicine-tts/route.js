// Free server-side TTS proxy (Google Translate voice) so mobile browsers
// that silently block speechSynthesis still play real audio. Text is one
// short chunk (<=200 chars) per request; the client plays chunks in order.
const LANGS = { en: "en", ur: "ur", hi: "hi", pa: "pa", zh: "zh-CN" };
export async function GET(req) {
  const url = new URL(req.url);
  const text = (url.searchParams.get("text") || "").trim().slice(0, 200);
  const lang = LANGS[url.searchParams.get("lang") || "en"] || "en";
  if (!text) return new Response("missing text", { status: 400 });
  const src = "https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=" +
    encodeURIComponent(lang) + "&q=" + encodeURIComponent(text);
  try {
    const res = await fetch(src, {
      headers: { "User-Agent": "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36" },
    });
    if (!res.ok || !res.body) return new Response("tts failed", { status: 502 });
    return new Response(res.body, {
      headers: { "Content-Type": "audio/mpeg", "Cache-Control": "public, max-age=86400" },
    });
  } catch {
    return new Response("tts failed", { status: 502 });
  }
}
