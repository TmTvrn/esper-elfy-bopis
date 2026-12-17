# 04 Wheels: die-cast, pocket transport, tracks and micro playsets

Research pass of 15 December 2026. Data: `04-wheels.csv` (45 rows, 1930s to 2023).

## Read this first: how the evidence was gathered

This session's network blocked direct page fetches. Most of the source sites failed this way, including V&A, Vectis, Hake's, Heritage, Guinness World Records, Wikipedia, Blogspot, the Internet Archive and Museum Wales. The only working tool was a web search engine. It returns page titles, URLs and extracts quoted from those pages.

- **photo: 0.** No package image was viewed. None are claimed.
- **documented: 37.** The search extract for that exact URL describes the packaging explicitly: box type, card design, size or printed text. Details in `visible_detail` start with "Described:" and come only from those extracts. The pages themselves were not opened, so check one before relying on a figure.
- **lead: 8.** The page exists and is relevant, but the extract did not describe the packaging, or the object was not confirmed. These rows start with "Text only".
- No external image was saved. Nothing was bought and no one was contacted. No links to Amazon or Pinterest, and no search-result links.
- The repository holds no shelf-atlas `data.js` or `packaging.md` on this branch, so they were read from `origin/codex/design-guide` (1e9fb44). None of their 20 links are reused here. The two Hot Wheels links there (50th Originals, 5-car pack 01806) were avoided on purpose.

To upgrade rows to **photo**, rerun this file in a session whose network allows the hosts listed under Limitations, open each URL and look at the package image.

## Coverage

| | Count |
|---|---|
| Rows | 45 |
| documented / lead / photo | 37 / 8 / 0 |
| Decades | 1930s, 1950s, 1960s, 1970s, 1980s, 1990s, 2020s |
| Markets | UK, US, Canada, France, Italy, Japan, Mexico, Brazil, USSR, Europe vs US |
| Package types | single blister card, short vs long card, double-width blister, picture-card blister, card box, striped box, black box, window box, trapezoid plastic box, stackable blister box, trade box of six, counter display, rotating tower, step-up counter riser, carry case, fold-up playset, disguised playset, track set, giant garage carton, mail-in plain box, promo white box, catalogue, TV ad, store photo |
| Independent source sites | 30+ (museums, auction houses, collector sites, dealers, blogs, wikis) |

**Unusual finds (12):** Dinky trade box of six; 1966 rotating 75-slot Matchbox tower; Micro Machines toolbox playset disguised as a tool; Tomy Pocket Cars denim-pocket card; CIPSA Mexico card (two known); Bolidos Ledy Spanish cards with Topper castings; Gran Toros T'rantula in a plain brown mail-in box; Budgie double-width stagecoach blister; Lone Star Flyers in plain white petrol-station promo boxes; Diapet sponge-wrapped window box; Majorette trapezoid stacking boxes; Tootsietoy 1959 step-up counter display in its own window box.

## Five standouts

1. **Dinky Toys No.28/1 trade box of six vans (1930s).** A yellow shopkeeper's carton with card dividers. Vectis sold it on 10 March 2008, Lot 50, for £30,000 (estimate £18,000 to 22,000). Vectis called it only the second complete original example offered in recent decades. Shelf idea: a stockroom "fleet crate" sold whole. https://www.vectis.co.uk/46-lot-35886
2. **Micro Machines Super City Toolbox (Galoob, 1988).** Closed, it is a red-lidded grey toolbox; open, it is a city. The V&A record says it belongs to a series disguised as a van, a petrol can, a car battery and car wax. Shelf idea: playsets disguised as ordinary objects from our alien world. https://collections.vam.ac.uk/item/O1242692/micro-machines-super-city-toolbox-playset-jim-fong/
3. **Matchbox 1966 rotating store display (Lesney).** A 22.75-inch plastic tower on an 11-inch base, with 75 numbered compartments. Hake's Auction #229, item 747. It fits the picking game directly: spin the tower to the slot number. https://hakes.com/Auction/ItemDetail/236648/1966-MATCHBOX-STORE-DISPLAY-WITH-SET-OF-75-VEHICLES
4. **Tomy Pocket Cars (c.1974 to 1979).** Japanese Tomica cars re-carded for North America on a blister printed as a denim jeans pocket with yellow stitching. Shelf idea: cards printed as pockets of local garments. https://lamleygroup.com/2016/01/27/our-rte-resident-tomica-expert-is-back-with-a-look-at-vintage-tomica-pocket-cars/
5. **Gran Toros T'rantula in a plain brown mail-in box (c.1970).** A car never sold alone in shops. It came only in a set or by mail. Shelf idea: plain parcel boxes at the pickup counter, which suits Drive Up & Go. http://www.grantoros.com/grantoros/history.html

Runners-up: the CIPSA Mexico card, with only two known survivors (hobbyDB blog). Bolidos Ledy's Spanish twin line (jltoppers.com). Hot Wheels City Ultimate Garage, with a 61 x 77 x 20 cm carton that is a fixture in itself.

## Mega-collections and world records

These are attributed to their sources, by date. None of the record pages could be opened directly, so the figures come from search extracts.

| Claim | Holder | Figure | Date | Source |
|---|---|---|---|---|
| Largest collection of model cars (Guinness) | Nabil "Billy" Karam, Zouk Mosbeh, Lebanon | 37,777 unique items | verified 9 June 2016 (earlier record 27,777 in 2011) | https://guinnessworldrecords.com/world-records/75861-largest-collection-of-model-cars and https://www.guinnessworldrecords.com/news/2016/11/new-record-confirmed-for-lebanese-model-car-collector-on-guinness-world-records-d-451305 |
| Guinness record for his Hot Wheels collection | Mike Zarnock | 3,128 cars counted (Motorious); about 30,000 items reported since | 2003; his site lists a 2007 record for "Largest Collection of Different Model Cars" | https://www.motorious.com/articles/news/hot-wheels-fanatic-has-a-30-000/ and https://www.mikezarnock.com/ |
| Claimed record attempt, not verified | A Burkburnett, Texas collector | about 100,000 | not verified by Guinness | https://www.yahoo.com/news/one-burkburnett-man-may-hold-011013436.html |
| Longest Hot Wheels track (Guinness) | SAIC Volkswagen, Shanghai | 794.58 m | 28 September 2024 | https://www.guinnessworldrecords.com/world-records/longest-hot-wheels-track |
| Earlier longest-track records | Mattel Russia, Moscow; Alfred Benesch & Co., Pennsylvania; Fitzy & Wippa, Australia | 560.30 m; 663.298 m; 751.13 m | 25 Aug 2018; Aug 2019, reported Jan 2020; Oct 2020 | https://kids.guinnessworldrecords.com/news/2020/10/australian-radio-show-fitzy-wippa-breaks-record-for-worlds-longest-hot-wheels-634307 |

Sources disagree on Zarnock's record categories: Wikipedia's extract names "different model cars (8,128)". Treat the Hot Wheels figures as unresolved.

## Collector and museum trails

- **Museums:** the V&A's Micro Machines record, which links to its Galoob Toys page (https://collections.vam.ac.uk/context/organisation/A1333/galoob-toys-inc). Hackney Museum's 1970 Superfast catalogue, from Lesney's home borough (https://museum-collection.hackney.gov.uk/object-2017-119). The search engine also pointed to Museum of English Rural Life records for Moko Lesney box types A and B, and for a Corgi Gift Set 15. These could not be confirmed, so they are not in the CSV.
- **jltoppers.com:** a card-by-card catalogue of Johnny Lightning and the Mexican Bolidos Ledy cards. Start at http://jltoppers.com/BPs/BPs-Topper-intro.shtml
- **grantoros.com:** a box-by-box history of Mebetoys and Gran Toros across Europe, North America and Japan, plus a rarity guide at http://www.grantoros.com/grantoros/rarity.html
- **Dinky Toy Collectors Association:** a forum on box dating (https://dtcawebsite.com/forum-topic/british-boxes-general). The Vintage British Diecast forums VBD2 and VBD3 have a board for Lesney boxes, blisters and catalogues (https://vbd3.co.uk/viewforum.php?f=29).
- **Diecast Vintage Toys:** a model-by-model guide to Budgie pack colours (https://www.diecastvintagetoys.co.uk/miniatures-14-packard-convertible).
- **Store and catalogue trails:** the Plaid Stallions toy store photographs, credited to a former Mattel employee (https://www.plaidstallions.com/toystores/toystores.html). The 1969 Sears Wish Book scan on the Internet Archive. The 1975 Lili Ledy catalogue.
- **Multilingual blogs:** Toys from the Past, a Portuguese collector writing in English, on Majorette boxes. Brinquedos Raros, a Brazilian dealer of Inbrima Matchbox (https://brinquedosraros.com.br/loja/fabrica/matchbox-inbrima/).

## Limitations

- No images were viewed, so evidence is text only. Blocked hosts included: collections.vam.ac.uk, api.vam.ac.uk, www.vectis.co.uk, hakes.com, entertainment.ha.com, guinnessworldrecords.com, en.wikipedia.org, *.blogspot.com, web.archive.org, www.reading.ac.uk, museum.wales, brightontoymuseum.co.uk, onlineredlineguide.com, hotwheels.fandom.com, takaratomy.co.jp, lamleygroup.com and diecastgems.com. No workaround was attempted.
- "documented" rests on search-engine extracts, not on reading the full page. Some extracts mix details from more than one listing. Where that was noticeable, the row was downgraded to lead (for example the Sizzlers California 500).
- Several dates conflict between sources. They are kept as ranges or noted, for example Sizzlers 1970 or 1971, Pocket Cars from 1972 or 1974, and the date Guiterman took over Budgie.
- Not covered for lack of confirmable pages: Tomica gift sets and Tomica World, Siku V-series boxes, Matchbox Motorway, Hot Wheels Mexico by Lili Ledy, Zylmex and Zee Toys, Corgi gift sets in museums, the Matchbox Major Pack display and Matchbox Yesteryear blisters.
- Licensed names and logos are for reference only. Each `original_direction` describes a new idea for the alien store and copies no character, logo or trade dress.
