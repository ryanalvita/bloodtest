// Everything that changes from one site to the next lives in this file.
// Copy the template, edit this file and src/data/faq.ts, and you are done.

export const SITE = {
  name: "Blood Test Log",
  url: "https://bloodtest.ryanalvita.com", // no trailing slash
  title: "Blood Test Log: Track Glucose, Cholesterol and Uric Acid",
  description:
    "Free blood test log for home tests. Track glucose, cholesterol and uric acid, see trends on a graph, and download your data. Sign in with Google.",

  // The single number that sets the accent color of the whole site (OKLCH hue, 0 to 360).
  // 317 = purple (portfolio), 250 = blue (Windrose), 155 = green (Bank PDF to Sheet), 25 = red (Blood Test Log).
  accentHue: 25,

  // Main navigation, left to right. "More tools" and the theme toggle are added by the header.
  nav: [
    { label: "Home", href: "/" },
    { label: "Log", href: "/log/" },
    { label: "FAQ", href: "/faq/" },
  ],

  hero: {
    eyebrow: "",
    headlineBefore: "",
    headlineHighlight: "Blood Test",
    headlineAfter: " Log",
    subtitle:
      "Log glucose, cholesterol and uric acid from your home finger-prick meter and see the trend on a graph. Free, sign in with Google, your logs stay private.",
    primaryCta: { label: "Add a log", href: "/log/" },
    secondaryCta: { label: "Read the FAQ", href: "/faq/" },
  },

  author: {
    name: "Ryan Alvita",
    url: "https://ryanalvita.com",
  },

  links: {
    issues: "https://github.com/ryanalvita/bloodtest/issues",
    coffee: "https://buymeacoffee.com/ryanalvita",
    email: "mailto:ryanalvita@gmail.com",
  },
};

// Every tool you build. The "More tools" menu and the footer list the
// others automatically, and skip the one whose URL matches SITE.url.
export const TOOLS = [
  {
    name: "Windrose",
    href: "https://windrose.ryanalvita.com",
    description: "Wind rose plot generator from CSV",
  },
  {
    name: "Bank PDF to Sheet",
    href: "https://bankpdftosheet.ryanalvita.com",
    description: "PDF statements to spreadsheet",
  },
  {
    name: "Blood Test Log",
    href: "https://bloodtest.ryanalvita.com",
    description: "Track glucose, cholesterol and uric acid",
  },
  {
    name: "Appendix",
    href: "https://appendix.ryanalvita.com",
    description: "Images to a captioned MS Word appendix",
  },
  {
    name: "Pilih SMA",
    href: "https://pilihsma.ryanalvita.com",
    description: "Explore and compare SMA data",
  },
];

export const otherTools = TOOLS.filter(
  (t) => new URL(t.href).origin !== new URL(SITE.url).origin,
);
