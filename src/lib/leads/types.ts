export const LEAD_STATUSES = ["New", "Contacted", "Availability Confirmed", "Converted", "Not Converted"] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];

export type LeadNote = { at: string; text: string };

export type Lead = {
  /** Enquiry ID shown to the customer, e.g. AR-7K2Q-4M9X */
  id: string;
  kind: "consultation" | "service";
  /** Service name for a service enquiry; null for a general on-call consultation request. */
  service: string | null;
  name: string;
  phone: string;
  concern: string;
  preferredDate?: string;
  preferredTime?: string;
  message?: string;
  status: LeadStatus;
  notes: LeadNote[];
  createdAt: string;
  updatedAt: string;
};

export type NewLead = Omit<Lead, "id" | "status" | "notes" | "createdAt" | "updatedAt">;

export interface LeadStore {
  create(lead: Lead): Promise<void>;
  list(): Promise<Lead[]>;
  get(id: string): Promise<Lead | null>;
  update(id: string, patch: { status?: LeadStatus; note?: string }): Promise<Lead | null>;
}

// Unambiguous alphabet: no I, O, 0, 1, so an ID read out over the phone is not misheard.
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function newEnquiryId() {
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  const s = [...bytes].map((b) => ALPHABET[b % ALPHABET.length]).join("");
  return `AR-${s.slice(0, 4)}-${s.slice(4, 8)}`;
}
