# Strategis → WordPress (Salient + WPBakery)

Everything here is built so the site looks and behaves the same in Salient as on the static/Netlify version.
It was tested against a simulated Salient + WPBakery page (Salient-style typography, list bullets,
paragraph padding, link colors, WPBakery row/column/element wrappers): every section rendered pixel-identical
to the static site at 1440px and 390px. Final check still needs a real Salient install (see checklist below).

## What's in this folder
```
salient-child/strategis/        → upload into wp-content/themes/salient-child/
  css/strategis.css             scoped + priority-boosted CSS (generated, don't edit by hand)
  js/strategis.js               all effects (vanilla JS, no jQuery, no libraries)
  img/                          logo, hero photos, favicon, OG image
functions-snippet.php           → paste into the child theme's functions.php
sections/
  global/header.html            header (announcement bar + nav + mobile menu)
  global/footer.html            footer
  home/01..14-*.html            Home page rows, in order (01 = Hero A Spotlight)
  home-version-b-hero/          Hero B (orbit dark) — use instead of home/01 if chosen
  home-version-c-hero/          Hero C (orbit light) — use instead of home/01 if chosen
  services/01..07-*.html        Services page rows, in order
```

## Setup (once)
1. **Child theme**: make sure the site runs `salient-child` (Salient ships it in the download package).
2. Upload `salient-child/strategis/` to `wp-content/themes/salient-child/strategis/`.
3. Paste `functions-snippet.php` into `salient-child/functions.php` (without the opening `<?php` if the file already has one).
   - It loads Google Fonts, `strategis.css` (after Salient's CSS) and `strategis.js` (footer).
   - It adds body classes `lx-site` and `lx-own-chrome`. `lx-own-chrome` hides Salient's header and footer,
     because the pages use the Strategis header/footer rows. Remove it if you keep Salient's header/footer.
4. Salient → Theme Options → General Settings → Styling: overall background color `#f3f4f6` (optional; the CSS also sets it).
5. Pages → set each page template to **Default** (not "No Header & Footer" templates unless you want them).

## Building a page in WPBakery
For each file, in order:
1. Add a **Row**. Row settings → **Row stretch: "Stretch row and content (no paddings)"** (Salient: Type "Full Width Content").
   Top/bottom padding: 0. Column: 1/1, padding: none.
2. Add a **Raw HTML** element in the column and paste the whole file (including the `<div class="lx-scope …">` wrapper).

Home page = `global/header.html` + `home/01 … 14` (14 = footer).
Services page = `global/header.html` + `services/01 … 07` (07 = footer).
Tip: save the header and footer rows as **WPBakery Templates** (or Salient **Global Sections**) and reuse them.

Do not paste the snippets into a Text Block — WordPress would add `<p>` tags. Raw HTML keeps the markup exactly.

## Links and images
- Links already use WordPress permalinks: `/`, `/services/`, `/services/#seo`, `#contact` …
  Create the Services page with slug `services`. Placeholder links (`#`) are pages without copy yet.
- Images point to `/wp-content/themes/salient-child/strategis/img/…`. If the site lives in a subfolder,
  search-replace that path in the snippets.
- Hero A photo: `img/hero-crowd-dim.jpg` (base) + `img/hero-crowd-lit.jpg` (spotlight). To change it, replace both files
  (same names) and update `data-focus="x,y"` on the hero (0–1 position of the spotlight's starting point).

## Why it won't clash with Salient
- Every rule in `strategis.css` is prefixed with `:is(.lx-scope,#lx-scope)`. That gives our rules ID-level priority
  over Salient's typography (`body h2`, `.row .col h2`, `p{padding-bottom}`, list bullets, link colors…)
  while only matching inside our snippets. Nothing outside `.lx-scope` is touched, except:
  WPBakery wrapper spacing around our Raw HTML, the page background, and (with `lx-own-chrome`) Salient's header/footer.
- The header uses `position:fixed` in WordPress (each snippet sits in its own row, so `sticky` can't work there).
  It moves up when the page scrolls and respects the admin bar.

## Editing content later
- Text lives in the Raw HTML. Edit the words between tags; keep the class names.
- Want a client-editable block? Replace a paragraph's Raw HTML with a WPBakery **Text Block**, and give the
  row/column the extra class `lx-scope` — the typography rules then apply to it too.

## Launch checklist (on the real Salient site)
- [ ] Header: dropdowns open on hover; mobile menu opens/closes; header slides to top on scroll.
- [ ] Hero (A/B/C): animation runs; spotlight follows the mouse (A); comets + nodes (B/C).
- [ ] All rows full width, no white gaps between rows.
- [ ] Fonts are Urbanist / JetBrains Mono (not the Salient default).
- [ ] FAQ opens/closes; testimonials arrows work; counters count up.
- [ ] Mobile (iPhone width): no horizontal scrolling.
- [ ] Remove `X-Robots-Tag: noindex` — that's only in `netlify.toml` (Netlify draft), not in WordPress.
- [ ] Rank Math/Yoast: keep only ONE Organization schema (ours is in the static `<head>`; on WordPress use the plugin's,
      or paste our JSON-LD from `index.html` into the plugin's custom schema).
- [ ] Contact: wire "Schedule a Chat/Call" buttons to the real booking link.

## Quick test: shortcode plugin
`strategis-sections.zip` is a standalone plugin for testing sections on any WordPress site.
1. Plugins → Add New → Upload Plugin → `strategis-sections.zip` → Activate.
2. In WPBakery: Add Element → **Strategis** tab → **Strategis Section** → pick a section from the dropdown. (Or type `[strategis section="what-we-do"]` in any Text Block / Shortcode block.)
3. Whole page: pick **FULL PAGE: Home** in the dropdown, or use `[strategis page="home"]` / `[strategis page="services"]` (Strategis header + every section; Salient header/footer are hidden on that page).
4. `[strategis list="1"]` prints every available section shortcode.
CSS/JS load only on pages that use the shortcode, and Salient's header/footer are not hidden (no `lx-own-chrome`), so it is safe to try on a live site.
