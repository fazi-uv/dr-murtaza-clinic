"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { clinic } from "../lib/clinic";

const links = [
  ["Home", "/"],
  ["Product / Scan Medicine", "/product"],
  ["Reviews", "/reviews"],
  ["Booking", "/booking"],
  ["Blog", "/blog"],
  ["Contact Us", "/#contact"],
];

export function CallButton() {
  return (
    <a className="headerIconBtn headerCallBtn" href={clinic.phoneHref} aria-label={`Call ${clinic.phone}`}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
        <path d="M5 4h4l2 5-2.5 1.5a12 12 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      </svg>
      <span>Call</span>
    </a>
  );
}

export default function HeaderMenu() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        className="headerIconBtn headerMenuBtn"
        aria-label="Open menu"
        aria-expanded={open}
        aria-controls="site-menu"
        onClick={() => setOpen(true)}
      >
        <span aria-hidden="true" />
        <span aria-hidden="true" />
        <span aria-hidden="true" />
      </button>
      {open && (
        <div className="menuOverlay" onClick={() => setOpen(false)}>
          <nav
            id="site-menu"
            className="menuDrawer"
            aria-label="Menu"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="menuDrawerHead">
              <b>Menu</b>
              <button type="button" className="menuCloseBtn" aria-label="Close menu" onClick={() => setOpen(false)}>
                ×
              </button>
            </div>
            {links.map(([label, href]) => (
              <Link key={href} className="menuLink" href={href} onClick={() => setOpen(false)}>
                {label}
                <span aria-hidden="true">›</span>
              </Link>
            ))}
            <a className="menuCallLink" href={clinic.phoneHref} onClick={() => setOpen(false)}>
              Call {clinic.phone}
            </a>
          </nav>
        </div>
      )}
    </>
  );
}
