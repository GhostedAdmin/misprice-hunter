# SEO GUIDE DRAFT 2 — ready to become a page

## Deploy as

- New file: `app/guides/how-to-find-mispriced-sports-cards/page.tsx`
  (server component using `GuideShell`, `H2`, `Callout` from `../guide-components`)
- Add to `GUIDE_META` in `app/guides/guide-components.tsx`:
  slug `how-to-find-mispriced-sports-cards`, title + excerpt below.
- Add its slug to `seo/app-sitemap.ts` — already included. If this guide is
  NOT deployed, delete its line from the sitemap file before shipping.
- Canonical: `/guides/how-to-find-mispriced-sports-cards`

## Metadata

- **Title:** `How to Find Mispriced Sports Cards (Jordan, Brady, Mahomes & More) | Misprice Hunter`
- **Description:** `Mispriced sports cards hide behind misspelled names — Micheal Jordan, Leborn James, Tom Braddy. How to hunt the typo, check sold comps, and avoid overpaying.`
- **Target terms (honest matches only):** mispriced sports cards, misspelled sports card auctions, Micheal Jordan card, Leborn James card, sports card deals eBay, underpriced sports cards.

## GuideShell props

- **kicker:** `TYPO HUNTING · SPORTS`
- **title:** `How to Find Mispriced Sports Cards`
- **lede:** `Sports card sellers misspell names constantly — "Micheal Jordan," "Leborn James," "Tom Braddy." Those listings draw a fraction of the searches and a fraction of the bids. Here's how to hunt them, and the three checks that stop you from overpaying.`

---

## Body (H2 sections — paste inside GuideShell)

### Why sports cards get mispriced

Same mechanism as Pokémon, bigger names. eBay search matches listing titles,
so a "Micheal Jordan" rookie listing never appears when buyers search
"Michael Jordan." The auction runs quiet. And because sports cards carry
bigger price tags and bigger condition sensitivity, a quiet auction on a
real card is where the gap between asking price and market value shows up.

Misprice Hunter tracks 20 sports terms and their common misspellings — the
names below are the ones that come up most:

- **Michael Jordan →** Micheal Jordan, Michael Jorden, Michel Jordan
- **LeBron James →** Lebron James, Leborn James, Lebran James
- **Kobe Bryant →** Koby Bryant, Kobe Bryent, Kobi Bryant
- **Stephen Curry →** Stephan Curry, Steven Curry, Steph Curry
- **Tom Brady →** Tom Braddy, Tom Bradey, Tom Braidy
- **Patrick Mahomes →** Patrick Mahoms, Pat Mahomes, Patrick Mahomees
- **Luka Doncic →** Luka Donic, Luka Doncik, Luca Doncic
- **Victor Wembanyama →** Wembenyama, Victor Wembanyana, Wembanyana
- **Shohei Ohtani →** Shohei Otani, Shohi Ohtani, Shohei Ohtanii
- **Caitlin Clark →** Caitlyn Clark, Kaitlin Clark, Caitlin Clarke

The full list — 38 search terms, 106 misspellings across sports and Pokémon —
lives in the [typo dictionary](/word-list), where every entry has a one-tap
hunt button.

### Hunt the typo, then run the three checks

Finding a misspelled listing is step one. The three checks below decide
whether it is actually a deal. They take about 90 seconds combined.

**1. Sold comps, not asking prices.** A seller's asking price is a wish. On
eBay, filter to Sold Items and look at what the correctly-spelled version of
the same card, in the same grade and variant, actually closed for. Compare
the misspelled listing against those closes — not against other active
listings.

**2. Population and print run.** A card with a pop over 500 is not "RARE"
no matter what the title says. Check the grading population and, for modern
cards, the print run. High-pop modern base cards have a ceiling no typo can
fix.

**3. Condition and authenticity.** Zoom every photo. Typos correlate with
rushed listings, and rushed listings correlate with undisclosed whitening,
scratches, and off-centering. For graded cards, verify the cert number with
the grader. For raw cards, assume the photos are hiding something until they
prove otherwise.

If a listing fails any one of these, it is not a deal — it is a lesson with
a price tag.

### Auctions vs. Buy It Now

Misspelled auctions and misspelled Buy It Now listings play differently:

- **Auctions ending soon** are where the quiet-bid effect is strongest —
  fewer watchers, fewer last-minute bids. Sort by ending soonest and set
  your max before the adrenaline hits.
- **Buy It Now** listings reward speed. A fresh misspelled BIN at a real
  discount disappears fast, so check newly listed and decide quickly — but
  still run the three checks first.
- **Best Offer** listings let you anchor low with the comps in hand. Offer
  the sold-comp number minus your margin, and be ready to walk.

The hunt buttons on Misprice Hunter run each misspelling as a search across
eBay (ending soonest, newly listed, cheapest Buy It Now), TCGplayer, Mercari,
Facebook Marketplace, and Whatnot. They are manual marketplace searches —
no API key, no account — and the price shown next to each card is a
market-price guide for comparison, not a live eBay listing.

### Red flags that scream "walk away"

- "RARE" in the title on a card with a pop over 500.
- Stock photos instead of the actual card.
- "Investment grade" on an ungraded base card.
- A Buy It Now price far above the last three sold listings.
- Shill-bidding patterns: the same bidder retracting, or private-feedback
  bidders running the price up.
- A title that is a word salad of misspellings — intentional keyword spam,
  not an honest typo.

Any one of these: verify twice or walk.

### The honest math

A mispriced find is only a profit after fees, shipping, and grading (if you
grade). Work backward from the sold comp: subtract marketplace fees,
shipping both ways, and any grading cost, then decide your max bid. If the
numbers only work when everything goes perfectly, they don't work.

Misprice Hunter never claims a deal is verified. Market prices are a guide,
not a guarantee — always check the seller, the photos, and the description
before you bid.

### Callout

- **Title:** `The 90-second rule`
- **Body:** `Sold comps, pop/print run, photos. If a misspelled listing survives all three and the math works after fees, bid your max and walk away. If it fails one, close the tab — there will be another typo tomorrow.`

---

## Internal links to include

- [typo dictionary](/word-list) — full misspelling list with hunt buttons
- [How typo arbitrage works](/how-it-works) — the 4-step playbook
- [How to Tell If a Sports Card Is Overpriced Before You Buy](/guides/sports-card-overpriced-check) — the deeper overpriced-check guide (existing)
- [The Beginner's Guide to Flipping Trading Cards for Profit](/guides/flipping-trading-cards-beginners) — sourcing, grading, and fee math (existing)

## Honesty notes (for the deployer)

- No specific prices, discounts, or "you will save X%" claims anywhere in
  this draft — all savings language is conditional.
- The draft says hunt buttons are manual searches and prices are comparison
  guides. Do not reword this into live-eBay-scanning language.
- Misspelling lists are copied verbatim from the live /word-list page.
- "Pop over 500" and the red-flag list are drawn from the existing
  overpriced-check guide on the same site — consistent, not invented.
