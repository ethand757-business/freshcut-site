# Fresh Cut, powered by D'Auria Landscaping

Static website (plain HTML, CSS and JS, no build step). Imagery and the scroll film were generated with Higgsfield.

## Edit your business info

Open `assets/main.js` and change the `CONFIG` block at the top:

- `phone`, `phoneDigits`, `email`, `region`, `towns`
- `formEndpoint`: optional form service URL (e.g. Formspree). Empty = quote requests open the visitor's email app addressed to `email`.
- `gallery`: your real job photos. Put files in `assets/img/work/` and list them, e.g.
  `{ src: "assets/img/work/oak-street.jpg", caption: "Weekly mowing, Oak St." }`.
  The "Recent work" section appears automatically once at least one photo is listed.

## Deploy on Cloudflare Pages

1. Cloudflare dashboard → Workers & Pages → Create → Pages → Connect to Git.
2. Pick this GitHub repo.
3. Framework preset: **None**. Build command: *(leave empty)*. Build output directory: `/`.
4. Save and Deploy. Every push to `main` redeploys automatically.
5. Custom domain: in the Pages project → Custom domains → Set up a domain.

## Files

- `index.html`: the page
- `assets/styles.css`: design system and layout
- `assets/main.js`: settings, scroll film, slider, form
- `assets/video/hero-scrub.mp4`: scroll-driven hero film (encoded with short keyframe intervals for smooth scrubbing)
- `assets/img/`: photos (WebP)
