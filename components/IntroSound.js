"use client";
import { useEffect } from "react";

// Faraz 15 Dec 2026: ONE sound throughout — the intro clip's own sound.
// Hero par soft-medium volume; hero se neeche jayein to WAHI intro sound
// halki medium awaaz mein background mein chalta rahe (slightly lower).
// The below-hero ambient pad was removed (Faraz 00:14: wo acha nahi hai).
// Starts after first tap (browser autoplay rule). No sound button.
// Seamless loop (00:19): clip audio is crossfade-looped inside the file
// to fill the full 14.8s — sound never ends mid-clip or at the restart.
// The hero <video> itself is the single audio source (self-hosted clip,
// app/api/intro) — no YouTube player anymore.
const HERO_VOLUME = 0.45;
const BELOW_VOLUME = 0.25;

export default function IntroSound() {
  useEffect(() => {
    let unlocked = false;
    let heroVisible = false;
    let video = null;
    let io = null;
    let observed = null;
    const timers = [];

    const apply = () => {
      if (!video) return;
      video.volume = heroVisible ? HERO_VOLUME : BELOW_VOLUME;
      if (unlocked) {
        video.muted = false;
        video.play?.().catch(() => {});
      } else {
        video.muted = true;
      }
    };

    const unlock = () => {
      if (unlocked) return;
      unlocked = true;
      apply();
      timers.push(setTimeout(apply, 700));
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("touchstart", unlock);
      window.removeEventListener("keydown", unlock);
    };
    window.addEventListener("pointerdown", unlock);
    window.addEventListener("touchstart", unlock, { passive: true });
    window.addEventListener("keydown", unlock);

    // Watch hero visibility + pick up the video element across
    // client-side navigation (home page only has the hero video).
    const watch = () => {
      const v = document.getElementById("heroIntroVideo");
      if (v !== video) { video = v; apply(); }
      const hero = document.querySelector(".ui2GlassCard");
      if (hero === observed) return;
      io?.disconnect();
      observed = hero;
      if (!hero) { heroVisible = false; apply(); return; }
      io = new IntersectionObserver(
        (es) => { heroVisible = es[0].isIntersecting; apply(); },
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
    <span
      hidden
      data-intro-sound="self-hosted-intro-sound-seamless-loop-hero-soft-medium-below-lower"
      aria-hidden="true"
    />
  );
}
