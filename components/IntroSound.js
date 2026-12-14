"use client";
import { useEffect, useRef } from "react";
import { INTRO_CUT_MARKER, introEmbedSrc, useIntroCut } from "../lib/introClip";

// Faraz 14 Dec 2026 23:58 PKT (supersedes sitewide sound): soft intro
// sound ONLY while the hero section is on screen. Scroll below the hero
// -> sound khatam (muted). Back to hero -> soft sound resumes. No sound
// on other pages/sections. Browsers block unmuted autoplay: starts muted,
// unmutes soft on first tap (only if hero is in view). No sound button.
// Hero video itself stays muted — this is the single audio source.
const SOFT_VOLUME = 18;

export default function IntroSound() {
  const frameRef = useRef(null);
  const unlockedRef = useRef(false);
  const heroVisibleRef = useRef(false);
  const allowedRef = useRef(false); // unlocked && hero visible

  useIntroCut(frameRef, { mode: "sound", volume: SOFT_VOLUME, unlockedRef: allowedRef });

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
    const apply = () => {
      allowedRef.current = unlockedRef.current && heroVisibleRef.current;
      if (allowedRef.current) {
        send("unMute");
        send("setVolume", [SOFT_VOLUME]);
        send("playVideo");
      } else {
        send("mute");
      }
    };

    const unlock = () => {
      if (unlockedRef.current) return;
      unlockedRef.current = true;
      apply();
      timers.push(setTimeout(apply, 700));
      timers.push(setTimeout(apply, 1800));
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("touchstart", unlock);
      window.removeEventListener("keydown", unlock);
    };
    window.addEventListener("pointerdown", unlock);
    window.addEventListener("touchstart", unlock, { passive: true });
    window.addEventListener("keydown", unlock);

    // Hero-visibility observer; re-checked periodically so client-side
    // navigation to/from the home page is handled (no hero = no sound).
    let io = null;
    let observed = null;
    const watch = () => {
      const hero = document.querySelector(".ui2GlassCard");
      if (hero === observed) return;
      io?.disconnect();
      observed = hero;
      if (!hero) { heroVisibleRef.current = false; apply(); return; }
      io = new IntersectionObserver(
        (es) => { heroVisibleRef.current = es[0].isIntersecting; apply(); },
        { threshold: 0.12 }
      );
      io.observe(hero);
    };
    watch();
    const poll = setInterval(watch, 1000);

    return () => {
      timers.forEach(clearTimeout);
      clearInterval(poll);
      io?.disconnect();
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("touchstart", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, []);

  return (
    <iframe
      ref={frameRef}
      className="introSoundPlayer"
      data-intro-sound={`${INTRO_CUT_MARKER}-soft-${SOFT_VOLUME}-hero-only`}
      data-intro-cut={INTRO_CUT_MARKER}
      src={introEmbedSrc()}
      title="Dr Murtaza Clinic Canada intro sound"
      allow="autoplay; encrypted-media"
      aria-hidden="true"
      tabIndex={-1}
    />
  );
}
