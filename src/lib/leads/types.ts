// Lead (enquiry) model. Every website form that asks Astro Raj to get in touch creates one Lead.

export const LEAD_STATUSES = [
  "New",
  "Contacted",
  "Follow-up Required",
  // Only after the business has actually confirmed a consultation time with the customer.
  "Availability Confirmed",
  "Payment Pending",
  "Converted",
  "Not Converted",
] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];
export const CLOSED_STATUSES: LeadStatus[] = ["Converted", "Not Converted"];

export const LEAD_KINDS = {
  consultation: "On-call consultation",
  service: "Service enquiry",
  callback: "Callback request",
  free_service: "Free service request",
  shop: "Shop enquiry",
} as const;
export type LeadKind = keyof typeof LEAD_KINDS;

export const CONTACT_OUTCOMES = ["Spoke to customer", "No answer", "Busy / call back later", "Wrong number", "WhatsApp message sent", "Email sent"] as const;
export type ContactOutcome = (typeof CONTACT_OUTCOMES)[number];

export type LeadNote = { at: string; text: string; by?: string };
export type ContactAttempt = { at: string; channel: "Phone" | "WhatsApp" | "Email"; outcome: ContactOutcome; by: string; note?: string };
export type LeadEvent = { at: string; by: string; action: string };

/** Marketing attribution captured in the browser (first touch) and the page the form was sent from. */
export type LeadSource = {
  page?: string;
  landingPage?: string;
  referrer?: string;
  utm?: Partial<Record<"source" | "medium" | "campaign" | "term" | "content", string>>;
};

export type Lead = {
  /** Enquiry ID shown to the customer, e.g. AR-7K2Q-4M9X */
  id: string;
  kind: LeadKind;
  /** Service, free service or shop category; null for a general on-call consultation request. */
  service: string | null;
  name: string;
  phone: string;
  email?: string;
  concern: string;
  /** Extra fields a specific form needs (e.g. Prashna question category, number of tarot cards). */
  details?: Record<string, string>;
  preferredDate?: string;
  preferredTime?: string;
  message?: string;
  consent?: { given: true; at: string; text: string };
  source?: LeadSource;
  status: LeadStatus;
  assignedTo?: string;
  followUpAt?: string; // YYYY-MM-DD
  notes: LeadNote[];
  contactAttempts?: ContactAttempt[];
  history?: LeadEvent[];
  createdAt: string;
  updatedAt: string;
};

/** Leads saved before these fields existed are read with safe defaults. */
export function normalizeLead(l: Lead): Lead {
  return {
    ...l,
    kind: (l.kind as string) in LEAD_KINDS ? l.kind : "consultation",
    notes: l.notes ?? [],
    contactAttempts: l.contactAttempts ?? [],
    history: l.history ?? [],
  };
}

export function isFollowUpDue(l: Lead, today = new Date().toISOString().slice(0, 10)) {
  return Boolean(l.followUpAt && l.followUpAt <= today && !CLOSED_STATUSES.includes(l.status));
}

// Unambiguous alphabet: no I, O, 0, 1, so an ID read out over the phone is not misheard.
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export const ENQUIRY_ID = /^AR-[A-Z2-9]{4}-[A-Z2-9]{4}$/;

export function newEnquiryId() {
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  const s = [...bytes].map((b) => ALPHABET[b % ALPHABET.length]).join("");
  return `AR-${s.slice(0, 4)}-${s.slice(4, 8)}`;
}
