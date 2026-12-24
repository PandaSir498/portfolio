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
  js/script.js               Project data and page interactions
  assets/
    images/projects/         Portfolio artwork
    images/profile/          Portrait and about photo
    documents/               Downloadable resume
scripts/
  browser-check.cjs          Browser regression checks
docs/archive/              Historical task notes
```

## Edit the portfolio

- Edit the HTML file for each page. Keep the main navigation, mobile menu and footer links consistent across the six pages.
- Link directly to a category using `work.html?category=poster-design`, `work.html?category=logo` or `work.html?category=branding`.
- Edit `PROJECT_DATA` and `SERVICES_DATA` in `js/script.js`.
- Each project has an `overview` and `results` describing the artwork. Set `width` and `height` to the image dimensions in pixels. Featured projects also use a gallery `summary`. Posters use `alt` for the image description.
- Project artwork uses the full brand board with a link to open the original image. Light and dark variants follow the selected theme.
- Edit colors, spacing, themes, and breakpoints in `css/style.css`.
- Keep asset paths relative to `index.html`, such as `assets/images/projects/elgato-brand-identity.png`.

The contact form uses EmailJS. Its public key is initialized in `contact.html`. Service and template settings are in `js/script.js`. Delivery requires internet access and a working EmailJS configuration. Google Fonts also loads from the internet.

## Validate changes

With Node.js 22 or newer:

```sh
npm run check
npm test
```

Browser checks use Microsoft Edge on Windows without npm dependencies. Set `BROWSER_PATH` to a Chromium-compatible browser executable if needed. Checks cover all six pages at 14 widths, filters, mobile navigation, old links, modal focus, themes and simulated contact submissions, including delayed delivery.

Historical notes are preserved in `docs/archive/`; they describe earlier work and are not a current feature checklist.
