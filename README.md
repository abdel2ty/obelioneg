# OBELION — landing page

One-page site built with Vite, vanilla HTML/CSS/JS, GSAP (ScrollTrigger + SplitText), Lenis and self-hosted fonts.

## Run

```bash
npm install
npm run dev        # local dev server (http://localhost:5173)
npm run build      # production build into dist/
npm run preview    # serve the production build (http://localhost:4173)
```

## Change the registration link

Both **Apply now** buttons read their URL from a single constant:

- `src/js/config.js` → `export const REGISTER_URL = 'https://register.example.com';`

Change that value and both buttons update everywhere. That is the only place the link lives.

## Structure

- `index.html` — semantic markup, inline SVG logo, no external requests
- `src/styles/base.css` — tokens, reset, preloader, ambient layer, buttons, cursor
- `src/styles/sections.css` — per-section layout and responsive rules
- `src/js/main.js` — boots everything, sets up Lenis + progress bar
- `src/js/config.js` — registration URL
- `src/js/*.js` — one module per feature (preloader, eyes, cursor, buttons, hero, gap, how, journey, marquee, background, sections)

## Behaviour notes

- **Reduced motion:** `prefers-reduced-motion: reduce` skips the preloader, pins and scroll effects; all content is shown statically and the accordion still works.
- **No JavaScript:** every section renders fully with its own background, all answers are expanded, and both Apply now links work.
- **Section colours:** each section paints its own opaque background; incoming sections start in the previous section's colour and ease to their own as they enter, so contrast never depends on scroll position.
- **Pinned sections** (How it works, The 12-Week Journey) only apply on desktop with motion allowed; touch devices get the vertical, static-friendly layouts.
