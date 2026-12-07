# Blood Test Log

A free web tool to keep a log of home finger-prick blood test results (glucose, total cholesterol, uric acid) and see the trend on a graph. Live at https://bloodtest.ryanalvita.com.

- Mobile first: large fields, numeric keypad, one tap to save.
- Users sign in with Google (Firebase Auth). Logs are stored per user in Firestore at `users/{uid}/sites/bloodtest`; `firestore.rules` lets each user read and write only their own data. No analytics.
- Firebase config comes from `PUBLIC_FIREBASE_API_KEY`, `PUBLIC_FIREBASE_AUTH_DOMAIN` and `PUBLIC_FIREBASE_PROJECT_ID`: a local `.env` (see `.env.example`) and GitHub repo variables for the deploy.
- Values are in mg/dL. Target ranges start at published values (ADA, NCEP ATP III, ACR) and can be edited.
- Download all logs as CSV. There is no import.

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

The site records what you type. It does not diagnose or tell anyone what a result means for their health.
