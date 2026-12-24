import "./globals.css";
import { Great_Vibes } from "next/font/google";
const greatVibes = Great_Vibes({ weight: "400", subsets: ["latin"], variable: "--font-script", display: "swap" });
import IntroSound from "../components/IntroSound";
import ThreeBackground from "../components/ThreeBackground";
export const viewport={width:"device-width",initialScale:1,viewportFit:"cover"};
export const metadata = {
  metadataBase: new URL("https://drmurtaza.ca"),
  title: "Homeopathy Clinic in Canada | Dr Murtaza Clinic, White Rock BC",
  description: "Dr Murtaza Clinic Canada is a homeopathy clinic in White Rock, BC, Canada. Book a 30-minute consultation with a homeopathic doctor in Canada, in person or online.",
  keywords: ["homeopathy clinic in Canada", "homeopathic doctor in Canada", "clinic in Canada", "Dr Murtaza Clinic Canada", "homeopathy clinic White Rock BC", "homeopathic doctor near me"],
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    siteName: "Dr Murtaza Clinic Canada",
    title: "Homeopathy Clinic in Canada | Dr Murtaza Clinic, White Rock BC",
    description: "Book a 30-minute consultation with Dr Murtaza, a homeopathic doctor in Canada. Visit our clinic in White Rock, BC, or book online. Booking form first, completed on WhatsApp.",
    url: "https://drmurtaza.ca/",
    images: [{ url: "/og-banner.jpg", width: 1200, height: 630, alt: "Dr Murtaza Clinic Canada, homeopathy clinic in White Rock, BC, Canada" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Homeopathy Clinic in Canada | Dr Murtaza Clinic, White Rock BC",
    description: "Book a 30-minute consultation at our homeopathy clinic in Canada, in person in White Rock, BC or online.",
    images: ["/og-banner.jpg"],
  },
  icons: { icon: "/favicon.svg", shortcut: "/favicon.svg", apple: "/favicon.svg" },
};
const clinicSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "MedicalClinic",
      "@id": "https://drmurtaza.ca/#clinic",
      name: "Dr Murtaza Clinic Canada",
      alternateName: "Dr Murtaza Clinic",
      description: "Homeopathy clinic in White Rock, BC, Canada. In-person and online homeopathic consultations with Dr Murtaza.",
      url: "https://drmurtaza.ca/",
      telephone: "+1-778-885-5548",
      image: "https://drmurtaza.ca/og-banner.jpg",
      areaServed: [{ "@type": "City", name: "White Rock" }, { "@type": "State", name: "British Columbia" }, { "@type": "Country", name: "Canada" }],
      knowsAbout: ["Homeopathy", "Homeopathic consultation"],
      address: {
        "@type": "PostalAddress",
        streetAddress: "15388 24 Ave",
        addressLocality: "White Rock",
        addressRegion: "BC",
        postalCode: "V4A 2J2",
        addressCountry: "CA",
      },
      openingHoursSpecification: [
        { "@type": "OpeningHoursSpecification", dayOfWeek: ["Sunday","Monday","Tuesday","Wednesday","Thursday","Saturday"], opens: "11:00", closes: "18:00" },
      ],
      geo: { "@type": "GeoCoordinates", latitude: 49.04542, longitude: -122.7964 },
      sameAs: [
        "https://www.facebook.com/DrMurtazaIqbal/",
        "https://www.youtube.com/c/drmurtaza",
      ],
    },
    {
      "@type": "Physician",
      "@id": "https://drmurtaza.ca/#doctor",
      name: "Dr Murtaza",
      description: "Homeopathic doctor in Canada at Dr Murtaza Clinic Canada, White Rock, BC.",
      url: "https://drmurtaza.ca/",
      areaServed: [{ "@type": "City", name: "White Rock" }, { "@type": "State", name: "British Columbia" }, { "@type": "Country", name: "Canada" }],
      knowsAbout: ["Homeopathy", "Homeopathic consultation"],
      telephone: "+1-778-885-5548",
      worksFor: { "@id": "https://drmurtaza.ca/#clinic" },
      address: {
        "@type": "PostalAddress",
        streetAddress: "15388 24 Ave",
        addressLocality: "White Rock",
        addressRegion: "BC",
        postalCode: "V4A 2J2",
        addressCountry: "CA",
      },
    },
    {
      "@type": "WebSite",
      "@id": "https://drmurtaza.ca/#website",
      url: "https://drmurtaza.ca/",
      name: "Dr Murtaza Clinic Canada",
      publisher: { "@id": "https://drmurtaza.ca/#clinic" },
      inLanguage: "en",
    },
  ],
};
export default function RootLayout({ children }) {
  return (<html lang="en" className={greatVibes.variable}><head><link rel="preconnect" href="https://i.ytimg.com" /><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(clinicSchema) }} /></head><body><ThreeBackground /><IntroSound /><div className="bg" aria-hidden="true"><span className="blob b1"/><span className="blob b2"/><span className="blob b3"/></div>{children}</body></html>);
}
