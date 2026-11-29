# ShelfDB research: does this already exist, and where can prices come from?

Done 2026-11-27 by web search plus reading the main candidates' own pages. **Most product claims below come from the
products' own marketing or vendor blogs and were not tested with Trey's ZIP code.** Re-check before relying on any of
them. Summary and verdict: `PROJECT.md` section 3.

## Existing products
| Product | History over time? | Local store prices? | Groceries | Automotive | Cost | Verdict |
|---|---|---|---|---|---|---|
| [GroceryChop](https://grocerychop.com/) | **No** (current prices; a monthly aggregate price index only) | Yes, by ZIP, "100+ chains" incl. Kroger, Smith's, Target, Costco, Sam's, WinCo, Sprouts. Walmart, Harmons and Macey's not listed | Yes | No | Free; optional premium | Best "cheapest right now" check today. Not what Trey described: no history, no sales, no auto |
| [Endless](https://endless.page/price-tracker/) | **Yes**: every change per product, lowest/highest, change count | No, online prices (except Home Depot per store) | No | Yes (Advance, NAPA, Home Depot, Walmart) | Lookups free; alerts $9.99-$39.99/mo | Closest to "SteamDB", but wrong stores and online-only |
| [Keepa](https://keepa.com/), [camelcamelcamel](https://camelcamelcamel.com/) | Yes, deep | Amazon only | via Amazon | via Amazon | Free / paid tiers | Link out for Amazon; never rebuild |
| [camelmart](https://camelmart.com/) | Yes | Walmart online only | via Walmart | via Walmart | Free | Link-out candidate |
| [BrickSeek](https://brickseek.com/guides/inventory-checkers) | No | Yes: Target, Home Depot, Lowe's, Walmart (Walmart stock now "Unknown") | Some | Some | Free tier; $9.99/mo premium | Current local prices and clearance, not history |
| [Flipp](https://apps.apple.com/app/id725097967) | No | Weekly ads by area | Yes | Some | Free | Source of *announced* sales (tier C) |
| [Groceries Tracker](https://groceriestracker.com/blog/best-grocery-price-comparison-apps-2026) | Yes, but only from **your own receipts** | Any store you have a receipt from | Yes | No | Free plan limited | Receipt approach worth copying for Costco/WinCo |
| [PriceTrend](https://pricetrend.llc/) | Claims 12-month history | Claims Kroger/Walmart/Target/Costco... | Yes | No | Free / $4.99 | Page is largely demo content with "coming soon" core features: not usable |
| [GetCartIQ](https://play.google.com/store/apps/details?id=co.getcartiq.app), [Grocery Dealz](https://apps.apple.com/us/app/grocery-dealz-compare-prices/id6478849172) | No history claimed | Current prices across ~15 chains | Yes | No | Free | List-total comparison apps |
| Basket (Basket Savings) | No | Was crowdsourced current prices | Yes | No | Free | Status unclear: a competitor said in Oct 2026 it was gone from both app stores; unconfirmed |
| Price-book apps: [Price Logger](https://apps.apple.com/us/app/-/id6473100414), [Cart Ledger](https://apps.apple.com/pl/app/cart-ledger/id6766432011), [My Price Log](https://f-droid.org/en/packages/app.zornslemma.mypricelog/), [Smart Grocery Price Book](https://apps.apple.com/us/app/id1385340762) | Yes, from prices you type in | Any store, by hand | Yes | Any | Mostly free / subscription | The manual version of ShelfDB. Unit-price features worth matching |
| [Open Prices](https://openfoodfacts.github.io/open-prices) (Open Food Facts) | Yes, crowdsourced | Wherever volunteers submit | Food | No | Free, ODbL licence, open API | Possible source or contribution target; thin US coverage |
| [BLS average prices](https://www.bls.gov/cpi/factsheets/average-prices.htm) | Yes, monthly since decades | No, US city average / regions | ~70 staples, gasoline | Gasoline only | Free API | Baseline line only (eggs `APU0000708111`, whole milk `APU0000709112`) |

**Gap no product fills:** price history at your own local stores, across grocery and auto-parts chains, with sale
frequency and a buy-or-wait answer. Every history product found is online-only or Amazon/Walmart-only.

## Price data sources (for the collector)
| Source | What it gives | Access | Caveats |
|---|---|---|---|
| [Kroger Products API](https://www.val.town/x/bgschiller/personalShopper/code/docs/kroger-products.md) (Smith's) | Per-store regular and promo price when a `locationId` is passed; Locations API finds the store id | Free developer account at developer.kroger.com; 10,000 calls/day | Some listings call it partner-only or say commercial use needs a subscription: read the current terms at sign-up |
| Target RedSky ([write-up](https://scrapfly.io/blog/posts/how-to-scrape-target-com)) | Store-level price and stock with a store id | Undocumented; keys seen in public scraper pages | HUMAN/PerimeterX bot defence; old endpoints return 410 |
| Walmart store-priced pages | Per-store price | Undocumented | Bot protection; camelmart already tracks online history |
| Flipp public search backend ([flippscrape](https://github.com/Kiizon/flippscrape), [flipp_flyer_parser](https://github.com/FriendlyUser/flipp_flyer_parser)) | Weekly-ad items and sale prices by postal code | Unauthenticated, undocumented | Flyer price for the ad week, not shelf price; could change without notice |
| Costco | Warehouse "savings" coupon book gives sale dates; online prices differ from the warehouse | No API | Third-party trackers (PriceLasso, Warehouse Runner) exist; receipts are the reliable warehouse price |
| Paid scrapers (Apify, Oxylabs, Bright Data) | Store-level data for most chains | Paid per request | **Not used without asking Trey** (PROJECT.md rule 8) |

## Searches run
1. Grocery price history trackers like camelcamelcamel for US local stores.
2. Grocery price comparison apps across Walmart, Target, Kroger and Costco (2026).
3. Open Prices / Open Food Facts API.
4. Canadian grocery history trackers (looking for a SteamDB-for-groceries model; found StatCan tools and Project Hammer, a historical dataset, but no consumer equivalent).
5. Motor oil price trackers and store comparisons: none track history. Articles say Walmart is usually cheapest for oil and that AutoZone/O'Reilly run 25-40% discounts and sometimes price-match (anecdotal).
6. Kroger developer API pricing by location.
7. Flipp weekly-ad data access.
8. Costco price history trackers.
9. BLS average price series and API.
10. BrickSeek.
11. "Price book" apps.
12. Basket app status.
13. Target RedSky / Walmart store prices / open-source trackers.
14. Orem-area store locations (confirmed: Smith's 45 S State St; WinCo 895 N 980 W; Sprouts 1375 S State St; Macey's 1400 N State St, Provo).

Pages read in full by a fetch agent: grocerychop.com (home, /stores, /about), endless.page/price-tracker (and /napa),
groceriestracker.com's 2026 comparison post and store-comparison feature page, pricetrend.llc.

## Open research items
- Harmons, Macey's, Sprouts, Walgreens, CVS, Sam's Club: do they publish per-store prices online, and how?
- AutoZone / O'Reilly: are online prices per store, and does a store-id parameter change them?
- Try GroceryChop with Trey's ZIP: which of his stores does it really cover?
- Verify current Firestore Spark and Vercel Hobby cron limits before Phase 1.
