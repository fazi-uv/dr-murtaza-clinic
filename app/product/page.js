import PageShell from "../../components/PageShell";
import MedicineScanner from "../../components/MedicineScanner";

export const metadata = {
  title: "AI Medicine Scanner | Dr Murtaza Clinic Canada",
  description: "Scan your medicine, hear what it is for. Take a photo of the label and listen to a simple general explanation. General information only, not medical advice.",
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
