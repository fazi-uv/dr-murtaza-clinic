"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import BookingChat from "../components/BookingChat";
import BottomNav from "../components/BottomNav";
import Logo from "../components/Logo";
import { clinic } from "../lib/clinic";
import { remedyImages } from "../lib/remedyImages";

const FB = "https://www.facebook.com/DrMurtazaIqbal/";
const YT = "https://www.youtube.com/c/drmurtaza";
const INTRO_ID = "GTp2STmKXDA";

const services = [
  ["◎", "Initial Consultation", "A complete health history, taken properly."],
  ["◷", "Diabetes Care", "Specialist Clinic of Diabetes — every minute counts."],
  ["♡", "Family Homeopathy", "Gentle care for children and adults."],
  ["☾", "Spiritual Treatments", "Spiritual treatments alongside homeopathic care."],
];

const remedies = [
  { name: "Ginger", img: remedyImages.ginger, benefits: ["Traditionally used to support digestion", "Warming remedy for cold, sluggish feelings", "Often used for nausea and travel sickness", "Supports circulation and everyday comfort"] },
  { name: "Onion", img: remedyImages.onion, benefits: ["Rich in natural antioxidants", "Traditionally used for seasonal sniffles", "Supports heart and circulation health", "A kitchen staple in natural wellness"] },
  { name: "Garlic", img: remedyImages.garlic, benefits: ["Long valued for immune support", "Traditionally used for heart health", "Natural antimicrobial properties", "Supports healthy blood pressure habits"] },
  { name: "Turmeric", img: remedyImages.turmeric, benefits: ["Golden spice rich in curcumin", "Traditionally used for joint comfort", "Supports a healthy inflammatory response", "Valued for skin and liver wellness"] },
  { name: "Honey", img: remedyImages.honey, benefits: ["Soothing for throat and cough", "Natural energy from simple sugars", "Traditionally used on minor skin irritations", "A gentle alternative to refined sugar"] },
];

// First video verified from the channel; remaining slides open the channel
// videos page until the exact first-10 list is confirmed — titles not invented.
const videos = [
  { title: "Is Homeopathy Safe or Dangerous? Truth for Canadians!", caption: "Dr. Murtaza explains homeopathy safety for Canadian patients.", href: `https://www.youtube.com/watch?v=${INTRO_ID}`, img: `https://i.ytimg.com/vi/${INTRO_ID}/hqdefault.jpg` },
  ...Array.from({ length: 9 }, (_, i) => ({
    title: "Dr. Murtaza on YouTube",
    caption: "Watch more talks and guidance from Dr. Murtaza Clinic on the official channel.",
    href: `${YT}/videos`,
    img: ["/clinic.jpg", "/consult.jpg", "/bottles.jpg"][i % 3],
  })),
];

function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll(".reveal");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      els.forEach((el) => el.classList.add("visible"));
      return;
    }
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("visible"); io.unobserve(e.target); } }),
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}

function Slider({ items, interval, render, label }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((v) => (v + 1) % items.length), interval);
    return () => clearInterval(t);
  }, [paused, items.length, interval]);
  return (
    <div className="slider" aria-label={label}
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onTouchStart={() => setPaused(true)} onTouchEnd={() => setPaused(false)}>
      <div className="sliderTrack" style={{ transform: `translateX(-${i * 100}%)` }}>
        {items.map((item, idx) => <div className="slide" key={idx}>{render(item)}</div>)}
      </div>
      <div className="dots">
        {items.map((_, idx) => (
          <button key={idx} type="button" aria-label={`Go to slide ${idx + 1}`}
            className={idx === i ? "dot on" : "dot"} onClick={() => setI(idx)} />
        ))}
      </div>
    </div>
  );
}

export default function Home() {
  const [chatOpen, setChatOpen] = useState(false);
  const frameRef = useRef(null);
  useReveal();

  // Sound: browsers block unmuted autoplay, so intro starts muted and
  // unmutes low on first interaction. No sound button. Playback is left
  // to the embed (autoplay+mute+loop) — no JS seeking/pausing.
  useEffect(() => {
    let done = false;
    const unlock = () => {
      if (done) return; done = true;
      try {
        const w = frameRef.current?.contentWindow;
        if (w) {
          w.postMessage(JSON.stringify({ event: "command", func: "unMute", args: [] }), "*");
          w.postMessage(JSON.stringify({ event: "command", func: "setVolume", args: [18] }), "*");
          w.postMessage(JSON.stringify({ event: "command", func: "playVideo", args: [] }), "*");
        }
      } catch {}
      try {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (Ctx) {
          const ctx = new Ctx();
          const gain = ctx.createGain(); gain.gain.value = 0.012;
          const filter = ctx.createBiquadFilter(); filter.type = "lowpass"; filter.frequency.value = 600;
          [174.61, 261.63, 349.23].forEach((f) => {
            const o = ctx.createOscillator(); o.type = "sine"; o.frequency.value = f;
            o.connect(filter); o.start();
          });
          const lfo = ctx.createOscillator(); lfo.frequency.value = 0.07;
          const lfoGain = ctx.createGain(); lfoGain.gain.value = 0.006;
          lfo.connect(lfoGain); lfoGain.connect(gain.gain); lfo.start();
          filter.connect(gain); gain.connect(ctx.destination);
        }
      } catch {}
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
    window.addEventListener("pointerdown", unlock);
    window.addEventListener("keydown", unlock);
    return () => { window.removeEventListener("pointerdown", unlock); window.removeEventListener("keydown", unlock); };
  }, []);

  return (
    <main className="site">
      <section className="heroStage" id="home">
        <div className="heroVideo" aria-hidden="true">
          <iframe
            ref={frameRef}
            src={`https://www.youtube-nocookie.com/embed/${INTRO_ID}?autoplay=1&mute=1&loop=1&playlist=${INTRO_ID}&start=0&end=17&controls=0&rel=0&playsinline=1&modestbranding=1&enablejsapi=1`}
            title="Dr. Murtaza Clinic introduction"
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
          />
        </div>
        <div className="heroShade" aria-hidden="true" />

        <header className="siteHeader">
          <Logo />
          <nav className="mainNav" aria-label="Main">
            <a href="#home">Home</a>
            <a href="#treatments">Treatments</a>
            <a href="#diabetes">Diabetes</a>
            <Link href="/reviews">Reviews</Link>
            <a href="#contact">Contact</a>
          </nav>
        </header>

        <div className="heroInner">
          <div className="heroCopy">
            <span className="pillBadge"><i /> Dr Murtaza Clinic · White Rock, BC</span>
            <h1>Care that starts<br />with <em>listening.</em></h1>
            <p>Homeopathic and Spiritual Treatments with Dr. Murtaza Iqbal — a full conversation about your health, your history and your life, before any remedy is chosen.</p>
            <div className="heroBtns">
              <button className="btnBlue" type="button" onClick={() => setChatOpen(true)}>Book Consultation →</button>
              <a className="btnGhost" href={clinic.phoneHref}>{clinic.phone}</a>
            </div>
            <div className="connectRow">
              <a className="roundBtn" href={FB} target="_blank" rel="noreferrer" aria-label="Facebook">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M14 8h2.5V4.5H14A4.5 4.5 0 0 0 9.5 9v2H7v3.5h2.5v6H13v-6h2.6l.4-3.5h-3V9c0-.6.4-1 1-1Z"/></svg>
              </a>
              <a className="roundBtn" href={YT} target="_blank" rel="noreferrer" aria-label="YouTube">
                <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8ZM10 15.2V8.8L15.5 12Z"/></svg>
              </a>
              <a className="roundBtn" href={clinic.phoneHref} aria-label="Call the clinic">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M6.6 10.8a15.9 15.9 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.24 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.6a1 1 0 0 1-.25 1Z"/></svg>
              </a>
              <div className="connectText"><b>Connect with us</b><span>Facebook · YouTube · Call</span></div>
            </div>
          </div>

          <div className="heroPortrait" aria-hidden="true">
            <svg className="orbitText" viewBox="0 0 200 200">
              <defs><path id="orbitCircle" d="M100,100 m-84,0 a84,84 0 1,1 168,0 a84,84 0 1,1 -168,0" /></defs>
              <circle cx="100" cy="100" r="72" fill="none" stroke="rgba(147,197,253,.45)" strokeDasharray="3 6" />
              <text><textPath href="#orbitCircle">DR MURTAZA CLINIC • CARE HEAL INSPIRE • HOMEOPATHY • </textPath></text>
            </svg>
            <img src="/dr-murtaza-portrait.jpg" alt="" />
            <div className="glassBadge badgeOnline"><small>ONLINE</small><b>9am – 5pm daily</b></div>
            <div className="glassBadge badgeConsult"><small>CONSULTATION</small><b>30 minutes</b></div>
          </div>
        </div>

        <div className="serviceRow" id="treatments">
          {services.map(([icon, title, desc], idx) => (
            <article className={`serviceCard reveal ${idx % 2 ? "fromRight" : "fromLeft"}`} key={title} style={{ transitionDelay: `${idx * 90}ms` }}>
              <div className="serviceIcon" aria-hidden="true">{icon}</div>
              <h3>{title}</h3>
              <p>{desc}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section reveal fromLeft" id="remedies">
        <span className="eyebrowNavy">Natural remedies</span>
        <h2 className="sectionTitle">Nature&apos;s <em>everyday</em> helpers</h2>
        <p className="sectionLede">Simple kitchen remedies have been valued for generations. Explore their traditional benefits — and always ask the clinic what is right for you.</p>
        <Slider label="Natural remedies benefits" interval={4500} items={remedies} render={(r) => (
          <article className="remedyCard">
            <img src={r.img} alt={r.name} loading="lazy" />
            <div className="remedyCopy">
              <h3>{r.name}</h3>
              <ul>{r.benefits.map((b) => <li key={b}>{b}</li>)}</ul>
            </div>
          </article>
        )} />
      </section>

      <section className="section reveal fromRight" id="videos">
        <span className="eyebrowNavy">Watch &amp; learn</span>
        <h2 className="sectionTitle">Dr. Murtaza on <em>YouTube</em></h2>
        <p className="sectionLede">Talks and guidance from the clinic. Tap any video to watch it on YouTube.</p>
        <Slider label="YouTube videos" interval={4500} items={videos} render={(v) => (
          <a className="videoCard" href={v.href} target="_blank" rel="noreferrer">
            <span className="videoThumb">
              <img src={v.img} alt="" loading="lazy" />
              <span className="playBtn" aria-hidden="true">▶</span>
            </span>
            <span className="videoCopy"><b>{v.title}</b><span>{v.caption}</span></span>
          </a>
        )} />
      </section>

      <section className="section reveal fromLeft" id="diabetes">
        <div className="diabetesGlass">
          <div className="diabetesGlow" aria-hidden="true" />
          <span className="eyebrowNavy">Specialist Clinic of Diabetes</span>
          <h2 className="sectionTitle">Diabetes care,<br />every minute <em>counts.</em></h2>
          <p className="sectionLede">Living with diabetes needs steady, personal support. At Dr. Murtaza Clinic we take time to understand your history, your routine and your goals, and build a homeopathic care plan alongside your regular medical care.</p>
          <div className="diabetesPoints">
            <div><b>Full history first</b><span>Your story, medicines and lifestyle — listened to properly.</span></div>
            <div><b>Personal plan</b><span>Remedies chosen for you, reviewed at every follow-up.</span></div>
            <div><b>Alongside your doctor</b><span>Homeopathic support that works with, never instead of, medical care.</span></div>
          </div>
          <div className="heroBtns">
            <button className="btnBlue" type="button" onClick={() => setChatOpen(true)}>Book Consultation →</button>
            <a className="btnGhost" href={clinic.phoneHref}>Call {clinic.phone}</a>
          </div>
          <p className="disclaimer">Important: no treatment can guarantee reversal or cure of diabetes. Results vary from person to person. Please never stop or change prescribed diabetes medication without your doctor&apos;s advice, and seek urgent medical care for emergencies.</p>
        </div>
      </section>

      <section className="section reveal fromRight" id="hoffman">
        <span className="eyebrowNavy">Our inspiration</span>
        <h2 className="sectionTitle">The Hoffman <em>tradition</em></h2>
        <p className="sectionLede">Dr. Murtaza Clinic follows the classical homeopathic tradition associated with Hoffman — careful case-taking, one remedy chosen for the whole person, and honest follow-up. The clinic&apos;s full Hoffman profile will be shared here once confirmed by Dr. Murtaza.</p>
        <div className="hoffmanGrid">
          {["Listen first, prescribe second.", "Treat the person, not only the symptom.", "Gentle remedies, honest follow-up."].map((q, idx) => (
            <blockquote className={`quoteCard reveal ${idx % 2 ? "fromRight" : "fromLeft"}`} key={q} style={{ transitionDelay: `${idx * 90}ms` }}>
              <span aria-hidden="true">“</span>{q}
            </blockquote>
          ))}
        </div>
      </section>

      <section className="section reveal fromLeft" id="contact">
        <div className="contactGlass">
          <span className="eyebrowNavy">Visit or call</span>
          <h2 className="sectionTitle">Your healthier journey<br />starts <em>today.</em></h2>
          <dl className="contactList">
            <div><dt>Clinic</dt><dd>Dr. Murtaza Clinic</dd></div>
            <div><dt>Doctor</dt><dd>Dr. Murtaza Iqbal</dd></div>
            <div><dt>Address</dt><dd>{clinic.address}</dd></div>
            {clinic.hours.map((h) => (
              <div key={h.days}><dt>{h.days}</dt><dd>{h.time}</dd></div>
            ))}
            <div><dt>Phone</dt><dd><a href={clinic.phoneHref}>{clinic.phone}</a></dd></div>
            <div><dt>Website</dt><dd><a href="https://chclinic.ca">chclinic.ca</a></dd></div>
          </dl>
          <div className="heroBtns">
            <button className="btnBlue" type="button" onClick={() => setChatOpen(true)}>Book Consultation →</button>
            <a className="btnGhost" href={clinic.phoneHref}>Call {clinic.phone}</a>
          </div>
          <p className="disclaimer">Booking intake only — no diagnosis or medical advice online. In an emergency, call 911.</p>
        </div>
      </section>

      <footer className="siteFoot">
        <Logo />
        <div className="footMeta">
          <span>{clinic.address}</span>
          <span>{clinic.phone} · chclinic.ca</span>
        </div>
      </footer>

      <BottomNav />
      <BookingChat open={chatOpen} onClose={() => setChatOpen(false)} />
    </main>
  );
}
