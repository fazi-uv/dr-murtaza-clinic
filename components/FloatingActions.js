"use client";
import { useState } from "react";
import BookingChat from "./BookingChat";
import { clinic } from "../lib/clinic";

// Corner buttons: tap the number to call; tap Book to talk with the booking assistant.
export default function FloatingActions() {
  const [chatOpen, setChatOpen] = useState(false);
  const pill = {
    display: "flex", alignItems: "center", gap: 8, minHeight: 48,
    padding: "0 16px", borderRadius: 999, border: "1px solid rgba(147,197,253,.45)",
    font: "800 14px Manrope,system-ui,sans-serif", textDecoration: "none",
    boxShadow: "0 14px 34px rgba(4,16,36,.45)", cursor: "pointer",
    backdropFilter: "blur(16px) saturate(160%)", WebkitBackdropFilter: "blur(16px) saturate(160%)",
  };
  return (
    <>
      <div
        data-corner-actions="call-number-and-booking-chat"
        style={{
          position: "fixed", right: 12, zIndex: 80,
          bottom: "calc(92px + env(safe-area-inset-bottom))",
          display: "flex", flexDirection: "column", gap: 10, alignItems: "flex-end",
        }}
      >
        <a href={clinic.phoneHref} aria-label={`Call the clinic ${clinic.phone}`} style={{ ...pill, background: "rgba(13,31,56,.85)", color: "#fff" }}>
          <span aria-hidden="true">📞</span> {clinic.phone}
        </a>
        <button type="button" onClick={() => setChatOpen(true)} aria-label="Book appointment with assistant" style={{ ...pill, background: "linear-gradient(145deg,#3b82d6,#2563b8)", color: "#fff" }}>
          <span aria-hidden="true">💬</span> Book appointment
        </button>
      </div>
      <BookingChat open={chatOpen} onClose={() => setChatOpen(false)} />
    </>
  );
}
