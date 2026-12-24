import PageShell from "../../components/PageShell";
import MedicineScanner from "../../components/MedicineScanner";

export const metadata = {
  title: "AI Medicine Scanner | Dr Murtaza Clinic Canada",
  description: "AI medicine scanner from Dr Murtaza Clinic Canada, a homeopathy clinic in White Rock, BC, Canada. Scan a label and hear a simple general explanation. General information only, not medical advice.",
  alternates: { canonical: "/product" },
  openGraph: { type: "website", siteName: "Dr Murtaza Clinic Canada", title: "AI Medicine Scanner | Dr Murtaza Clinic Canada", description: "Scan your medicine, hear what it is for. Take a photo of the label and listen to a simple general explanation. General information only, not medical advice.", url: "https://drmurtaza.ca/product", images: [{ url: "/og-banner.jpg", width: 1200, height: 630, alt: "Dr Murtaza Clinic Canada, homeopathy clinic in White Rock, BC, Canada" }] },
  twitter: { card: "summary_large_image", title: "AI Medicine Scanner | Dr Murtaza Clinic Canada", description: "Scan your medicine, hear what it is for. Take a photo of the label and listen to a simple general explanation. General information only, not medical advice.", images: ["/og-banner.jpg"] },
};

export default function MedicineScannerPage() {
  return (
    <PageShell
      eyebrow="AI tool"
      title="AI Medicine"
      accent="Scanner"
      lede="Scan your medicine, hear what it is for — tap Scan Medicine, take a clear photo of the label, and listen."
    >
      <MedicineScanner />
    </PageShell>
  );
}
