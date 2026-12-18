"use client";
import { useState } from "react";
import Link from "next/link";
import { clinic, orderWhatsAppUrl } from "../lib/clinic";

export default function ProductDetail() {
  const [qty, setQty] = useState(0);
  const [added, setAdded] = useState(false);
  const [placed, setPlaced] = useState(null);
  function add() { setQty(q => Math.min(99, q + 1)); setAdded(true); setTimeout(() => setAdded(false), 1600); }
  return (
    <>
      <section className="card glass">
        <div className="productHero glassSoft">
          <img className="productHeroBg" src="/_next/image?url=%2Fbottles.jpg&w=828&q=72" alt="" aria-hidden="true" loading="eager" decoding="async" />
          <img className="productHeroBottle" src="/_next/image?url=%2Fbottle.png&w=640&q=80" alt="Homeopathic Drops bottle" loading="eager" fetchPriority="high" decoding="async" />
        </div>
        <h2>Homeopathic Drops</h2>
        <p className="priceLineBig">Price to be confirmed</p>
        <p className="lede">Our clinic product. The final product name, photo, ingredients, size and usage details will be confirmed by Dr. Murtaza and added here. Please speak with the clinic before using any product.</p>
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
        {qty > 0 && !placed && (
          <form className="bookingForm" style={{ marginTop: 14 }} onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.target);
            const order = { product: "Homeopathic Drops", qty, name: f.get("name"), phone: f.get("phone"), address: f.get("address"), note: f.get("note") };
            const url = orderWhatsAppUrl(order);
            const win = window.open(url, "_blank");
            if (!win) window.location.href = url;
            setPlaced(order);
          }}>
            <h3 style={{ margin: "4px 0" }}>Your details</h3>
            <p className="lede" style={{ fontSize: 14 }}>Write your details. Then press the green button. WhatsApp will open with your order written. Just press Send there.</p>
            <label>Full name<input name="name" required autoComplete="name" placeholder="Your full name" /></label>
            <label>Phone<input name="phone" required type="tel" autoComplete="tel" placeholder="Your phone number" /></label>
            <label>Address<input name="address" autoComplete="street-address" placeholder="Your home address" /></label>
            <label>Note (if any)<input name="note" placeholder="Any message for the clinic" /></label>
            <button className="submitBtn" style={{ background: "#25d366" }} type="submit">Place order on WhatsApp →</button>
          </form>
        )}
        {placed && (
          <div className="note glassSoft" style={{ marginTop: 14 }}>
            <b>Almost done.</b> We opened WhatsApp for you. Your order is already written there. Please press Send in WhatsApp. The clinic will reply and confirm your order and price.
            <a className="submitBtn" style={{ background: "#25d366", textDecoration: "none", marginTop: 10 }} href={orderWhatsAppUrl(placed)} target="_blank" rel="noreferrer">Open WhatsApp and send order</a>
            <p className="footnote">You can also call {clinic.phone}.</p>
          </div>
        )}
        <p className="footnote">Price is not set yet. The clinic will confirm the price on WhatsApp before your order is final.</p>
      </section>

      <section className="card glass">
        <span className="eyebrow glassSoft">Product details</span>
        <h2>All the <span style={{ color: "var(--accent)" }}>details</span></h2>
        <dl className="detailList">
          {[["Product name","Homeopathic Drops (final name to be confirmed)"],["Brand / clinic","Dr Murtaza Clinic Canada"],["Size","To be confirmed"],["Ingredients","To be confirmed"],["How to use","To be confirmed by Dr. Murtaza"],["Price","To be confirmed"],["Availability","Please ask the clinic"],["Pickup / delivery","To be confirmed"]].map(([k,v]) => (
            <div className="row" key={k}><dt>{k}</dt><dd>{v}</dd></div>
          ))}
        </dl>
        <p className="footnote">Details are placeholders until confirmed by the clinic. No medical claims are made for this product on this page.</p>
      </section>

      <section className="card glass">
        <span className="eyebrow glassSoft">Questions?</span>
        <h2>Ask before you <span style={{ color: "var(--accent)" }}>use it</span></h2>
        <p className="lede">Book a 30-minute consultation and Dr. Murtaza will advise whether this product is right for you.</p>
        <div className="actions">
          <Link className="primary" href="/booking">Book Consultation <span className="arrow">→</span></Link>
          <Link className="secondary" href="/reviews">Read patient reviews</Link>
        </div>
      </section>
    </>
  );
}
