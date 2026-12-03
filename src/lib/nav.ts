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
  { label: "Contact", href: "/contact" },
];

// Footer columns. "Quick Links" follows astro-raj.com; the rest expose every section of the site.
export const FOOTER_QUICK: NavLink[] = [
  { label: "Request a consultation", href: "/request-consultation" },
  { label: "About us", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "Payment", href: "/payment" },
  { label: "Shop", href: "/store" },
  { label: "Reviews", href: "/reviews" },
  { label: "Disclaimer", href: "/disclaimer" },
  { label: "Privacy Policy", href: "/privacy-policy" },
];

export const FOOTER_SERVICES: NavLink[] = [
  { label: "All services", href: "/services" },
  { label: "Indian Astrology Services", href: "/services/indian-astrology" },
  { label: "Vastu Consultancy", href: "/services/vastu-consultancy" },
  { label: "Career Astrology", href: "/services/career-astrology" },
  { label: "Relationship Solutions", href: "/services/relationship-solutions" },
  { label: "Health Problem Solutions", href: "/services/health-problem-solutions" },
  { label: "Online Match Making", href: "/services/match-making-astrology" },
  { label: "Face Reading", href: "/services/face-reading" },
];

export const FOOTER_FREE: NavLink[] = [
  { label: "All free services", href: "/free-services" },
  ...links("free"),
];

export const FOOTER_MORE: NavLink[] = [
  { label: "All predictions", href: "/predictions" },
  { label: "Cricket Prediction", href: "/predictions/cricket-prediction" },
  { label: "Commodity Market Prediction", href: "/predictions/commodity-market" },
  { label: "All remedies", href: "/remedies" },
  { label: "Divorce Problem Solution", href: "/remedies/divorce-problem-solution" },
  { label: "Marriage Problem Solutions", href: "/remedies/marriage-problem-solutions" },
];
