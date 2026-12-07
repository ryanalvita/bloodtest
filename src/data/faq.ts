import { SITE } from "../config/site";

export interface FAQItem {
  /** Used as the anchor, for example /faq/#feedback. */
  id?: string;
  q: string;
  /** Plain text. Used for the FAQPage structured data and as the visible answer. */
  a: string;
  /** Optional rich HTML shown instead of `a` (lists, links). Keep it equivalent to `a`. */
  body?: string;
  cta?: { label: string; href: string };
}

// One list feeds the home FAQ, the /faq page and the FAQPage structured data.
export const FAQ_ITEMS: FAQItem[] = [
  {
    id: "what-is-it",
    q: "What is Blood Test Log?",
    a: "A free tool for keeping a log of the results from a home finger-prick blood test meter: glucose, cholesterol and uric acid. You add a log each time you measure, and the page shows your latest values, a graph of the trend for each one, and your full history. You sign in with your Google account, so your logs are kept for you and show up on any device.",
  },
  {
    id: "how-to-log",
    q: "How do I add a log?",
    a: "Type the number your meter shows into the box for glucose, cholesterol or uric acid, pick when you measured glucose, and press Save. You only need to fill in what you measured. The date and time default to now and you can change them.",
    body: `<ol>
<li>Type the number your meter shows, in mg/dL. Fill in only what you measured.</li>
<li>For glucose, tap <strong>Fasting</strong>, <strong>After meal</strong> or <strong>Other</strong>. Only fasting logs are compared with the fasting range.</li>
<li>Check the date and time (they default to now) and press <strong>Save log</strong>.</li>
</ol>
<p>Your latest values, graphs and history update straight away. To fix a mistake, use <strong>Edit</strong> or <strong>Delete</strong> on the log in the history.</p>`,
  },
  {
    id: "which-meters",
    q: "Which meters does it work with?",
    a: "Any meter. You type the number in yourself, so there is nothing to connect or sync. The tool shows values in mg/dL only, which is what many home meters display, so check the unit on your meter.",
  },
  {
    id: "privacy",
    q: "Is my data private and where is it stored?",
    a: "Your logs are stored in your account in Google Firebase, the database the page uses. Only you can read them: you sign in with Google, and the database refuses anyone else. The page has no ads or tracking, and your logs are not shared with anyone. Download a CSV copy now and then to keep your own backup.",
  },
  {
    id: "ranges",
    q: "Where do the ranges come from?",
    a: "They start at published values and you can change them to the range your doctor gave you. Glucose, fasting only: under 100 mg/dL is normal, 100 to 125 is the prediabetes range, 126 or more is the diabetes range (American Diabetes Association). Total cholesterol: under 200 mg/dL is desirable, 200 to 239 borderline high, 240 or more high (NCEP ATP III). Uric acid: under 6.0 mg/dL is the treatment target for people with gout; typical lab upper limits are about 7.0 for men and 6.0 for women and labs differ. These are lab-test classifications, not a diagnosis.",
    body: `<p>They start at published values and you can change them under <strong>Your target ranges</strong> to the range your doctor gave you.</p>
<ul>
<li><strong>Glucose, fasting only:</strong> under 100 mg/dL is normal, 100 to 125 is the prediabetes range and 126 or more is the diabetes range (<a href="https://www.mayoclinic.org/diseases-conditions/prediabetes/diagnosis-treatment/drc-20355284" target="_blank" rel="noopener">American Diabetes Association, via Mayo Clinic</a>).</li>
<li><strong>Total cholesterol:</strong> under 200 mg/dL is desirable, 200 to 239 borderline high and 240 or more high (<a href="https://www.pubinfo.vcu.edu/pathLabs/print_menu/appendix_ncep_guidelines.pdf" target="_blank" rel="noopener">NCEP ATP III</a>).</li>
<li><strong>Uric acid:</strong> under 6.0 mg/dL is the treatment target for people with gout. Typical lab upper limits are about 7.0 for men and 6.0 for women, and labs differ (<a href="https://www.ncbi.nlm.nih.gov/books/NBK273/" target="_blank" rel="noopener">NCBI Bookshelf</a>).</li>
</ul>
<p>These are classifications for lab tests, not a diagnosis.</p>`,
  },
  {
    id: "accuracy",
    q: "Are home blood test meters accurate?",
    a: "It depends on the meter and on how you test. Mayo Clinic says some home cholesterol kits can be as accurate as a clinic test if you follow the directions, and that many measure total cholesterol only, with no LDL or HDL. Harvard Health is more cautious and says home results often are not accurate enough to judge your heart risk. Treat your logs as a way to see changes over time, and confirm important results with a lab test. This tool records what you type and cannot check your meter.",
    body: `<p>It depends on the meter and on how you test. <a href="https://www.mayoclinic.org/diseases-conditions/high-blood-cholesterol/expert-answers/cholesterol-test-kits/faq-20057822" target="_blank" rel="noopener">Mayo Clinic</a> says some home cholesterol kits can be as accurate as a clinic test if you follow the directions, and that many measure total cholesterol only, with no LDL or HDL. <a href="https://www.health.harvard.edu/heart-health/cholesterol-testing-at-home-it-may-be-faster-but-is-it-better" target="_blank" rel="noopener">Harvard Health</a> is more cautious and says home results often are not accurate enough to judge your heart risk.</p>
<p>Treat your logs as a way to see changes over time, and confirm important results with a lab test. This tool records what you type and cannot check your meter.</p>`,
  },
  {
    id: "medical-advice",
    q: "Is this medical advice?",
    a: "No. Blood Test Log is a record-keeping tool. It does not diagnose, treat or tell you what a result means for your health. Talk to a doctor or pharmacist about your results and about any change in how you feel.",
  },
  {
    id: "export",
    q: "Can I export or delete my data?",
    a: "Yes. Under Your data, use Download as CSV to get a spreadsheet file of all logs, or Delete all logs to remove everything from your account. There is no import, so keep the CSV as a record or backup.",
  },
  {
    id: "feedback",
    q: "How do I send feedback or report a bug?",
    a: "Your feedback helps improve the tool. Report a bug, suggest another test to track, or share how you use it, by email or by opening an issue on GitHub.",
    body: `<p>Your feedback helps improve the tool. Report a bug, suggest another test to track, or share how you use it.</p>
<p>Reach out by <a href="${SITE.links.email}">email</a> or open an issue on <a href="${SITE.links.issues}" target="_blank" rel="noopener">GitHub</a>.</p>`,
    cta: { label: "Open GitHub Issues", href: SITE.links.issues },
  },
  {
    id: "support",
    q: "How can I support this project?",
    a: "I maintain this tool on my own, in my spare time, with the goal of keeping it free and without ads. If it saved you time, you can buy me a coffee.",
    cta: { label: "Buy me a coffee", href: SITE.links.coffee },
  },
];
