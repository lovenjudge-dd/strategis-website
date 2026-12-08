# Strategis Website — Draft v2

Static draft (HTML + CSS + vanilla JS). Walang build step, walang dependencies.
Ginawa para ma-review muna sa Netlify, tapos i-convert sa **WordPress + Salient + WPBakery**.

## Structure
```
index.html              # Home  → /
services/index.html     # Services → /services/ (clean URL)
robots.txt              # allows search + AI crawlers (GPTBot, ClaudeBot, PerplexityBot, Google-Extended...)
sitemap.xml
llms.txt                # AI-readable site summary (approved copy only)
assets/img/             # logo (dark + white), favicon
assets/css/style.css    # lahat ng styles (lx- prefix)
assets/js/main.js       # lahat ng effects (vanilla JS)
wordpress/sections/     # home/, services/, global/ (header, footer) — paste sa WPBakery Raw HTML
netlify.toml
```

## Run locally
Buksan lang ang `index.html`, or `npx serve .`

## Deploy
1. `git init && git add . && git commit -m "Draft v1"`
2. Push sa GitHub repo
3. Netlify > Add new site > Import from GitHub > piliin ang repo
   - Build command: *(blank)*  · Publish directory: `.`

## Converting to WordPress (Salient + WPBakery)
1. **CSS** → `Salient > Theme Options > General Settings > CSS/Script Related > Custom CSS`
   (o sa child theme `style.css`). Idagdag din ang Google Fonts link (Urbanist + JetBrains Mono).
2. **JS** → `Salient > Theme Options > ... > Custom JS Code` (footer), o i-enqueue sa child theme.
3. **Sections** → bawat file sa `wordpress/sections/` = isang WPBakery Row:
   - Row settings: *Full Width Content*, top/bottom padding `0`
   - Laman: isang **Raw HTML** element, i-paste ang file
4. **Nav / footer** (01, 11): mas maganda gamitin ang Salient header/footer builder;
   reference look lang ang files na ito.
5. **Contact form**: palitan ng Contact Form 7 / WPForms shortcode, i-wrap sa `<div class="lx-form">`.
6. **Simple sections** (About, Process) pwedeng gawin sa normal WPBakery elements;
   idagdag lang ang `lx-` classes sa *Extra class name* field.
7. Palitan ang placeholder images (picsum.photos) ng sariling uploads sa Media Library.

## Copy
- **v3 (current): pinaikling copy** para sa SEO/AI search. Kailangan ng client approval: tingnan ang `docs/condensed-copy-v3.md`.
- Ang original approved copy (verbatim) ay nasa v2 build (`build_v2_backup.py` sa build scripts).
- Ibinalik lang ang mga em dash na nawala sa docs (hal. "team—or", "need—handling").
- Placeholder pa ang testimonials (as written sa copy: [Client Testimonial]).

## Brand
- Olive `#54534a` + lime `#c1d82f` (galing sa logo). Ang lime triangle ng logo ang ginamit na motif sa labels at bullets.

## SEO / AI search (built in)
- 1 H1 per page, walang heading skips, `<main>` landmark, skip link, visible breadcrumb
- Canonical, Open Graph + Twitter tags, `og-image.png` (1200×630)
- JSON-LD: Organization, WebSite, WebPage (lahat ng page); BreadcrumbList + ItemList of 9 Service (Services page)
- **I-confirm ang domain**: naka-set sa `https://strategis.is` (SITE_URL). Palitan bago mag-launch.
- Sa WordPress: Rank Math/Yoast para sa sitemap at basic schema; i-disable ang duplicate Organization schema ng plugin o tanggalin ang sa amin, isa lang dapat. I-upload ang `llms.txt` sa site root.

## Hero photo
- `assets/img/hero-crowd.jpg`. Sa WordPress: i-upload sa Media Library at palitan ang `url("../img/hero-crowd.jpg")` sa CSS ng media URL.
- `data-focus="0.496,0.622"` sa hero = kung saan nakatutok ang spotlight bago gumalaw ang mouse (x,y ng photo, 0–1). Kung papalitan ang photo, i-update ito at ang `data-ratio` (lapad/taas ng photo).

## Hero Version B (orbit)
- `version-b/index.html` (preview: `index-b.html`), naka-`noindex` at canonical sa `/` para walang duplicate.
- Kapag napili na ang B: palitan ang hero row ng `wordpress/sections/home-version-b-hero/01-hero.html`.
- Native browser scrolling (walang smooth-scroll library) para walang delay.

## SEO / AI search rules applied (v3)
- H1 = primary topic ("Financial Institution Marketing for Credit Unions & Community Banks")
- Title ≤ 60 chars, meta description ≤ 155 chars
- First sentences define the entity: "Strategis is a financial institution marketing agency…"
- Short paragraphs, scannable lists, isang idea kada section
- FAQ (4 Q&A) + FAQPage schema; answers galing sa approved facts lang
- Consistent naming: Strategis · credit unions · community banks · financial institutions
- Internal links: Home tiles → Services sections; AI SEO CTA → /services/#ai-seo

## Hero Version C (light orbit)
- `version-c/index.html` (preview: `index-c.html`), noindex at canonical sa `/`.
- WordPress hero row: `wordpress/sections/home-version-c-hero/01-hero.html` (gamit ang `.lx-hero2--light`).
- Animation speed (B at C): comets 5s / 7.5s, dashes 1.6s, float 3.6–4.4s.
