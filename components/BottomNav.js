"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [["/","⌂","Home"],["/product","❦","Product"],["/reviews","☆","Reviews"],["/booking","◷","Booking"]];
export default function BottomNav() {
  const pathname = usePathname();
  return (
    <nav className="bottomNav glass" aria-label="Main menu">
      {tabs.map(([href,icon,label]) => {
        const active = href === "/" ? pathname === "/" : pathname?.startsWith(href);
        return (
          <Link key={href} href={href} className={active ? "active" : ""} aria-current={active ? "page" : undefined}>
            <span aria-hidden="true">{icon}</span>{label}
          </Link>
        );
      })}
    </nav>
  );
}
