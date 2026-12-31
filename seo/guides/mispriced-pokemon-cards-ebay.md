# SEO GUIDE DRAFT 1 — ready to become a page

## Deploy as

- New file: `app/guides/mispriced-pokemon-cards-ebay/page.tsx`
  (server component using `GuideShell`, `H2`, `Callout` from `../guide-components`)
- Add to `GUIDE_META` in `app/guides/guide-components.tsx`:
  slug `mispriced-pokemon-cards-ebay`, title + excerpt below.
- Add its slug to `seo/app-sitemap.ts` — already included. If this guide is
  NOT deployed, delete its line from the sitemap file before shipping.
- Canonical: `/guides/mispriced-pokemon-cards-ebay`

## Metadata

- **Title:** `How to Find Mispriced Pokémon Cards on eBay (Typo Hunting) | Misprice Hunter`
- **Description:** `Mispriced Pokémon cards hide behind misspelled titles — Charzard, Pikacu, Blastois. How to find them, beat eBay autocorrect, and verify a real deal before you bid.`
- **Target terms (honest matches only):** mispriced Pokémon cards, mispriced Pokemon cards eBay, Charzard, typo hunting Pokémon, underpriced Pokémon cards eBay.

## GuideShell props

- **kicker:** `TYPO HUNTING`
- **title:** `How to Find Mispriced Pokémon Cards on eBay`
- **lede:** `A "mispriced" Pokémon card usually isn't a pricing error — it's a listing most buyers never see. The most common reason: the seller misspelled the card's name, so the auction never shows up in normal search. Here's how to find those listings, and how to tell a real deal from a trap.`

---

## Body (H2 sections — paste inside GuideShell)

### What "mispriced" actually means

A mispriced card is one listed meaningfully below what the correctly-spelled
card sells for — not because the seller is generous, but because the listing
is invisible. eBay search matches listing titles. When a seller lists a
Charizard as a "Charzard," every buyer searching "Charizard" never sees it.
The auction runs in a quiet corner with a fraction of the eyeballs — and a
fraction of the bids.

That is the whole edge. You are not outsmarting the market. You are looking
where the market isn't.

### The misspellings that surface real listings

Misprice Hunter tracks 18 Pokémon terms and their common misspellings. The
ones that come up again and again:

- **Charizard →** Charzard, Charizad, Charazard, Charizardd
- **Pikachu →** Pikacu, Pikatchu, Pikachuu, Pickachu
- **Blastoise →** Blastois, Blastoies, Blastose
- **Venusaur →** Venasaur, Venusar, Venasaure
- **Gengar →** Genger, Genghar, Genngar
- **Mewtwo →** Mewtow, Mewtoo, Meewtwo
- **Umbreon / Espeon / Sylveon →** Umberon, Espean, Sylvean, Silveon
- **Rayquaza →** Raquaza, Rayquasa, Rayquazza
- **Gyarados →** Gyrados, Gyarodas, Gyaradoes
- **Dragonite →** Dragonight, Dragonaite, Dragonitte

The full list — 38 search terms, 106 misspellings across Pokémon and sports —
lives in the [typo dictionary](/word-list), where every entry has a one-tap
hunt button.

### How to hunt: the literal-search rule

eBay tries to help by correcting your spelling. That "help" kills typo
hunting. When you search a misspelling, check that the results actually
contain the typo in the listing title — if eBay quietly corrected you to the
right spelling, you are looking at the same crowded auctions as everyone else.

The reliable workflow:

1. Search the exact misspelling (for example, `Charzard`).
2. Confirm the typo appears in the listing titles on the results page.
3. Sort by ending soonest for auctions about to close, and check newly
   listed for fresh Buy It Now listings.
4. Compare the asking price against the market price for the
   correctly-spelled card before you bid — the gap is your opportunity.

The hunt buttons on Misprice Hunter run that exact misspelling as a search
across eBay (ending soonest, newly listed, cheapest Buy It Now), TCGplayer,
Mercari, Facebook Marketplace, and Whatnot. They are manual marketplace
searches — no API key, no account — and the price shown next to each card is
a market-price guide for comparison, not a live eBay listing.

### Verify before you bid

Typos correlate with rushed listings, and rushed listings correlate with
surprises. Run this checklist on every candidate:

- **Zoom every photo.** Look for whitening, scratches, and off-centering.
  Judge the card, not the title.
- **Read the full description.** Some sellers bury "MP" (moderately played)
  or "for parts" in paragraph three.
- **Check the seller.** Feedback history, how long the account has existed,
  and whether their other listings look legitimate.
- **Confirm the set and variant.** A misspelled title can hide the wrong set,
  a reprint, or a different condition than you assumed.
- **Do the math before the adrenaline hits.** Subtract fees and shipping from
  the market price, set a max bid, and stick to it.

Some "typos" are intentional keyword spam — sellers stuffing misspellings
into titles to catch extra searches. Read every listing. If the title is a
word salad, walk.

### What not to expect

Typo hunting is not free money. Most misspelled listings are correctly
priced for their condition, or the "typo" is spam. Some weeks you will find
nothing worth bidding on. The edge is real but thin: a handful of genuine
finds a month beats a dozen rushed bids on cards with hidden issues.

Misprice Hunter never claims a deal is verified. Market prices are a guide,
not a guarantee — always check the seller, the photos, and the description
before you bid.

### Callout

- **Title:** `The 30-second routine`
- **Body:** `Pick a card. Run its misspellings. Compare against market price. Verify photos, description, and seller. Bid once, at your max, and walk away if it passes that number. Repeat next week.`

---

## Internal links to include

- [typo dictionary](/word-list) — full misspelling list with hunt buttons
- [How typo arbitrage works](/how-it-works) — the 4-step playbook
- [How to Find Underpriced Pokémon Cards on eBay (Typo Hunting Guide)](/guides/ebay-typo-hunting-guide) — the deeper playbook (existing guide)
- [Pokémon TCG Sealed Products Actually Worth Buying at Retail in 2026](/guides/pokemon-sealed-worth-buying-2026) — if you want sealed instead of singles

## Honesty notes (for the deployer)

- No specific prices, discounts, or "you will save X%" claims anywhere in
  this draft — all savings language is conditional ("fewer bids", "the gap
  is your opportunity").
- The draft says hunt buttons are manual searches and prices are comparison
  guides. Do not reword this into live-eBay-scanning language.
- Misspelling lists are copied verbatim from the live /word-list page.
