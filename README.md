# Ayush Adhikari Portfolio

A static graphic design portfolio built with HTML, CSS, and JavaScript.

## Run locally

Open `index.html` in a browser, or serve the site from the workspace root:

```sh
python -m http.server 8000 --directory .
```

Then visit `http://localhost:8000`. No build step or package installation is required.

## Publish on GitHub Pages

This repository's site is on the `master` branch at the repository root. In GitHub, open **Settings → Pages**, choose **Deploy from a branch**, select **master** and **/(root)**, then save. The `main` branch does not contain the site. The project site URL is `https://pandasir498.github.io/portfolio/`.

## Structure

```text
./
  index.html                 Home and redirects for old links
  about.html                 Bio, tools and CV
  services.html              Design services
  work.html                  Selected work, categories and project previews
  how-i-work.html            Design process
  contact.html               Contact details and inquiry form
  css/style.css              Layout, responsive styles, and themes
  css/pages.css              About, Services, How I Work and Contact layouts
  css/home-motion.css        Intro mask, kinetic headline and pointer feedback
  css/studio.css             Work galleries, lighting and project previews
  js/script.js               Shared controls, services, modal state and routing
  js/interactions.js         Pointer, timeline, clipboard and counters
  js/projects.js             Original project data and high-resolution paths
  js/gallery.js              Gallery, category filters and case study markup
  js/contact.js              Validation, EmailJS delivery and form state
  js/music-card.js           Movable About player and keyboard controls
  js/studio.js               Gallery pointer movement, zoom and touch navigation
  js/logo-motion.js          Logo animations and playback
  js/home-motion.js          Homepage entrance and interactive type
  js/vendor/motion/          Motion 12.43.0 browser build and MIT license
  assets/
    fonts/                   DM Sans, Instrument Sans and Instrument Serif licenses and fonts
    images/previews/         Lightweight WebP derivatives for the site
    images/projects/         Portfolio artwork
    images/logos/            Original logo previews
    images/logos/wide/       16:9 gallery and animation artwork
    images/profile/          Portrait and about photo
    documents/               Downloadable resume
scripts/
  browser-check.cjs          Browser regression checks
  sculptures.js              Artwork source for the pre-rendered Work headers
docs/review/               Visual comparisons and local browser measurements
docs/archive/              Historical task notes
```

## Edit the portfolio

- Edit the HTML file for each page. Keep the main navigation, mobile menu and footer links consistent across the six pages.
- Link directly to a category using `work.html?category=poster-design`, `work.html?category=logo` or `work.html?category=branding`.
- Edit service cards in `services.html`. Each card and its detail panel need unique IDs. Links such as `services.html#service-brand-identity` open the corresponding panel on mobile.
- Edit `window.portfolioProjects` in `js/projects.js`. Keep project IDs stable so shared links keep working. For boards and posters, add an uncropped WebP preview under `assets/images/previews/<id>.webp`. If the board has a dark version, also include `<id>-dark.webp`.
- Case studies have an `overview` and `results` describing the artwork. Set `width` and `height` to the image dimensions in pixels. Featured projects also use a gallery `summary`. Posters use `alt` for the image description.
- Keep full boards in Branding. Light and dark board variants follow the selected theme.
- Add 16:9 PNGs in `assets/images/logos/wide/` using `logoProject(id, filenameWithoutExtension, title, alt)` in `js/projects.js`. Each logo needs its own ID. The default size is 720 × 405. The optional fifth argument accepts `{ width, variant: { image, alt } }` for another width or a second version of the same size.
- Logo animations play one at a time as cards enter view. **Play all** runs the full sequence in gallery order. Reduced motion disables automatic playback. To tailor a new logo’s animation, add its filename without the extension to `drawMark` in `js/logo-motion.js`. Coordinates use the original 720 × 540 pixels.
- Edit sitewide colors and layout in `css/style.css`. Work page headings, panel colors and gallery breakpoints are in `css/studio.css`.
- Keep asset paths relative to `index.html`, such as `assets/images/projects/elgato-brand-identity.png`.

The contact form uses EmailJS. Its public key is initialized in `contact.html`. Service and template settings are in `js/contact.js`. Delivery requires internet access and a working EmailJS configuration.

The About page loads the Spotify embed only when the visitor requests it. Moving the card keeps the same iframe mounted. The direct track and video links work independently of the embed.

## Homepage motion

The first home visit in each tab animates the existing AA/ mark and Ayush Adhikari’s name. A click, tap, key press or scroll skips the entrance. Reduced motion, blocked session storage and direct fragment links bypass it. To preview the intro again, clear the `ayush-intro` session storage entry and reload the homepage.

Motion and the three typefaces are served locally. The checked-in MIT bundle uses Motion 12.43.0 with just two exports. To regenerate it, use a temporary entry file containing `export { animateSequence } from "motion/mini"` and `export { stagger } from "motion"` on separate lines. Bundle with esbuild 0.25.12 using `--bundle --minify --format=iife --global-name=Motion --outfile=js/vendor/motion/motion.js`. Keep licenses beside the assets. No build step is required to publish.

## Validate changes

With Node.js 22 or newer:

```sh
npm run check
npm test
```

Browser checks use Microsoft Edge on Windows without npm dependencies. Set `BROWSER_PATH` to a Chromium-compatible browser executable if needed. Checks cover all six pages at 16 widths, filters, mobile navigation, old links, poster zoom, modal focus, themes and simulated contact submissions, including delayed delivery.

Historical notes are preserved in `docs/archive/`; they describe earlier work and are not a current feature checklist.
