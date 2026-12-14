import "./globals.css";
import IntroSound from "../components/IntroSound";
export const viewport={width:"device-width",initialScale:1,viewportFit:"cover"};
export const metadata = {
  title: "Dr. Murtaza Clinic | Homeopathic Clinic in White Rock, BC",
  description: "Dr. Murtaza Clinic, 15388 24 Ave, White Rock, BC. Book a 30-minute homeopathic consultation, in-person or online. Care, Heal, Inspire.",
};
export default function RootLayout({ children }) {
  return (<html lang="en"><body><IntroSound /><div className="bg" aria-hidden="true"><span className="blob b1"/><span className="blob b2"/><span className="blob b3"/></div>{children}</body></html>);
}
