"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { googleRating, googleReviews } from "../lib/reviews";

// Faraz 16 Dec 2026: positive reviews ka slider — saare accessible real
// Google review texts ek auto-sliding + swipeable slider mein chalein.
// Naam/per-review stars accessible nahi hain, is liye invent nahi kiye.
// Aggregate 4.8 / 878 aur Google profile link waisa hi hai.
const AUTO_MS = 3500;

export default function GoogleReviews() {
  const trackRef = useRef(null);
  const resumeTimer = useRef(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = googleReviews.length;

  const goTo = useCallback(
    (i, smooth = true) => {
      const track = trackRef.current;
      if (!track) return;
      const next = ((i % count) + count) % count;
      track.scrollTo({
        left: next * track.clientWidth,
        behavior: smooth ? "smooth" : "auto",
      });
      setIndex(next);
    },
    [count]
  );

  // Auto-slide; patient touch/hover kare to ruk jata hai, phir resume.
  useEffect(() => {
    if (paused || count < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => goTo(index + 1), AUTO_MS);
    return () => clearInterval(id);
  }, [paused, index, count, goTo]);

  const pauseBriefly = () => {
    setPaused(true);
    clearTimeout(resumeTimer.current);
    resumeTimer.current = setTimeout(() => setPaused(false), 6000);
  };

  const onScroll = () => {
    const track = trackRef.current;
    if (!track || !track.clientWidth) return;
    const i = Math.round(track.scrollLeft / track.clientWidth);
    if (i !== index && i >= 0 && i < count) setIndex(i);
  };

  return (
    <div className="gReviews" data-google-reviews="positive-reviews-slider">
      <div className="gRatingBar">
        <span className="gStars" aria-label={`${googleRating.average} out of 5 stars`}>★★★★★</span>
        <b>{googleRating.average}</b>
        <span>{googleRating.count} {googleRating.sourceLabel}</span>
      </div>

      <div
        className="gSlider"
        role="region"
        aria-roledescription="carousel"
        aria-label="Positive patient reviews"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
      >
        <div
          className="gSliderTrack"
          ref={trackRef}
          onScroll={onScroll}
          onTouchStart={pauseBriefly}
          onPointerDown={pauseBriefly}
        >
          {googleReviews.map((r, i) => (
            <article
              className="gReviewCard gSlide"
              key={i}
              aria-roledescription="slide"
              aria-label={`Review ${i + 1} of ${count}`}
            >
              <div className="gReviewHead">
                <span className="gAvatar" aria-hidden="true">{(r.name||"G").charAt(0).toUpperCase()}</span>
                <div>
                  <b>{r.name || "Google patient review"}</b>
                  <span className="gReviewStars" aria-label={`${r.stars||5} out of 5 stars`}>{"★".repeat(r.stars||5)}</span>
                  <span>Dr. Murtaza Clinic · White Rock, BC{r.date ? ` · ${r.date}` : ""}</span>
                </div>
              </div>
              <p>“{r.text}”</p>
            </article>
          ))}
        </div>

        <div className="gSliderControls">
          <button
            type="button"
            className="gSliderArrow"
            aria-label="Previous review"
            onClick={() => { pauseBriefly(); goTo(index - 1); }}
          >
            ‹
          </button>
          <div className="gSliderDots">
            {googleReviews.map((_, i) => (
              <button
                key={i}
                type="button"
                className={i === index ? "gDot on" : "gDot"}
                aria-label={`Go to review ${i + 1}`}
                aria-current={i === index}
                onClick={() => { pauseBriefly(); goTo(i); }}
              />
            ))}
          </div>
          <button
            type="button"
            className="gSliderArrow"
            aria-label="Next review"
            onClick={() => { pauseBriefly(); goTo(index + 1); }}
          >
            ›
          </button>
        </div>
        <p className="gSliderHint">Swipe to read more reviews</p>
      </div>

      <div className="gReviewsActions">
        <a className="gReadAll" href={googleRating.url} target="_blank" rel="noreferrer">
          Read all {googleRating.count} reviews on Google →
        </a>
      </div>
      <p className="gReviewsNote">
        Real patient reviews from our Google profile. Individual experiences vary —
        no treatment outcome is guaranteed.
      </p>
    </div>
  );
}
