// SAMPLE PROFILE DETAILS, not real businesses. The extra detail a business profile
// shows on top of the directory entry in sample-data.ts. Phone numbers use the
// 90000 sample range and emails the example.com domain, so nothing here reaches anyone.
// Photos are from Unsplash (free licence) and stand in until owners upload their own.

export type SamplePhoto = { src: string; alt: string };

export type SampleProfile = {
  /** False for a listing that came from the campus directory and no owner has claimed. */
  claimed: boolean;
  tagline?: string;
  about?: string;
  /** Month Grandthum last checked the business, "2026-12". */
  verifiedOn?: string;
  /** Median reply time in hours, only when there are enough inquiries to say. */
  replyHours?: number;
  photo?: SamplePhoto;
  stats?: [label: string, value: string][];
  credentials?: { title: string; meta: string; checkedOn: string }[];
  services?: { tag: string; title: string; body: string }[];
  work?: (SamplePhoto & { caption: string })[];
  phone: string;
  whatsapp?: boolean;
  email?: string;
  /** Inquiry topics; the first is the default. Service titles are added after it. */
  topics?: string[];
  /** The main button: "Request a quote", "Book an appointment"... */
  primary?: string;
};

export const profiles: Record<string, SampleProfile> = {
  "studio-verve-interiors": {
    claimed: true,
    tagline: "Boutique office and high-street retail interiors, delivered to a fixed timeline.",
    about:
      "Interior design studio for boutique corporate offices and high-street retail fit-outs, from concept to handover. Founded by Meera Kapoor, principal designer with 12+ years of practice.",
    verifiedOn: "2026-12",
    replyHours: 3,
    photo: { src: "/photos/studio-verve.jpg", alt: "A designer laying out flooring, fabric and laminate samples on a studio desk" },
    stats: [
      ["Founded", "2019"],
      ["Team", "10 designers"],
      ["Spaces designed", "35+"],
      ["Typical fit-out", "45 days"],
    ],
    credentials: [
      { title: "Council of Architecture registration", meta: "COA India · Registered since 2019", checkedOn: "2026-12" },
      { title: "IGBC accredited studio", meta: "Indian Green Building Council · Since 2023", checkedOn: "2026-12" },
    ],
    services: [
      { tag: "Design only", title: "3D space concept pack", body: "Layout, lighting plan and 4 photoreal renders." },
      { tag: "Most asked", title: "Turnkey office fit-out", body: "Workstations, glass partitions, HVAC and acoustic ceiling." },
      { tag: "High street", title: "Retail storefront facade", body: "Signage, display joinery and warm track lighting." },
    ],
    work: [
      { src: "/photos/office-fitout.jpg", alt: "Open-plan office with glass meeting rooms and plants", caption: "Fintech office, Noida · 2026" },
      { src: "/photos/cafe.jpg", alt: "Café counter with a menu board and window seats", caption: "Corner Café, Retail Spaces · 2025" },
      { src: "/photos/lounge.jpg", alt: "Client lounge with an armchair, open shelving and a textured wall", caption: "Client lounge, Greater Noida · 2025" },
    ],
    phone: "+91 90000 00101",
    whatsapp: true,
    email: "hello@studioverve.example.com",
    topics: ["Quote for a project", "Book a visit to the studio"],
    primary: "Request a quote",
  },
  "codecraft-it-solutions": {
    claimed: true,
    tagline: "Web and mobile apps for small businesses, built and looked after by one team.",
    about:
      "A 25-person software company building websites, mobile apps and internal tools for businesses across Noida and Greater Noida. Every project gets a named lead and a year of support.",
    verifiedOn: "2026-11",
    replyHours: 5,
    photo: { src: "/photos/codecraft.jpg", alt: "Two developers working through code on large monitors" },
    stats: [
      ["Founded", "2017"],
      ["Team", "25 people"],
      ["Apps shipped", "60+"],
      ["Support", "1 year included"],
    ],
    credentials: [{ title: "Registered company", meta: "Ministry of Corporate Affairs · Private limited", checkedOn: "2026-11" }],
    services: [
      { tag: "Most asked", title: "Business website", body: "Fast, accessible site with a content editor, live in 4 weeks." },
      { tag: "Apps", title: "Android and iPhone app", body: "One codebase for both, with store listing and launch." },
      { tag: "Support", title: "Care plan", body: "Updates, backups and fixes, billed monthly." },
    ],
    phone: "+91 90000 00102",
    whatsapp: true,
    email: "projects@codecraft.example.com",
    topics: ["Quote for a project", "Job application question"],
    primary: "Request a quote",
  },
  "mehta-and-associates": {
    claimed: true,
    tagline: "GST, income tax and bookkeeping for businesses and families.",
    about:
      "A chartered accountancy practice run by CA Rohit Mehta. Monthly bookkeeping and GST returns for small businesses, and income tax filing for salaried and self-employed clients.",
    verifiedOn: "2026-12",
    photo: { src: "/photos/accounts.jpg", alt: "Financial reports and a calculator on an accountant's desk" },
    credentials: [{ title: "ICAI membership", meta: "Institute of Chartered Accountants of India", checkedOn: "2026-12" }],
    services: [
      { tag: "Monthly", title: "GST returns", body: "GSTR-1 and GSTR-3B filed on time, with reconciliation." },
      { tag: "Yearly", title: "Income tax filing", body: "ITR for salaried, business and capital gains income." },
      { tag: "Monthly", title: "Bookkeeping", body: "Accounts kept in Tally or Zoho, with a monthly summary." },
    ],
    phone: "+91 90000 00103",
    whatsapp: true,
    email: "office@mehta-ca.example.com",
    topics: ["Book a consultation", "Question about fees"],
    primary: "Book a consultation",
  },
  "kavita-rao-advocate": {
    claimed: true,
    tagline: "Property, family and consumer matters, with a fixed fee for the first meeting.",
    about:
      "Kavita Rao is an advocate practising in the Gautam Buddh Nagar district courts, with 15 years in property documentation, family matters and consumer complaints.",
    verifiedOn: "2026-10",
    photo: { src: "/photos/law.jpg", alt: "Law books on the shelves of a glass bookcase" },
    credentials: [{ title: "Bar Council enrolment", meta: "Bar Council of Uttar Pradesh", checkedOn: "2026-10" }],
    phone: "+91 90000 00104",
    email: "chambers@kavitarao.example.com",
    topics: ["Book a consultation", "Document review"],
    primary: "Book a consultation",
  },
  "skyline-property-advisors": {
    claimed: true,
    tagline: "Office and retail leasing across Greater Noida West.",
    about:
      "Skyline helps businesses find, inspect and lease offices and shops, including units at Grandthum. They also manage leases for owners who live outside Noida.",
    verifiedOn: "2026-12",
    photo: { src: "/photos/property.jpg", alt: "Office reception with a marble desk and wood-panelled wall" },
    phone: "+91 90000 00105",
    whatsapp: true,
    topics: ["Looking to lease", "Looking to let my unit"],
    primary: "Send an inquiry",
  },
  "quick-fix-services": {
    claimed: true,
    tagline: "Electricians, plumbers and carpenters for offices and homes, same day.",
    about: "Quick Fix sends a checked technician within 3 hours across Greater Noida West, every day of the week.",
    verifiedOn: "2026-11",
    photo: { src: "/photos/repair.jpg", alt: "A hammer and screwdriver on a workbench" },
    phone: "+91 90000 00106",
    whatsapp: true,
    topics: ["Book a technician", "Annual maintenance contract"],
    primary: "Book a technician",
  },
  "northline-logistics": {
    claimed: false,
    phone: "+91 90000 00107",
  },
  "sharma-electronics": {
    claimed: true,
    tagline: "TVs, phones and appliances, with installation on campus.",
    about: "A family-run electronics shop on the ground floor of Retail Spaces, selling and installing TVs, phones and home appliances.",
    verifiedOn: "2026-11",
    phone: "+91 90000 00108",
    whatsapp: true,
    topics: ["Price check", "Installation"],
    primary: "Message the shop",
  },
  "greenleaf-clinic": {
    claimed: true,
    tagline: "A family doctor and diagnostics on the first floor.",
    about: "General physician, child health and basic diagnostics, with same-day appointments most evenings.",
    verifiedOn: "2026-12",
    phone: "+91 90000 00109",
    topics: ["Book an appointment", "Lab test question"],
    primary: "Book an appointment",
  },
  "corner-cafe": {
    claimed: true,
    tagline: "Coffee, quick breakfasts and sandwiches by the plaza fountain.",
    about: "A neighbourhood café on the ground floor of Retail Spaces, with window seats facing the fountain plaza. Takeaway and office orders for the IT towers.",
    verifiedOn: "2026-11",
    phone: "+91 90000 00110",
    whatsapp: true,
    topics: ["Office order for a team", "Table for a group"],
    primary: "Message the café",
  },
  "campus-pharmacy": {
    claimed: true,
    tagline: "Medicines and essentials, open late every day.",
    verifiedOn: "2026-11",
    phone: "+91 90000 00111",
    topics: ["Is a medicine in stock?"],
    primary: "Message the pharmacy",
  },
  "studio-salon": {
    claimed: true,
    tagline: "Hair, skin and nails. Closed Mondays.",
    verifiedOn: "2026-10",
    phone: "+91 90000 00112",
    whatsapp: true,
    topics: ["Book an appointment"],
    primary: "Book an appointment",
  },
  "style-street": {
    claimed: true,
    tagline: "Everyday and festive wear for women and men.",
    verifiedOn: "2026-10",
    phone: "+91 90000 00113",
    topics: ["Is a size in stock?"],
    primary: "Message the shop",
  },
};
