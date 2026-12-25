"use client";
import { useEffect, useRef, useState } from "react";
import { doctorPortrait, doctorConsultation, doctorDiabetes } from "../lib/doctorPhotos";
import Link from "next/link";
import dynamic from "next/dynamic";
const BookingForm = dynamic(() => import("../components/BookingForm"), { ssr: false });
import GoogleReviews from "../components/GoogleReviews";
import BottomNav from "../components/BottomNav";
import Logo from "../components/Logo";
import HeaderButtons from "../components/HeaderButtons";
import { clinic } from "../lib/clinic";
import { remedyImages } from "../lib/remedyImages";
import { INTRO_POSTER } from "../lib/introPoster";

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

// Real videos from youtube.com/@DRMurtaza (channel RSS UC5NnZ6T2xJAFAbjLxIYZXxA,
// fetched 15 Dec 2026): intro video first, then latest channel videos.
// Real titles/thumbnails/links — nothing invented.
const videos = [
  { title: "Is Homeopathy Safe or Dangerous? Truth for Canadians!", caption: "Dr Murtaza Clinic Canada — tap to watch on YouTube.", href: "https://www.youtube.com/watch?v=GTp2STmKXDA", img: "https://i.ytimg.com/vi/GTp2STmKXDA/mqdefault.jpg" },
  { title: "November 21, 2026", caption: "Dr Murtaza Clinic Canada — tap to watch on YouTube.", href: "https://www.youtube.com/watch?v=2q0TPR-6Zms", img: "https://i.ytimg.com/vi/2q0TPR-6Zms/mqdefault.jpg" },
  { title: "What is Relation between Arthritis and Honey Bee? Listen unique treatment by Dr. Murtaza", caption: "Dr Murtaza Clinic Canada — tap to watch on YouTube.", href: "https://www.youtube.com/watch?v=YO_MNOWxBw0", img: "https://i.ytimg.com/vi/YO_MNOWxBw0/mqdefault.jpg" },
  { title: "A Thing of Beauty is a joy forever. Dr. Murtaza gave simple tips for beautiful face.", caption: "Dr Murtaza Clinic Canada — tap to watch on YouTube.", href: "https://www.youtube.com/watch?v=mm9gXSiHY8I", img: "https://i.ytimg.com/vi/mm9gXSiHY8I/mqdefault.jpg" },
  { title: "Dr. Murtaza on Digestion Issues.", caption: "Dr Murtaza Clinic Canada — tap to watch on YouTube.", href: "https://www.youtube.com/watch?v=dYMwHlY4mtE", img: "https://i.ytimg.com/vi/dYMwHlY4mtE/mqdefault.jpg" },
  { title: "March 31, 2026", caption: "Dr Murtaza Clinic Canada — tap to watch on YouTube.", href: "https://www.youtube.com/watch?v=fw1EgP9BK78", img: "https://i.ytimg.com/vi/fw1EgP9BK78/mqdefault.jpg" },
  { title: "Watch Dr. Murtaza Canada", caption: "Dr Murtaza Clinic Canada — tap to watch on YouTube.", href: "https://www.youtube.com/watch?v=LY13qNhmcPw", img: "https://i.ytimg.com/vi/LY13qNhmcPw/mqdefault.jpg" },
  { title: "January 25, 2026", caption: "Dr Murtaza Clinic Canada — tap to watch on YouTube.", href: "https://www.youtube.com/watch?v=ZiZClh1HeCA", img: "https://i.ytimg.com/vi/ZiZClh1HeCA/mqdefault.jpg" },
  { title: "Vericose Veins, watch Dr. Murtaza Canada.", caption: "Dr Murtaza Clinic Canada — tap to watch on YouTube.", href: "https://www.youtube.com/watch?v=w_JKuUotNMs", img: "https://i.ytimg.com/vi/w_JKuUotNMs/mqdefault.jpg" },
  { title: "Simple Tips to Stay Fit – Easy Diet Plan for Everyday Life | Stay Healthy Daily", caption: "Dr Murtaza Clinic Canada — tap to watch on YouTube.", href: "https://www.youtube.com/watch?v=FRpxP63oOOk", img: "https://i.ytimg.com/vi/FRpxP63oOOk/mqdefault.jpg" },
];

function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll(".reveal");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      els.forEach((el) => el.classList.add("visible"));
      return;
    }
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => { e.target.classList.toggle("visible", e.isIntersecting); }),
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}

function Slider({ items, interval, render, label }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef(null);
  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((v) => (v + 1) % items.length), interval);
    return () => clearInterval(t);
  }, [paused, items.length, interval]);
  return (
    <div className="slider" aria-label={label} data-interval={interval}
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => { setPaused(true); touchX.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        setPaused(false);
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        touchX.current = null;
        if (dx <= -40) setI((v) => (v + 1) % items.length);
        else if (dx >= 40) setI((v) => (v - 1 + items.length) % items.length);
      }}>
      <div className="sliderTrack" style={{ transform: `translateX(-${i * 100}%)` }}>
        {items.map((item, idx) => { const dist = Math.min(Math.abs(idx - i), items.length - Math.abs(idx - i)); return <div className="slide" key={idx}>{render(item, idx, dist <= 2, dist)}</div>; })}
      </div>
      <div className="dots">
        <button type="button" className="slideArrow" aria-label="Previous slide"
          onClick={() => setI((v) => (v - 1 + items.length) % items.length)}><span aria-hidden="true">‹</span></button>
        {items.length > 20 ? (() => {
          // Reviews-style dots (Faraz 17 Dec 2026): brackets + dots in middle.
          // Windowed to 9 dots so 55/79 slides never overflow; edge dots shrink.
          const W = 9;
          const start = Math.max(0, Math.min(i - Math.floor(W / 2), items.length - W));
          return (
            <div className="slideDotsWindow" aria-label={`Slide ${i + 1} of ${items.length}`}>
              {Array.from({ length: W }, (_, k) => start + k).map((idx) => (
                <button key={idx} type="button" aria-label={`Go to slide ${idx + 1}`}
                  aria-current={idx === i}
                  className={idx === i ? "dot on" : (idx === start && start > 0) || (idx === start + W - 1 && start + W < items.length) ? "dot edge" : "dot"}
                  onClick={() => setI(idx)} />
              ))}
            </div>
          );
        })() : (
          <div className="slideDotsWindow" aria-label={`Slide ${i + 1} of ${items.length}`}>
            {items.map((_, idx) => (
              <button key={idx} type="button" aria-label={`Go to slide ${idx + 1}`}
                aria-current={idx === i}
                className={idx === i ? "dot on" : "dot"} onClick={() => setI(idx)} />
            ))}
          </div>
        )}
        <button type="button" className="slideArrow" aria-label="Next slide"
          onClick={() => setI((v) => (v + 1) % items.length)}><span aria-hidden="true">›</span></button>
      </div>
    </div>
  );
}

// Heavy photo data (gallery/moments base64) lazy-loads near the section,
// so Home + bottom-menu navigation stay fast (Faraz 16 Dec 2026).
function LazyPhotoSlider({ load, interval, label, alt }) {
  const [items, setItems] = useState([]);
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    let done = false;
    // Progressive (Faraz 18 Dec 2026, phone images not loading): show the
    // first chunk of photos as soon as it arrives instead of waiting for
    // every megabyte of base64 chunks, then append the rest in order.
    // Same selected images, same final count (Meetups 55 / Life 79).
    const go = async () => {
      if (done) return; done = true;
      const parts = Array.isArray(load) ? load : [load];
      for (const part of parts) {
        try { const arr = await part(); setItems((prev) => [...prev, ...arr]); } catch {}
      }
    };
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { go(); io.disconnect(); } }, { rootMargin: "1400px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [load]);
  return (
    <div ref={ref}>
      {items.length ? (
        <Slider items={items} interval={interval} label={label}
          render={(src, idx, near, dist) => (<figure className="galleryCard">{near ? <img src={src} alt={alt} loading={dist <= 1 ? "eager" : "lazy"} decoding="async" /> : null}</figure>)} />
      ) : (
        <div className="slider" aria-label={label}><figure className="galleryCard galleryLoading" aria-hidden="true">Loading photos…</figure></div>
      )}
    </div>
  );
}
// Nature's everyday helpers slider: 5 remedy cards + 10 photos moved from
// Meetups slides 63-70, 72, 73 (Faraz 17 Dec 2026), lazy-loaded.
function NatureHelpersSlider() {
  const [items, setItems] = useState(remedies);
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    let done = false;
    const go = () => { if (!done) { done = true; import("../lib/natureHelpersPhotos").then((m) => setItems([...remedies, ...m.natureHelpersPhotos.map((photo) => ({ photo }))])).catch(() => {}); } };
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { go(); io.disconnect(); } }, { rootMargin: "500px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref}>
      <Slider label="Natural remedies benefits" interval={2000} items={items} render={(r, idx, near, dist) => r.photo ? (
        <figure className="galleryCard">{near ? <img src={r.photo} alt="Dr Murtaza photo" loading={dist <= 1 ? "eager" : "lazy"} decoding="async" /> : null}</figure>
      ) : (
        <article className="remedyCard">
          <img src={r.img} alt={r.name} loading="lazy" />
          <div className="remedyCopy">
            <h3>{r.name}</h3>
            <ul>{r.benefits.map((b) => <li key={b}>{b}</li>)}</ul>
          </div>
        </article>
      )} />
    </div>
  );
}
// Faraz 17 Dec 2026: former separate Moments slider merged into Meetups;
// 19 Dec 2026 Faraz removed Meetups #35, #36 and #58-63 (the 6 moments),
// leaving 14 gallery + 41 meetup-zip = 55 images, one slider.
const loadGallery = [
  () => import("../lib/galleryImages").then((m) => m.galleryImages),
  () => import("../lib/meetupsImages").then((m) => m.meetupsImages),
  () => import("../lib/meetupsImages2").then((m) => m.meetupsImages2),
];
// Faraz 17 Dec 2026: Dr Murtaza Life Moments — his selected edited images
// from Zip A (31, #24 excluded), Zip B (26), Zip C (27) and Zip D (22) = 106 images;
// 19 Dec 2026 Faraz removed 27 (2,3,9,16,22,25,29,32,33,34,37,38,49,51,53,54,55,56,57,70,72,73,76,80,82,84,105), leaving 79.
const loadLifeMoments = [
  () => import("../lib/lifeMomentsA").then((m) => m.lifeMomentsA),
  () => import("../lib/lifeMomentsB").then((m) => m.lifeMomentsB),
  () => import("../lib/lifeMomentsC").then((m) => m.lifeMomentsC),
  () => import("../lib/lifeMomentsD").then((m) => m.lifeMomentsD),
];

export default function Home() {
  const [formOpen, setFormOpen] = useState(false);
  useReveal();
  // Self-hosted cut intro clip (Faraz 15 Dec 00:11 PKT: ye clip upload
  // karo). It ENDS at the full Dr Murtaza name — no Singh/studio segment
  // after it (00:12). Native <video>: no YouTube pause/loading/title
  // overlays. Sound: components/IntroSound.js unmutes this same clip
  // after first tap (hero soft-medium, below hero slightly lower).
  return (
    <main className="site">
      <section className="heroStage" id="home">
        <div className="heroVideo" aria-hidden="true">
          <video
            id="heroIntroVideo"
            data-intro-clip="self-hosted-ends-at-dr-murtaza-name-continuous-loop-flow"
            src="/api/intro?v=continuous-loop-4"
            poster={INTRO_POSTER}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            disablePictureInPicture
          />
        </div>
        <div className="heroShade" aria-hidden="true" />

        <header className="siteHeader">
          <HeaderButtons />
          <Logo />
          <nav className="mainNav" aria-label="Main">
            <Link href="/blog">Blog</Link>
          </nav>
        </header>

        <div className="ui2BandSpacer" aria-hidden="true" />
        <div className="ui2GlassCard">
          <div className="ui2Portrait" aria-hidden="true">
            <svg className="orbitText" viewBox="0 0 200 200">
              <defs><path id="orbitCircle" d="M100,100 m-73,0 a73,73 0 1,1 146,0 a73,73 0 1,1 -146,0" /></defs>
              <circle cx="100" cy="100" r="62" fill="none" stroke="rgba(147,197,253,.45)" strokeDasharray="3 6" />
              <text><textPath href="#orbitCircle" textLength="458" lengthAdjust="spacingAndGlyphs">DR MURTAZA CLINIC CANADA • CARE HEAL INSPIRE •</textPath></text>
            </svg>
            <img src={doctorPortrait} alt="Dr Murtaza, homeopathic doctor in Canada at Dr Murtaza Clinic Canada" width="256" height="256" loading="eager" fetchPriority="high" decoding="async" />
          </div>
          <div className="ui2Name"><strong>Dr Murtaza</strong><small>CLINIC · CANADA</small></div>
          <h1 className="ui2Headline">Care that starts<br />with <em>Love.</em></h1>
          <p className="ui2Lede">A full conversation about your health, your history and your life — before any remedy is chosen at our homeopathy clinic in Canada.</p>
          <div className="ui2Stats">
            <div><b>30 min</b><span>CONSULTATION</span></div>
            <div><b>9am – 5pm</b><span>ONLINE DAILY</span></div>
            <div><b>White Rock</b><span>BC · CANADA</span></div>
          </div>
          <div className="ui2Btns">
            <button className="btnBlue" type="button" onClick={() => setFormOpen(true)}>Book Consultation →</button>
            <a className="btnGhost" href={clinic.phoneHref}>{clinic.phone}</a>
          </div>
          <div className="connectRow">
            <a className="roundBtn fbBtn" href={FB} target="_blank" rel="noreferrer" aria-label="Facebook">
              <svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor" aria-hidden="true"><path d="M14 8h2.5V4.5H14A4.5 4.5 0 0 0 9.5 9v2H7v3.5h2.5v6H13v-6h2.6l.4-3.5h-3V9c0-.6.4-1 1-1Z"/></svg>
            </a>
            <a className="roundBtn ytBtn" href={YT} target="_blank" rel="noreferrer" aria-label="YouTube">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8ZM10 15.2V8.8L15.5 12Z"/></svg>
            </a>
            <a className="roundBtn callBtn" href={clinic.phoneHref} aria-label="Call the clinic">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M6.6 10.8a15.9 15.9 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.24 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.6a1 1 0 0 1-.25 1Z"/></svg>
            </a>
            <div className="connectText"><b>Connect with us</b><span>Facebook · YouTube · Call</span></div>
          </div>
        </div>

        <div className="serviceSliderWrap ytSliderWrap" id="treatments">
          <span id="videos" aria-hidden="true" />
          <Slider label="YouTube videos" interval={2000} items={videos} render={(v, idx, near) => (
            <a className="ytSlideCard" data-yt-slider="youtube-in-poster-spot" href={v.href} target="_blank" rel="noreferrer">
              <span className="ytSlideThumb">
                <img src={near ? v.img : undefined} alt={v.title} loading={idx === 0 ? "eager" : "lazy"} decoding="async" referrerPolicy="no-referrer"
                onError={(e) => { const el = e.currentTarget; if (!el.dataset.fbk) { el.dataset.fbk = "1"; el.src = v.img; } }} />
                <span className="playBtn" aria-hidden="true">▶</span>
                <span className="ytSlideLabel">YOUTUBE</span>
              </span>
              <span className="ytSlideCopy"><b>{v.title}</b><span>{v.caption}</span></span>
            </a>
          )} />
        </div>
      </section>

      <div className="announceBar" aria-label="Clinic announcements">
        <div className="announceTrack">
          {[0, 1].map((copy) => (
            <div className="announceGroup" key={copy} aria-hidden={copy === 1}>
              <span>Book your consultation today</span><i>✦</i>
              <span>Watch Dr. Murtaza health talks on YouTube</span><i>✦</i>
              <span>Call +1 778-885-5548</span><i>✦</i>
              <span>Online and in-clinic consultations</span><i>✦</i>
              <span>Simple, personal care at our clinic in Canada</span><i>✦</i>
            </div>
          ))}
        </div>
      </div>

      <section className="section reveal fromRight reviewsAfterVideos" id="reviews">
        <span className="eyebrowNavy">Patient reviews</span>
        <h2 className="sectionTitle">What patients <em>say</em></h2>
        <p className="sectionLede">Here are kind words from our patients — swipe to read more.</p>
        <GoogleReviews />
      </section>

      <section className="section reveal fromLeft" id="gallery">
        <span className="eyebrowNavy">Gallery</span>
        <h2 className="sectionTitle meetupsTitle">Dr Murtaza <em>Meetups</em></h2>
        <p className="sectionLede">Moments from the clinic, talks and community events. Swipe to see more.</p>
        <div className="galleryWrap">
          <LazyPhotoSlider load={loadGallery} interval={3000} label="Clinic gallery photos" alt="Dr Murtaza Clinic Canada, homeopathy clinic in White Rock, BC gallery photo" />
        </div>
      </section>

      <section className="section reveal fromRight" id="life-moments">
        <span className="eyebrowNavy">Memories</span>
        <h2 className="sectionTitle meetupsTitle">Dr Murtaza <em>Life Moments</em></h2>
        <p className="sectionLede">Moments from Dr. Murtaza&apos;s life, talks and travels. Swipe to see more.</p>
        <div className="galleryWrap">
          <LazyPhotoSlider load={loadLifeMoments} interval={3000} label="Dr Murtaza Life Moments photos" alt="Dr Murtaza life moment photo" />
        </div>
      </section>

      <section className="section reveal fromLeft" id="diabetes">
        <div className="diabetesGlass" data-diabetes-redesign="premium-glass-v2">
          <div className="diabetesGlow" aria-hidden="true" />
          <div className="diabetesRings" aria-hidden="true" />
          <div className="diabetesHead">
            <div className="diabetesEmblem" aria-hidden="true">
              <svg viewBox="0 0 64 64" fill="none">
                <circle cx="32" cy="36" r="21" stroke="url(#dGold)" strokeWidth="2.5" />
                <circle cx="32" cy="36" r="16.5" stroke="rgba(245,197,66,.35)" strokeWidth="1" />
                <path d="M32 8v6M26 10h12" stroke="url(#dGold)" strokeWidth="2.5" strokeLinecap="round" />
                <path d="M32 36V26M32 36l7 4" stroke="#f5c542" strokeWidth="2.5" strokeLinecap="round" />
                <circle cx="32" cy="36" r="2.4" fill="#f5c542" />
                <path d="M32 19v3M32 50v3M15 36h3M46 36h3" stroke="rgba(245,197,66,.7)" strokeWidth="2" strokeLinecap="round" />
                <defs><linearGradient id="dGold" x1="11" y1="8" x2="53" y2="57"><stop stopColor="#ffe9a8" /><stop offset=".55" stopColor="#f5c542" /><stop offset="1" stopColor="#c98f12" /></linearGradient></defs>
              </svg>
            </div>
            <span className="diabetesEyebrow"><i aria-hidden="true" />Specialist Clinic of Diabetes<i aria-hidden="true" /></span>
            <h2 className="sectionTitle diabetesTitle">Diabetes care,<br />every minute <em>counts.</em></h2>
            <p className="sectionLede diabetesLede">Living with diabetes needs steady, personal support. At Dr Murtaza Clinic Canada we take time to understand your history, your routine and your goals, and build a homeopathic care plan alongside your regular medical care.</p>
          </div>
          <figure className="doctorSectionPhoto"><img src={doctorDiabetes} alt="Dr Murtaza in doctor coat checking blood sugar" loading="lazy" /></figure>
          <div className="diabetesPosterText">
            <span className="diabetesPosterEyebrow">Specialist Clinic of Diabetes</span>
            <p className="diabetesPosterBig">In Diabetes…</p>
            <p className="diabetesPosterScript">every minute counts</p>
            <div className="diabetesPosterLines">
              <p>Many people are told: “You are diabetic. You will always remain diabetic.”</p>
              <p>At our clinic, we take time to understand you — your history, your routine and your goals.</p>
              <p>With the Hoffman tradition, we take care of even the minutes of our patients.</p>
            </div>
            <span className="diabetesPosterFoot">Hoffman tradition · Dr Murtaza Clinic Canada</span>
          </div>
          <div className="heroBtns diabetesBtns">
            <button className="btnBlue" type="button" onClick={() => setFormOpen(true)}>Book Consultation →</button>
            <a className="btnGhost" href={clinic.phoneHref}>Call {clinic.phone}</a>
          </div>
          <p className="disclaimer diabetesNote"><span aria-hidden="true">ⓘ</span> Important: no treatment can guarantee reversal or cure of diabetes. Results vary from person to person. Please never stop or change prescribed diabetes medication without your doctor&apos;s advice, and seek urgent medical care for emergencies.</p>
        </div>
      </section>

      <section className="section reveal fromLeft" id="remedies">
        <span className="eyebrowNavy">Natural remedies</span>
        <h2 className="sectionTitle">Nature&apos;s <em>everyday</em> helpers</h2>
        <p className="sectionLede">Simple kitchen remedies have been valued for generations. Explore their traditional benefits — and always ask the clinic what is right for you.</p>
        <NatureHelpersSlider />
      </section>

      <section className="section reveal fromRight" id="hoffman">
        <span className="eyebrowNavy">Our inspiration</span>
        <h2 className="sectionTitle">The Hoffman <em>tradition</em></h2>
        <p className="sectionLede">Dr Murtaza Clinic Canada follows the classical homeopathic tradition associated with Hoffman — careful case-taking, one remedy chosen for the whole person, and honest follow-up. The clinic&apos;s full Hoffman profile will be shared here once confirmed by Dr. Murtaza.</p>
        <figure className="doctorSectionPhoto"><img src={doctorConsultation} alt="Dr Murtaza in doctor coat listening to a patient" loading="lazy" /></figure>
        <div className="hoffmanGrid">
          {["Listen first, prescribe second.", "Treat the person, not only the symptom.", "Gentle remedies, honest follow-up."].map((q, idx) => (
            <blockquote className={`quoteCard reveal ${idx % 2 ? "fromRight" : "fromLeft"}`} key={q} style={{ transitionDelay: `${idx * 90}ms` }}>
              <span aria-hidden="true">“</span>{q}
            </blockquote>
          ))}
        </div>
      </section>



      <section className="section reveal fromRight" id="faq">
        <span className="eyebrowNavy">Questions</span>
        <h2 className="sectionTitle">Frequently asked <em>questions</em></h2>
        <div className="faqList">
            <div className="faqItem"><h3>Where is Dr Murtaza Clinic Canada?</h3><p>15388 24 Ave, White Rock, BC V4A 2J2, Canada.</p></div>
            <div className="faqItem"><h3>Are you a homeopathy clinic in Canada?</h3><p>Yes. Dr Murtaza Clinic Canada is a homeopathy clinic in White Rock, British Columbia, Canada. You can visit the clinic in person or book an online consultation.</p></div>
            <div className="faqItem"><h3>I am looking for a homeopathic doctor near me. Where are you?</h3><p>Our clinic is at 15388 24 Ave, White Rock, BC, Canada. If you are not near White Rock, you can book an online consultation.</p></div>
            <div className="faqItem"><h3>How do I book a consultation?</h3><p>Fill the Book Consultation form on the website, review it, then Confirm — WhatsApp opens with your details prefilled and you press Send. You can also call or WhatsApp +1 778-885-5548.</p></div>
            <div className="faqItem"><h3>Are online consultations available?</h3><p>Yes. Online consultations are listed on the website as 9:00 am – 5:00 pm daily, and in-person consultations at the White Rock clinic.</p></div>
            <div className="faqItem"><h3>What are the clinic hours?</h3><p>Sunday to Thursday and Saturday, 11:00 am – 6:00 pm. Friday is closed.</p></div>
            <div className="faqItem"><h3>How long is a consultation?</h3><p>30 minutes.</p></div>
            <div className="faqItem"><h3>Does the medicine scanner give medical advice?</h3><p>No. The scanner gives simple general information about a medicine label only. It is not medical advice or diagnosis — always ask the clinic what is right for you.</p></div>
        </div>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: "{\"@context\": \"https://schema.org\", \"@type\": \"FAQPage\", \"mainEntity\": [{\"@type\": \"Question\", \"name\": \"Where is Dr Murtaza Clinic Canada?\", \"acceptedAnswer\": {\"@type\": \"Answer\", \"text\": \"15388 24 Ave, White Rock, BC V4A 2J2, Canada.\"}}, {\"@type\": \"Question\", \"name\": \"Are you a homeopathy clinic in Canada?\", \"acceptedAnswer\": {\"@type\": \"Answer\", \"text\": \"Yes. Dr Murtaza Clinic Canada is a homeopathy clinic in White Rock, British Columbia, Canada. You can visit the clinic in person or book an online consultation.\"}}, {\"@type\": \"Question\", \"name\": \"I am looking for a homeopathic doctor near me. Where are you?\", \"acceptedAnswer\": {\"@type\": \"Answer\", \"text\": \"Our clinic is at 15388 24 Ave, White Rock, BC, Canada. If you are not near White Rock, you can book an online consultation.\"}}, {\"@type\": \"Question\", \"name\": \"How do I book a consultation?\", \"acceptedAnswer\": {\"@type\": \"Answer\", \"text\": \"Fill the Book Consultation form on the website, review it, then Confirm \\u2014 WhatsApp opens with your details prefilled and you press Send. You can also call or WhatsApp +1 778-885-5548.\"}}, {\"@type\": \"Question\", \"name\": \"Are online consultations available?\", \"acceptedAnswer\": {\"@type\": \"Answer\", \"text\": \"Yes. Online consultations are listed on the website as 9:00 am \\u2013 5:00 pm daily, and in-person consultations at the White Rock clinic.\"}}, {\"@type\": \"Question\", \"name\": \"What are the clinic hours?\", \"acceptedAnswer\": {\"@type\": \"Answer\", \"text\": \"Sunday to Thursday and Saturday, 11:00 am \\u2013 6:00 pm. Friday is closed.\"}}, {\"@type\": \"Question\", \"name\": \"How long is a consultation?\", \"acceptedAnswer\": {\"@type\": \"Answer\", \"text\": \"30 minutes.\"}}, {\"@type\": \"Question\", \"name\": \"Does the medicine scanner give medical advice?\", \"acceptedAnswer\": {\"@type\": \"Answer\", \"text\": \"No. The scanner gives simple general information about a medicine label only. It is not medical advice or diagnosis \\u2014 always ask the clinic what is right for you.\"}}]}" }} />
      </section>

      <section className="section reveal fromLeft" id="contact">
        <div className="contactGlass">
          <span className="eyebrowNavy">Visit or call</span>
          <h2 className="sectionTitle">Your healthier journey<br />starts <em>today.</em></h2>
          <dl className="contactList">
            <div><dt>Clinic</dt><dd>Dr Murtaza Clinic Canada</dd></div>
            <div><dt>Doctor</dt><dd><strong>Dr Murtaza</strong></dd></div>
            <div><dt>Address</dt><dd>{clinic.address}</dd></div>
            {clinic.hours.map((h) => (
              <div key={h.days}><dt>{h.days}</dt><dd>{h.time}</dd></div>
            ))}
            <div><dt>Phone</dt><dd><a href={clinic.phoneHref}>{clinic.phone}</a></dd></div>
            <div><dt>Website</dt><dd><a href="https://drmurtaza.ca">drmurtaza.ca</a></dd></div>
          </dl>
          <div className="heroBtns">
            <button className="btnBlue" type="button" onClick={() => setFormOpen(true)}>Book Consultation →</button>
            <a className="btnGhost" href={clinic.phoneHref}>Call {clinic.phone}</a>
          </div>
          <p className="disclaimer">Booking intake only — no diagnosis or medical advice online. In an emergency, call 911.</p>
        </div>
      </section>

      <footer className="siteFoot">
        <Logo />
        <nav className="mainNav" aria-label="Footer">
          <Link href="/blog">Blog</Link>
        </nav>
        <div className="footMeta">
          <span>{clinic.address}</span>
          <span>{clinic.phone} · drmurtaza.ca</span>
        </div>
      </footer>

      <div className="floatActions" data-floating-actions="call-booking-and-scan">
        <a className="floatBtn floatCall" href="tel:+17788855548" aria-label={`Call the clinic ${clinic.phone}`}>
          <span className="floatIcon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M6.6 10.8a15.9 15.9 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.24 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.6a1 1 0 0 1-.25 1Z"/></svg>
          </span>
          <span>Call<span className="floatExtra"> {clinic.phone}</span></span>
        </a>
        <button className="floatBtn floatBook" type="button" onClick={() => setFormOpen(true)} aria-label="Book Consultation">
          <span className="floatIcon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>
          </span>
          <span>Book<span className="floatExtra"> Consultation</span></span>
        </button>
        <a className="floatBtn floatScan" href="/product?scan=1" aria-label="Scan Medicine — open camera">
          <span className="floatIcon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z"/><circle cx="12" cy="14" r="3.5"/></svg>
          </span>
          <span>Scan Medicine</span>
        </a>
      </div>

      <BottomNav />
      {formOpen && (
        <div className="bookingModal" role="dialog" aria-modal="true" aria-label="Book Consultation form">
          <button type="button" className="bookingModalClose" aria-label="Close booking form" onClick={() => setFormOpen(false)}>✕</button>
          <div className="bookingModalInner"><BookingForm /></div>
        </div>
      )}
    </main>
  );
}
