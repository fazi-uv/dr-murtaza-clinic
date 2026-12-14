"use client";
import { useState } from "react";

export default function ReviewForm() {
  const [rating, setRating] = useState(0);
  const [msg, setMsg] = useState("");
  function submitReview(e) {
    e.preventDefault();
    if (!rating) { setMsg("Please select a star rating."); return; }
    const f = new FormData(e.target);
    setMsg(`Thank you, ${f.get("reviewName")}. Your ${rating}-star review is received in preview only — it has not been saved or published yet. Once reviews are connected, it will be published after clinic approval.`);
    e.target.reset();
    setRating(0);
  }
  return (
    <>
      <form className="bookingForm reviewForm" onSubmit={submitReview}>
        <label>Your name<input name="reviewName" required autoComplete="name" placeholder="Your name" /></label>
        <fieldset>
          <legend>Your rating</legend>
          <div className="starRow" role="radiogroup" aria-label="Star rating">
            {[1,2,3,4,5].map(n => (
              <button type="button" key={n} role="radio" aria-checked={rating === n} aria-label={`${n} star${n > 1 ? "s" : ""}`} className={n <= rating ? "star on" : "star"} onClick={() => setRating(n)}>★</button>
            ))}
            <span className="starHint">{rating ? `${rating} of 5` : "Tap to rate"}</span>
          </div>
        </fieldset>
        <label>Your review<textarea name="reviewText" required rows={4} placeholder="Write your review…" /></label>
        <button className="submitBtn" type="submit">Submit review</button>
      </form>
      <div className="note glassSoft">{msg || "Reviews are not connected to a database yet: submitting shows a preview only and does not save or publish your review. Once connected, reviews will be published after clinic approval."}</div>
    </>
  );
}
