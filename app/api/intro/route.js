import { INTRO_VIDEO_B64 } from "../../../lib/introVideoData";

// Self-hosted hero intro clip served as a real video/mp4 file.
// Faraz 15 Dec 00:11-00:12 PKT: upload the cut clip; it ENDS at the full
// Dr Murtaza name — no Singh/studio segment after it. The MP4 is stored
// base64 in lib/introVideoData.js because the GitHub connector pushes
// UTF-8 files only; this route decodes it once and serves it with
// Range support so phones can stream/loop it natively (no YouTube
// pause/loading/title overlays).
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

let cached = null;
function videoBuffer() {
  if (!cached) cached = Buffer.from(INTRO_VIDEO_B64, "base64");
  return cached;
}

const HEADERS = {
  "Content-Type": "video/mp4",
  "Accept-Ranges": "bytes",
  "Cache-Control": "public, max-age=31536000, immutable",
  "X-Intro-Clip": "self-hosted-ends-at-dr-murtaza-name-continuous-loop-flow",
};

export function GET(request) {
  const buf = videoBuffer();
  const range = request.headers.get("range");
  const match = range && /^bytes=(\d*)-(\d*)$/.exec(range.trim());
  if (match && (match[1] || match[2])) {
    let start = match[1] ? parseInt(match[1], 10) : 0;
    let end = match[2] ? parseInt(match[2], 10) : buf.length - 1;
    if (!match[1] && match[2]) {
      // Suffix range: last N bytes.
      start = Math.max(0, buf.length - parseInt(match[2], 10));
      end = buf.length - 1;
    }
    if (start > end || start >= buf.length) {
      return new Response(null, {
        status: 416,
        headers: { ...HEADERS, "Content-Range": `bytes */${buf.length}` },
      });
    }
    end = Math.min(end, buf.length - 1);
    const chunk = buf.subarray(start, end + 1);
    return new Response(chunk, {
      status: 206,
      headers: {
        ...HEADERS,
        "Content-Range": `bytes ${start}-${end}/${buf.length}`,
        "Content-Length": String(chunk.length),
      },
    });
  }
  return new Response(buf, {
    headers: { ...HEADERS, "Content-Length": String(buf.length) },
  });
}

export function HEAD() {
  const buf = videoBuffer();
  return new Response(null, {
    headers: { ...HEADERS, "Content-Length": String(buf.length) },
  });
}
