"use client";
import { useEffect, useRef } from "react";
import { INTRO_CUT_MARKER, introEmbedSrc, useIntroCut } from "../lib/introClip";

// Faraz 14 Dec 2026: the SAME sound from behind the intro video, softer,
// playing through the whole website. This player lives in the root layout,
// so it keeps playing across pages (/, /product, /reviews, /booking) and
// while scrolling below the hero. The hero video itself stays muted —
// this is the single audio source, so there is no double audio.
// Browsers block unmuted autoplay: it starts muted and unmutes at soft
// volume on the first tap/click/keypress. No visible sound button.
// Clip cut: useIntroCut hard-restarts at the point Dr Murtaza's name
// starts appearing in the intro — the full video never plays.
const SOFT_VOLUME = 18;

export default function IntroSound() {
  const frameRef = useRef(null);
  const unlockedRef = useRef(false);

  useIntroCut(frameRef, { mode: "sound", volume: SOFT_VOLUME, unlockedRef });

  useEffect(() => {
    const timers = [];
    const send = (func, args = []) => {
      try {
        frameRef.current?.contentWindow?.postMessage(
          JSON.stringify({ event: "command", func, args }),
          "*"
        );
      } catch {}
    };
    const applySoftSound = () => {
      send("unMute");
      send("setVolume", [SOFT_VOLUME]);
      send("playVideo");
    };
    const unlock = () => {
      if (unlockedRef.current) return;
      unlockedRef.current = true;
      // Player may still be loading on first tap — re-apply a few times.
      applySoftSound();
      timers.push(setTimeout(applySoftSound, 700));
      timers.push(setTimeout(applySoftSound, 1800));
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("touchstart", unlock);
      window.removeEventListener("keydown", unlock);
    };
    window.addEventListener("pointerdown", unlock);
    window.addEventListener("touchstart", unlock, { passive: true });
    window.addEventListener("keydown", unlock);
    return () => {
      timers.forEach(clearTimeout);
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("touchstart", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, []);

  return (
    <iframe
      ref={frameRef}
      className="introSoundPlayer"
      data-intro-sound={`${INTRO_CUT_MARKER}-soft-${SOFT_VOLUME}-sitewide`}
      data-intro-cut={INTRO_CUT_MARKER}
      src={introEmbedSrc()}
      title="Dr Murtaza Clinic Canada intro sound"
      allow="autoplay; encrypted-media"
      aria-hidden="true"
      tabIndex={-1}
    />
  );
}
