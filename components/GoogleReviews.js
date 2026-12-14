"use client";
import { useState } from "react";
import { googleRating, googleReviews } from "../lib/reviews";

// Faraz 15 Dec 00:17 PKT: upar sirf 1-2 reviews show hon, neeche
// "See all" aaye; patient See all par click kare to saare reviews
// show hon, otherwise na hon. Collapsed = 2, expanded = all accessible
// Google review texts + link to read all 878 on the Google profile.
export default function GoogleReviews() {
  const [expanded, setExpanded] = useState(false);
  const visible = expanded ? googleReviews : googleReviews.slice(0, 2);
  return (
    <div className="gReviews" data-google-reviews="collapsed-2-see-all">
      <div className="gRatingBar">
        <span className="gStars" aria-label={`${googleRating.average} out of 5 stars`}>★★★★★</span>
        <b>{googleRating.average}</b>
        <span>{googleRating.count} {googleRating.sourceLabel}</span>
      </div>
      {visible.map((r, i) => (
        <article className="gReviewCard" key={i}>
          <div className="gReviewHead">
            <span className="gAvatar" aria-hidden="true">G</span>
            <div>
              <b>Google patient review</b>
              <span>Dr. Murtaza Clinic · White Rock, BC</span>
            </div>
          </div>
          <p>“{r.text}”</p>
        </article>
      ))}
      <div className="gReviewsActions">
        <button
          type="button"
          className="gSeeAll"
          aria-expanded={expanded}
          onClick={() => setExpanded((v) => !v)}
        >
          {expanded ? "See less ↑" : "See all reviews ↓"}
        </button>
        {expanded && (
          <a className="gReadAll" href={googleRating.url} target="_blank" rel="noreferrer">
            Read all {googleRating.count} reviews on Google →
          </a>
        )}
      </div>
      <p className="gReviewsNote">
        Real patient reviews from our Google profile. Individual experiences vary —
        no treatment outcome is guaranteed.
      </p>
    </div>
  );
}
