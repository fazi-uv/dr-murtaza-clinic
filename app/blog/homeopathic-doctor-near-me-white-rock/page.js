import Link from "next/link";
import PageShell from "../../../components/PageShell";

const title = "Homeopathic Doctor Near Me in White Rock, BC, Canada | Dr Murtaza Clinic";
const description = "Looking for a homeopathic doctor near me in White Rock, BC, Canada? Dr Murtaza Clinic Canada address, hours, and WhatsApp booking in simple English.";

export const metadata = {
  title,
  description,
  alternates: { canonical: "/blog/homeopathic-doctor-near-me-white-rock" },
  openGraph: { type: "article", siteName: "Dr Murtaza Clinic Canada", title, description, url: "https://drmurtaza.ca/blog/homeopathic-doctor-near-me-white-rock", images: [{ url: "/og-banner.jpg", width: 1200, height: 630, alt: "Dr Murtaza Clinic Canada, homeopathy clinic in White Rock, BC, Canada" }] },
  twitter: { card: "summary_large_image", title, description, images: ["/og-banner.jpg"] },
};

const faqs = [
  ["Where is the homeopathic doctor near me in White Rock?", "Dr Murtaza Clinic Canada is at 15388 24 Ave, White Rock, BC V4A 2J2, Canada."],
  ["What are the clinic hours?", "Sunday to Thursday and Saturday, 11:00 am to 6:00 pm. Friday is closed. Online consultations are listed as 9:00 am to 5:00 pm daily."],
  ["How do I book on WhatsApp?", "Fill the Book Consultation form on this website, check your details, then press Confirm. WhatsApp opens with your details ready, and you press Send to +1 778-885-5548."],
  ["I do not live near White Rock. Can I still book?", "Yes. You can book an online consultation from anywhere in Canada."],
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
      mainEntityOfPage: "https://drmurtaza.ca/blog/homeopathic-doctor-near-me-white-rock",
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
    <PageShell eyebrow="Clinic guide" title="Homeopathic doctor" accent="near me" lede="You are in White Rock, BC, Canada. You want a homeopathic doctor near you. This page will help you.">
      <article className="card glass blogArticle">
        <h2>A homeopathic doctor near you in White Rock</h2>
        <p>Many people search for a &ldquo;doctor near me&rdquo; when they need help. If you live in White Rock, British Columbia, Canada, Dr Murtaza Clinic Canada is near you. We are a homeopathy clinic in Canada, and Doctor Murtaza in Canada meets patients at our White Rock clinic.</p>

        <h2>Our address</h2>
        <p><b>Dr Murtaza Clinic Canada</b><br />
        15388 24 Ave, White Rock, BC V4A 2J2, Canada<br />
        <b>Phone / WhatsApp:</b> <a href="tel:+17788855548">+1 778-885-5548</a></p>
        <p>See more about our clinic on the <Link href="/">home page</Link>.</p>

        <h2>Clinic hours</h2>
        <p>These are the hours listed on our website:</p>
        <ul>
          <li>Sunday to Thursday: 11:00 am – 6:00 pm</li>
          <li>Friday: Closed</li>
          <li>Saturday: 11:00 am – 6:00 pm</li>
          <li>Online consultations: 9:00 am – 5:00 pm daily</li>
        </ul>

        <h2>How to book on WhatsApp</h2>
        <p>Booking is simple. Please book before you come, so the doctor has time for you:</p>
        <ol>
          <li>Open the <Link href="/booking">Book Consultation page</Link>.</li>
          <li>Fill the form: name, phone, health problem, date, and in-person or online.</li>
          <li>Check your details and press Confirm.</li>
          <li>WhatsApp opens with your details ready. Press Send.</li>
          <li>The clinic confirms your booking. One consultation is 30 minutes.</li>
        </ol>
        <p>You can also call or WhatsApp us at <a href="tel:+17788855548">+1 778-885-5548</a>.</p>

        <h2>Not near White Rock?</h2>
        <p>No problem. You can book an online consultation from anywhere in Canada and talk to the doctor from your home.</p>
        <p>This page is general information only. It is not medical advice. In an emergency, please call 911.</p>

        <h2>Common questions</h2>
        <div className="faqList">
          {faqs.map(([q, a]) => (
            <div className="faqItem" key={q}><h3>{q}</h3><p>{a}</p></div>
          ))}
        </div>
        <p className="blogNote">Read also: <Link href="/blog/homeopathy-clinic-in-canada">Homeopathy Clinic in Canada</Link></p>
      </article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
    </PageShell>
  );
}
