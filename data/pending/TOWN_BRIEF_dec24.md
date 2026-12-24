# Town/neighborhood page brief (Seniors of NY, Dec 24 2026)

Repo: /home/claude/seniorsofny. Read CLAUDE.md, src/content/STYLE.md and src/content/FACTCHECK.md first. Their rules apply (100% accuracy from official sources opened TODAY, no em or en dashes anywhere, no "elderly", no "navigate", no "Whether you're", no colon reveals, no hype, no rankings or "best", never name private individuals, nothing about Home Happenings or Connections Care Management).

Schema: one JSON array of town objects, same keys as entries in src/content/towns.json. Copy the shape of the "tremont-bronx-ny" entry exactly:
slug, name, county (borough slug: bronx, brooklyn, manhattan, queens, staten-island), countyName ("The Bronx (Bronx County)", "Brooklyn (Kings County)", "Manhattan (New York County)", "Queens (Queens County)" - check the exact countyName strings already used in src/content/towns.json and counties.json and match them), intro (2 sentences, specific), seniorCenter {name,address,phone,url,notes}, transport {name,phone,url,notes}, library {name,address,phone,url,notes}, more [{name,phone,url,note}], optional places [{name,note}] (1 to 3 easy outings: a park, a garden, a waterfront walk, with verified hours/fees), sources [[title,url]], updated "2026-12-24". The writer does NOT set "checked".

Each page MUST have a senior center (an NYC Aging-funded older adult center or NORC program located IN that neighborhood) and a library branch IN that neighborhood that are NOT already used by any page in src/content/towns.json (check with python: names in seniorCenter and library of every entry). If you cannot find a distinct verified center AND library for a neighborhood, say so in your report and skip it; never ship a thin page.

Listings rule: every center must be confirmed on an official source (NYC Aging older adult center list or directory pages on nyc.gov, e.g. the NYC Aging "Find a center" data, Farmers Market Nutrition Program site lists on nyc.gov, or the borough's NYC Aging contractor list) AND on the operating nonprofit's own website, with the phone from its own site. Library facts from nypl.org (Bronx, Manhattan, Staten Island), bklynlibrary.org (Brooklyn), queenslibrary.org (Queens). Don't state fixed library hours; say "check the branch page for this week's hours" unless verified.

Transport: Access-A-Ride (copy the verified text from tremont-bronx-ny; it was fact-checked Dec 22). "more": NY Connects for that borough (the borough's own NY Connects provider and phone, verified on nyc.gov/site/dfta/services/ny-connects.page or the provider's site), Aging Connect 212-244-6469, HIICAP, DSS OneNumber 718-557-1399 (these three can copy tremont's verified text). You may add one more verified local item (a NORC, a case management agency for that community district, a senior legal service) if it is confirmed on nyc.gov and on its own site.

Intro: real, checkable local detail (street, landmark, what the center offers). No invented stats. No filler.

Network note: in this scheduled session, WebFetch generally only opens URLs that a WebSearch returned first, so WebSearch for each page before fetching it. If an official site is refused, note it and do not route around it. Budget: about 60 fetches for your pages total; be efficient.

Write your output to the path you were given, validate with python3 -c "import json;json.load(open(path))", grep for em/en dashes (—, –). Reply with: per page, the center, library, every source URL used for each fact, what top search results lack that this page adds, and anything you skipped and why.
