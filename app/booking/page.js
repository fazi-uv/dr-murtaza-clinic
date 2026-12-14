import PageShell from "../../components/PageShell";
import BookingForm from "../../components/BookingForm";

export const metadata = {
  title: "Book a Consultation | Dr Murtaza Clinic Canada",
  description: "Book a 30-minute homeopathic consultation with Dr. Murtaza Iqbal, in-person in White Rock, BC or online.",
};

export default function BookingPage() {
  return (
    <PageShell eyebrow="Online booking" title="Book a" accent="consultation" lede="Choose in-person or online, pick your date and slot, review, and confirm — all on this page.">
      <BookingForm />
    </PageShell>
  );
}
