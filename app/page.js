"use client";
import { useState } from "react";
import BookingChat from "../components/BookingChat";
import ProductSection from "../components/ProductSection";
import { clinic } from "../lib/clinic";

export default function Home() {
  const [chatOpen, setChatOpen] = useState(false);
  const [cart, setCart] = useState(0);
  const [toast, setToast] = useState("");
  function addToCart() {
    setCart((c) => c + 1);
    setToast("Added to cart — checkout coming soon");
    setTimeout(() => setToast(""), 2600);
  }
  return (
    <main className="wrap">
      <header className="glass">
        <div className="brand">Dr. Murtaza Clinic<small>Care, Heal, Inspire</small></div>
        <nav><a href="#about">About</a><a href="#product">Product</a><a href="#visit">Visit</a></nav>
        <div style={{ display: "flex", gap: 8 }}>
          <button className="btn secondary cartBtn" aria-label={`Cart, ${cart} items`}>Cart <span className="cartCount">{cart}</span></button>
          <button className="btn" onClick={() => setChatOpen(true)}>Book</button>
        </div>
      </header>

      <section className="glass hero">
        <img src="/dr-murtaza-portrait.jpg" alt="Dr. Murtaza" />
        <h1>Dr. Murtaza Clinic</h1>
        <p className="lead">Homeopathic care in White Rock, BC — in-person and online consultations with Dr. Murtaza.</p>
        <div className="actions">
          <button className="btn" onClick={() => setChatOpen(true)}>Book Consultation</button>
          <a className="btn secondary" href={clinic.phoneHref}>Call {clinic.phone}</a>
        </div>
        <div className="pills"><span className="pill">30-min consultation</span><span className="pill">Online &amp; in-person</span><span className="pill">White Rock, BC</span></div>
      </section>

      <ProductSection onAdd={addToCart} />

      <section className="glass" id="about">
        <h2>About the clinic</h2>
        <p className="lead" style={{ margin: 0 }}>Dr. Murtaza Clinic offers homeopathic consultations in a calm, caring setting. Book online in a few simple steps — answer the intake questions, choose an available slot, and the clinic will confirm your appointment.</p>
        <div className="grid" style={{ marginTop: 16 }}>
          <div className="card"><b>1. Answer questions</b><p>Share your name, contact details and main concern.</p></div>
          <div className="card"><b>2. Choose a slot</b><p>30-minute consultations with a 15-minute gap between patients.</p></div>
          <div className="card"><b>3. Clinic confirms</b><p>You receive a confirmation once booking email is connected.</p></div>
        </div>
      </section>

      <section className="glass" id="visit">
        <h2>Visit us</h2>
        <p><b>{clinic.address}</b><br /><a href={clinic.phoneHref}>{clinic.phone}</a> · {clinic.website}</p>
        <div className="hours">{clinic.hours.map((h) => <div key={h.days}><span>{h.days}</span><b>{h.time}</b></div>)}</div>
        <p><small>Opening hours to be confirmed with the clinic before launch.</small></p>
        <button className="btn" onClick={() => setChatOpen(true)}>Book Consultation</button>
      </section>

      <footer className="glass">
        <b>Dr. Murtaza Clinic</b><br />{clinic.address}<br /><a href={clinic.phoneHref}>{clinic.phone}</a>
        <p><small>This website is for booking and information only and does not provide medical advice. In an emergency, call 911.</small></p>
      </footer>

      <BookingChat open={chatOpen} onClose={() => setChatOpen(false)} />
      {toast && <div className="toast">{toast}</div>}
    </main>
  );
}
