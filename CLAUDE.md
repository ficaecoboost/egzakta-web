# Egzakta website (hand-coded)

New egzakta.com, built by hand in HTML, CSS and JavaScript. It replaces the Lovable relaunch (egzakta-relaunch.lovable.app), which stays as the content reference and will not be published.

## Working with Filip

- Filip runs this project. Answer him in Serbian, in masculine gender. Code, comments and site copy stay in English (Serbian pages in Serbian).
- No em dashes in any text. Use a plain hyphen.
- Company name: Egzakta d.o.o.
- Explain changes in plain words; he is not a developer by trade.
- Before large changes (new section type, new library, file restructure), describe the plan and wait for his OK.

## What the site must feel like

Egzakta presents itself as a sovereign AI company: strategy, process software, the KVARK AI platform and infrastructure, all on the client's premises. The site should behave like the system it sells:

1. **Perimeter.** The E logo assembled from cubes (canvas particles, cursor-reactive) and the perimeter diagram: data stays inside "your building", public cloud AI is marked not connected.
2. **AI console.** Ctrl+K (or the Ask field) opens a console that answers from site content, word by word, with source links. In the concept the answers are prewritten in `QA` inside `assets/js/main.js`; later this can call KVARK.
3. **Fast and calm.** Motion has a purpose, runs on transform/opacity, pauses when off screen, and stops under `prefers-reduced-motion`. Anything moving longer than 5 s has a pause button.

## Design system

Defined as CSS variables at the top of `assets/css/style.css`. Do not add new colours without a reason.

| Token | Value | Use |
|---|---|---|
| `--bg` | #020c1c | page ground (night) |
| `--bg2` | #041d3e | panels, perimeter band |
| `--ink` | #eef3fb | text |
| `--mute` / `--dim` | #9fb0c8 / #6f83a1 | secondary text, meta |
| `--cyan` | #62dbf2 | accent, links, live states |
| `--indigo` | #322dcc | brand gradient middle |
| `--grad` | #001938 > #322dcc > #62dbf2 | brand gradient (from egzakta.com buttons) |

- Type: Hanken Grotesk (everything), JetBrains Mono only for system output (tags, logs, codes, kbd).
- Radius 12-14px cards, 999px buttons, 20-28px large panels.
- Buttons: primary gradient pill, secondary outlined pill. Hover steps, press scales to .97.
- Hover (agreed with Filip, Dec 2026): cards, ISO boxes, tabs, numbers and layer slabs lift 2-3px and zoom 1.5-3%, using the CSS `translate`/`scale` properties so they do not clash with reveal and float animations. No tilt, no carousels, no auto-rotating tabs.
- Scroll reveal: elements fade and rise 16px once when they enter the screen (`.rv` in style.css, list of selectors in main.js).
- Layout: content max 1240px, side gutter `max(5vw,16px)`. Check 1440, 1024, 768 and 390 px wide; no sideways scroll.
- Logo: `assets/img/logo.svg` (white). The E mark polygon is also in `main.js` for the particle field.

## Content rules

- All copy comes from the Lovable relaunch or the current egzakta.com. Do not invent figures, clients, quotes or results.
- Source rule (Filip, 14 Dec 2026, replaces the 4 Dec rule): structure and page list from the Lovable relaunch; text from egzakta.com wherever the page exists there, and what Lovable says in addition (facts, figures, steps, FAQs, sections) is ADDED. When the two contradict on a fact, Lovable's is used and the page's top comment says so. Pages that exist only on Lovable take their copy from Lovable. Still left out: forms without a backend, AI-generated or stock photos presented as Egzakta's own, signed links. Lovable pages are server-rendered: fetch them with a browser User-Agent. Old-to-new URL map: `egzakta-relaunch-main\MAPA-PREUSMERENJA.csv`. (Before 14 Dec, "option C" dropped Lovable-only facts; page comments from that time still mention it.)
- Key facts in use: 20 years, 200+ experts, 300+ projects, 20+ public institutions; offices Belgrade, Novi Sad, Ljubljana, Amsterdam, Dubai; ISO 42001, 27001, 27701, 22301, 20000-1, 9001 (+6 more).
- Menu (Dec 2026, as on the Lovable relaunch): What we do · Solutions · Industries · Insights · Company, each with a dropdown (hover or click), plus Ask Egzakta and the button "Book a conversation". Defined once as `MENU` in `assets/js/main.js`; add new pages to `BUILT` there so their links point to the real file.
- Home page (31 Dec 2026, version 3): order and content of the Lovable relaunch home page in our colours, layers as tabs, styles in `assets/css/home.css`; see HANDOFF.md. `index-vrata.html` is not to be changed.
- Previous home page (version 2, now `index-v2.html`): hero with numbers, client logo strip, then the four layers as scroll-driven scenes (Consulting, Solutions, AI Lab/KVARK, AI Infrastructure), then Insights (three latest English articles from egzakta.com), the three founding partners, contact band and footer with ISO. "Start with one defined step" was removed on 4 Dec. Details in `docs/roadmap.md`; scene code in `assets/js/home-scenes.js`. The previous 10-section version is kept as `index-v1.html`. The Serbian home page also has "Sistemi koji traju duže od mandata" (public sector, SR only).
- Full page list with EN/SR URLs: `docs/sitemap.csv` (341 pages). Keep the same URLs so the prepared redirects stay valid.

## Code conventions

- Plain HTML, CSS, JS. No framework and no build step for now. Bootstrap is not used: the layout is CSS grid; add Bootstrap only if Filip asks.
- One shared stylesheet and one shared script. Page-specific code goes in its own file only when it is large.
- Data-driven blocks (layers, solutions, industries, FAQ) are arrays in `main.js` rendered with `map().join('')`. Static text that must be indexed by Google should move into the HTML before launch.
- Accessibility: real buttons and links, visible focus, aria labels on icon buttons, keyboard support for tabs and the console (Ctrl+K, Esc, arrows).
- Test by opening `index.html` in a browser. No server is needed yet.
- Insights articles are generated from egzakta.com by `node tools/insights-gen.mjs` (`--refresh` for new posts), then `node tools/ask-index.mjs`. Do not edit pages marked "Generated by tools/insights-gen.mjs" by hand.
