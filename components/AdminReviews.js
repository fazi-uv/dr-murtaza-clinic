"use client";
import { useState } from "react";

// Preview-only admin: database is not connected, so nothing here is saved.
// The clinic can add a review locally to see exactly how approve / hide /
// delete will work once reviews are connected. No real reviews exist yet.
export default function AdminReviews() {
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState("all");
  const [msg, setMsg] = useState("");
  const counts = {
    all: items.length,
    pending: items.filter(i => i.status === "pending").length,
    approved: items.filter(i => i.status === "approved").length,
    hidden: items.filter(i => i.status === "hidden").length,
  };
  const visible = filter === "all" ? items : items.filter(i => i.status === filter);

  function addPreview(e) {
    e.preventDefault();
    const f = new FormData(e.target);
    setItems(prev => [{ id: Date.now(), name: f.get("name"), rating: Number(f.get("rating")), text: f.get("text"), status: "pending" }, ...prev]);
    setMsg("Preview review added locally only — it is not saved anywhere and disappears on refresh.");
    e.target.reset();
  }
  const setStatus = (id, status) => { setItems(prev => prev.map(i => i.id === id ? { ...i, status } : i)); setMsg(`Preview only: review marked ${status}. Nothing was saved — database is not connected yet.`); };
  const remove = (id) => { setItems(prev => prev.filter(i => i.id !== id)); setMsg("Preview only: review deleted from this screen. Nothing was saved — database is not connected yet."); };

  return (
    <>
      <section className="card glass">
        <span className="eyebrow glassSoft">Admin · Reviews</span>
        <h2>Review <span style={{ color: "var(--accent)" }}>control</span></h2>
        <p className="lede">Approve good reviews so they show on the Reviews page, hide ones you do not want public, or delete them completely. You stay in control of every review.</p>
        <div className="note glassSoft">Preview only — the database is not connected yet, so no real reviews arrive here and nothing you do on this page is saved. Once connected (with a proper admin login), patient reviews will appear here as Pending for you to approve, hide or delete.</div>
        <div className="adminStats">
          {[["all","All"],["pending","Pending"],["approved","Approved"],["hidden","Hidden"]].map(([id,label]) => (
            <button key={id} type="button" className={filter === id ? "adminStat active" : "adminStat"} onClick={() => setFilter(id)}>
              <b>{counts[id]}</b><small>{label}</small>
            </button>
          ))}
        </div>
        {msg && <div className="note glassSoft" role="status">{msg}</div>}
        {visible.length === 0 ? (
          <div className="emptyBox glassSoft">
            <div className="emptyIcon">☆</div>
            <h3>No {filter === "all" ? "" : filter + " "}reviews yet</h3>
            <p>No patient reviews have been received. When reviews are connected, new submissions will wait here for your approval before anything is published.</p>
          </div>
        ) : visible.map(i => (
          <article className="reviewCard glassSoft" key={i.id}>
            <div className="reviewHead"><b>{i.name}</b><span className={`statusPill ${i.status}`}>{i.status}</span></div>
            <div className="reviewStars" aria-label={`${i.rating} of 5 stars`}>{"★".repeat(i.rating)}<span>{"★".repeat(5 - i.rating)}</span></div>
            <p>{i.text}</p>
            <div className="adminActions">
              <button type="button" className="approveBtn" onClick={() => setStatus(i.id, "approved")} disabled={i.status === "approved"}>Approve</button>
              <button type="button" className="hideBtn" onClick={() => setStatus(i.id, "hidden")} disabled={i.status === "hidden"}>Hide</button>
              <button type="button" className="deleteBtn" onClick={() => remove(i.id)}>Delete</button>
            </div>
          </article>
        ))}
      </section>

      <section className="card glass">
        <span className="eyebrow glassSoft">Try the controls</span>
        <h2>Add a preview <span style={{ color: "var(--accent)" }}>review</span></h2>
        <p className="lede">Type any test review to see how approve, hide and delete work. It stays on this screen only.</p>
        <form className="bookingForm reviewForm" onSubmit={addPreview}>
          <label>Patient name<input name="name" required placeholder="Test name" /></label>
          <label>Rating
            <select name="rating" defaultValue="5">
              {[5,4,3,2,1].map(n => <option key={n} value={n}>{n} star{n > 1 ? "s" : ""}</option>)}
            </select>
          </label>
          <label>Review<textarea name="text" required rows={3} placeholder="Test review…" /></label>
          <button className="submitBtn" type="submit">Add preview review</button>
        </form>
      </section>
    </>
  );
}
