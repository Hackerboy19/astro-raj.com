// Payable items with prices stated on astro-raj.com. Nothing here may be added without a source.
export type PayItem = {
  id: string;
  label: string;
  unitAmountINR: number | null; // null = customer enters the amount (as on payment.php)
  unitLabel?: string;
  source: string;
  sourceText: string;
  maxQty?: number;
};

export const PAY_ITEMS: PayItem[] = [
  {
    id: "consultation",
    label: "Consultancy session",
    unitAmountINR: 500,
    source: "https://www.astro-raj.com/prashna-kundali.php",
    sourceText:
      "*Payment of INR 500/- must be made prior to any consultancy session that can be done over a phone call, through e-mail or during a one-to-one interactive session.",
  },
  {
    id: "tarot",
    label: "Tarot card reading",
    unitAmountINR: 500,
    unitLabel: "per card",
    maxQty: 10,
    source: "https://www.astro-raj.com/tarot-card-readings.php",
    sourceText: "NOTE - (This service is paid service, which will charge you 500 rupees/- only each card.)",
  },
  {
    id: "other",
    label: "Other amount",
    unitAmountINR: null,
    source: "https://www.astro-raj.com/payment.php",
    sourceText: "Amount* — entered by the customer, as on the existing payment page.",
  },
];

// Bank-transfer details. Bank names, branches and account names are verified from payment.php.
// Account numbers / IFSC are read from environment variables so they are confirmed by the client
// before publication and never hard-coded in the repository.
export const BANK_ACCOUNTS = [
  {
    bank: "IDBI BANK",
    branch: "Central Spine, Vidhyadhar Nagar, Jaipur",
    accountName: "Astro Raj",
    accountNo: process.env.NEXT_PUBLIC_BANK1_ACCOUNT_NO || "",
    ifsc: process.env.NEXT_PUBLIC_BANK1_IFSC || "",
  },
  {
    bank: "State Bank of India",
    branch: "Shyam Nagar, Jaipur, Rajasthan",
    accountName: "Rajesh Agarwal",
    accountNo: process.env.NEXT_PUBLIC_BANK2_ACCOUNT_NO || "",
    ifsc: process.env.NEXT_PUBLIC_BANK2_IFSC || "",
  },
];

export const PAYTM_DETAILS = process.env.NEXT_PUBLIC_PAYTM_DETAILS || "";
