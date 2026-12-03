// Verified business details. Source: https://www.astro-raj.com/contact-us.php (and site footer),
// as approved by the client: "use Contact page values". Do not add details that are not on the source.

export const SITE = {
  name: "Astro Raj",
  tagline: "Astrologer and Vastu Consultant", // from the astro-raj.com logo
  founder: "Mr. Rajesh Agarwal", // about-us.php
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://www.astro-raj.com",
  email: "consultant@astro-raj.com",
  storeEmail: "order@astro-raj.com", // index-store.php
  india: {
    label: "India Address",
    contactPerson: "Astro Raj",
    street: "G1, Sadguru Apartments 2, Gyan Vihar Nirman Nagar, Ajmer Road",
    city: "Jaipur",
    postalCode: "302019",
    country: "IN",
    phones: [
      { label: "Mobile (Astro Raj)", display: "+91-88247-66999", tel: "+918824766999" },
      { label: "Mobile (Dipti)", display: "+91-80034-00999", tel: "+918003400999" },
      { label: "Phone", display: "0141-3599706", tel: "+911413599706" },
      { label: "Phone / WhatsApp", display: "+91-9772013999", tel: "+919772013999" },
    ],
    // Embedded map on contact-us.php
    geo: { lat: 26.887844, lng: 75.747952 },
  },
  usa: {
    label: "USA Address",
    contactPerson: "Bindu wagle",
    street: "3801 National Road East",
    city: "Richmond",
    region: "IN",
    postalCode: "47374",
    country: "US",
    phones: [
      { label: "Telephone", display: "+1-765-965-4782", tel: "+17659654782" },
      { label: "Mobile", display: "+1- 765-994-6217", tel: "+17659946217" },
    ],
    fax: "+1-756-965-4782", // as printed on source (area code differs from phones — client to confirm)
  },
  whatsapp: "919772013999", // "Call or WhatsApp +91-9772013999" across astro-raj.com pages
  primaryTel: "+919772013999",
  primaryDisplay: "+91-9772013999",
  social: [
    { label: "Facebook", href: "https://www.facebook.com/AstroRajConsultant/" },
    { label: "Twitter", href: "https://twitter.com/srastrovastu" },
    { label: "Pinterest", href: "https://in.pinterest.com/AstrologerRaj/" },
    { label: "LinkedIn", href: "https://in.linkedin.com/company/astro-raj" },
    { label: "YouTube", href: "https://m.youtube.com/channel/UC5jST0VKiy7dyz__4lJcPHQ" },
  ],
  copyright: "Astro Raj",
} as const;

export const whatsappLink = (text?: string) =>
  `https://wa.me/${SITE.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
