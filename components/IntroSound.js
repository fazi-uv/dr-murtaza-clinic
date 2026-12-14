"use client";
import { useEffect, useRef } from "react";
import { INTRO_CUT_MARKER, introEmbedSrc, useIntroCut } from "../lib/introClip";

// Faraz 14-15 Dec 2026: hero par soft intro sound; hero se neeche jayein
// to intro sound khatam aur bilkul halki soft ambient pad (sukoon) smooth
// crossfade ke saath. Back to hero -> intro sound again. Starts after
// first tap (browser rule). No sound button.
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
    const applyAmbientRef = { current: null };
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
      applyAmbientRef.current?.();
    };

    // Very soft ambient pad (WebAudio, no file): warm sine chord through
    // a lowpass filter, gain crossfaded in below hero / out at hero.
    let audioCtx = null, ambientGain = null;
    const ensureAmbient = () => {
      if (audioCtx) return;
      try {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const filter = audioCtx.createBiquadFilter();
        filter.type = "lowpass"; filter.frequency.value = 520;
        ambientGain = audioCtx.createGain(); ambientGain.gain.value = 0;
        filter.connect(ambientGain); ambientGain.connect(audioCtx.destination);
        [174.61, 261.63, 329.63, 392].forEach((f, i) => {
          const o = audioCtx.createOscillator(); o.type = "sine"; o.frequency.value = f;
          const g = audioCtx.createGain(); g.gain.value = [0.5, 0.34, 0.24, 0.16][i];
          const lfo = audioCtx.createOscillator(); lfo.frequency.value = 0.05 + i * 0.017;
          const lfoGain = audioCtx.createGain(); lfoGain.gain.value = 0.08;
          lfo.connect(lfoGain); lfoGain.connect(g.gain);
          o.connect(g); g.connect(filter); o.start(); lfo.start();
        });
      } catch {}
    };
    const applyAmbient = () => {
      const belowHero = unlockedRef.current && !heroVisibleRef.current;
      if (belowHero) ensureAmbient();
      if (!audioCtx || !ambientGain) return;
      audioCtx.resume?.();
      const t = audioCtx.currentTime;
      ambientGain.gain.cancelScheduledValues(t);
      ambientGain.gain.setValueAtTime(ambientGain.gain.value, t);
      ambientGain.gain.linearRampToValueAtTime(belowHero ? 0.028 : 0, t + 1.6);
    };

    applyAmbientRef.current = applyAmbient;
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
      data-intro-sound={`${INTRO_CUT_MARKER}-soft-${SOFT_VOLUME}-hero-intro-below-ambient`}
      data-intro-cut={INTRO_CUT_MARKER}
      src={introEmbedSrc()}
      title="Dr Murtaza Clinic Canada intro sound"
      allow="autoplay; encrypted-media"
      aria-hidden="true"
      tabIndex={-1}
    />
  );
}
