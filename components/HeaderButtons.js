"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

// Corner buttons only (Faraz 25 Dec 2026): hamburger left, phone right.
// Absolutely positioned so the centred logo/name and header layout do not move.
// Header itself stays transparent; no sticky, no background bar.
const LINKS = [
  ["Home", "/"],
  ["Product / Scan Medicine", "/product"],
  ["Reviews", "/reviews"],
  ["Booking", "/booking"],
  ["Blog", "/blog"],
  ["Contact Us", "/#contact"],
];

export default function HeaderButtons() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        className="hdrCornerBtn hdrMenuBtn"
        aria-label="Open menu"
        aria-expanded={open}
        onClick={() => setOpen(true)}
      >
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>
      <a className="hdrCornerBtn hdrCallBtn" href="tel:+17788855548" aria-label="Call Dr Murtaza Clinic Canada">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M5 4h4l2 5-2.5 1.5a12 12 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </svg>
      </a>
      {open && (
        <div className="hdrDrawerWrap" role="dialog" aria-modal="true" aria-label="Menu">
          <button type="button" className="hdrDrawerShade" aria-label="Close menu" onClick={() => setOpen(false)} />
          <nav className="hdrDrawer" aria-label="Site">
            <button type="button" className="hdrDrawerClose" aria-label="Close menu" onClick={() => setOpen(false)}>
              ×
            </button>
            {LINKS.map(([label, href]) => (
              <Link key={href} href={href} onClick={() => setOpen(false)}>
                {label}
              </Link>
            ))}
            <a className="hdrDrawerCall" href="tel:+17788855548" onClick={() => setOpen(false)}>
              Call +1 778-885-5548
            </a>
          </nav>
        </div>
      )}
    </>
  );
}
