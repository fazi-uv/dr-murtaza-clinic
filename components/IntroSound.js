"use client";
import { useEffect } from "react";

// Faraz 15 Dec 2026: ONE sound throughout — the intro clip's own sound.
// Hero par soft-medium volume; hero se neeche WAHI sound halki medium
// awaaz mein background mein chalta rahe. No ambient pad, no button.
// Starts after first tap (browser autoplay rule).
//
// Continuous loop flow (00:44): the native <video loop> restart left a
// halka sa pause at the transition (sound khatam -> dobara start).
// So the sound no longer comes from the looping video element (it stays
// muted, visual only). Instead WebAudio plays the same clip audio with
// dual-buffer overlap: each pass starts CROSSFADE seconds before the
// previous pass ends, equal-power crossfading tail into head, so there
// is no pause, click or dip at the loop point — flow lagataar rehta hai.
const HERO_VOLUME = 0.45;
const BELOW_VOLUME = 0; // Faraz 15 Dec 01:41: sound sirf hero tak, neeche fade out
const CROSSFADE = 2.0; // seconds of tail/head overlap at every loop point
const CLIP_URL = "/api/intro?v=continuous-loop-3";

export default function IntroSound() {
  useEffect(() => {
    let unlocked = false;
    let heroVisible = false;
    let chatOpen = false;
    let io = null;
    let observed = null;
    let ctx = null;
    let master = null;
    let buffer = null;
    let started = false;
    let nextStart = 0;
    let scheduler = null;
    const sources = new Set();

    const targetVolume = () => (chatOpen ? 0 : heroVisible ? HERO_VOLUME : BELOW_VOLUME); // Faraz: chat on = background bilkul clear, no sound

    const applyVolume = () => {
      const v = document.getElementById("heroIntroVideo");
      if (v && !v.muted) v.volume = targetVolume();
      if (ctx && master) {
        master.gain.setTargetAtTime(targetVolume(), ctx.currentTime, chatOpen ? 0.08 : 0.6); // chat: fast mute; else smooth fade
      }
    };

    // Equal-power fade curves so the overlap neither dips nor swells.
    const fadeCurve = (fadeIn) => {
      const n = 64;
      const curve = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const t = i / (n - 1);
        curve[i] = fadeIn
          ? Math.sin((t * Math.PI) / 2)
          : Math.cos((t * Math.PI) / 2);
      }
      return curve;
    };
    const FADE_IN = fadeCurve(true);
    const FADE_OUT = fadeCurve(false);

    const schedulePass = (startAt, first) => {
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      const gain = ctx.createGain();
      const dur = buffer.duration;
      if (first) {
        gain.gain.setValueAtTime(1, startAt);
      } else {
        gain.gain.setValueAtTime(0, startAt);
        gain.gain.setValueCurveAtTime(FADE_IN, startAt, CROSSFADE);
      }
      gain.gain.setValueCurveAtTime(FADE_OUT, startAt + dur - CROSSFADE, CROSSFADE);
      src.connect(gain).connect(master);
      src.onended = () => sources.delete(src);
      sources.add(src);
      src.start(startAt);
    };

    const scheduleAhead = () => {
      // Keep ~4s of passes scheduled; each new pass overlaps the
      // previous tail by CROSSFADE so the loop point is inaudible.
      while (nextStart < ctx.currentTime + 4) {
        schedulePass(nextStart, false);
        nextStart += buffer.duration - CROSSFADE;
      }
    };

    const startAudio = async () => {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) throw new Error("no-webaudio");
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = targetVolume();
        master.connect(ctx.destination);
        const res = await fetch(CLIP_URL);
        const data = await res.arrayBuffer();
        buffer = await ctx.decodeAudioData(data);
        await ctx.resume();
        const t0 = ctx.currentTime + 0.05;
        schedulePass(t0, true);
        nextStart = t0 + buffer.duration - CROSSFADE;
        started = true;
        scheduler = setInterval(scheduleAhead, 1000);
        scheduleAhead();
      } catch {
        // Fallback: unmute the hero video itself (previous behaviour).
        const v = document.getElementById("heroIntroVideo");
        if (v) {
          v.volume = targetVolume();
          v.muted = false;
          v.play?.().catch(() => {});
        }
      }
    };

    const unlock = () => {
      if (unlocked) {
        ctx?.resume?.().catch(() => {});
        return;
      }
      unlocked = true;
      startAudio();
    };
    const onChat = (e) => { chatOpen = !!e.detail?.open; applyVolume(); };
    window.addEventListener("clinic-chat", onChat);
    window.addEventListener("pointerdown", unlock);
    window.addEventListener("touchstart", unlock, { passive: true });
    window.addEventListener("keydown", unlock);

    const watch = () => {
      const hero = document.querySelector(".ui2GlassCard");
      if (hero === observed) return;
      io?.disconnect();
      observed = hero;
      if (!hero) { heroVisible = false; applyVolume(); return; }
      io = new IntersectionObserver(
        (es) => { heroVisible = es[0].isIntersecting; applyVolume(); },
        { threshold: 0.12 }
      );
      io.observe(hero);
    };
    watch();
    const poll = setInterval(watch, 1000);

    return () => {
      clearInterval(poll);
      if (scheduler) clearInterval(scheduler);
      io?.disconnect();
      sources.forEach((s) => { try { s.stop(); } catch {} });
      ctx?.close?.().catch(() => {});
      window.removeEventListener("clinic-chat", onChat);
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("touchstart", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, []);

  return (
    <span
      hidden
      data-intro-sound="hero-only-muted-during-chat-clear-background"
      aria-hidden="true"
    />
  );
}
