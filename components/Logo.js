import Link from "next/link";

// Redesigned clinic mark: blue cross, green left arm with white leaf/D shape.
export function LogoMark({ size = 46 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <rect x="24" y="4" width="16" height="56" rx="8" fill="#2f6fd0" />
      <rect x="4" y="24" width="56" height="16" rx="8" fill="#2f6fd0" />
      <path d="M4 32a8 8 0 0 1 8-8h12v16H12a8 8 0 0 1-8-8Z" fill="#57b368" />
      <path d="M24 24h4a8 8 0 0 1 0 16h-4Z" fill="#ffffff" />
      <path d="M10 35c4-6 9-8 13-8-1 5-4 9-9 10-2 .4-4-.6-4-2Z" fill="#ffffff" opacity=".95" />
    </svg>
  );
}

export default function Logo() {
  return (
    <Link className="logo" href="/" aria-label="Dr Murtaza Clinic Canada — home">
      <LogoMark />
      <span className="logoText">
        <b>Dr Murtaza</b>
        <small>CLINIC · CANADA</small>
      </span>
    </Link>
  );
}
