// Form options. Every value here is taken from astro-raj.com; nothing is invented.

/** Prashna Kundali "Question related to ?" options — https://www.astro-raj.com/prashna-kundali.php */
export const PRASHNA_CATEGORIES = [
  "Related to Career",
  "Related to Meeting",
  "Related to Finance / Business",
  "Related to Any Other Issue",
  "Related to Marriage",
] as const;

/** Store categories as shown on https://www.astro-raj.com/index-store.php (no products or prices are listed there). */
export const SHOP_CATEGORIES = [
  "Shop Religious Products Online",
  "Shop Fashion Products Online",
  "Fashion Jewellery",
  "Trending malas",
  "pooja items",
] as const;

/** Shown next to the consent checkbox and stored with the lead, so the exact wording agreed to is on record. */
export const CONSENT_TEXT =
  "I agree that Astro Raj may contact me by phone, WhatsApp or email about this request. My details are used only to respond to this request.";

/** Tarot is described as charged per card (INR 500) on tarot-card-readings.php. Upper bound is a form limit, not a business rule. */
export const TAROT_MAX_CARDS = 10;

export const PRASHNA = "Prashna Kundli"; // page label used on astro-raj.com navigation
export const TAROT = "Tarot Card Reading";
