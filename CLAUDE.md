# Seniors of NY, working notes (read before every change)

Seniors of NY (seniorsofny.com) is an independent guide for New York State residents 60+ and the adult children and spouses who help them. It runs on the same static engine as Seniors of NJ (github.com/areznik17/seniorsofnj); treat NJ as the gold standard for quality and copy how it works.

Live site is published by Netlify from the `site/` folder on every push to `main`. No build runs on Netlify.

## How to make a change
1. Edit the source in `src/`: `index.html` holds all design, page templates, the benefits checker and calculators; `content/*.json` holds guides (benefits, health, caregiving, living, home, todo, local), `counties.json` (all 62 counties; NYC boroughs use slugs bronx, brooklyn, manhattan, queens, staten-island), `extras.json` (key dates, steps, checklists, glossary, season, phone directory, spotlight) and `nymap.json` (county map); `img/` holds photos (`img/sm/` are 640px copies).
2. Writing and checking: `src/content/STYLE.md` is the writer brief, `src/content/FACTCHECK.md` the fact-checker brief. Every page goes through a writer, then a separate independent fact-checker who re-opens the sources. Nothing ships on the writer's word.
3. Merge with the gate script `scripts/merge.py` (`--counties` and `--extras` modes; county data still awaiting fact-check lives in `data/pending/`, brief in `src/content/COUNTY_BRIEF.md`): it blocks em/en dashes, banned words, duplicate slugs, links to missing pages, missing fields and guides not marked `checked` by a fact-checker.
4. Run `scripts/build.sh` to regenerate `site/` (pre-renders every page with Playwright, writes sitemap.xml, robots.txt, llms.txt, 404.html, favicons and a 1200x630 share card per page). Google Analytics (G-G5S1BW8GKW, shared with the owner's other content sites) is included by default; set `GA_ID` to override.
5. Crawl for broken internal links and check every sitemap page at 360px and 390px for sideways scroll (`scripts/check.js`). Then commit `src/` and `site/` and push to `main`, one push per batch.

## Owner's rules (non-negotiable)
- 100% accuracy. Every figure, phone number, date, income limit, address and rule comes from an official source opened that day (ny.gov, aging.ny.gov, health.ny.gov, otda.ny.gov, tax.ny.gov, dfs.ny.gov, nyc.gov, county .gov, nycourts.gov, ssa.gov, medicare.gov, cms.gov). If it can't be verified, leave it out. Every guide lists sources and an updated date.
- Depth: guides of 1,400 to 2,400 words, question-style H2s, the answer in the first two sentences, fact tables, a steps block, 5 key facts, 6 FAQs (at least two phrased the way an adult child searches, with a NY place), FAQ and Article schema, internal links.
- Voice: plain, warm, human, short sentences. No em or en dashes anywhere. No "elderly" (say older adults). No hype, no "Whether you're", no "navigate", no colon reveals, no "not X, it's Y". No invented people, quotes, stats or reviews.
- Listings (nursing homes, hospice, home care, adult day, senior centers, funeral homes): every place confirmed on an official source (CMS Care Compare, NY DOH, NYSOFA, county or NYC sites) AND on its own website, with the phone from its own site. No rankings, no "best". Say it is not an endorsement. Never name private individuals.
- Mobile: nothing may ever scroll sideways. Tables stack into cards on phones, filter buttons wrap.
- SEO: every page has its own share card, a title under 65 characters, a description of 130 to 160 characters, a canonical tag, and is in the sitemap and llms.txt. No broken internal links.
- Email signup (owner, Dec 19 2026): one small signup in the footer of every page ("Get updates" button, "No spam. Unsubscribe anytime."; never "join" or "weekly"). Posts to Netlify Forms (form "newsletter") and netlify/functions/subscribe.mjs, which adds the reader to the shared Resend account with source_site="Seniors of NY". Needs CONTENT_RESEND_API_KEY in Netlify env: the separate content-sites Resend account, never the Home Happenings one (owner, Dec 19 2026). Without it the function skips Resend and Netlify Forms keeps the signup. No welcome email until seniorsofny.com is verified there. No contact form, never ask readers for corrections.
- AI search: robots.txt explicitly allows every AI crawler (GPTBot, ClaudeBot, PerplexityBot, Google-Extended and others). Owner allows this on all his sites. Keep llms.txt and llms-full.txt current.
- Images: square or horizontal crops only, real photos.

## Home Happenings (owner's rule)
- Seniors of NY and Home Happenings have the same owner. Home Happenings only serves New Jersey, so NOTHING about Home Happenings appears on Seniors of NY: no ads, no mentions, no links. The header button and footer links were removed from this template.
- `HH_LIVE=false` and `HH_COUNTIES=[]` in `src/index.html` stay that way. If Home Happenings ever expands to New York and the owner says so, it may show only as a clearly labeled paid ad with "Paid ad. Home Happenings and Seniors of NY have the same owner." (HH_DISC) and rel="sponsored", never in guide text.
- Do not cover in-home lessons, hobbies, activities or companionship visits as a service category.
- Connections Care Management (caremanagementconnect.net, serves northern NJ and Rockland County, NY) IS listed at the owner's request (Nov 25 2026): first on Find care help (featured:true is only a sort key, no Featured tag) and in the care help block on the Rockland County page and Rockland town pages. Never in guide text. Data in src/content/pros.json.
- Footer "Our family of sites" (cards above the fine print): Seniors of NJ, The Sandwichers, Lawyer Kingdom, nothing else. Home Happenings is linked (as labeled ads) only once it expands to New York, which the owner says is a while off. Seniors of NJ is linked (owner, Nov 25 2026) from the home page, the nyc and hudson-valley region pages and the county pages near NJ (NJNEAR in index.html: rockland, orange, westchester, putnam, bronx, manhattan, brooklyn, queens, staten-island) via njBox(). In guide text, link it only where it truly helps a family split across both states.

## Page plan (mirror NJ, adapted to New York)
Region pages (/region/<id>/) group counties: nyc, long-island, hudson-valley, capital, north-country, mohawk-valley, central, southern-tier, finger-lakes, western. County pages also render optional services, howto and faq fields.
Hubs: Benefits, Health, Caregiving, Housing & Legal, Living Well, Things to Do; plus Find care help, Tools, Key dates, Glossary, Directory, Spanish (Chinese and Russian pending owner's answer).
Build in waves, biggest search demand first. Local pages: county pages for all 62 counties, then per-county senior centers, nursing homes (CMS stars), hospice, home care, adult day, assisted living and memory care, funeral homes and caring-for-an-aging-parent guides where enough verified listings exist. Start with the five boroughs, Nassau, Suffolk, Westchester, Rockland, Erie, Monroe, Onondaga, Albany. Town and neighborhood pages after. County guide slugs end in `-<county-slug>-county-ny` (boroughs: `-<borough>-ny`) so county pages pick them up.

## Scale plan (owner, Nov 25 2026): thousands of pages, NJ-near first
- Area within about 45 minutes of NJ comes first: Rockland, Orange, Westchester, Putnam, Staten Island, Manhattan, Bronx, Brooklyn, Queens, then Sullivan, Dutchess, Nassau.
- Every licensed facility from the state list (health.data.ny.gov vn5v-hh5r: LHCSA, CHHA, hospice, nursing home, adult home, enriched housing, adult day health; LHCSA counties served from jvse-94nn; CMS stars for nursing homes and home health) gets a profile page with license data and a link to its NYS Health Profiles page. Owner approved listing straight from the official list; a "confirmed on its own site" mark is added as each is checked. No rankings, not an endorsement.
- County x category pages (/county/<slug>/home-care/, nursing-homes, hospice, assisted-living, adult-day, care-managers) and town/neighborhood pages (towns.json) for NJ-near counties, built from the same data plus checked town senior programs.
- Care managers: no NY license exists, so list practices confirmed on their own site that show a credential (LCSW, RN, NPWA, Aging Life Care member). Practice names only, never individuals.

## Pennsylvania (owner, Nov 26 2026)
A separate Pennsylvania site is planned. Seniors of NY carries only a couple of cross-border pages that can also rank for PA near NJ (tri-state-port-jervis-ny, moving-parent-ny-pa). Don't build PA-only content here.

## Keyword map (owner, Nov 26 2026): own every elder care search in every part of NY
For each county, in this order (NJ-near first: Rockland, Westchester, Orange, Putnam, the five boroughs, Nassau, Suffolk, Sullivan, Dutchess; then Albany, Erie, Monroe, Onondaga and the rest):
1. County page with services, how-to and FAQ (done for 6).
2. elder-care-<county>-county-ny, senior-transportation-<county>-county-ny, senior-exemption-<county>-county-ny guides (done for Rockland, Westchester, Orange; exemption also Putnam).
3. Care listing pages from the state data: /county/<slug>/home-care/, home-health, hospice, nursing-homes, adult-homes, adult-day (waiting on the data download).
4. Find care help listings: care managers, social work agencies, senior move managers, placement advisors, by county. Practice and agency names only, confirmed on their own sites.
5. Town and neighborhood pages with senior center, transport, library and care help.
Every page follows STYLE.md "Lead the search results": one thing the top results don't have, real local figures, no AI phrasing. Never publish a thin page just to fill a slot.

## Care data download (run in a session whose network allows health.data.ny.gov, profiles.health.ny.gov, data.cms.gov)
1. `python3 scripts/fetch_facilities.py` downloads the official lists into data/raw/ (refused host: stop and report it, never route around).
2. `python3 scripts/make_facilities.py` builds src/content/facilities.json (care pages: /care/<slug>/, /county/<slug>/<category>/, /care/).
3. Build, check (check.js), commit data/raw/*.json, src/content/facilities.json and site/, push. Send the owner the top 10 care URLs near NJ to index.
Refresh monthly in the weekly upkeep task (first Monday): re-run both scripts so closures and new licenses show.

## After each wave
Give the owner up to 10 URLs a day to index by hand in Search Console, most important first. IndexNow (`.github/workflows/indexnow.yml`, key file `src/<key>.txt`) pings Bing on every push.

## Time-sensitive updates (weekly scheduled task)
- Spotlight on the home page comes from `spotlight` in `extras.json`; the first item whose `until` hasn't passed is shown. Keep at least two future items.
- Watch: EPIC income limits and rules, STAR and Enhanced STAR income limits and deadlines, SCHE/DHE and SCRIE/DRIE limits and the March 15 NYC deadline, HEAP season open and close dates and benefit amounts, Medicare Part B/D figures (CMS mid November), Social Security and SSI/SSP figures (October), NY estate tax exclusion (January), NY Paid Family Leave rates (January), CDPAP fiscal intermediary news, county Office for the Aging program changes.
- Update every page that uses a changed figure and its `updated` date; cite the official source. Validate, rebuild, check, push.

## Scheduled tasks (approved by the owner Nov 25 2026)
- Seniors of NY weekly upkeep: Mondays, refreshes figures and dates, publishes.
- Seniors of NY new pages: Tue/Thu/Sat, one batch of 6 to 10 fact-checked pages, priority on places near Essex and Bergen County NJ (Rockland, Westchester, Orange, Bronx, Manhattan, Staten Island), then everything else. Publishes and sends the owner up to 10 URLs to index.
- Google Search Console: domain property seniorsofny.com verified by DNS TXT in Squarespace; the meta tag is also in scripts/build.sh. Submit https://seniorsofny.com/sitemap.xml once the domain is attached in Netlify (project seniorsofny).

## Talk to Remember card (owner, Dec 31 2026)
- Talk to Remember (talktoremember.com, same owner) shows as ONE small card on about half the pages (ttrH(p1/p2) % 2 === 0 in src/index.html, ttrPlace after render). Guides: placed before the FAQ; county, town and other pages: before Nearby or Sources. Hubs and pages without those anchors show none.
- Never on About, Spanish, search, tools, checker, glossary, or the sensitive slugs in TTR_SKIP (elder abuse, scams, death, funeral, hospice, palliative, probate, estate tax and the after-a-death series). Add new death or abuse guides to TTR_SKIP.
- Copy only from talktoremember.com as checked Dec 31 2026 (private voice journal, about a minute a day, 14 days free, no card needed). Links rel="sponsored noopener", utm_source=seniorsofny&utm_medium=display&utm_campaign=sony_ads. Never in guide text. Home Happenings rules above are unchanged.
- AI Growth Room card (owner, Dec 31 2026): agrCard replaces the Talk to Remember card only on pages written for business owners and managers (AGR_PAGES). Copy from theaigrowthroom.com as checked Dec 31 2026. Never in footers or partner lists.
- Care help boxes: guides in CHM (src/index.html) show up to 6 checked listings from pros.json (care managers, home care agencies or adult day), Connections first where it applies, NJ-near counties next, rotated by slug so pages differ. Not an endorsement line stays.

## One unique photo per guide (owner, Dec 31 2026)
- Every guide has its own photo. No two guides on a site share one, and Seniors of NJ and Seniors of NY never share one either. Data: src/content/photos.json, slug -> {id, alt}. id is a free Unsplash photo id (never Unsplash+, never AI images).
- Adding a guide means adding its photo: pick a relevant landscape photo on unsplash.com (license=free), check it by eye, write a plain alt text that says what is in the picture (no dashes, no "elderly", name a place only if it is certain; Spanish guides get Spanish alt text). scripts/build.sh stops if a guide has no photo or a photo repeats (scripts/photos.js).
- Photos are served from our own domain at /photo/<slug>.jpg (plus -sm, -card, -wide, -sq) by Netlify rewrites written to site/_redirects at build time. Image sitemap entries, Article schema image and crop=faces (no cut-off heads) come from the same file. Keep the `photo` field in each guide too: it is the fallback picture and the share card picture.
- No browser in the session? Take the closest topic from data/photo-reserve.json (free Unsplash photos already looked over by eye, split so the two sites never overlap), move it into photos.json and delete it from the reserve. Keep its alt text to what the topic says. Refill the reserve when it runs low.
