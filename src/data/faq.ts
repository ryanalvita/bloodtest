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
    id: "what-does-it-do",
    q: "What does this tool do?",
    a: "Describe the tool in two sentences. Say what goes in and what comes out.",
  },
  {
    id: "file-format",
    q: "What file format do I need?",
    a: "Describe the input format, with a short example.",
  },
  {
    id: "privacy",
    q: "Is my data uploaded to a server?",
    a: "No. Everything is processed in your browser, so your data stays on your device.",
  },
  {
    id: "feedback",
    q: "How do I send feedback or report a bug?",
    a: "Open an issue on GitHub, or send an email. Feature ideas are welcome too.",
    cta: { label: "Open an issue on GitHub", href: SITE.links.issues },
  },
  {
    id: "support",
    q: "How can I support this project?",
    a: "The tool stays free and ad-free. If it saved you time, you can buy me a coffee or share it with a colleague.",
    cta: { label: "Buy me a coffee", href: SITE.links.coffee },
  },
];
