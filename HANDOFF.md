# HANDOFF - Egzakta website (2026-12-04)

Read this first, then `CLAUDE.md` and `docs/roadmap.md`. Full handoff with paths and decisions: `C:\Users\FilipNikolic\.claude\handbook\handoffs\2026-12-04-egzakta-web-build.md`.

## State
- Home page (`index.html`): hero, four layer scenes behind the text (consulting, solutions, kvark, infrastructure), "Start with one defined step", contact band, footer. Left progress rail is clickable.
- 10 sub-pages built under `en/` with the Lovable URLs. All listed in `BUILT` in `assets/js/main.js`.
- Mega menu opens on hover from the `MENU` array in `assets/js/main.js`.
- Opens from disk (no server needed). Browser check done 2026-12-04 at 1440-390 px: no errors, no sideways scroll. Still open: progress rail covers text at 1001-1150 px (tight at 1280/1366), phone animations clutter the text, footer "Concept design" note. Details: `C:\Users\FilipNikolic\.claude\handbook\handoffs\2026-12-04-egzakta-web-visual-check.md`.

## KVARK demo in English, also on the home page (2026-12-31)
- Filip's `Downloads\kvark-bank-sales-demo-v11-en.zip` is the English recording of the same demo. The six clips and posters in `assets/video/kvark/` are replaced (same names, KVARK page `#demo`), cut from the 1440p file at 52.2-72.8, 95-118.4, 145.2-172.8, 185.8-208.6, 230.4-262.2, 274.2-302.8 s (its timing differs from the Serbian one). "Recorded in Serbian" removed from the note.
- `index.html` has the same player as section `#demo` ("See KVARK at work in a bank.") after the products; player CSS copied into home.css (change together with pages.css). Not on index-preporuka.html (Filip).
- Checked at 1440/1024/390: all six clips play, Pause works, no errors.
## Recommended home page: index-preporuka.html (2026-12-31)
- Filip asked for my own recommendation with free hands ("totally different, not AI-looking"). The page is a cut through the client's building: Consulting on floor 3, Solutions 2, AI Lab 1, LM TEK server in the basement, izohipse as the ground. Headline "AI in your building, on servers you own." Plain navigation, normal scrolling.
- Light theme on purpose: the Brand Book 2026 sets light for web (C3). Violet and gold only in the closing section, turquoise only underground. Izohipse only over navy.
- Files: `index-preporuka.html`, `assets/css/preporuka.css` (style.css is NOT loaded); menu, Ask Egzakta and moving photos from the shared `main.js`. Other pages stay dark, so a decision for this direction means restyling them.
- ISO 27701 and 22301 are left out of its list until Filip confirms them. `noindex` while it is a proposal. Not in the Ask index.
- Checked at 1920/1440/1024/390.
## Home page version 3: Lovable direction (2026-12-31)
- Feedback on version 2 (scroll-driven layers): the new look and the new way of getting around did not sit well. Filip: go in the direction of the Lovable relaunch home page (preview--egzakta-relaunch.lovable.app/en), keep our colours and elements. `index-vrata.html` stays exactly as it is (not touched, nor vrata.css/js, style.css).
- `index.html` is now version 3; the version before it is `index-v2.html`. Order as on Lovable: top link row, hero, numbers, four layers as tabs, products (accordion), industries, results (3 cases), client logos, Where do you start?, five first steps, people statement (photo band), ISO, insights + reports, FAQ, partners, contact.
- Kept from version 2: palette, Mark Pro, the hero with the E and Ask Egzakta, the four layer animations (now inside the tabs, played once when a tab opens), logo strip, violet contact panel, footer. Two dark grounds alternate where Lovable alternates white and light blue (no light bands: Filip's 10 Dec rule).
- Styles only in `assets/css/home.css`. `home-scenes.js` has a tab driver (used when `#layers` exists) and the old scroll driver (index-v2.html). `#consulting`, `#solutions`, `#kvark`, `#infrastructure` open their tab.
- Hero E built of small cubes as on Lovable (canvas `data-e="cubes"`, CUBES in main.js), in our turquoise; index-v2.html keeps the lines, index-vrata.html its outline mark (main.js is shared, both checked unchanged).
- Photos (Filip, same day: no plain photo beside text): `.bgp` in home.css, a photo that dissolves into the ground, runs faintly under the words and moves with the scroll (data-par in main.js); used in products, industries, the three results, FAQ; the lead article fades too (`.lp-img`). Text over photos measured at 4.5:1 or better against the brightest 2% of the photo under it.
- Differences from Lovable: no newsletter form (no backend), no AI-generated building photo (one own office photo; it must not change on hover or scroll, Filip), report cards show the key figure instead of the AI-made covers, no second "Book a conversation" button in the hero (11 Dec rule), and the ISO sentence does not repeat that 27701 and 22301 are current (open question).
- Checked at 1440/1024/768/390: no errors, no sideways scroll, no dead links; ask index rebuilt, tests pass. Committed 31 Dec.
## Home page update (2026-12-04)
- Removed "Start with one defined step". Added: client logo strip under the numbers, Insights and the three partners under the four layers. Checked at 1440/1024/768/390: no errors, no sideways scroll.
- Images fetched through a browser from the Lovable relaunch (13 logos, 3 portraits) and egzakta.com (3 article images): `assets/img/clients/`, `assets/img/people/`, `assets/img/insights/`. Direct downloads are refused by both sites (404/403).
- Partner titles DECIDED (Filip, 10 Dec 2026): as on Lovable, everywhere: Marko Marković Managing Partner, Nenad Tešić Partner, Finance and Corporate Affairs, Zoran Radisavljević Partner, Business Development and Sales (home, Leadership, FI experts).

## Building the remaining pages (started 2026-12-04)
- Agreed order: products (22), industries + case studies, offers and hub pages, consulting + AI Lab, company/trust/legal, people, Insights last.
- Source rule: see CLAUDE.md "Source rule" (egzakta.com text wins; option C for Lovable-only extras).
- Product template: `docs/product-pages.md`. First page `en/products/ews/index.html` built and checked at 1440/1024/768/390 (no errors, no sideways scroll). WAITING for Filip's OK on the look before the other 21.
- main.js: `/en/products/ews` added to `BUILT`; new line rewrites in-page `/en/...` links to file links once a page is in `BUILT`.

## Depth test page (2026-12-09)
- `index-vrata.html` (+ `assets/css/vrata.css`, `assets/js/vrata.js`): the home page as a lobby with four doors; a click opens the door, the camera flies through and the room with that layer's parts arrives. Every item links to a page that already exists. `#consulting`, `#solutions`, `#kvark`, `#infrastructure` open a room directly; Esc and Back return to the lobby, the arrow keys move between rooms.
- `index.html` and all built pages are unchanged. Checked at 1440/1280/1024/768/390: no errors, no sideways scroll. Details and the 3D rules: `C:\Users\FilipNikolic\.claude\handbook\handoffs\2026-12-09-egzakta-web-vrata.md`.
- Later the same day: hero logo above the heading (the whole logo assembles from bars of light on a canvas, as the E did on `index.html`), glass door leaves, door animations 10% faster with a softer light.
- Then: the hero keeps only the EGZAKTA letters (smaller), the nav on this page only the E mark; door names at the top, numbers in the lower corner; scrolling (wheel or swipe) lights the doors one by one like the mouse, a quarter of the scroll per door.
- Then: the blue flash replaced by a short hallway of door frames (`#tunnel`): the camera goes through the open door and glides through the frames into the room; the way out runs it backwards.
- Then: the hallway cut to one frame behind the door; the way back fixed (other doors no longer vanish while the camera pulls back, the door no longer stays ajar after Esc); the EGZAKTA word alone in its own band at the top, the heading just above the doors.
- Then (update 6): the hero of `index.html` on top, the lobby as the last screen below it (only the short line above the doors; the EGZAKTA word removed). A link in a room now goes one room deeper: the door on the far wall opens, the camera goes through it into a small lit room with the page's name, then the existing page opens (Back returns to the room). AI Lab room: the KVARK perimeter animation from the Lovable home page, rebuilt in `assets/js/kvark-perimeter.js`. Infrastructure room: LM TEK renders with animated light on the coolant lines, the quick disconnects and the power LED. Brand colours per room (navy, Egzakta blue, turquoise, gold, KVARK indigo, LM TEK teal). Renders converted to WebP in `assets/img/lmtek/4u8g/` (not for publication until LM TEK clears them). Details: `C:\Users\FilipNikolic\.claude\handbook\handoffs\2026-12-09-egzakta-web-vrata-deep.md`.
- Then (phone fix): scrolling up at the doors no longer gets held back (it made the page feel stuck on phones); rooms and the door animations are fixed to the screen and the page is no longer locked with overflow:hidden on <html> (phone browsers jump to the top when that happens). To retest on a real phone.
- Then: Infrastructure room shows one render in front (coolant lights); the LM TEK badge render is the room's far wall, the deeper door beside it. Far doors in every room now stand on the floor (they hung from the top of the wall).
- WAITING for Filip's opinion on the concept.

## New pages (2026-12-09)
- `en/insights/index.html` (13 English articles from egzakta.com with their pictures, newest as the lead, plus the 6 latest AI Weekly items; all link to egzakta.com until article pages exist), `en/careers/index.html` (egzakta.com join-us copy, real office photos, CV by e-mail), `en/trust/certifications/index.html` (12 ISO certificates with badges, numbers and PDFs from the Lovable relaunch). Added to `BUILT` in main.js, so the menu, footer and About links to them now work. CSS block at the end of `pages.css`.
- Checked at 1440/1024/768/390: no errors, no sideways scroll, no broken images. Details: `C:\Users\FilipNikolic\.claude\handbook\handoffs\2026-12-09-egzakta-web-pages.md`.
- Open: confirm `hr@egzakta.rs` (only Lovable states it); Lovable's two careers photos are AI-generated and are not used.

## KVARK demo video (2026-12-10)
- KVARK page, new section after "How it works": "Lead generation on the KVARK platform", six steps (lead list, company profile, AML check, first email, offer in the bank's template, email with the offer), each with a silent looping clip cut from Filip's `kvark-bank-sales-demo-v11` video (Serbian UI, fictional data, noted on the page). Clips in `assets/video/kvark/` (about 8.4 MB, one loads at a time, only when the section is near the screen). Click or arrow keys change the step; Pause stops it.
- A tap on the clip or the "Full screen" button opens it full screen (to try on a real phone; headless Chrome cannot do full screen).
- Checked at 1440 and 390: no errors, no sideways scroll. FFmpeg installed for the cutting. Details: `C:\Users\FilipNikolic\.claude\handbook\handoffs\2026-12-10-egzakta-web-kvark-demo.md`.

## Leadership, Clients, Financial institutions (2026-12-10)
- `en/about/leadership/index.html` (9 people with portraits), `en/customers/index.html` (figures, 15 logos, 8 cases), `en/industries/financial-institutions/index.html` (egzakta.com text, AOFI case, products, ways to start, experts, insights). Added to `BUILT`; the Industries page now links to the FI page. Checked at 1440/1024/768/390: no errors, no sideways scroll.
- Filip decided the same day: titles as on Lovable (home page updated too), and AOFI may be named as a case. Details: `C:\Users\FilipNikolic\.claude\handbook\handoffs\2026-12-10-egzakta-web-pages-2.md`.

## AOFI case, eLeasing, Legal & late collection (2026-12-10)
- `en/customers/aofi/index.html` (case study), `en/products/eleasing/index.html` and `en/products/legal-collection/index.html` (EWS product template). Added to `BUILT`; Clients and FI link to the AOFI case; EWS links to all three now work. Checked at 1440/1024/768/390: no errors, no sideways scroll.
- Legal & late collection follows egzakta.com (case and deadline management); Lovable's cost and recovery features are left out. Details: `C:\Users\FilipNikolic\.claude\handbook\handoffs\2026-12-10-egzakta-web-pages-3.md`.

## The 39 remaining linked pages (2026-12-10)
- Products hub and 14 products, 4 consulting subpages, AI Lab hub and 4 pages, 4 industries, 3 offers, AI Weekly / Guides / Reports / Glossary, the two home-page articles, Press, Events. All in `BUILT`. Product breadcrumbs are Home / Products; footer "AI Lab" links to the AI Lab page; inline styles moved into `pages.css`.
- Not built: the other 185 Insights articles (since 2026-12-14 generated, see below), five products listed on the hub without pages, AI Lab innovations (GEPA).
- Details, sources and open questions: `C:\Users\FilipNikolic\.claude\handbook\handoffs\2026-12-10-egzakta-web-pages-4.md`.

## Visual pass: light bands and photos (2026-12-10)
- Every page (60, home included) now has a photo in its first 35% and 1-2 light bands (`.band.lt`); text-only pages got photo strips (`.pstrip`), photo bands (`.pband`) or a photo hero; product heroes stand on a photo (`.p-stage`). Background photos scroll inside their frame (`[data-par]`, main.js), still under reduced motion.
- Core CSS at the end of `style.css`, component overrides at the end of `pages.css`. Photo library: `assets/img/photos/office` (Egzakta's own shoot) and `assets/img/photos/scene` (egzakta.com stock, backgrounds only), listed in `docs/photo-library.md`.
- By eye until Egzakta's design language arrives. Details: `C:\Users\FilipNikolic\.claude\handbook\handoffs\2026-12-10-egzakta-web-visual-pass.md`.

## Photos as part of the night (2026-12-10, replaces the light bands above)
- Light bands removed everywhere (Filip: they look old-fashioned). Photos have no frames or rounded corners: edges dissolve into the background with a cool tint that lifts on hover; window bands run edge to edge with a fixed photo; hero and side photos bleed to the screen edge and drift with scroll; portraits stand in a spotlight (`span.pf`). Primary button contrast fixed (#1f6fd0 end, >= 4.9:1).
- Details: `C:\Users\FilipNikolic\.claude\handbook\handoffs\2026-12-10-egzakta-web-photos-night.md`.

## Page transition into the four layer pages (2026-12-10)
- Any link to Consulting, Solutions, KVARK (AI Lab) or AI Infrastructure plays a short transition: data points assemble the Egzakta logo, a scan line reveals it, and on the new page the logo breaks into points as the page appears. Code: main.js block "Page transition…", CSS `.egz-t` at the end of style.css, an inline script in the four pages' head. Off under reduced motion.
- Details: `C:\Users\FilipNikolic\.claude\handbook\handoffs\2026-12-10-egzakta-web-page-transition.md`.

## Room heroes on the four layer pages (2026-12-11)
- All four layer pages have the room from the doors page as their hero (room.css, room.js), with "In this room" and matching tags on the sections. Consulting and Solutions follow Filip's new section order; AI Lab and AI Infrastructure changed only the hero. Consulting's AI half has small AI pictures on a slightly bluer shade.
- The doors page: centred hero, the E behind it built of cubes; a door opens the layer page (the rooms no longer open on the doors page).
- "~70%" is "70%" everywhere.
- Details and the plan for the rest: `C:\Users\FilipNikolic\.claude\handbook\handoffs\2026-12-11-egzakta-web-room-heroes.md`.

## Egzakta Brand Book 2026 applied (2026-12-11)
- Mark Pro (assets/fonts, with Outfit as the web fallback), brand navy ground, turquoise for labels and figures, flat Egzakta-blue buttons, violet closing call to action with a gold button, 4/10/16 px corners, and the izohipse contour lines (assets/img/izohipse.svg).
- Mark Pro files are "Preview & Print" licensed: do not publish assets/fonts/ until Egzakta has a web licence.
- Details: `C:\Users\FilipNikolic\.claude\handbook\handoffs\2026-12-11-egzakta-web-brand.md`.

## Doors, logos and AI Lab (2026-12-11, later)
- Home pages: no izohipse in the hero, night-sky hero (#020c1c) with a header to match; headline in two lines ("One system." / "From strategy to silicon." at 0.68). The doors-page cube E has twinkling stars and a little glow.
- Doors: Filip's neon outline logos (assets/img/door-logos/, door-logos.css, door-logos.js), no numbers, one colour for all four. The same logos sit in the far door of each layer room.
- Door 03 is labelled "AI Lab" and opens the KVARK page (AI Lab room hero with the KVARK animation and an "All of AI Lab" button). The AI Lab page (en/what-we-do/ai-lab/) is a normal page.
- Photo bands with a section's words centred over them (`.pband.side.center`, style.css; the photo scrolls with the page, darkens toward the middle, evenly on a phone): Infrastructure "Good AI strategy still needs somewhere to run" (hall), Consulting Proof "54 projects in five years" with its bars in a panel (meeting-laptop, the empty strip under the hero is gone), Solutions "What you get" with its list in a panel (two-women-computer, strip under the hero gone), KVARK "Cloud AI works in the demo..." with its 97% (kvark-briefing, strip under the hero gone). Section order unchanged. The lower photo strips (about 70% down each page) are still plain. Backup before this: scratchpad `pass15-backup\`.
- Every photo band (.pband, .pstrip): the photo scrolls behind the words at about 65% of the page's speed (parallax: [data-par] on every pb-frame; main.js sets --py and --pt = DEPTH .35 x (screen + frame height) / 2; style.css sizes and moves the photo by --pt). A gentler 11% drift was not visible enough (Filip's screenshot `Downloads\egzaktasajt.png`).
- No "Book a conversation" button in any hero (18 removed on 18 pages, "with a partner" variants included); it stays in the header, the phone menu and the closing #contact sections. Five heroes had only that button, so their button row is gone.
- Doors page hero: the neon outline E from the doors (.hero-mark, vrata.css) at 50% opacity behind the headline, with a line of light running along its edges like a progress bar (draws round, holds, runs off); the canvas only draws the stars and a soft light (main.js data-e="mark"). Pause stops both.
- The doors-page header has the full logo (E + EGZAKTA, 24px, as on every page), so the big E in the hero is not repeated.
- Rays and glow on the doors-page mark were tried (from behind, then from its lines) and REMOVED at Filip's request: MARK mode has K.rays 0 and K.halo 0 (stars only), the svg keeps a 1px edge shadow; the mark is now about 150px (min(150px,10.6vw,15svh); 96px on a phone). Don't add glow back unless asked.
- Home headers: `body:has(.hero) .nav` is solid #020c1c with no bottom line, measured equal to the doors-page hero.
- The Egzakta mark on the first door (lobby and the Consulting room's far door) is turned 45 degrees to the right, 100px wide, a diamond like the AI Lab and LM TEK marks (door-logos.css).
- Then 25% smaller again (min(180px,12.75vw,18svh); 112px on a phone) and with rays behind it, as behind the E on index.html: main.js MARK mode draws the light behind the mark and uses the mark's on-screen shape (svg getBoundingClientRect, follows its turn) as the shadow the rays come round (K.rays .5, source radius .78 x eSize).
- The doors-page mark sits ABOVE the headline (behind it, it ran into the words): half its earlier size (min(240px,17vw,24svh); 150px on a phone), full strength, 1.2 px lines; it turns slowly in depth (hm-sway, 11 s), leans toward the mouse (main.js sets --rx/--ry) and keeps the progress line; the soft light sits behind it. `.hero-c` has less padding and no phone top padding, so the whole hero fits the first screen at 1440x900, 1024x768, 768x1024 and 390x844. Old files: scratchpad `*-before-mark-move.*`.
- About: the header video behind the hero, as on egzakta.com (`assets/video/about/egzakta-header.mp4`, 874 KB, from the no-text version in `Downloads\video za egz sajt.zip`, re-encoded without sound; poster `egzakta-header-poster.webp`). `.vhero` in pages.css, playback in main.js (`[data-hero-video]`: plays only on screen, Pause button, poster under reduced motion).
- No izohipse anywhere (rooms too; assets/img/izohipse.svg is now unused). Pointing at "In this room" lights only the far door's logo; the door no longer opens or glows.
- Back from a page a door opened plays the way in backwards on the doors page and the door swings shut (vrata.js `leave()`, sessionStorage `egz-door`, head script `html.door-back`).
- Tags above headings have no numbers. Greenish tones are Egzakta turquoise #31c4bf. KVARK "What you get": Draft, Agents, Context, Audit in one row; "up to 86%" smaller with larger words.

## Ask Egzakta, version 1: site search (2026-12-11)
- Filip chose version 1 now (local search of the site's own text, no AI, no network) and version 3 later (KVARK writes the answer). Version 3 is NOT built.
- `tools/ask-index.mjs` reads the 60 pages (not prototypes/, *-v1.html, index-vrata.html) and writes `assets/js/ask-index.js` (`window.ASK_INDEX`: pages, ~1,770 text passages with their h2, 9 people from the `.person` cards). A .js file, not JSON, so it loads from disk. **After changing page text run `node tools/ask-index.mjs`.**
- `assets/js/ask.js` (`window.EgzaktaAsk`): Serbian and English, with or without diacritics; a small Serbian-to-site-words list (posao, praksa, zaposlenje -> Careers and Contact; kancelarija, adresa -> offices; cena, telefon, godine...); BM25 ranking. Answers in English from the site's own sentences with links to their pages; one of the 6 prewritten answers when the question is one of them ("kvark" alone gives the KVARK one). A fact the site does not give (age, phone, email, price, date) is said plainly first, then what the site says ("The site does not say how old Marko Marković is. What it says about...": role from Leadership). Nothing found: says so, offers the 6 questions and Contact. It never guesses about people.
- Jumps while typing: the pages that fit the words ("kvark" -> KVARK page first; "internship", "posao", "zaposlenje" -> Careers, Contact; "markovic" -> Leadership; "certifikati" -> Certifications). With nothing typed, the old fixed jumps.
- main.js console: loads ask-index.js and ask.js the first time the console opens (from `ROOT`, which now sits with the console and is shared with the menu code); until then it works as before. `show()` streams any answer, `ask()` calls the search.
- Tests: `node tools/ask-test.mjs` (29 checks, all pass). Browser from disk on index.html, en/about/ and en/what-we-do/ai-lab/sparkle/: no page errors, every answer and jump link resolves, clicking the "kvark" jump lands on the KVARK page. 60-page check at 4 sizes: no errors, no 4xx, no sideways scroll; only the 5 known unbuilt product links. Plan: `~/.claude/handbook/plans/2026-12-11-ask-egzakta-site-search.md`.

## Portraits: plain photos (2026-12-11)
- Filip: no glow around the heads. The portrait spotlight is gone: `.pf` in style.css and `.apply .ph` in pages.css now show the photo as it is, full colour, 16px corners, thin border, no bottom fade. Leadership names got their 18px gap back above 600px wide. Wrappers in the HTML unchanged. Handbook: `handoffs/2026-12-11-egzakta-web-portraits-plain.md`.

## Insights articles from egzakta.com (2026-12-14)
- `tools/insights-gen.mjs` builds `en/insights/<slug>/` for every English post on egzakta.com/en/press-media: 143 generated + the 2 hand-made articles = 145. Text, author, date and cover as published (em dashes as hyphens). Skipped: 4 posts empty on egzakta.com, 5 written in Serbian in the English list (for `sr/`), 1 duplicate merged.
- Article paths go into BUILT in main.js between `/*ins:start*/` and `/*ins:end*/`; egzakta.com article links on other pages (35 on 12 pages) now open the local page. Ask index keeps only title + description of generated articles (350 KB, tests 29/29).
- New posts later: `node tools/insights-gen.mjs --refresh`, then `node tools/ask-index.mjs`. Do not edit generated pages by hand.
- "All articles" on the Insights hub (Filip's OK, same day): years with counts, then every article by year (sticky year, rows: month, title, author), written by the generator between `<!--ins-all:start-->` and `<!--ins-all:end-->`; "Latest articles" button jumps there. The 12 "Latest articles" cards are still hand-written. AI Weekly issue pages not generated.
- Details: `C:\Users\FilipNikolic\.claude\handbook\handoffs\2026-12-14-egzakta-web-insights-generator.md`.

## Every sitemap page + Lovable text (2026-12-14, evening)
- Filip's new source rule: what Lovable says is ADDED (egzakta.com text stays; Lovable wins on contradicting facts). CLAUDE.md and docs/product-pages.md updated.
- Every English sitemap page now exists (353 pages) except 4 posts egzakta.com publishes in Serbian. Built by 8 parallel groups: products, offers hub, What we do, GEPA, Middle East, FAQ; 14 consulting subpages; 7 industries + 7 cases; 32 people + Facts, Group, Enablers; trust, legal, events; 21 reports, 5 guides, AI statistics, EU AI Act checklist; 11 tool pages (5 run in the browser on Lovable's logic, 6 text only). Lovable text added on ~40 existing pages.
- Generator: article slugs follow the sitemap; 23 AI Weekly issue pages (en/insights/ai-weekly/<end date>); Insights hub has Lovable's Guides, Reports, Who writes here, Five themes, Resources.
- Footer on all pages: Leadership, Clients, Press in Company; legal links row. Group CSS merged into pages.css; tool CSS in assets/css/tools.css, tool JS in assets/js/tools/.
- Many content questions for Filip (ISO 27701/22301 status, legal texts, stock photos in case heroes, former colleagues, figures to confirm): full list in `C:\Users\FilipNikolic\.claude\handbook\handoffs\2026-12-14-egzakta-web-page-wave.md`.
- Pushed by Filip on 14 Dec (commit "14.12.", GitHub Pages built OK). Sent to the owners as a working version, both home pages linked.

## Home page server render (2026-12-15)
- The white workstation photo in the 04 AI Infrastructure scene is replaced by LM TEK's top-down 4U8GPU10KW render (Filip's file "4U8G Top down 1 - FINAL V1.png"). Cut out with a transparent background (body rectangle plus the black handles and knob) to `assets/img/lmtek/4u8g/top-down-cut.webp`, 1600 x 914, 103 KB.
- `rack()` in `assets/js/home-scenes.js`: new pieces (radiator and fans, motherboard, GPUs, power supply, drive bay, drive cage, manifold, liquid loop), then the whole render closes over them (`.whole`, was `.armour`); mouse-reactive parts are rectangles in render pixels; caption "4U8GPU10KW liquid-cooled AI server". The glow (`.pool`) now sits inside `.ws`, behind the render. Below 900px the server is 80% wide so the finale (scaled 16%) stays on screen.
- Checked in headless Chrome at 1440 and 390 (build stages, finale, hover) and index.html at 4 widths: 0 errors, no sideways scroll. `assets/img/workstation-cut.webp` is no longer used (kept).

## Open for Filip
- Mark Pro font files are in the PUBLIC repo with a Preview & Print licence: web licence or remove (Outfit fallback).
- How to share with colleagues: ZIP, office LAN server, or online (Vercel/Netlify).
- Contact form backend (now mailto to office@egzakta.com).
- ISO count (Lovable shows 10 and 12; site uses 12).
- LM TEK photo permission before launch.
- Serbian home page (`sr/`), not started.

## Rules
- Git and live site (Filip, 2026-12-11): this folder is a git repo, pushed with GitHub Desktop to the PUBLIC repo `ficaecoboost/egzakta-web`, with GitHub Pages on (branch main, root, `.nojekyll`). Live: https://ficaecoboost.github.io/egzakta-web/ . Every Push origin updates the live site in 1-2 minutes. Everything in the repo is public, `assets/img/lmtek/`, `prototypes/` and these notes included (Filip chose this, like his other sites).
- No em dashes; plain hyphen.
- Shared parts (menu, footer, console) are copied into each page: change all pages together.
- Server prototypes are parked.
