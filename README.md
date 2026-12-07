# C4 Fitness Yard — website

Multi-page website for **C4 Fitness Yard**, Karachi: *Premium Feel, Affordable Deal*.
Two branches: **Gurumandir** (LG-02, Anaya Mobile Mall) and the **North Chapter** (Plot D-15, Block H, Five Star Chowrangi, North Nazimabad).
Built by [Nexlyr Solutions](https://nexlyr.solutions).

Static HTML/CSS/JS with no build step. Deploys to Vercel as-is (`vercel.json` turns on clean URLs and long caching for fonts and media).

## Pages
| File | What's on it |
| --- | --- |
| `index.html` | Fuse preloader (C4 mark lights up), video hero (wide cut on desktop, vertical cut on phones), the four Cs band, both branches with a "which one is nearer?" finder, **The Yard** (a 3D turf lane you push a sled down while scrolling, one C per yard marker), zones bento, gents/ladies fees, FuelUp café, reels rail, house rules, FAQ |
| `membership.html` | Every package from the official fee posters, add-ons, best-value bundle, **plan builder** (live total, applies the Rs. 1,000 bundle saving itself, suggests it when it fits, sends the plan to WhatsApp), the original posters, FAQ |
| `yard.html` | Each zone with photos/loops (strength, plate-loaded, Attachment Station, cardio, turf, combat corner, desk & supplement bar) and a filterable gallery (Gurumandir / North Chapter / Training / Café / Videos) with lightbox |
| `fuelup.html` | FuelUp Protein Café menu with macros, sort by protein per rupee, and a protein counter (tap + to add items, totals protein/calories/bill, sends the order question to WhatsApp) |
| `visit.html` | Both branches with directions, click-to-load maps, nearest-branch finder, first-visit steps, enquiry form that opens WhatsApp with the enquiry written out |
| `404.html` | "This page skipped the set." |

## Conversion & automation built in
- **Front desk chatbot** on every page: answers fees (gents/ladies), day pass, branches, timings, ladies, café menu, rules, lockers, training, joining — understands Roman Urdu (*fees kitni, kahan hai, timing, larkiyan*). Anything it doesn't know goes to WhatsApp with the question already typed.
- **Every WhatsApp link says where it came from** (page, plan, branch), so the desk knows what the person wants.
- Plan builder, protein counter and enquiry form all hand off to WhatsApp — nothing is stored on the site.
- Mobile quick bar (WhatsApp / Call / Branches), one-time day-pass nudge after real scrolling, nearest-branch finder.
- SEO: unique titles/descriptions, Organization + two HealthClub branches + FAQPage structured data, sitemap, robots, link-preview image per page.

## Where things live
- `js/config.js` — **phone, WhatsApp, email, socials, branch addresses and map links, all fees, the café menu.** Every page, the builder and the chat read from here.
- `css/tokens.css` — colours, fonts, spacing, motion. `css/site.css` — all components.
- `js/site.js` — preloader, page wipe, menu, reveals, videos, nearest branch, builder, protein counter, enquiry, nudge, chat.
- `js/scene-yard.js` — Three.js turf lane + sled (the four Cs).
- `media/video` — MP4 (H.264) clips cut from C4's own reels. `media/img`, `media/poster` — WebP stills from their reels and posters.
- `fonts/` — self-hosted Poppins (italic, matches the logo), Manrope, DM Mono. `js/vendor/` — Three.js, Lenis (no CDNs).

## To confirm with the owner
- [ ] **Timings** (gents and ladies, both branches) — not published anywhere yet, so the site and chat send people to WhatsApp. Add them to `hours` in `js/config.js` when available.
- [ ] WhatsApp number — using `0332-3131569` from the Instagram bio and reels; confirm it's on WhatsApp.
- [ ] Facebook page URL — add to `facebook` in `js/config.js` and it appears in the footer.
- [ ] Fees are the same at both branches (site says so) and ladies train at both branches.
- [ ] Registration / admission fee — reels mention "zero registration fees" / "first 300 clients" offers; left off the site as they may have ended.
- [ ] FuelUp Café shown as inside C4 (seen in the Gurumandir walkthrough) — confirm which branch(es) have it.
- [ ] "100+ strength machines" is credited to the North Chapter (from their reel); "Biggest gym of town" is their own poster line.
- [ ] Domain: canonical tags, sitemap, robots and preview images use `https://c4-fitness-yard.nexlyr.solutions` — change in `sitemap.xml`, `robots.txt` and the page heads if it goes elsewhere.

All facts on the site come from C4's Instagram bio, fee posters, reels and the FuelUp menu board. Nothing invented: no fake member counts, reviews or trainer names.

## Deploy
Import the repo on Vercel (Framework preset: **Other**, no build command, output = root).
