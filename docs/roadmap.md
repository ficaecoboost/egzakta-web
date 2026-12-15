# Roadmap

## Done (concept, December 2026)

- Home page concept in English: hero with particle E, Ctrl+K console, numbers, four layers with 3D stack, perimeter diagram, solutions accordion, industries and cases, ways to start, ISO strip, insights, FAQ, contact band, footer.

## Home page: current structure (Filip, 3 December 2026)

Simpler page: what we do, in four layers, and nothing more. Everything else lives on sub-pages.

0. Hero (particle E, Ask console) and one row of numbers
1. 01 Consulting: scroll scene, scattered topics settle into an Assess / Decide / Change plan. Case: AOFI.
2. 02 Solutions: scroll scene, process code is typed and becomes a running flow. Case: Ministry of Finance.
3. 03 AI Lab: scroll scene, a question travels through KVARK inside the perimeter; public cloud not connected.
4. 04 AI Infrastructure (changed 15 Dec 2026): the LM TEK 4U8GPU10KW server, seen from above, assembles from cut-outs of LM TEK's top-down render (`assets/img/lmtek/4u8g/top-down-cut.webp`, from "4U8G Top down 1 - FINAL V1.png", backdrop removed): radiator and fans, motherboard, eight GPUs, power supply, drive bay and cage, coolant manifold, liquid loop. After the text, an empty stretch (`#finale`) moves it to the middle of the screen and powers it on; that ends the section. LM TEK image rights must be cleared before launch. The earlier workstation photo (`assets/img/workstation-cut.webp`) is no longer used.

Navigation aid: a full-height glass progress rail on the left with four stops (consulting, software, ai, hardware); the line fills as you scroll through the layers, the current stop glows (hidden below 1000 px). Section border lines were removed to keep the page calm; the backdrop animations run at reduced strength (VIZ_O in home-scenes.js).

The four layers are not pinned: text scrolls normally over one sticky backdrop, and each layer's animation follows the scroll and hands over to the next.
5. Insights: "Where we think out loud", the three latest English articles from egzakta.com (Formula 35-35-15 links to egzakta.com until it has a page here).
6. People: the three founding partners (Marko Marković, Nenad Tešić, Zoran Radisavljević), "Co-founder and partner" as egzakta.com states it; photos from the Lovable relaunch.
7. Contact band and footer (ISO certificates moved here).

Changed 4 December 2026 (Filip): "Start with one defined step" (KVARK pilot and IT Health Check) removed; client logo strip added between the numbers and the four layers (13 logos from the Lovable relaunch, `assets/img/clients/`, white silhouettes except KDD in grey, pause button, stops off screen and under reduced motion).

Removed from the home page (to sub-pages): perimeter as its own section, solutions accordion, industries and cases grid, all five offers, insights, FAQ (FAQ answers still power the Ask console). The old version is `index-v1.html`.

## Depth test (Filip, 9 December 2026)

`index-vrata.html`: an alternative home page that is navigated in depth, not by scrolling, because Egzakta's layers do not fit one flat page. Lobby: heading, four doors (Consulting, Solutions, AI Lab, AI Infrastructure), numbers, client logos. A click swings the door open, the camera flies through it and a room arrives: the layer's text, its case and a list of its parts, each linking to an existing page. A floor plan at the bottom moves between rooms. Since update 6 the page starts with the hero of `index.html` and the lobby is the screen below it; a link in a room goes one room deeper (the far wall's door) before the existing page opens; the AI Lab room plays the KVARK perimeter animation (`assets/js/kvark-perimeter.js`) and the Infrastructure room shows the LM TEK renders with animated light; rooms use the brand colours. Own files `assets/css/vrata.css`, `assets/js/vrata.js`, `assets/js/kvark-perimeter.js`; `index.html` is unchanged. Decision pending: keep as a test or replace the home page.

## Sub-pages (3 December 2026)

Built: `en/what-we-do/consulting/`, `solutions/`, `kvark/`, `infrastructure/` and `en/contact/`, each an `index.html`. Copy from the Lovable relaunch pages with the same URLs. Styles in `assets/css/pages.css`.
Each page has its own character so they do not read as one template: Consulting is editorial (timeline, definition list, case stories, bar chart), Solutions is a process flow (pipeline, metric cards, proof ledger, product tiles), KVARK is a product page (centred hero, bento, deployment modes, 86% figure, EU AI Act table, phase chart), Infrastructure is a spec sheet (number grid, spec table, noise comparison), Contact is a form plus offices.
Second batch: `en/offers/kvark-pilot-to-production/` (six-week calendar, deliverables vs what we need), `en/offers/it-health-check/` (nine-dimension scorecard, stepper), `en/about/` (story: alternating timeline 2006 to today, numbers strip, quote, group layers, 12 ISO), `en/trust/` (three promises, perimeter, ISO grid, regulator questions, documents), `en/industries/` (large sector index, more industries, four layers). New pages must also be added to `BUILT` in main.js.
The menu, footer and console are copied into every page (no build step yet); change them in all pages together. Links between pages are relative and end in `index.html` so the site opens from disk; with a server they can drop `index.html`.
The contact form has no backend yet: it opens the visitor's email app addressed to office@egzakta.com. The FAQ questions on the Lovable pages were left out because their answers were not visible.

## Home page: earlier target order (replaced by the structure above)

1. Hero with one row of numbers
2. What we do (four layers as tabs)
3. Solutions (accordion, KVARK open)
4. Industries (5 focus industries, cases AOFI, Ministry of Finance, RF PIO, client logos)
5. How we start
6. Trust and ISO
7. Insights (3 latest)
8. FAQ
9. About: 3 partners (Marko Marković, Nenad Tešić, Zoran Radisavljević)
10. Contact band

Still missing in the concept: client logos (section 4), the three partners (section 9), the perimeter section is extra and can stay as the signature section.

## Next steps

1. Agree the look of the home page with the team.
2. Serbian home page (`sr/index.html`), same layout, Serbian copy from the Lovable site.
3. Page templates, one per type: layer page, product page, industry page, case study, article, list page, contact.
4. Build the main pages from `docs/sitemap.csv` (What we do, Solutions, Industries, About, Contact) before the 187 Insights pages.
5. Decide before building the Insights pages: 341 pages by hand is a lot to maintain. Options: a small static generator (needs Node), or a headless CMS. Ask Filip and IT.
6. Contact form: decide where messages go (email via a form service, or the existing CRM).
7. Before launch: SEO meta per page, sitemap.xml, redirects from old URLs, analytics (GA4/GTM), cookie banner, performance check, accessibility check.
