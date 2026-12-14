import PageShell from "../../components/PageShell";
import AdminReviews from "../../components/AdminReviews";

export const metadata = {
  title: "Admin — Reviews | Dr Murtaza Clinic Canada",
  description: "Clinic admin panel for approving, hiding and deleting patient reviews.",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return (
    <PageShell eyebrow="Admin panel" title="Clinic" accent="admin" lede="Control patient reviews from here — approve, hide or delete, whenever you like.">
      <AdminReviews />
    </PageShell>
  );
}
