"use client";
import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const tabs = [["/","⌂","Home"],["/product","❦","Product"],["/reviews","☆","Reviews"],["/booking","◷","Booking"]];
export default function BottomNav() {
  const pathname = usePathname();
  const router = useRouter();
  // Prefetch every tab in idle time so bottom-menu taps feel instant
  // (Faraz 16 Dec 2026: menu slow tha).
  useEffect(() => {
    const go = () => tabs.forEach(([href]) => { if (href !== pathname) router.prefetch(href); });
    const idle = window.requestIdleCallback ? window.requestIdleCallback(go, { timeout: 1500 }) : setTimeout(go, 300);
    return () => { if (window.cancelIdleCallback) window.cancelIdleCallback(idle); else clearTimeout(idle); };
  }, [pathname, router]);
  return (
    <nav className="bottomNav glass" aria-label="Main menu">
      {tabs.map(([href,icon,label]) => {
        const active = href === "/" ? pathname === "/" : pathname?.startsWith(href);
        return (
          <Link key={href} href={href} prefetch={true}
            onTouchStart={() => router.prefetch(href)}
            onMouseEnter={() => router.prefetch(href)}
            className={active ? "active" : ""} aria-current={active ? "page" : undefined}>
            <span aria-hidden="true">{icon}</span>{label}
          </Link>
        );
      })}
    </nav>
  );
}
