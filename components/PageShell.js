import Link from "next/link";
import BottomNav from "./BottomNav";
import { clinic } from "../lib/clinic";
import Logo from "./Logo";
import HeaderMenu, { CallButton } from "./HeaderMenu";

export default function PageShell({ eyebrow, title, accent, lede, children }) {
  return (
    <main className="phone">
      <header className="topbar glass">
        <HeaderMenu />
        <Logo />
        <CallButton />
      </header>
      <section className="hero glass pageHero">
        <span className="eyebrow glassSoft">{eyebrow}</span>
        <h1>{title} {accent && <span>{accent}</span>}</h1>
        {lede && <p className="lede">{lede}</p>}
      </section>
      {children}
      <footer className="foot glassSoft">
        <div><b>Dr Murtaza Clinic Canada</b><br />15388 24 Ave, White Rock, BC</div>
        <div className="r">{clinic.phone}<br />drmurtaza.ca<br /><Link href="/blog">Blog</Link></div>
      </footer>
      <BottomNav />
    </main>
  );
}
