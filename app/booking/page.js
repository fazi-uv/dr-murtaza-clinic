import PageShell from "../../components/PageShell";
import BookingForm from "../../components/BookingForm";

export const metadata = {
  title: "Book a Consultation | Dr Murtaza Clinic Canada",
  description: "Book a 30-minute homeopathic consultation with Dr Murtaza, in-person in White Rock, BC or online.",
  alternates: { canonical: "/booking" },
  openGraph: { type: "website", siteName: "Dr Murtaza Clinic Canada", title: "Book a Consultation | Dr Murtaza Clinic Canada", description: "Book a 30-minute homeopathic consultation with Dr Murtaza, in-person in White Rock, BC or online.", url: "https://drmurtaza.ca/booking", images: [{ url: "/og-banner.jpg", width: 1200, height: 630, alt: "Dr Murtaza Clinic Canada, White Rock, BC" }] },
  twitter: { card: "summary_large_image", title: "Book a Consultation | Dr Murtaza Clinic Canada", description: "Book a 30-minute homeopathic consultation with Dr Murtaza, in-person in White Rock, BC or online.", images: ["/og-banner.jpg"] },
};

export default function BookingPage() {
  return (
    <PageShell eyebrow="Online booking" title="Book a" accent="consultation" lede="Choose in-person or online, pick your date and slot, review, and confirm — all on this page.">
      <BookingForm />
    </PageShell>
  );
}
