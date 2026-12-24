import Link from "next/link";
import PageShell from "../../components/PageShell";

export const metadata = {
  title: "Blog | Homeopathy Clinic in Canada — Dr Murtaza Clinic Canada",
  description: "Simple English guides from Dr Murtaza Clinic Canada, a homeopathy clinic in White Rock, BC, Canada. Learn about our clinic in Canada and how to book.",
  alternates: { canonical: "/blog" },
  openGraph: { type: "website", siteName: "Dr Murtaza Clinic Canada", title: "Blog | Homeopathy Clinic in Canada — Dr Murtaza Clinic Canada", description: "Simple English guides from Dr Murtaza Clinic Canada, a homeopathy clinic in White Rock, BC, Canada.", url: "https://drmurtaza.ca/blog", images: [{ url: "/og-banner.jpg", width: 1200, height: 630, alt: "Dr Murtaza Clinic Canada, homeopathy clinic in White Rock, BC, Canada" }] },
  twitter: { card: "summary_large_image", title: "Blog | Homeopathy Clinic in Canada — Dr Murtaza Clinic Canada", description: "Simple English guides from Dr Murtaza Clinic Canada, a homeopathy clinic in White Rock, BC, Canada.", images: ["/og-banner.jpg"] },
};

const posts = [
  {
    href: "/blog/homeopathy-clinic-in-canada",
    title: "Homeopathy Clinic in Canada: Dr Murtaza Clinic in White Rock, BC",
    text: "What is a homeopathy clinic in Canada? Where is Dr Murtaza Clinic? How does booking work? Simple answers, in simple English.",
  },
  {
    href: "/blog/homeopathic-doctor-near-me-white-rock",
    title: "Homeopathic Doctor Near Me in White Rock, BC, Canada",
    text: "Looking for a homeopathic doctor near you in White Rock? Here is our address, clinic hours, and how to book on WhatsApp.",
  },
];

export default function BlogPage() {
  return (
    <PageShell eyebrow="Clinic blog" title="Simple guides," accent="simple English" lede="Easy guides from Dr Murtaza Clinic Canada, our homeopathy clinic in White Rock, BC, Canada.">
      <section className="card glass">
        <div className="blogList">
          {posts.map((post) => (
            <article className="blogCard" key={post.href}>
              <h2><Link href={post.href}>{post.title}</Link></h2>
              <p>{post.text}</p>
              <Link className="blogRead" href={post.href}>Read this guide →</Link>
            </article>
          ))}
        </div>
        <p className="blogNote">Want to talk to Doctor Murtaza in Canada? <Link href="/booking">Book a consultation</Link> or go back to our <Link href="/">home page</Link>.</p>
      </section>
    </PageShell>
  );
}
