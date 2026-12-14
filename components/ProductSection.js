"use client";
import { product } from "../lib/clinic";
export default function ProductSection({ onAdd }) {
  return (
    <section className="glass product" id="product">
      <div className="bottleWrap" aria-label="Homeopathic drops bottle placeholder">
        <div className="bottle"><div className="cap" /><div className="neck" /><div className="bodyB"><div className="label"><b>Homeopathic</b><span>DROPS</span><span>Dr Murtaza Clinic Canada</span></div></div></div>
      </div>
      <div>
        <p className="pill">Our Product</p><h2>{product.name}</h2>
        <p className="lead" style={{ margin: "0 0 12px" }}>{product.description}</p>
        <p className="price">{product.priceLabel}</p>
        <button className="btn" onClick={onAdd}>Add to Cart</button>
        <p><small>Placeholder bottle — real product photo, name and price will be added later. No price has been set yet.</small></p>
      </div>
    </section>
  );
}
