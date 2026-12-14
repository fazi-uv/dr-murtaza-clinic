import PageShell from "../../components/PageShell";
import ProductDetail from "../../components/ProductDetail";

export const metadata = {
  title: "Homeopathic Drops | Dr Murtaza Clinic Canada",
  description: "Clinic product at Dr Murtaza Clinic Canada, White Rock, BC. Final name, ingredients, size and price to be confirmed by Dr. Murtaza.",
};

export default function ProductPage() {
  return (
    <PageShell eyebrow="Our product" title="Homeopathic" accent="Drops" lede="Everything about our clinic product in one place — details will be completed once Dr. Murtaza confirms them.">
      <ProductDetail />
    </PageShell>
  );
}
