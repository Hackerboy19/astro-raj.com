// Builds src/content/pages.json from the verified astro-raj.com snapshot.
// Source of truth: content-source/astro-raj-inventory.json (extracted from https://www.astro-raj.com/).
// No text is written here: wording comes from the source; this script only maps, filters and groups.
import fs from "node:fs";
import path from "node:path";
import sizeOf from "image-size";

const root = path.resolve(import.meta.dirname, "..");
const inv = JSON.parse(fs.readFileSync(path.join(root, "content-source/astro-raj-inventory.json"), "utf8"));
const { map: imageMap } = JSON.parse(fs.readFileSync(path.join(root, "content-source/image-map.json"), "utf8"));

// [source file, section, slug, nav label exactly as on astro-raj.com]
const ROUTES = [
  ["index.php", "home", "", "Home"],
  ["about-us.php", "page", "about", "About us"],
  // Services menu
  ["indian-astrology.php", "services", "indian-astrology", "Indian Astrology Services"],
  ["vastu-consultant.php", "services", "vastu-consultancy", "Vastu Consultancy"],
  ["interior-designer-shreen.php", "services", "interior-designer", "Interior Designer"],
  ["health-solutions.php", "services", "health-problem-solutions", "Health Problem Solutions"],
  ["relationship.php", "services", "relationship-solutions", "Relationship Solutions"],
  ["personal-advice.php", "services", "personal-advice", "Personal Advice"],
  ["career-astrology.php", "services", "career-astrology", "Career Astrology"],
  ["match-making-astrology.php", "services", "match-making-astrology", "Match Making Astrology"],
  ["face-reading.php", "services", "face-reading", "Face Reading"],
  ["face-reading-details.php", "services", "online-face-reading", "Online Face Reading", { hidden: true }],
  ["astrologer-in-jaipur.php", "services", "astrologer-in-jaipur", "Astrologer in Jaipur"],
  ["business-advisor.php", "services", "business-advisor", "Business Advisor"],
  ["love-dating.php", "services", "love-dating-tips", "Love Dating Tips"],
  ["kp-astrology.php", "services", "kp-astrology", "KP Astrology"],
  // Free Services menu
  ["prashna-kundali.php", "free", "prashna-kundali", "Prashna Kundli"],
  ["tarot-card-readings.php", "free", "tarot-card-reading", "Tarot Card Reading"],
  ["daily-horoscope.php", "free", "daily-horoscope", "Daily Horoscope"],
  // Prediction menu
  ["afghanistan-premier-league-t20-prediction.php", "predictions", "afghanistan-premier-league", "Afghanistan Premier League Prediction", { group: "Cricket Prediction" , archive: true }],
  ["icc-cricket-world-cup-2019-prediction.php", "predictions", "t20-world-cup", "T20 World Cup Prediction", { group: "Cricket Prediction" , archive: true }],
  ["natwest-t20-prediction.php", "predictions", "natwest-t20-blast", "NatWest T-20 Blast Prediction", { group: "Cricket Prediction" , archive: true }],
  ["cpl-t20-prediction.php", "predictions", "cpl-t20", "CPL T-20 Prediction", { group: "Cricket Prediction" , archive: true }],
  ["ipl-t20-cricket-prediction-2017.php", "predictions", "ipl-t20", "IPL T20 Prediction", { group: "Cricket Prediction" }],
  ["ipl-toss-prediction-astrology.php", "predictions", "ipl-toss", "IPL Toss Predictions", { group: "Cricket Prediction" }],
  ["tnpl-t20-prediction.php", "predictions", "tnpl-t20", "TNPL T20 Matches Prediction", { group: "Cricket Prediction" , archive: true }],
  ["kpl-t20-prediction.php", "predictions", "kpl-t20", "KPL T20 Matches Prediction", { group: "Cricket Prediction" , archive: true }],
  ["cricket-prediction.php", "predictions", "cricket-prediction", "Cricket Prediction", { group: "Cricket Prediction" }],
  ["global-league-t20-prediction.php", "predictions", "global-t20", "Global League T20 Prediction", { group: "Cricket Prediction" , archive: true }],
  ["bangladesh-premier-league-prediction.php", "predictions", "bangladesh-premier-league", "Bangladesh Premier League Prediction", { group: "Cricket Prediction" , archive: true }],
  ["pakistan-super-league-prediction.php", "predictions", "pakistan-super-league", "Pakistan Super League Prediction", { group: "Cricket Prediction" , archive: true }],
  ["vitality-t20-blast-prediction.php", "predictions", "vitality-t20-blast", "Vitality T20 Blast Prediction", { group: "Cricket Prediction" , archive: true }],
  ["big-bash-t20-prediction.php", "predictions", "big-bash-t20", "Big Bash T20 Prediction", { group: "Cricket Prediction" , archive: true }],
  ["T-20-cricket-match-prediction.php", "predictions", "t20-cricket-match", "T20 Cricket Match Prediction", { group: "Cricket Prediction" }],
  ["super-smash-t20-prediction.php", "predictions", "super-smash-t20", "Super Smash T20 Prediction", { group: "Cricket Prediction" , archive: true }],
  ["commodity-prediction.php", "predictions", "commodity-market", "Commodity Market Prediction", { group: "Market & Other" }],
  ["fifa-world-cup-2018-predictions.php", "predictions", "fifa-world-cup-2018", "Fifa World Cup 2018 Predictions", { group: "Market & Other" , archive: true }],
  ["cricket-betting-tips.php", "predictions", "cricket-betting-tips", "Cricket Betting Tips", { group: "Market & Other" }],
  ["ipl-tips.php", "predictions", "ipl-tips", "IPL Tips", { group: "Market & Other" }],
  // In sitemap, linked from within pages rather than the main menu
  ["gold-prediction.php", "predictions", "gold", "Gold Predictions", { hidden: true }],
  ["silver-prediction.php", "predictions", "silver", "Silver Predictions", { hidden: true }],
  ["crude-prediction.php", "predictions", "crude", "Crude Predictions", { hidden: true }],
  ["ipl-prediction.php", "predictions", "ipl-prediction", "IPL Prediction", { hidden: true }],
  ["IPL-previous-match-prediction.php", "predictions", "ipl-previous-match", "IPL Previous Match Prediction", { hidden: true , archive: true }],
  ["IPL-current-match-prediction.php", "predictions", "ipl-current-match", "IPL Current Match Prediction", { hidden: true , archive: true }],
  ["KFC-T20-matches-prediction.php", "predictions", "kfc-t20", "KFC T20 Prediction", { hidden: true , archive: true }],
  ["todays-match.php", "predictions", "todays-match", "Today's Match Prediction", { hidden: true }],
  ["preview-prediction.php", "predictions", "preview", "Today Match Prediction Preview", { hidden: true }],
  ["match-prediction.php", "predictions", "match-prediction", "Today Cricket Match Prediction", { hidden: true }],
  // Remedies menu
  ["sex-problems-solutions.php", "remedies", "sex-problem-solutions", "Sex Problem Solutions"],
  ["solutions-for-unmarried-people.php", "remedies", "marriage-problem-solutions", "Marriage Problem Solutions"],
  ["stress-problems-solutions.php", "remedies", "stress-problem-solutions", "Stress Problem Solutions"],
  ["physcology-problems-solutions.php", "remedies", "psychology-problem-solutions", "Psychology Problem Solutions"],
  ["constipation-problems-solutions.php", "remedies", "constipation-problem-solutions", "Constipation Problem Solutions"],
  ["improper-sleep-solution.php", "remedies", "improper-sleep-solutions", "Improper Sleep Solutions"],
  ["back-pain-problems-solutions.php", "remedies", "back-pain-problem-solutions", "Back Pain Problem Solutions"],
  ["blood-pressure-problem-solutions.php", "remedies", "blood-pressure-problem-solutions", "Blood Pressure Problem Solutions"],
  ["mental-relaxation-problem-solution.php", "remedies", "mental-relaxation-problem-solutions", "Mental Relaxation Problem Solutions"],
  ["pregnancy-solutions.php", "remedies", "pregnancy-problem-remedies", "Pregnancy Problem Remedies"],
  ["divorce.php", "remedies", "divorce-problem-solution", "Divorce Problem Solution"],
  // Utility pages
  ["contact-us.php", "page", "contact", "Contact"],
  ["payment.php", "page", "payment", "Payment"],
  ["disclaimer.php", "page", "disclaimer", "Disclaimer"],
  ["privacy_polacy.php", "page", "privacy-policy", "Privacy Policy"],
  ["reviews.php", "page", "reviews", "Reviews"],
  ["index-store.php", "page", "store", "Shop Now"],
];

const SECTION_BASE = { home: "", page: "", services: "/services", free: "/free-services", predictions: "/predictions", remedies: "/remedies" };
const routeFor = (section, slug) => (section === "home" ? "/" : `${SECTION_BASE[section]}/${slug}`);

// Source file -> new route (used for internal links and 301 redirects)
const fileToRoute = Object.fromEntries(ROUTES.map(([f, s, slug]) => [f, routeFor(s, slug)]));

// Spelling fixes only (meaning unchanged). Anything listed here is reported in docs/CONTENT-INVENTORY.md.
const FIXES = [
  [/\buders\b/g, "users"],
  [/\blifes interests/g, "life's interests"],
  [/\bReadaing\b/g, "Reading"],
  [/\bRegsiter\b/g, "Register"],
  [/\bgetway\b/g, "gateway"],
  [/I'had\b/g, "I had"],
  [/\bolmost\b/g, "almost"],
  [/ ([!?])/g, "$1"], // space before punctuation
];
const fix = (t) => FIXES.reduce((s, [re, to]) => s.replace(re, to), t);

// Shared blocks repeated across astro-raj.com pages
const common = inv.common;
const rawTestimonials = [...new Set(common.slice(53, 76).filter((c) => c.startsWith("p|")).map((c) => fix(c.slice(2))))];

// Brief §9/§13: financial-profit, guaranteed-win and loss-recovery claims must not be published as
// endorsements without client/legal approval. Customer enquiries are not feedback. Both are kept here,
// reported in docs/CONTENT-INVENTORY.md, and NOT rendered on the site.
const FINANCIAL = /\b(loss|losses|profit|profits|earn|earning|money|fixing|bett?ing|jackpot|won)\b/i;
const ENQUIRY = /\?|\b(please (call|share|tell)|i want|i need|kindly tell|do not increase|charges|prices?)\b/i;
const classify = (t) => (FINANCIAL.test(t) ? "financial-or-betting claim" : ENQUIRY.test(t) ? "customer enquiry, not feedback" : null);
const testimonials = rawTestimonials.filter((t) => !classify(t));
const testimonialsWithheld = rawTestimonials.filter(classify).map((text) => ({ text, reason: classify(text) }));
const predictionNotices = common.filter((c) => /^p\|(Warning :|Client confidentiality|Disclaimer : We provide)/.test(c)).map((c) => c.slice(2));


const navLabels = new Set(ROUTES.map((r) => r[3].toLowerCase()));
const imgInfo = (src, alt) => {
  const local = imageMap[src];
  if (!local) return null;
  let w = 1200, h = 800;
  try { const dim = sizeOf(path.join(root, "public", local)); w = dim.width; h = dim.height; } catch {}
  return { src: local, width: w, height: h, alt: (alt || "").trim() };
};

const excluded = [];
const pages = [];
for (const [file, section, slug, label, opts = {}] of ROUTES) {
  const src = inv.pages[file];
  if (!src || src.error) { excluded.push({ file, reason: "not retrievable" }); continue; }
  const blocks = [];
  const seenText = new Set();
  for (const b of src.blocks) {
    if (b.t === "td" || b.t === "th") continue; // layout/widget tables (verified: no content tables)
    if (b.t === "li" && b.href) continue; // menu fragments
    if (b.t === "img") {
      if (/\/mobile-img\//i.test(b.src)) continue; // mobile-only duplicate of a desktop banner on the source
      const info = imgInfo(b.src, b.alt);
      if (!info) continue; // image missing on source (404) or off-site
      if (/call-icon|call2|callme|wa1|up\.svg|back\.svg|next\.svg/i.test(info.src)) continue; // UI icons
      blocks.push({ type: "img", ...info });
      continue;
    }
    const text = fix(b.x.trim());
    if (b.t === "li" && navLabels.has(text.toLowerCase())) continue;
    const key = b.t + "|" + text;
    if (seenText.has(key)) continue;
    seenText.add(key);
    blocks.push({ type: b.t, text });
  }
  const h1 = blocks.find((b) => b.type === "h1")?.text || src.title.split(/[|\-–]/)[0].trim();
  pages.push({
    file,
    sourceUrl: `https://www.astro-raj.com/${file}`,
    section,
    slug,
    route: routeFor(section, slug),
    label,
    group: opts.group || null,
    hidden: !!opts.hidden,
    archive: !!opts.archive,
    latestYear: Math.max(0, ...blocks.filter((b) => b.type !== "img").flatMap((b) => [...b.text.matchAll(/\b(20[0-2][0-9])\b/g)].map((m) => Number(m[1])))) || null,
    title: fix(src.title),
    description: fix(src.desc),
    h1,
    blocks: blocks.filter((b) => b.type !== "h1"),
  });
}

const out = {
  generatedAt: new Date().toISOString(),
  sourceExtractedAt: inv.extractedAt,
  pages,
  testimonials,
  testimonialsWithheld,
  predictionNotices,
  redirects: Object.entries(fileToRoute).map(([f, r]) => ({ source: `/${f}`, destination: r })),
  excluded,
};
fs.writeFileSync(path.join(root, "src/content/pages.json"), JSON.stringify(out, null, 1));
console.log(`pages: ${pages.length}, testimonials: ${testimonials.length} (withheld ${testimonialsWithheld.length}), notices: ${predictionNotices.length}, excluded: ${excluded.length}`);
