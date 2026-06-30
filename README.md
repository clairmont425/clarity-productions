# Clarity Productions — Studio Site

Single-page marketing site for **Clarity Productions** (cinematic AI video, affiliate-UGC,
personal branding, AI consulting, web & branding — Irvine, CA).

- **Live site:** https://clairmont425.github.io/clarity-productions/
- **Source:** `index.html` (self-contained — Google Fonts + Swiper CDN + inline CSS/JS, no build step)

## Service categories
Affiliate-UGC · Personal Branding · AI Video · Ad Scripts · Reference · AI Consulting · Branding · Web.

## Known follow-ups
- **Contact form is a client-side mock** (`handleSubmit` shows "Message Sent ✓" but sends nothing).
  Wire to Formspree/Netlify Forms — or rely on the displayed `mailto:`/`tel:` — before real use.

The canonical editable source lives in the `clairity-productions` project
(`clarity-productions.html`); keep this `index.html` in sync when that changes.

To update the live site: edit `index.html`, commit, and push to `main` — GitHub Pages redeploys automatically.
