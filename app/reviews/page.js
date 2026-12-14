import PageShell from "../../components/PageShell";
import ReviewForm from "../../components/ReviewForm";
import { publishedReviews } from "../../lib/reviews";

export const metadata = {
  title: "Patient Reviews | Dr Murtaza Clinic Canada",
  description: "Patient reviews for Dr Murtaza Clinic Canada, White Rock, BC. Share your experience — approved reviews are published here.",
};

export default function ReviewsPage() {
  return (
    <PageShell eyebrow="Reviews" title="Patient" accent="reviews" lede="Real experiences from our patients. Every review is checked by the clinic before it is published here.">
      <section className="card glass">
        <span className="eyebrow glassSoft">Previous reviews</span>
        <h2>What patients <span style={{ color: "var(--accent)" }}>say</span></h2>
        {publishedReviews.length === 0 ? (
          <div className="emptyBox glassSoft">
            <div className="emptyIcon">☆</div>
            <h3>No reviews published yet</h3>
            <p>Approved patient reviews will appear here. Be the first to share your experience below.</p>
          </div>
        ) : publishedReviews.map((r, i) => (
          <article className="reviewCard glassSoft" key={i}>
            <div className="reviewHead"><b>{r.name}</b></div>
            <div className="reviewStars" aria-label={`${r.rating} of 5 stars`}>{"★".repeat(r.rating)}<span>{"★".repeat(5 - r.rating)}</span></div>
            <p>{r.text}</p>
          </article>
        ))}
      </section>

      <section className="card glass">
        <span className="eyebrow glassSoft">Your experience</span>
        <h2>Write a <span style={{ color: "var(--accent)" }}>review</span></h2>
        <p className="lede">Were you a patient at Dr Murtaza Clinic Canada? Share your experience below.</p>
        <ReviewForm />
      </section>
    </PageShell>
  );
}
