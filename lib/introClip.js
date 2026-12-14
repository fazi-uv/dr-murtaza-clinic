"use client";
import { useEffect } from "react";

// Faraz 14 Dec 2026 23:21 PKT: background clip must CUT where Dr Murtaza's
// name/title starts appearing in the blue intro, then restart — the whole
// video must NOT play in the background. The embed end=17 parameter was
// ignored on his phone (loop=1&playlist overrides it), so looping is now
// done purely in JS: a watchdog polls the player's real currentTime via
// the YouTube IFrame API postMessage channel, with a wall-clock fallback,
// and hard-restarts (seekTo 0 + play) at the cut point for BOTH the hero
// visual player and the sitewide IntroSound player.
export const INTRO_ID = "GTp2STmKXDA";
// Blue intro: name/title starts appearing ~14-15s, title is on screen at
// ~15s, studio/talking segment begins ~20s. Cut at 16s: name has just
// appeared, studio never shows.
export const INTRO_CUT_SECONDS = 16;
export const INTRO_CUT_MARKER = `${INTRO_ID}-intro-cut-${INTRO_CUT_SECONDS}s-watchdog`;

export function introEmbedSrc() {
  // No loop/playlist/end params: they made the player ignore the cut and
  // play the full video. JS watchdog below owns restarting.
  return `https://www.youtube-nocookie.com/embed/${INTRO_ID}?autoplay=1&mute=1&start=0&controls=0&disablekb=1&fs=0&iv_load_policy=3&rel=0&playsinline=1&modestbranding=1&enablejsapi=1`;
}

// mode: "muted" (hero visuals) or "sound" (sitewide soft intro sound;
// unlockedRef.current flips true on first user tap).
export function useIntroCut(frameRef, { mode = "muted", volume = 18, unlockedRef = null, onMask = null } = {}) {
  useEffect(() => {
    let anchor = null; // wall-clock ms when player time was 0 (estimated)
    let lastInfoAt = 0; // last infoDelivery with a real currentTime
    let lastRestartAt = 0;
    let disposed = false;

    const send = (func, args = []) => {
      try {
        frameRef.current?.contentWindow?.postMessage(
          JSON.stringify({ event: "command", func, args }),
          "*"
        );
      } catch {}
    };
    const applyAudio = () => {
      if (mode === "sound" && unlockedRef?.current) {
        send("unMute");
        send("setVolume", [volume]);
      } else {
        send("mute");
      }
    };
    let maskTimer = null;
    const showMask = () => { onMask?.(true); clearTimeout(maskTimer); maskTimer = setTimeout(() => { if (!disposed) onMask?.(false); }, 1800); };
    const restart = () => {
      const now = Date.now();
      if (now - lastRestartAt < 1200) return;
      lastRestartAt = now;
      showMask(); // navy mask covers seek/buffering spinner (Faraz 23:57)
      anchor = now;
      send("seekTo", [0, true]);
      send("playVideo");
      applyAudio();
      // Seek can land late on slow phones; re-assert once.
      setTimeout(() => { if (!disposed) { send("playVideo"); applyAudio(); } }, 600);
    };

    // Ask the player to stream infoDelivery (currentTime/playerState).
    const handshake = () => {
      try {
        frameRef.current?.contentWindow?.postMessage(
          JSON.stringify({ event: "listening", id: INTRO_CUT_MARKER, channel: "widget" }),
          "*"
        );
      } catch {}
    };

    const onMessage = (e) => {
      if (!frameRef.current || e.source !== frameRef.current.contentWindow) return;
      let data = e.data;
      if (typeof data === "string") { try { data = JSON.parse(data); } catch { return; } }
      const info = data?.info;
      if (!info) return;
      if (typeof info.currentTime === "number") {
        lastInfoAt = Date.now();
        anchor = lastInfoAt - info.currentTime * 1000;
        if (info.currentTime >= INTRO_CUT_SECONDS) restart();
      }
      if (info.playerState === 0) restart(); // ended -> back to intro start
      if (info.playerState === 2) { send("playVideo"); applyAudio(); } // paused -> resume, no pause icon
      if (info.playerState === 3 || info.playerState === -1 || info.playerState === 5) showMask();
      if (info.playerState === 2) showMask(); // paused icon must never show
      if (info.playerState === 1) { // playing: wait, then fade cover out
        clearTimeout(maskTimer);
        maskTimer = setTimeout(() => { if (!disposed) onMask?.(false); }, 900);
      }
    };
    window.addEventListener("message", onMessage);

    const frame = frameRef.current;
    const onLoad = () => {
      handshake();
      if (anchor === null) anchor = Date.now();
      applyAudio();
      send("setPlaybackQuality", ["small"]); // warm + light: less buffering
      send("playVideo");
    };
    frame?.addEventListener("load", onLoad);
    handshake();

    // Watchdog: real player time when available; wall clock otherwise.
    // If infoDelivery is flowing we trust it (buffering-safe) and only use
    // the wall clock as a late backstop; if it never arrives, the wall
    // clock alone enforces the cut so the full video can never play.
    const timer = setInterval(() => {
      handshake();
      if (anchor === null) return;
      const elapsed = (Date.now() - anchor) / 1000;
      const infoFresh = Date.now() - lastInfoAt < 3000;
      const limit = infoFresh ? INTRO_CUT_SECONDS + 3 : INTRO_CUT_SECONDS + 0.4;
      if (elapsed >= limit) restart();
    }, 200);

    return () => {
      disposed = true;
      clearInterval(timer); clearTimeout(maskTimer);
      window.removeEventListener("message", onMessage);
      frame?.removeEventListener("load", onLoad);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
