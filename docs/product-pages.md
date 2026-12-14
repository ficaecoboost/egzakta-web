# Product pages (en/products/*)

Template for the 22 product pages. Built: `en/products/ews` (4 Dec 2026), `en/products/eleasing` and `en/products/legal-collection` (10 Dec 2026, on Filip's request). When egzakta.com and Lovable describe different features (Legal & late collection: egzakta.com = case and deadline management, Lovable = cost and recovery tracking), egzakta.com wins and the Lovable-only features are left out. A product with more than four steps uses `.al-steps.s5`; six problem inputs use `.signals.s6` with a three-line merge.

## Sources
- Changed 14 Dec 2026 (Filip): what Lovable says is ADDED. egzakta.com text stays, and Lovable's extra features, figures, steps, FAQs (answers are visible in its server-rendered HTML) and links are added; when the two contradict on a fact, Lovable's is used and the page says so in its top comment. The sentences below about "egzakta.com wins" and "option C" describe the pages before that date.
- Text: egzakta.com page from `MAPA-PREUSMERENJA.csv` (e.g. `/en/ews/` -> `/en/products/ews`).
- Structure and links: the Lovable page at the same new URL (fetch it with a browser User-Agent; the text is in the HTML).
- Only on Lovable (no egzakta.com page): BDE, Client onboarding, Damage control, LM TEK AI server. Their copy comes from Lovable.
- FAQ: the site's `.faq` block (questions open on click), placed before Related.

## Sections, in order
1. `p-top` hero: crumbs, `h1` with the product name in `.p-name` and the promise, lead, two buttons (demo -> contact; second -> the offer on the page or the main proof). Right: the product's own screen as live HTML in `.app` (role="img" with an aria-label; inner markup aria-hidden). Use real terms from the copy only; demo values (client codes, times) are illustrative, never results.
2. Problem: `sec-head` with the egzakta.com problem paragraph, then a still diagram when the copy names several inputs (`.signals` + `.merge` + `.watch`).
3. How it works: `ol.pipeline.p3` (three steps; use plain `.pipeline` for four).
4. What you get: `connect` with a short paragraph and `.tick-list` of the egzakta.com feature list.
5. Who it is for: `.fit.p-fit` (yes / not the right fit).
6. Offer (only when the product has one): `.offer` band with id `proof` or similar.
7. Related: `connect` + `.layer-links` (layer, platforms, products, industry, case study). Write links to pages that do not exist yet as site paths (`/en/products/eleasing`); main.js turns them into file links once the path is in `BUILT`.
8. Close band (`.close`) with the egzakta.com call to action, then the shared footer, console and sheet.

## Each new page
- Add its path to `BUILT` in `assets/js/main.js`.
- Check 1440, 1024, 768, 390: no sideways scroll, hero and next section share the same left and right edges.
- Left out on purpose: the egzakta.com "Download the solution overview" form (no PDF yet) and Lovable's "Summarise for me" widget.
