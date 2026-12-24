import Link from "next/link";
import PageShell from "../../../components/PageShell";

const title = "Homeopathy Clinic in Canada | Dr Murtaza Clinic, White Rock BC";
const description = "What is a homeopathy clinic in Canada? Dr Murtaza Clinic Canada is in White Rock, BC. See how booking and online consultation work.";

export const metadata = {
  title,
  description,
  alternates: { canonical: "/blog/homeopathy-clinic-in-canada" },
  openGraph: { type: "article", siteName: "Dr Murtaza Clinic Canada", title, description, url: "https://drmurtaza.ca/blog/homeopathy-clinic-in-canada", images: [{ url: "/og-banner.jpg", width: 1200, height: 630, alt: "Dr Murtaza Clinic Canada, homeopathy clinic in White Rock, BC, Canada" }] },
  twitter: { card: "summary_large_image", title, description, images: ["/og-banner.jpg"] },
};

const faqs = [
  ["Where is this homeopathy clinic in Canada?", "Dr Murtaza Clinic Canada is at 15388 24 Ave, White Rock, BC V4A 2J2, Canada."],
  ["Can I book an online consultation?", "Yes. You can book an online consultation from anywhere in Canada. Online consultations are listed on our website as 9:00 am to 5:00 pm daily."],
  ["How do I book with Doctor Murtaza in Canada?", "Fill the Book Consultation form on this website, check your details, then press Confirm. WhatsApp will open with your details ready. You press Send, and the clinic gets your booking."],
  ["How long is one consultation?", "One consultation is 30 minutes."],
];

const schema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Article",
      headline: title,
      description,
      inLanguage: "en",
      datePublished: "2026-12-24",
      dateModified: "2026-12-24",
      mainEntityOfPage: "https://drmurtaza.ca/blog/homeopathy-clinic-in-canada",
      author: { "@type": "Organization", name: "Dr Murtaza Clinic Canada", url: "https://drmurtaza.ca/" },
      publisher: { "@id": "https://drmurtaza.ca/#clinic" },
      image: "https://drmurtaza.ca/og-banner.jpg",
    },
    {
      "@type": "FAQPage",
      mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
    },
  ],
};

export default function ArticlePage() {
  return (
    <PageShell eyebrow="Clinic guide" title="Homeopathy clinic" accent="in Canada" lede="Simple English. Easy to read. Everything you need to know about our clinic in Canada.">
      <article className="card glass blogArticle">
        <h2>What is a homeopathy clinic in Canada?</h2>
        <p>A homeopathy clinic in Canada is a clinic where a homeopathic doctor meets patients and listens to their health problems. The doctor asks questions, listens with care, and talks with you about your health. Every person is different, so the doctor takes time to understand you.</p>
        <p>This page is general information only. It is not medical advice. For your own health, please talk to the clinic directly.</p>

        <h2>Dr Murtaza Clinic in White Rock, BC</h2>
        <p>Dr Murtaza Clinic Canada is our homeopathy clinic in White Rock, British Columbia, Canada. Doctor Murtaza in Canada meets patients at the clinic and also online.</p>
        <p><b>Address:</b> 15388 24 Ave, White Rock, BC V4A 2J2, Canada<br />
        <b>Phone / WhatsApp:</b> <a href="tel:+17788855548">+1 778-885-5548</a></p>
        <p>You can read more about us on our <Link href="/">home page</Link>.</p>

        <h2>How booking works</h2>
        <p>Booking is easy. It takes only a few minutes:</p>
        <ol>
          <li>Open the <Link href="/booking">Book Consultation page</Link>.</li>
          <li>Fill the form: your name, phone, health problem, date, and in-person or online.</li>
          <li>Check your details and press Confirm.</li>
          <li>WhatsApp opens with your details ready. Press Send.</li>
          <li>The clinic gets your booking and confirms with you.</li>
        </ol>
        <p>One consultation is 30 minutes.</p>

        <h2>Online consultation in Canada</h2>
        <p>Do you live far from White Rock? You can book an online consultation from anywhere in Canada. Online consultations are listed on our website as 9:00 am to 5:00 pm daily. You do not need to travel. You talk to the doctor from your home.</p>

        <h2>Visit us or book online</h2>
        <p>If you are looking for a clinic in Canada, we are happy to help you. <Link href="/booking">Book a consultation</Link> today, or call or WhatsApp us at <a href="tel:+17788855548">+1 778-885-5548</a>.</p>
        <p>In an emergency, please call 911.</p>

        <h2>Common questions</h2>
        <div className="faqList">
          {faqs.map(([q, a]) => (
            <div className="faqItem" key={q}><h3>{q}</h3><p>{a}</p></div>
          ))}
        </div>
        <p className="blogNote">Read also: <Link href="/blog/homeopathic-doctor-near-me-white-rock">Homeopathic Doctor Near Me in White Rock, BC</Link></p>
      </article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
    </PageShell>
  );
}
