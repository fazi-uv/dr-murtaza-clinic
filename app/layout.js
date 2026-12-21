import "./globals.css";
import { Great_Vibes } from "next/font/google";
const greatVibes = Great_Vibes({ weight: "400", subsets: ["latin"], variable: "--font-script", display: "swap" });
import IntroSound from "../components/IntroSound";
import ThreeBackground from "../components/ThreeBackground";
export const viewport={width:"device-width",initialScale:1,viewportFit:"cover"};
export const metadata = {
  title: "Dr Murtaza Clinic Canada | White Rock, BC",
  description: "Dr Murtaza Clinic Canada, 15388 24 Ave, White Rock, BC. Book a 30-minute homeopathic consultation, in-person or online. Care, Heal, Inspire.",
  icons: { icon: "/favicon.svg", shortcut: "/favicon.svg", apple: "/favicon.svg" },
};
export default function RootLayout({ children }) {
  return (<html lang="en" className={greatVibes.variable}><head><link rel="preconnect" href="https://i.ytimg.com" /></head><body><ThreeBackground /><IntroSound /><div className="bg" aria-hidden="true"><span className="blob b1"/><span className="blob b2"/><span className="blob b3"/></div>{children}</body></html>);
}
