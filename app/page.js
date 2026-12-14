"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import BookingChat from "../components/BookingChat";
import BottomNav from "../components/BottomNav";
import { clinic } from "../lib/clinic";

export default function Home() {
  const [chatOpen, setChatOpen] = useState(false);
  const [qty, setQty] = useState(0);
  const [added, setAdded] = useState(false);
  const openChat = () => setChatOpen(true);
  useEffect(() => { const els=document.querySelectorAll(".reveal"); const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("visible");io.unobserve(e.target)}}),{threshold:.12}); els.forEach(el=>io.observe(el)); return ()=>io.disconnect(); }, []);
  function add() { setQty(q => Math.min(99, q + 1)); setAdded(true); setTimeout(() => setAdded(false), 1600); }
  return (
    <main className="phone">
      <header className="topbar glass">
        <div className="leaf">❦</div>
        <div className="brand">Dr. Murtaza Clinic<small>Wellness Center · Surrey</small></div>
        <Link className="bookBtn" href="/booking">Book</Link>
      </header>

      <section className="hero glass" id="home">
        <span className="eyebrow glassSoft">● Gentle · Natural · Personal</span>
        <h1>Calmer<br />Healthier<br />Happier <span>You.</span></h1>
        <p className="lede">Homeopathic and Spiritual Treatments with Dr. Murtaza Iqbal at a wellness center in Surrey, Canada — a full conversation about your health, your history and your life, before any remedy is chosen.</p>
        <div className="actions">
          <Link className="primary" href="/booking">Book Consultation <span className="arrow">→</span></Link>
          <a className="secondary" href="#treatments">Explore treatments</a>
        </div>

        <div className="heroPhoto">
          <iframe src="https://www.youtube-nocookie.com/embed/GTp2STmKXDA?autoplay=1&mute=1&loop=1&playlist=GTp2STmKXDA&controls=0&rel=0&playsinline=1" title="Is Homeopathy Safe or Dangerous? Truth for Canadians! — Dr. Murtaza" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen loading="lazy" />
          <div className="chip chipA"><small>30 minutes</small><b>1 : 1 Consultation</b></div>
          <div className="heroBadge" aria-hidden="true"><svg viewBox="0 0 120 120"><defs><path id="badgeCircle" d="M60,60 m-48,0 a48,48 0 1,1 96,0 a48,48 0 1,1 -96,0"/></defs><circle cx="60" cy="60" r="59" fill="none" stroke="#7fb32a" strokeWidth="2.5"/><circle cx="60" cy="60" r="38" fill="none" stroke="#a8d64a" strokeWidth="3"/><text><textPath href="#badgeCircle">DR MURTAZA CLINIC • HOMEOPATHY • DR MURTAZA CLINIC • </textPath></text></svg><img className="badgePhoto" src="/dr-murtaza-portrait.jpg" alt="" /></div><div className="chip chipB"><small>Care for</small><b>The whole family</b></div>
        </div>

        <div className="productSpot glassSoft">
          <div className="bottleWrap" aria-hidden="true">
            <img src="/bottle.png" alt="" />
            <div className="bottleLabel"><i>❦</i><b>HOMEOPATHIC</b><span>DROPS</span></div>
          </div>
          <div className="productCopy">
            <small>OUR PRODUCT</small>
            <h3>Homeopathic Drops</h3>
            <p>Price to be confirmed</p>
          </div>
          <button className="addBtn" onClick={add}>{added ? "Added to Cart ✓" : <>Add to Cart <span className="arrow">+</span></>}</button>
          <Link className="secondary" style={{ marginTop: 10 }} href="/product">View product details →</Link>
          {qty > 0 && (
            <div className="cartRow">
              <div>Cart<small>Homeopathic Drops</small></div>
              <div className="qty">
                <button aria-label="Decrease" onClick={() => setQty(q => Math.max(0, q - 1))}>−</button>
                <span>{qty}</span>
                <button aria-label="Increase" onClick={() => setQty(q => Math.min(99, q + 1))}>+</button>
              </div>
            </div>
          )}
        </div>

        <div className="facts glassSoft">
          <div className="fact"><b><i>◎</i> In person &amp; online</b><p>Clinic Sun–Thu &amp; Sat, 11am–6pm · Friday closed<br />Online 9am–5pm daily</p></div>
          <div className="fact"><b><i>✦</i> Individual remedies</b><p>Chosen for you, not just your symptoms</p></div>
          <div className="fact"><b><i>⌖</i> White Rock, BC</b><p>15388 24 Ave, White Rock, BC V4A 2J2, Canada</p></div>
        </div>
      </section>


      <section className="socialCard glass reveal">
        <span className="eyebrow glassSoft">Follow the clinic</span>
        <h2 style={{fontSize:30,margin:"14px 0 4px"}}>Connect with us</h2>
        <p className="lede">Watch, follow and stay close to Dr. Murtaza Clinic.</p>
        <div className="socialOrbit" aria-label="Social media links">
          <div className="socialCenter">❦</div>
          <a className="socialBtn sbFb" href="https://www.facebook.com/DrMurtazaIqbal/" target="_blank" rel="noreferrer" aria-label="Facebook">f<small>Facebook</small></a>
          <a className="socialBtn sbYt" href="https://www.youtube.com/c/drmurtaza" target="_blank" rel="noreferrer" aria-label="YouTube">▶<small>YouTube</small></a>
          <a className="socialBtn sbTw" href="#" aria-label="Twitter / X (link to be added)">𝕏<small>Twitter</small></a>
          <a className="socialBtn sbIn" href="#" aria-label="LinkedIn (link to be added)">in<small>LinkedIn</small></a>
        </div>
      </section>

      <section className="card glass reveal fromLeft">
        <div className="doctorSlot glassSoft">
          <img src="/dr-murtaza-portrait.jpg" alt="Dr. Murtaza Iqbal" />
          <h3>Dr. Murtaza Iqbal</h3>
          <p>Dr. Murtaza Clinic · White Rock, BC</p>
        </div>
        <div className="doctorCopy">
          <span className="eyebrow glassSoft">Meet your doctor</span>
          <h2>Care that starts with listening.</h2>
          <p>Dr. Murtaza Clinic is a wellness center in Surrey, Canada, offering Homeopathic and Spiritual Treatments in White Rock and online.</p>
        </div>
      </section>

      <section className="card glass reveal fromRight" id="treatments">
        <span className="eyebrow glassSoft">Our treatments</span>
        <h2>Find the right <span style={{ color: "var(--accent)" }}>care plan</span></h2>
        <p className="lede">From a first 30-minute consultation to gentle follow-ups, care that moves at your pace.</p>
        <div className="svcGrid">
          {[["◎","Initial Consultation","A complete health history, taken properly."],["↻","Follow-Up Care","Review, adjust and continue your remedy."],["♡","Family Homeopathy","Gentle care for children and adults."],["☾","Spiritual Treatments","Spiritual treatments alongside homeopathic care."]].map(([i,t,d]) => (
            <div className="svc glassSoft" key={t}><div className="svcIcon">{i}</div><h3>{t}</h3><p>{d}</p></div>
          ))}
        </div>
      </section>

      <img className="clinicPhoto reveal" src="/clinic.jpg" alt="Dr. Murtaza Clinic reception" />

      <section className="card glass reveal fromLeft">
        <span className="eyebrow glassSoft">● Why homeopathy</span>
        <h2>Small steps.<br /><span style={{ color: "var(--accent)" }}>Big changes.</span></h2>
        <p className="lede">A holistic approach that listens first — your story, your patterns, your constitution — and then supports your body gently.</p>
        <div className="orbs">
          {[["♡","Listened to first"],["❦","Natural remedies"],["☾","Better balance"],["☺","Whole family"]].map(([i,t]) => (
            <div key={t}><div className="orbIcon">{i}</div><span>{t}</span></div>
          ))}
        </div>
      </section>

      <section className="card glass reveal fromLeft" id="booking">
        <span className="eyebrow glassSoft">Online booking</span>
        <h2 style={{ fontSize: 30 }}>Book a consultation</h2>
        <p className="lede">Each consultation is 30 minutes, in-person in White Rock or online. Open the booking page to choose your date and slot and confirm.</p>
        <div className="actions">
          <Link className="primary" href="/booking">Open booking page <span className="arrow">→</span></Link>
          <button className="secondary" type="button" onClick={openChat}>Book with chat assistant</button>
        </div>
      </section>

      <section className="card glass reveal fromRight">
        <div className="assistantHead">
          <div className="assistantAvatar">❦</div>
          <div><h2>Clinic assistant</h2><p>Booking &amp; contact only · no diagnosis or medical advice</p></div>
        </div>
        <div className="botBubble glassSoft">Assalamu alaikum, and welcome to Dr. Murtaza Clinic — a wellness center in Surrey, Canada, offering Homeopathic and Spiritual Treatments. Tap Book Consultation and the chat will open over the full page, or ask me about hours, address or phone.</div>
        <div className="chips">
          <button className="dark" onClick={openChat}>Book Consultation</button>
          <button onClick={openChat}>Hours</button>
          <button onClick={openChat}>Address</button>
          <button onClick={openChat}>Phone</button>
        </div>
        <p className="footnote">Intake and booking only — no diagnosis or medical advice. In an emergency, call 911. Nothing is emailed or stored yet.</p>
      </section>

      <section className="card glass reveal fromRight" id="blog">
        <span className="eyebrow glassSoft">Blog</span>
        <h2>Clinic <span style={{ color: "var(--accent)" }}>blog</span></h2>
        <p className="lede">Articles from Dr. Murtaza Clinic will be published here soon.</p>
        <div className="blogList">
          {[["Welcome to Dr. Murtaza Clinic","An introduction to the clinic in White Rock, BC."],["Your first consultation","What happens during a 30-minute consultation, step by step."],["Clinic updates","News and updates from the clinic."]].map(([t,d]) => (
            <article className="blogCard glassSoft" key={t}><span>Coming soon</span><h3>{t}</h3><p>{d}</p></article>
          ))}
        </div>
      </section>

      <section className="contact reveal">
        <div className="contactInner">
          <h2>Your healthier journey starts <span>today.</span></h2>
          <dl>
            {[["Clinic","Dr. Murtaza Clinic"],["Doctor","Dr. Murtaza Iqbal"],["Type","Wellness center in Surrey, Canada"],["Treatments","Homeopathic and Spiritual Treatments"],["Address","15388 24 Ave, White Rock, BC V4A 2J2, Canada"],["Clinic hours","Sun–Thu & Sat 11am–6pm"],["Friday","Closed"],["Online","9am–5pm daily"]].map(([k,v]) => (
              <div className="row" key={k}><dt>{k}</dt><dd>{v}</dd></div>
            ))}
            <div className="row"><dt>Phone</dt><dd><a href={clinic.phoneHref}>{clinic.phone}</a></dd></div>
            <div className="row"><dt>Website</dt><dd><a href="https://chclinic.ca">chclinic.ca</a></dd></div>
          </dl>
          <a className="callBtn" href={clinic.phoneHref}>Call {clinic.phone} →</a>
        </div>
      </section>

      <footer className="foot glassSoft">
        <div><b>Dr. Murtaza Clinic</b><br />15388 24 Ave, White Rock, BC</div>
        <div className="r">{clinic.phone}<br />chclinic.ca</div>
      </footer>

      <BottomNav />

      <BookingChat open={chatOpen} onClose={() => setChatOpen(false)} />
    </main>
  );
}
