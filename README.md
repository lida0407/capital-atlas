# Capital Atlas

Explore international trade, foreign direct investment and industrial supply chains on a rotating globe and an interactive industry map. Follow a route, compare years, or open a sector to see who buys from whom.

**[Open Capital Atlas online](https://lida0407.github.io/capital-atlas/)** · [Go straight to the globe](https://lida0407.github.io/capital-atlas/#globe) · [Download the offline app](https://github.com/lida0407/capital-atlas/releases/download/v1.0.0/Capital-Atlas.html)

[Film series](#film-series) · [Data sources](#coverage-and-interpretation) · [Build locally](#rebuild-and-test)

The online version opens on the industry map. To use the app offline, save the HTML file and open it in a recent browser. The app includes the maps, data and interface fonts. Only external citations require internet access. This educational snapshot was prepared on 13 December 2026.

![Capital Atlas showing industrial purchases in the Chinese ink style](Preview.png)

**Public edition.** Cities opens 241 European metro areas from Eurostat. Companies opens 41 selected SEC filers. The optional Oxford Economics and Forbes ranking tables shown in two walkthroughs are excluded from the public download and repository. Those views activate when a compatible local ranking snapshot is present.

## Film series

The [release](https://github.com/lida0407/capital-atlas/releases/tag/v1.0.0) includes five downloadable 1080p MP4s with music and on-screen commentary.

| Episode | Duration | Subject |
| --- | --- | --- |
| [00 · From Punch Cards to AI](https://github.com/lida0407/capital-atlas/releases/download/v1.0.0/00-From-Punch-Cards-to-AI.mp4) | 2m 14s | IT history, AI funding and 2026 spending forecasts |
| [01 · The Missing Line](https://github.com/lida0407/capital-atlas/releases/download/v1.0.0/01-The-Missing-Line.mp4) | 24s | China and the US through the lenses of investment and trade |
| [02 · What Carmakers Buy](https://github.com/lida0407/capital-atlas/releases/download/v1.0.0/02-What-Carmakers-Buy.mp4) | 22s | Supplier relationships across 43 economies |
| [03 · From Cities to Companies](https://github.com/lida0407/capital-atlas/releases/download/v1.0.0/03-From-Cities-to-Companies.mp4) | 24s | Seoul, Suwon and Samsung Electronics |
| [04 · Warszawa w Capital Atlas](https://github.com/lida0407/capital-atlas/releases/download/v1.0.0/04-Warszawa-w-Capital-Atlas.mp4) | 22s | A Warsaw walkthrough in Polish |

[Episode 00 figures and source links](Films/ai/EP00%20-%20Figures.csv) · [Film production notes](Films/SPEC.md)

## Ways to explore

- Use the language control at the top right to switch between English, German, Japanese, Simplified Chinese and Polish. The browser remembers the selection where local storage is available. Country names and compact number formats use the browser’s locale data. The interface and industry categories are localized. Company names, city names, some technical notes, original industry descriptions and CSV fields retain source or English text.
- The **Industry map** opens with 24 groups. Double-click **Vehicles**, then **Finance** to keep both branches open. Click a node to compare purchases and sales. Click a line to follow that buyer and supplier through time. Click empty space to clear the selection. Double-click a detailed industry for its strongest links in both directions. The three level buttons reset the whole map.
- Choose **Chinese ink · 写意**, **Gongbi · 工笔**, **Risograph** or **Night atlas** above the network. The browser remembers this setting where local storage is available. The first three designs draw on RN28, RN27 and IG30 in the supplied *Ninety Drawing Styles* gallery. Code draws the paper, marks and landscape locally. The reference photos are unnecessary for use.
- Press Play to watch annual spending change from 2000 to 2014. Drag a node or pan the background, scroll to zoom, and use Fit to restore the layout. Search accepts industry names and WIOD codes. On smaller screens, zoom or select a node to reveal more labels.
- Select **Globe** and click the year to type a date or drag the timeline. On the initial globe view, Play starts at 1800. Playback speed and particle motion have separate controls.
- Select the United States and choose Japan in the inbound list. The chart compares reported dollars with inflation-adjusted values. Select a year to return to the globe.
- Select **Cities** for metropolitan GDP. Use **View all** to filter by name, or search for Paris.
- Select **Companies**, then Technology → Software → Cybersecurity → Network security → Palo Alto Networks for a company history. The city tab groups global revenue by filing city.
- Open the measure selector to keep one series active within its coverage. The default globe changes measures at 1827, 2005 and 2026. A notice identifies the change. Comparing values across a switch would be misleading.
- The download icon exports the current selection, including source and display amounts. The globe draws up to 78 of the largest routes by absolute value, or 36 for a single economy. Wider, denser sand streams show larger absolute amounts. The globe and industry map each use a fixed nonlinear scale in constant 2024 USD. The industry map covers much larger aggregate spending. Compare streams within the same view. Switching display currencies leaves the sand unchanged. Compare numerical values across years. A grain has no fixed denomination.

## Coverage and interpretation

| Measure | Snapshot | Meaning |
|---|---|---|
| [World Input-Output Database, 2016 release](https://www.rug.nl/ggdc/valuechain/wiod/wiod-2016-release?lang=en) | 2000–2014 | Annual intermediate purchases by 56 industries across 43 buyer economies. Includes domestic and imported inputs. |
| Optional · [Oxford Economics Global Cities Index](https://www.oxfordeconomics.com/global-cities-index/) | 2026 | 1,000 cities across 164 economies. Overall rank and economics rank are separate index positions. Neither is a GDP amount. |
| Optional · [Forbes Global 2000](https://www.forbes.com/lists/global2000/) | 2011–2026 editions | The first 1,000 public companies in 2026 across 48 economies, with 14,308 sales records. Ranks use sales, profit, assets and market value. Tied ranks are retained. |
| [UNCTAD World Investment Report 2026](https://unctad.org/topic/investment/world-investment-report?tab=Annex+Table) | 2005–2025 | Worldwide inward and outward FDI, national figures and top 100 lists from [Annex 1](https://unctad.org/system/files/non-official-document/wir26_tab01.xlsx) and [Annex 2](https://unctad.org/system/files/non-official-document/wir26_tab02.xlsx). |
| [OECD inward FDI](https://www.oecd.org/en/data/indicators/inward-fdi-flows-by-partner-country.html) | 2005–2025 | Host-reported net direct investment from an immediate counterpart. The 2025 sample includes 28 reporting hosts and 2,381 nonzero pairs. Net withdrawals retain their negative sign. |
| [CEPII TRADHIST](https://www.cepii.fr/CEPII/en/bdd_modele/bdd_modele_item.asp?id=32) | 1827–2014 | Up to 300 mapped routes from each year's largest 600 positive FLOW records. Goods go from origin to destination. Money paid for those goods is unobserved. See [Fouquin and Hugot, 2016](https://www.cepii.fr/PDF_PUB/wp/2016/wp2016-14.pdf). |
| [GDP per person](https://ourworldindata.org/grapher/gdp-per-capita-maddison-project-database) and [GDP](https://ourworldindata.org/grapher/gdp-maddison-project-database) | 1800–2022 and 1820–2022 | Bolt and van Zanden, Maddison Project Database 2023, processed by Our World in Data. The 1800 sample has 21 economies. The per-person overview uses the unweighted median. |
| [Eurostat met_10r_3gdp](https://ec.europa.eu/eurostat/databrowser/view/met_10r_3gdp/default/table?lang=en) | 2000–2022 | 241 matched European metro regions. Only 32 have values in 2022. These are regional accounts. |
| [SEC EDGAR](https://www.sec.gov/search-filings/edgar-application-programming-interfaces) | 2007–2026 | 41 selected companies, 27 filing cities, 626 annual USD records. Only 13 companies in 2026. Years use the fiscal period end. Current business address and analyst-assigned industry apply to the entire company and its history. Revenue may be earned anywhere. |

### FDI rankings and bilateral routes

On the globe, select **Foreign direct investment** and choose **Destinations** or **Origins**. View all opens the top 100. The figure above the list is the world total published by UNCTAD. Selecting an economy shows its UNCTAD figure and rank alongside the available OECD partner breakdown. The two sources have different coverage and methodology. In 2007 the US ranks first for inflows but has no US inbound pairs in this OECD extract. Germany ranks seventh. The revised 2026 series can differ from the original reports for earlier years.

The [audit CSV](FDI%20Top%20100.csv) gives every top-100 entry in nominal US dollars with its source workbook and cell. Annual rankings use signed values at source precision before display rounding. Ties share a rank. The source unit is millions of current US dollars. Aggregate regions, memorandum rows, obsolete composite entries and Caribbean financial centres outside the report’s regional scope are excluded. The latter are ANT, TCA, ATG, BRB, DMA, GRD, KNA, LCA, VCT, AIA, ABW, BHS, VGB, CYM, CUW, MSR and SXM. The script checks exclusions against the Caribbean subtotal in both workbooks for each year. The ranking includes only nonzero economy entries. All 100 slots are positive in every year and direction. The report's world figure is used directly. Some regional figures include components unavailable as individual economy rows. The OECD source only determines bilateral data. The FDI overview exports the selected ranking and the country view exports the OECD routes.

### Industry map

The [national input-output tables](https://dataverse.nl/api/access/datafile/199099) record suppliers in rows and buyers in columns. The preparation script sums domestic and import blocks across the 43 economies and converts millions of current USD to dollars. Particles move from buyers to suppliers, representing estimated intermediate spending. These tables omit individual cash transfers, company counterparties and city-level routes. Final consumption, investment and export columns are excluded. Summing intermediate spending across production stages is different from measuring GDP.

The atlas groups the 56 source industries into 24 groups and nine sectors. Family positions and two-way purchases over the full period guide the layout. Spacing also allows room for text. Positions remain steady across years. Marker sizes reflect total current-dollar inputs, including purchases within the same node. The chart and list count only links between distinct visible nodes, so expanding a group reveals previously internal spending. Keep the same breakdown when comparing years. The overview draws up to one, three or six of each buyer's largest links. View all and CSV include links beyond these limits. The timeline stops at 2014 because coverage ends there.

### Optional ranking data

With the optional ranking data installed, the 2026 companies are held fixed and linked to earlier Forbes lists by the numeric company identifier in the source. 769 have 2011 values. The [Forbes methodology](https://www.forbes.com/sites/andreamurphy/2026/06/04/how-we-crunch-the-numbers-the-2026-global-2000-methodology/) uses the latest available twelve months as of the list cutoff. The atlas converts reported millions to dollars and uses the list year for inflation. These dates differ from SEC fiscal year ends. Company names, headquarters and industries reflect the 2026 snapshot. Corporate reorganizations can affect comparisons. The industry hierarchy groups publisher categories and selected company-specific classifications.

The city view links 924 headquarters to 200 ranked cities. Each match uses the nearest centre in the same economy within 35 km. This is a geographic approximation. All other companies remain available through Companies. A separate name and distance match links 124 ranked cities to the existing 241 Eurostat metro areas. A blank link means that the sample contains no match under these rules. GeoNames cities500 supplies coordinates and aliases alongside publisher coordinates and manually specified locality centres.

Totals describe the available sample. Country codes, reported coverage, entity definitions and disclosure practices change over time. Zeroes supplied by the OECD are retained. Empty and confidential observations are omitted. No annual data is interpolated by the app. No national value is allocated to cities, industries or firms.

The OECD extraction uses BMD4 total inward directional FDI, net entry, all resident units, immediate counterpart and total activity. It filters to free-for-publication records with mapped distinct endpoints. SEC values use a priority list of reported revenue tags in annual filings, with the most recent matching comparative value per end year for that tag. Filing revisions, fiscal calendars and tag definitions can affect comparisons. Check the linked filing for material uses.

## Currency

The main display unit for financial values is **constant 2024 USD**. The formula is `source amount × annual USD per source currency × 2024 US CPI ÷ observation-year US CPI`. Use the header currency control to see original GBP, EUR or USD values. Annual rates and consumer inflation give a US buying-power comparison, with no adjustment for trade-specific prices or differences in local living costs.

- [Minneapolis Fed CPI](https://www.minneapolisfed.org/about-us/monetary-policy/inflation-calculator/consumer-price-index-1800-) supplies the common index. Pre-1913 values and 2026 are estimates.
- [Lawrence H. Officer, Dollar-Pound Exchange Rate From 1791, MeasuringWorth](https://www.measuringworth.com/datasets/exchangepound/) supplies annual USD per pound. [Federal Reserve G.5A via FRED](https://fred.stlouisfed.org/series/AEXUSEU) supplies annual USD per euro.
- Maddison GDP stays in 2011 international dollars. These PPP units compare real output across places. Applying a market exchange rate would confuse purchasing power with cash value.

## Geography and reuse

The orthographic globe uses modern Natural Earth boundaries via world-atlas, with depth-tested raised routes and moving particles. Names, flags and geographic centers use world-countries with selected adjustments. Historical series spanning different regimes use approximate markers. Boundaries do not reconstruct the political map in any historical year. Metro and contextual city locations are filtered and matched from [GeoNames cities15000](https://download.geonames.org/export/dump/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The company map uses approximate city centers.

See [third-party notices](THIRD_PARTY_NOTICES.md) and review the original terms before reuse. This project uses the MeasuringWorth conversion series for non-profit educational purposes. Similar work includes [Harvard’s Globe of Economic Complexity](https://www.hks.harvard.edu/announcements/harvards-center-international-developments-globe-generates-innovative-3d).

## Storage budget

Only the standalone HTML is needed for use. The developer workspace includes compressed source responses, data snapshots, build dependencies and test previews. The build checks these atlas paths against a decimal 1 GB limit before writing the HTML. The check excludes unrelated projects, Git metadata and machine-wide caches. Source downloads and temporary files are separate from that build check. The SEC JSON and Forbes responses are cached losslessly with gzip and read directly by the preparation scripts.

## Rebuild and test

Use Node.js 24 and npm. The public JSON snapshots are included. Google Chrome is required for the browser tests.

```sh
npm ci
npm run build
npm test
```

Open `Capital Atlas.html` in the project directory. Tests check all years, source keys, currency coverage, signed records, route selection, local navigation, company drill-down, CSV export and narrow screens.

To reconstruct the data separately, install Python packages openpyxl and beautifulsoup4. Set the SEC_AGENT environment variable to a descriptive user agent with your contact email. The downloader reuses cached files under raw/. A new download may reflect revisions, so recheck stated ranges and snapshot assertions after refreshing.

```sh
sh scripts/download.sh
python3 scripts/fdi.py
python3 scripts/fdi.py --check
python3 scripts/industry.py
python3 scripts/trade.py
python3 scripts/prepare.py
python3 scripts/prices.py
npm run build
npm test
```


### Optional local rankings

The public build works without `src/rankings.json`. If you have rights to use the publisher data, you can supply the files to the preparation script or opt in to the additional downloads with `ATLAS_RANKINGS=1 sh scripts/download.sh`. With the source cache available, run `python3 scripts/rankings.py`, then rebuild and retest. The local ranking data and generated HTML are ignored by Git. For a public build, use a fresh checkout without these local files.
