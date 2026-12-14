"use client";
import { useState } from "react";
import BookingChat from "../components/BookingChat";
import { clinic, clinicSlots, onlineSlots } from "../lib/clinic";

const endTime = (s) => {
  const m = s.match(/(\d+):(\d+) (am|pm)/); let h = +m[1] % 12; if (m[3] === "pm") h += 12;
  const t = h * 60 + +m[2] + 30; const hh = Math.floor(t / 60), mm = t % 60;
  return `${((hh + 11) % 12) + 1}:${String(mm).padStart(2, "0")}${hh >= 12 ? "pm" : "am"}`;
};

export default function Home() {
  const [chatOpen, setChatOpen] = useState(false);
  const [qty, setQty] = useState(0);
  const [added, setAdded] = useState(false);
  const [type, setType] = useState("inperson");
  const [slot, setSlot] = useState("");
  const [prepared, setPrepared] = useState("");
  const [activeTab, setActiveTab] = useState("home");
  const [rating, setRating] = useState(0);
  const [reviewMsg, setReviewMsg] = useState("");
  const goTab = (id) => { setActiveTab(id); document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" }); };
  const slots = type === "online" ? onlineSlots : clinicSlots;
  const openChat = () => setChatOpen(true);
  function add() { setQty(q => Math.min(99, q + 1)); setAdded(true); setTimeout(() => setAdded(false), 1600); }
  function submit(e) {
    e.preventDefault();
    const f = new FormData(e.target);
    const date = f.get("date");
    if (type === "inperson" && date && new Date(date + "T12:00:00").getDay() === 5) { setPrepared("The clinic is closed on Fridays. Please choose another date, or select Online."); return; }
    if (!slot) { setPrepared("Please select an available slot."); return; }
    setPrepared(`Booking request prepared for ${f.get("name")} — ${type === "online" ? "Online" : "In-person"}, ${date}, ${slot}. Booking email is not connected yet, so nothing has been sent or stored. Please call ${clinic.phone} to confirm.`);
  }
  function submitReview(e) {
    e.preventDefault();
    if (!rating) { setReviewMsg("Please select a star rating."); return; }
    const f = new FormData(e.target);
    setReviewMsg(`Thank you, ${f.get("reviewName")}. Your ${rating}-star review is received in preview only — it has not been saved or published yet. Once reviews are connected, it will be published after clinic approval.`);
    e.target.reset();
    setRating(0);
  }
  return (
    <main className="phone">
      <header className="topbar glass">
        <div className="leaf">❦</div>
        <div className="brand">Dr. Murtaza Clinic<small>Wellness Center · Surrey</small></div>
        <button className="bookBtn" onClick={openChat}>Book</button>
      </header>

      <section className="hero glass" id="home">
        <span className="eyebrow glassSoft">● Gentle · Natural · Personal</span>
        <h1>Calmer<br />Healthier<br />Happier <span>You.</span></h1>
        <p className="lede">Homeopathic and Spiritual Treatments with Dr. Murtaza Iqbal at a wellness center in Surrey, Canada — a full conversation about your health, your history and your life, before any remedy is chosen.</p>
        <div className="actions">
          <button className="primary" onClick={openChat}>Book Consultation <span className="arrow">→</span></button>
          <a className="secondary" href="#treatments">Explore treatments</a>
        </div>

        <div className="heroPhoto">
          <img src="/consult.jpg" alt="Homeopathic consultation with two women" />
          <div className="chip chipA"><small>30 minutes</small><b>1 : 1 Consultation</b></div>
          <div className="chip chipB"><small>Care for</small><b>The whole family</b></div>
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

      <section className="card glass">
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

      <section className="card glass" id="treatments">
        <span className="eyebrow glassSoft">Our treatments</span>
        <h2>Find the right <span style={{ color: "var(--accent)" }}>care plan</span></h2>
        <p className="lede">From a first 30-minute consultation to gentle follow-ups, care that moves at your pace.</p>
        <div className="svcGrid">
          {[["◎","Initial Consultation","A complete health history, taken properly."],["↻","Follow-Up Care","Review, adjust and continue your remedy."],["♡","Family Homeopathy","Gentle care for children and adults."],["☾","Spiritual Treatments","Spiritual treatments alongside homeopathic care."]].map(([i,t,d]) => (
            <div className="svc glassSoft" key={t}><div className="svcIcon">{i}</div><h3>{t}</h3><p>{d}</p></div>
          ))}
        </div>
      </section>

      <img className="clinicPhoto" src="/clinic.jpg" alt="Dr. Murtaza Clinic reception" />

      <section className="card glass">
        <span className="eyebrow glassSoft">● Why homeopathy</span>
        <h2>Small steps.<br /><span style={{ color: "var(--accent)" }}>Big changes.</span></h2>
        <p className="lede">A holistic approach that listens first — your story, your patterns, your constitution — and then supports your body gently.</p>
        <div className="orbs">
          {[["♡","Listened to first"],["❦","Natural remedies"],["☾","Better balance"],["☺","Whole family"]].map(([i,t]) => (
            <div key={t}><div className="orbIcon">{i}</div><span>{t}</span></div>
          ))}
        </div>
      </section>

      <section className="card glass" id="booking">
        <span className="eyebrow glassSoft">Online booking</span>
        <h2 style={{ fontSize: 30 }}>Book a consultation</h2>
        <p className="lede">Each consultation is 30 minutes, with a 15-minute gap after it — so slots start every 45 minutes. Clinic Sun–Thu &amp; Sat, 11am–6pm (Friday closed, last slot 5:00pm), or online 9am–5pm daily (last slot 4:30pm). Prefer guided booking? The chat assistant asks the intake questions one by one, then shows the available slot boxes at the top for you to choose from.</p>
        <div className="chips" style={{ marginBottom: 14 }}>
          <button className="dark" type="button" onClick={openChat}>Book with chat assistant</button>
        </div>
        <form className="bookingForm" onSubmit={submit}>
          <label>Full name<input name="name" required autoComplete="name" /></label>
          <label>Phone<input name="phone" required type="tel" autoComplete="tel" /></label>
          <label>Email<input name="email" required type="email" autoComplete="email" /></label>
          <label>Consultation type
            <select value={type} onChange={e => { setType(e.target.value); setSlot(""); }}>
              <option value="inperson">In-person — 15388 24 Ave, White Rock</option>
              <option value="online">Online</option>
            </select>
          </label>
          <label>Preferred date<input name="date" required type="date" min={new Date().toISOString().slice(0,10)} /></label>
          <fieldset>
            <legend>Available slots · 30 min + 15 min gap</legend>
            <div className="slotGrid">
              {slots.map(s => (
                <button type="button" key={s} className={`slotBox ${slot === s ? "sel" : ""}`} onClick={() => setSlot(s)}>
                  <b>{s.replace(" ","")}</b><small>to {endTime(s)}</small>
                </button>
              ))}
            </div>
            <p className="hint">{type === "online" ? "Online slots · 9am–5pm daily · 15-minute gap after each consultation" : "Clinic slots · Sun–Thu & Sat, 11am–6pm · 15-minute gap after each consultation"}</p>
          </fieldset>
          <button className="submitBtn" type="submit">Prepare booking request</button>
        </form>
        <div className="note glassSoft">{prepared || "Booking email to be confirmed: this preview does not send or store your details yet. Once connected, the clinic will receive the full intake and you will receive a confirmation copy at the email you provide."}</div>
      </section>

      <section className="card glass">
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

      <section className="card glass" id="product">
        <span className="eyebrow glassSoft">Our product</span>
        <h2>Homeopathic <span style={{ color: "var(--accent)" }}>Drops</span></h2>
        <div className="productDetail glassSoft">
          <div className="productDetailImg"><img src="/bottle.png" alt="Homeopathic Drops bottle" /></div>
          <div className="productDetailCopy">
            <h3>Homeopathic Drops</h3>
            <p className="priceLine">Price to be confirmed</p>
            <p>Our clinic product. The final product name, photo, ingredients, size and usage details will be confirmed by Dr. Murtaza and added here.</p>
          </div>
        </div>
        <dl className="detailList">
          {[["Product name","To be confirmed"],["Size","To be confirmed"],["Ingredients","To be confirmed"],["Price","To be confirmed"],["Availability","Please ask the clinic"]].map(([k,v]) => (
            <div className="row" key={k}><dt>{k}</dt><dd>{v}</dd></div>
          ))}
        </dl>
        <button className="addBtn" onClick={add}>{added ? "Added to Cart ✓" : <>Add to Cart <span className="arrow">+</span></>}</button>
        {qty > 0 && <p className="hint">In cart: {qty} × Homeopathic Drops</p>}
        <p className="footnote">Product details are placeholders until confirmed by the clinic. Please speak with the clinic before using any product.</p>
      </section>

      <section className="card glass" id="reviews">
        <span className="eyebrow glassSoft">Reviews</span>
        <h2>Patient <span style={{ color: "var(--accent)" }}>reviews</span></h2>
        <p className="lede">Were you a patient at Dr. Murtaza Clinic? Share your experience below. No reviews have been published yet — approved reviews will appear here.</p>
        <form className="bookingForm reviewForm" onSubmit={submitReview}>
          <label>Your name<input name="reviewName" required autoComplete="name" placeholder="Your name" /></label>
          <fieldset>
            <legend>Your rating</legend>
            <div className="starRow" role="radiogroup" aria-label="Star rating">
              {[1,2,3,4,5].map(n => (
                <button type="button" key={n} role="radio" aria-checked={rating === n} aria-label={`${n} star${n > 1 ? "s" : ""}`} className={n <= rating ? "star on" : "star"} onClick={() => setRating(n)}>★</button>
              ))}
              <span className="starHint">{rating ? `${rating} of 5` : "Tap to rate"}</span>
            </div>
          </fieldset>
          <label>Your review<textarea name="reviewText" required rows={4} placeholder="Write your review…" /></label>
          <button className="submitBtn" type="submit">Submit review</button>
        </form>
        <div className="note glassSoft">{reviewMsg || "Reviews are not connected to a database yet: submitting shows a preview only and does not save or publish your review. Once connected, reviews will be published after clinic approval."}</div>
      </section>

      <section className="card glass" id="blog">
        <span className="eyebrow glassSoft">Blog</span>
        <h2>Clinic <span style={{ color: "var(--accent)" }}>blog</span></h2>
        <p className="lede">Articles from Dr. Murtaza Clinic will be published here soon.</p>
        <div className="blogList">
          {[["Welcome to Dr. Murtaza Clinic","An introduction to the clinic in White Rock, BC."],["Your first consultation","What happens during a 30-minute consultation, step by step."],["Clinic updates","News and updates from the clinic."]].map(([t,d]) => (
            <article className="blogCard glassSoft" key={t}><span>Coming soon</span><h3>{t}</h3><p>{d}</p></article>
          ))}
        </div>
      </section>

      <section className="contact">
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

      <nav className="bottomNav glass" aria-label="Main menu">
        {[["home","⌂","Home"],["product","❦","Product"],["reviews","☆","Reviews"],["booking","◷","Booking"]].map(([id,icon,label]) => (
          <button key={id} type="button" className={activeTab === id ? "active" : ""} aria-current={activeTab === id ? "page" : undefined} onClick={() => goTab(id)}>
            <span aria-hidden="true">{icon}</span>{label}
          </button>
        ))}
      </nav>

      <BookingChat open={chatOpen} onClose={() => setChatOpen(false)} />
    </main>
  );
}
