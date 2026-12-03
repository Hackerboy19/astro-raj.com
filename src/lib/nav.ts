import { pagesIn } from "./content";

export type NavLink = { label: string; href: string };
export type NavGroup = { label: string; href: string; columns?: { title?: string; links: NavLink[] }[] };

const links = (section: Parameters<typeof pagesIn>[0]) =>
  pagesIn(section).map((p) => ({ label: p.label, href: p.route }));

const predictions = pagesIn("predictions");

// Menu labels follow the astro-raj.com main menu.
export const NAV: NavGroup[] = [
  { label: "About us", href: "/about" },
  { label: "Services", href: "/services", columns: [{ links: links("services") }] },
  { label: "Free Services", href: "/free-services", columns: [{ links: links("free") }] },
  {
    label: "Prediction",
    href: "/predictions",
    columns: [
      { title: "Cricket Prediction", links: predictions.filter((p) => p.group === "Cricket Prediction").map((p) => ({ label: p.label, href: p.route })) },
      { title: "More Predictions", links: predictions.filter((p) => p.group !== "Cricket Prediction").map((p) => ({ label: p.label, href: p.route })) },
    ],
  },
  { label: "Remedies", href: "/remedies", columns: [{ links: links("remedies") }] },
  { label: "Shop", href: "/store" },
  { label: "Payment", href: "/payment" },
];

// Footer "Quick Links" as on astro-raj.com
export const FOOTER_QUICK: NavLink[] = [
  { label: "About us", href: "/about" },
  { label: "Payment", href: "/payment" },
  { label: "Disclaimer", href: "/disclaimer" },
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Contact", href: "/contact" },
  { label: "Reviews", href: "/reviews" },
];

export const FOOTER_SERVICES: NavLink[] = [
  { label: "Prashna Kundli", href: "/free-services/prashna-kundali" },
  { label: "Cricket Prediction", href: "/predictions/cricket-prediction" },
  { label: "Face Reading", href: "/services/face-reading" },
  { label: "Love & Dating", href: "/services/love-dating-tips" },
  { label: "Divorce Issues", href: "/remedies/divorce-problem-solution" },
  { label: "Online Match Making", href: "/services/match-making-astrology" },
  { label: "Daily Horoscope", href: "/free-services/daily-horoscope" },
];
