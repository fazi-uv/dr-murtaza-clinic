import PageShell from "../../components/PageShell";
import ReviewForm from "../../components/ReviewForm";
import GoogleReviews from "../../components/GoogleReviews";

export const metadata = {
  title: "Patient Reviews | Homeopathy Clinic in Canada — Dr Murtaza Clinic",
  description: "Patient reviews for Dr Murtaza Clinic Canada, a homeopathy clinic in White Rock, BC, Canada. Share your experience — approved reviews are published here.",
  alternates: { canonical: "/reviews" },
  openGraph: { type: "website", siteName: "Dr Murtaza Clinic Canada", title: "Patient Reviews | Homeopathy Clinic in Canada — Dr Murtaza Clinic", description: "Patient reviews for Dr Murtaza Clinic Canada, a homeopathy clinic in White Rock, BC, Canada. Share your experience — approved reviews are published here.", url: "https://drmurtaza.ca/reviews", images: [{ url: "/og-banner.jpg", width: 1200, height: 630, alt: "Dr Murtaza Clinic Canada, homeopathy clinic in White Rock, BC, Canada" }] },
  twitter: { card: "summary_large_image", title: "Patient Reviews | Homeopathy Clinic in Canada — Dr Murtaza Clinic", description: "Patient reviews for Dr Murtaza Clinic Canada, a homeopathy clinic in White Rock, BC, Canada. Share your experience — approved reviews are published here.", images: ["/og-banner.jpg"] },
};

export default function ReviewsPage() {
  return (
    <PageShell eyebrow="Reviews" title="Patient" accent="reviews" lede="Real experiences from patients of our homeopathy clinic in Canada. Every review is checked by the clinic before it is published here.">
      <section className="card glass">
        <span className="eyebrow glassSoft">Previous reviews</span>
        <h2>What patients <span style={{ color: "var(--accent)" }}>say</span></h2>
        <GoogleReviews />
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
