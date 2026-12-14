"use client";
import { useState } from "react";
import Link from "next/link";

export default function ProductDetail() {
  const [qty, setQty] = useState(0);
  const [added, setAdded] = useState(false);
  function add() { setQty(q => Math.min(99, q + 1)); setAdded(true); setTimeout(() => setAdded(false), 1600); }
  return (
    <>
      <section className="card glass">
        <div className="productHero glassSoft">
          <img className="productHeroBg" src="/bottles.jpg" alt="" aria-hidden="true" />
          <img className="productHeroBottle" src="/bottle.png" alt="Homeopathic Drops bottle" />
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
        <p className="footnote">Cart is a preview only — online payment is not connected yet, so nothing is charged or ordered.</p>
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
