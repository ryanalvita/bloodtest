# site-template

Shared starter for my small tool sites (Windrose, Bank PDF to Sheet, Pilih SMA).
Astro 5, Tailwind CSS v4, self-hosted fonts (Be Vietnam Pro and Gabarito), light and dark mode.

## Start a new site

1. Copy this folder, then `npm install`.
2. Edit `src/config/site.ts`: name, URL, title, description, `accentHue`, hero text, links, and the `TOOLS` list.
3. Edit `src/data/faq.ts`. Every question is listed on the home page and on `/faq`. Feedback and support are normal questions with a link.
4. Put the tool in `src/pages/index.astro` using `<ToolShell>` (slots: `controls`, `result`, `caption`).
5. Replace `public/og-image.png` (1200x630) and `public/favicon.svg`.
6. Add `public/CNAME` with the site's domain, then add the DNS CNAME and the GitHub Pages custom domain.
7. `npm run dev` to preview, `npm run build` to build, then `npm run verify` to check `dist/` (one H1, canonical, JSON-LD, redirects, sitemap, em dashes). Pass `-- --forbid "old.domain,Old Name"` to flag leftovers.

## One number sets the color: `accentHue`

`SITE.accentHue` (an OKLCH hue, 0 to 360) is written to the `<html>` element as `--h`.
Everything else is derived in `src/styles/global.css`, for both modes:

| Token | Light | Dark |
|---|---|---|
| `accent` (logo dot, dark-mode buttons, active nav underline) | L 0.628, C 0.199 | same |
| `accent-text` (links, FAQ markers) | L 0.50, C 0.20 | L 0.727, C 0.138 |
| `highlight` (the marker behind a headline phrase) | L 0.814, C 0.101 | L 0.457, C 0.166 |
| `accent-deep`, `accent-soft` (chart colors) | L 0.376 / 0.836 | L 0.518 / 0.836 |

317 is the purple of ryanalvita.com. Rough guide: 250 blue, 200 teal, 160 green, 60 amber, 20 red.
Lightness is fixed per token, so contrast stays similar for most hues, but check yellow and green hues
(they look lighter than purple at the same OKLCH lightness).

Use the tokens as Tailwind utilities: `bg-accent`, `text-accent-text`, `bg-highlight`, `border-line`,
`text-muted`, `bg-card`. Shared classes: `.btn .btn-primary .btn-ghost`, `.highlight`, `.page`.

## Light and dark

Dark mode is the `.dark` class on `<html>`. A small inline script in `BaseLayout.astro` sets it before
first paint from `localStorage` (`theme`). Light is the default, the system setting is ignored. The toggle is `ThemeToggle.astro`.

## SEO built in

- Title, description, canonical, Open Graph, Twitter tags and a `noindex` option in `BaseLayout.astro`.
- `robots.txt` and the sitemap are generated from `SITE.url`.
- JSON-LD: `WebApplication` on the home page, `FAQPage` on `/faq` only (`src/lib/seo.ts`).
- One H1 per page, `aria-current` on the current nav link, visible focus rings, skip link.
- The FAQ list in `src/data/faq.ts` feeds the home FAQ, the `/faq` page and the structured data, so they never drift.

## Navbar rules (keep them)

Logo, Home, FAQ, More tools, theme toggle. No hamburger (few links), not sticky, the dropdown opens on
click and closes with Escape or an outside click.

## Not included on purpose

Analytics, a blog and per-tool content pages. Add guides under `src/pages/docs/` when a tool needs them.
