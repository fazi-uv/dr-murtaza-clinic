import PageShell from "../../components/PageShell";
import BookingForm from "../../components/BookingForm";

export const metadata = {
  title: "Book a Homeopathic Doctor in Canada | Dr Murtaza Clinic Canada",
  description: "Book a 30-minute consultation with a homeopathic doctor in Canada. Visit our homeopathy clinic in White Rock, BC, or book online.",
  alternates: { canonical: "/booking" },
  openGraph: { type: "website", siteName: "Dr Murtaza Clinic Canada", title: "Book a Homeopathic Doctor in Canada | Dr Murtaza Clinic Canada", description: "Book a 30-minute consultation with a homeopathic doctor in Canada. Visit our homeopathy clinic in White Rock, BC, or book online.", url: "https://drmurtaza.ca/booking", images: [{ url: "/og-banner.jpg", width: 1200, height: 630, alt: "Dr Murtaza Clinic Canada, homeopathy clinic in White Rock, BC, Canada" }] },
  twitter: { card: "summary_large_image", title: "Book a Homeopathic Doctor in Canada | Dr Murtaza Clinic Canada", description: "Book a 30-minute consultation with a homeopathic doctor in Canada. Visit our homeopathy clinic in White Rock, BC, or book online.", images: ["/og-banner.jpg"] },
};

export default function BookingPage() {
  return (
    <PageShell eyebrow="Online booking" title="Book a" accent="consultation" lede="Book with a homeopathic doctor in Canada. Choose in-person at our White Rock, BC clinic or online, pick your date and slot, review, and confirm — all on this page.">
      <BookingForm />
    </PageShell>
  );
}
