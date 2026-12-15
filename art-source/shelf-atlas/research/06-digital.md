# 06 Digital: video games and arcade electronics packaging

Research for the BOPIS toy archive, covering 1970s to 2010s video games and electronic toys. The data is in `06-digital.csv` (45 rows, one per product or packaging variant). Researched 15 December 2026. Simon and Bop It! are left to the tabletop file.

## Evidence key

- **photo (33 rows):** I opened the source page and looked at the packaging image myself. Images were viewed in a temporary scratch folder; none were saved into the repo.
- **documented (10 rows):** a museum or collection record describes the packaging in words, but I could not view the image. CHM images are served from a blocked host, Powerhouse and V&A images from hosts I did not open, and Wikimedia rate-limited image downloads.
- **lead (2 rows):** not confirmed. One is a Heritage demo-cabinet lot known only from a search result, and one is a store photo whose image did not load.

Coverage spans 1972 to 2012: 1970s (8), 1980s (19), 1990s (9), 2000s (2), 2010s (3), plus 4 rows with no stated year. The 1980s dominate because the deepest viewable archives are 70s–80s handheld museums. Of the 45 rows, 39 are retail packages or packaging variants (including a prize box and bundles), and 6 are trade, demo or store material.

Validation: UTF-8, fully quoted, exactly 13 headers, no duplicate products. All 43 unique source URLs returned HTTP 200 on 15 December 2026. Two Tron rows (US and Japanese boxes) share one page on purpose. None of the 20 links in `packaging.md` are reused.

## Five standouts

1. **Rosy Space King (Japan, 1983).** [Electronic Plastic](https://electronicplastic.com/game/?id=834) says fewer than five boxed copies have been recorded since the 1990s. The box side shows four labelled scene diagrams. For our store, a "rarest box" plinth with a scene strip on its side.
2. **Nintendo Super Mario Bros. tournament prize (Japan).** [Handheld Museum](https://handheldmuseum.com/Nintendo/SMBPromo.htm): only 10,000 made, given to Famicom Disk System tournament winners. It came in a plain white gift box with a printed ribbon and a foam clamshell. For our store, trophy editions that are never sold.
3. **Mattel clear-shell Football (1977).** [Handheld Museum](https://handheldmuseum.com/Mattel/Football_Clear.htm): see-through demo units used at Toy Fair to impress buyers; about six are known. For our store, every toy gets a "glass twin" on the counter.
4. **Syndicate, US box against German box (1993).** [Big Box Collection](https://bigboxcollection.com/SyndicateDE.3DBox) quotes developer Alex Trowers: EA rejected the dark US art for Europe and used neon green so shoppers could spot it from across the store. This is a ready-made test of shelf visibility for our boxes.
5. **Post Super Sugar Crisp with Coleco mini-arcades (USA, 1984).** [Handheld Museum](https://handheldmuseum.com/BooksMagazines/SuperSugarCrisp.htm): a cereal box offering 5,000 tabletop arcades, with paper poster games inside. For our store, cross-merchandising between the snack aisle and the arcade corner.

Other unusual finds: the Polistil-boxed Italian *Battaglia Sottomarina* with metal ships, Bandai's two-sided *U-Boat*, Coleco's astrology computer in a plain white box, Takara's linkable *Hamburger*, Mattel's Space Alert box carrying a licence its game doesn't use, the Diablo II die-cut mock-up, the LP-sized *Captain Blood* folio, and the 7th Guest box with a VHS tape.

## Collector and museum trails

- **Electronic Plastic** (Jaro Gielens): [home](https://electronicplastic.com/). Its home page says the museum holds more than 900 handheld and tabletop games from the 70s and 80s, with 125+ added since 2010. It has box photos on most object pages.
- **Handheld Museum** (Rik Morgan): [home](https://handheldmuseum.com/index.html), last updated 18 September 2024. In an update dated 30 November 2017, Morgan says he sold his entire collection to the National Videogame Museum in Frisco, Texas. Also worth following: [trade catalogs and Christmas catalogs](https://handheldmuseum.com/BooksMagazines/index.html) (Sears 1976–79, Montgomery Ward, Playthings, Bandai, Coleco and Mattel Toy Fair catalogs) and [Mattel rarities](https://handheldmuseum.com/Mattel/Proto.html).
- **Big Box Collection** (Benjamin Wimmer): [home](https://www.bigboxcollection.com/). On 15 December 2026 the home page said 887 boxes, with 71 gatefold covers and 2 sleeve covers that open in 3D. Most entries give dimensions and a contents photo.
- **Museums with packaging records:** [Computer History Museum](https://www.computerhistory.org/collections/catalog/102624283) (has a "Packaging" category), [V&A / Young V&A](https://collections.vam.ac.uk/item/O37315/), [Powerhouse](https://collection.powerhouse.com.au/object/472103), [Centre for Computing History](https://www.computinghistory.org.uk/det/20732/Color-TV-Game-6/).
- **Trade archives:** Internet Archive holds the [Mattel Electronics 1981 Toy Fair catalog](https://archive.org/details/mattel-1981-toy-fair), [1982 CES Line Up](https://archive.org/details/1982CESLineUp) and [Leisure Time Electronics](https://archive.org/details/1980FallLeisureTimeElectronics). I viewed covers only.
- **TV ad lead (not opened):** Internet Archive [1986 Toy Commercials](https://archive.org/details/1986toycommercials). Its metadata lists an Entertech Photon ad.
- **Record holder (lead, not opened):** search results point to Guinness World Records news items naming Antonio Romero Monteiro (Richmond, Texas) as holder of the largest videogame collection. They give 20,139 games recognised on 2 February 2019 ([GWR, March 2019](https://www.guinnessworldrecords.com/news/2019/3/gamer-amasses-worlds-largest-videogame-collection-with-more-than-20000.html)) and 24,268 items on 19 December 2021 ([GWR, December 2022](https://www.guinnessworldrecords.com/news/2022/12/man-with-over-24000-videogames-has-largest-collection-ever-726902)). This session cannot reach that host, so treat both figures as unverified.

## Limitations

- **Network:** the starting network allowed none of the collector sites. I created a personal research environment that allows 20 collector and museum hosts. Hosts outside that list (Guinness, Time Extension, GOG, image CDNs) stayed blocked.
- **Refused by the sites; not bypassed:** Sega Retro serves an anti-bot challenge. The Science Museum Group returned 403 (CloudFront). The Heritage lot page needs JavaScript. Wikimedia rate-limited the image downloads (429).
- **Gaps:** no confirmed plug-and-play TV games (Jakks, Radica, Atari Flashback), Digimon or Giga Pets, Power Glove box, or regional famiclone boxes (Dendy, Tectoy). Sega Retro and search results gave only leads, which I left out of the CSV. Store photographs are thin: one storefront lead only.
- **Years:** four rows leave the year blank because the source page does not state one.
- **Box detail:** the Virtual Boy row rests on a small thumbnail. The trade-catalog rows rest on cover images only.
- **Search summaries:** web search summaries were used only to find pages. Every photo or documented row cites a page I opened.
- **Copyright:** all original directions are written for a non-Earth store and copy no logos, characters or box art. Use the sources for reference only.
