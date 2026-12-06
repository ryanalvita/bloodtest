# Blood Test Tracker

A free web tool to keep a log of home finger-prick blood test readings (glucose, total cholesterol, uric acid) and see the trend on a graph. Live at https://bloodtest.ryanalvita.com.

- Mobile first: large fields, numeric keypad, one tap to save.
- Readings are stored only in the browser (`localStorage`). Nothing is sent anywhere, and there is no account or analytics.
- Values are in mg/dL. Target ranges start at published values (ADA, NCEP ATP III, ACR) and can be edited.
- Download all readings as CSV. There is no import.

Built from the shared `site-template` (Astro, Tailwind v4, one accent hue: red, 25).

## Develop

```
npm install
npm run dev      # local site
npm test         # logic tests (units, ranges, entries, CSV)
npm run build
npm run verify -- --forbid "Blood Test Log"   # checks dist/ (SEO, JSON-LD, sitemap, em dashes)
```

The logic lives in `src/lib/tracker/` and the interface in `src/components/tracker/`.

## Not medical advice

The site records what you type. It does not diagnose or tell anyone what a reading means for their health.
