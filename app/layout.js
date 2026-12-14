import "./globals.css";
import IntroSound from "../components/IntroSound";
import FloatingActions from "../components/FloatingActions";
export const viewport={width:"device-width",initialScale:1,viewportFit:"cover"};
export const metadata = {
  title: "Dr Murtaza Clinic Canada | White Rock, BC",
  description: "Dr Murtaza Clinic Canada, 15388 24 Ave, White Rock, BC. Book a 30-minute homeopathic consultation, in-person or online. Care, Heal, Inspire.",
};
export default function RootLayout({ children }) {
  return (<html lang="en"><head><link rel="preconnect" href="https://i.ytimg.com" /></head><body><IntroSound /><div className="bg" aria-hidden="true"><span className="blob b1"/><span className="blob b2"/><span className="blob b3"/></div>{children}<FloatingActions /></body></html>);
}
