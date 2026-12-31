# Misprice Hunter — SEO Audit + Ready-to-Deploy Fixes

**Site:** https://misprice-hunter.vercel.app/ · **Repo:** `~/workspace/misprice-hunter`
**Audit date:** 2026-10-18 · **Status: READ-ONLY audit. Nothing committed, pushed, or deployed. No live files changed** — except one NEW file: `public/og-image.png` (the OG share image the metadata patch references; it only takes effect when the metadata patch ships).

## 1. Live SEO state (verified this session)

| Check | Homepage `/` | `/word-list` (typo-finds page) | `/how-it-works` | `/guides` + 4 guide pages | `/links` |
|---|---|---|---|---|---|
| `<title>` | `Misprice Hunter — typo'd card auctions worth a look` | SAME title (duplicate) | SAME title (duplicate) | Unique, keyword-rich titles ✓ | Unique title ✓ |
| Meta description | Present, generic | SAME as home (duplicate) | SAME as home (duplicate) | Unique ✓ | Unique ✓ |
| OG / Twitter tags | **NONE** | NONE | NONE | NONE | NONE |
| Canonical | NONE | NONE | NONE | NONE | NONE |
| JSON-LD | NONE | NONE | NONE | NONE | NONE |
| H1 | `Sellers can't spell. You profit.` (brand-y, not keyword-targeted) | `Word list` (weak) | `How typo arbitrage works` ✓ | Keyword-rich ✓ | `BASEMINT VAULT` (fine for link-in-bio) |
| SSR / indexable text | Hero + static copy SSR'd ✓, but deal cards load client-side via `/api/scan` — SSR HTML has ~1 "Charizard" mention | Fully SSR'd ✓ — all 38 terms + 106 misspellings in HTML | Fully SSR'd ✓ | SSR'd ✓ | SSR'd ✓ |
| robots.txt | **404 — missing** | | | | |
| sitemap.xml | **404 — missing** | | | | |

**Other verified facts:**
- Word-list page live copy: "38 search terms, 106 misspellings" — all 38 terms confirmed in the rendered list (18 Pokémon + 20 sports).
- Price feed falls back to labeled sample/demo prices when the live feed hiccups (`app/api/scan/route.ts` — `demo: true` + on-screen "Sample prices" banner). SEO copy in this pack never claims live eBay scanning; hunt buttons are manual marketplace searches.
- No `robots.ts` / `sitemap.ts` / OG image / JSON-LD anywhere in the repo (grep verified).
- `/links` is not in the nav; it is a link-in-bio page. Left indexed with a canonical added.
- Guides are ~1,000–1,150 words each (code-line counts incl. JSX) with per-page metadata already — the strongest SEO asset on the site.

## 2. Gaps found (priority order)

1. **No robots.txt / sitemap.xml** — crawlers get no crawl guidance or URL list. Both 404 live.
2. **No OG/Twitter tags, no OG image** — link shares show a bare title or nothing. No preview image exists.
3. **Duplicate title + description on 3 URLs** (`/`, `/how-it-works`, `/word-list`) — classic duplicate-meta issue; `/word-list` is the site's best keyword page and currently shares the homepage's generic title.
4. **No canonicals anywhere** — no canonical tags on any page.
5. **No structured data** — no JSON-LD on any page.
6. **Homepage deal content is client-rendered** — Google's initial HTML contains almost no card names, so the homepage's keyword footprint is thin despite 24 tracked cards.
7. **Weak H1s** — `/word-list` H1 is "Word list"; homepage H1 carries no search terms.
8. **Only 4 guides** — the two highest-intent terms the site honestly matches ("mispriced Pokémon cards", "mispriced sports cards") have no dedicated page; the existing typo guide targets "underpriced Pokémon cards" instead.

## 3. Fix files in this folder (nothing applied to the app yet)

| File | Deploy to | What it does |
|---|---|---|
| `seo/app-robots.ts` | copy → `app/robots.ts` | Generates `/robots.txt` (allow all, disallow `/api/`, sitemap URL) |
| `seo/app-sitemap.ts` | copy → `app/sitemap.ts` | Generates `/sitemap.xml` — home, word-list, how-it-works, guides index, 6 guide pages (incl. the 2 drafts), links |
| `seo/layout-metadata-patch.md` | paste into `app/layout.tsx` | `metadataBase`, title template `%s \| Misprice Hunter`, keyword title/description, OG + Twitter, canonical `/`, robots, honest WebSite JSON-LD |
| `seo/page-metadata-patches.md` | paste per instructions | Metadata for how-it-works (server comp) + word-list (via NEW `app/word-list/layout.tsx` — do NOT put metadata in the client page), canonicals for guides + links, visible FAQ + matching FAQPage JSON-LD for how-it-works (optional), SSR-friendly "tracked cards" section for homepage (optional, recommended) |
| `seo/guides/mispriced-pokemon-cards-ebay.md` | build → `app/guides/mispriced-pokemon-cards-ebay/page.tsx` + GUIDE_META entry | Full guide draft: title/description/slug, GuideShell props, H2 body, callout, internal links, honesty notes |
| `seo/guides/how-to-find-mispriced-sports-cards.md` | build → `app/guides/how-to-find-mispriced-sports-cards/page.tsx` + GUIDE_META entry | Same structure, sports terms (Jordan, Brady, Mahomes, etc.) |
| `public/og-image.png` | already in tree | 1200×630 OG image (black/gold, "MISPRICE HUNTER / Sellers can't spell. You profit.") referenced by the metadata patch |

**Apply order:** copy `app-robots.ts` + `app-sitemap.ts` → paste layout patch → paste page patches → build the 2 guide pages (or delete their 2 lines from `app-sitemap.ts` if skipping them) → `npm run build` to verify → deploy via the normal flow. After deploy, verify: `/robots.txt` + `/sitemap.xml` return 200, homepage `<head>` shows OG tags, and Google Search Console sitemap submit (see §5).

## 4. What needs Marcel's decision before deploy

1. **Deploy the 2 new guide drafts?** They are written and honest (no invented prices/claims; misspellings copied from live /word-list). If NO, delete their 2 slug lines from `seo/app-sitemap.ts` before shipping or the sitemap will list 404s.
2. **Homepage H1:** left UNCHANGED in this pack ("Sellers can't spell. You profit." is brand voice). A keyword H1 (e.g. "Find mispriced cards hiding behind typos") would help SEO but changes the brand line — Marcel's call. The title tag already carries the keywords either way.
3. **How-it-works FAQ:** the FAQ section + FAQPage JSON-LD are optional. Only ship both together (schema must match visible content).
4. **Google Search Console:** after deploy, someone must submit the sitemap URL in GSC and confirm indexing. Not done by this audit (no account access taken).
5. **`/links` page:** left indexed. If Marcel prefers it unindexed (link-in-bio), add `robots: { index: false, follow: true }` to its metadata instead of the canonical in the patch.

## 5. Not in scope / not done

- No deploys, commits, or live edits. No Supabase/Vercel/API work. No accounts created.
- No live rank tracking or keyword-volume tooling (free tier, no paid SEO tools used). Target terms were chosen from the site's own honest vocabulary (mispriced cards, typo finds, eBay card deals, Charzard, etc.), not from search-volume data.
- No `manifest.json` / PWA icons added — optional, low SEO value.
- The `seo/` folder itself is working-tree proposal files, not app code — it will not affect the build. Keep or delete after applying.
