import Link from "next/link";
import BottomNav from "./BottomNav";
import { clinic } from "../lib/clinic";

export default function PageShell({ eyebrow, title, accent, lede, children }) {
  return (
    <main className="phone">
      <header className="topbar glass">
        <Link className="backBtn" href="/" aria-label="Back to home">←</Link>
        <div className="leaf">❦</div>
        <div className="brand">Dr. Murtaza Clinic<small>Wellness Center · Surrey</small></div>
        <Link className="bookBtn" href="/booking">Book</Link>
      </header>
      <section className="hero glass pageHero">
        <span className="eyebrow glassSoft">{eyebrow}</span>
        <h1>{title} {accent && <span>{accent}</span>}</h1>
        {lede && <p className="lede">{lede}</p>}
      </section>
      {children}
      <footer className="foot glassSoft">
        <div><b>Dr. Murtaza Clinic</b><br />15388 24 Ave, White Rock, BC</div>
        <div className="r">{clinic.phone}<br />chclinic.ca</div>
      </footer>
      <BottomNav />
    </main>
  );
}
