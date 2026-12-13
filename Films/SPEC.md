# Capital Atlas short films

An English opening episode about IT and AI leads into three global Atlas demonstrations and a standalone Polish walkthrough. Each is a 1920 × 1080 continuous canvas composition at 30 fps. Short on-screen captions carry the story with an original instrumental track and no narration. The projects use the Atlas mark and data. Globe views reuse the app's map and sand renderer. The camera, close-ups and charts are composed for the films.

## 00 · From Punch Cards to AI

134 seconds, 4,020 frames. [Episode 00](ai/SPEC.md) shows five parts of IT, nine historical milestones, the AI behind a card payment, private funding since 2017 and 2025 results by industry focus and country. The 2026 closing section shows a Chinese funding round, global AI venture funding for November and full-year IT and AI spending forecasts. Fourteen embedded chapters make individual sections accessible in compatible players. The Atlas supplies the globe. [Source figures](ai/EP00%20-%20Figures.csv) include Stanford AI Index, Quid, Crunchbase and Gartner. See the [episode review](ai/REVIEW.md) for export checks.

The [film series](https://github.com/lida0407/capital-atlas/releases/tag/v1.0.0) includes the expanded cut.

## 01 · The Missing Line

24 seconds, 720 frames. Frames 0–131 orbit the 2025 globe. Frames 132–282 isolate mainland China and the US. Frames 283–430 compare the pair with the 78-route display limit. Frames 431–614 introduce goods trade and frames 615–719 close on the Atlas mark.

The US reported a net withdrawal of $89 million from mainland Chinese direct investment in current dollars. The pair ranks 675th by absolute net flow among 2,381 nonzero pairs in this Atlas extract, covering 28 hosts. Hong Kong is a separate partner. The [OECD inward FDI series](https://www.oecd.org/en/data/indicators/inward-fdi-flows-by-partner-country.html) supplies the investment records. The [US Census Bureau](https://www.census.gov/foreign-trade/balance/c5700.html) supplies the separate comparison with 2025 goods imports and exports. The trade comparison is specific to the film.

## 02 · What Carmakers Buy

22 seconds, 660 frames. Frames 0–119 show a Chinese ink landscape and a network of suppliers. Frames 120–239 open the Vehicles group. Frames 240–353 follow grains from Motor vehicles to Metals & minerals. Frames 354–569 trace purchases from 2000 to 2014. Frames 570–659 close on the mark.

The [World Input-Output Database, 2016 release](https://www.rug.nl/ggdc/valuechain/wiod/wiod-2016-release?lang=en) covers 43 buyer economies. In constant 2024 USD, estimated purchases from this supplier group rose from $319.1 billion to $568.1 billion. The series includes domestic and imported inputs. Each grain illustrates the direction of spending. Individual payments are unavailable.

## 03 · From Cities to Companies

24 seconds, 720 frames. Frames 0–119 turn the globe from the Americas toward Asia. Frames 120–263 open Seoul. Frames 264–383 show the nearby headquarters list and frames 384–479 open Samsung Electronics. Frames 480–629 trace company sales. Frames 630–719 close on the mark.

Seoul ranks 38th overall in the [2026 Oxford Economics Global Cities Index](https://www.oxfordeconomics.com/global-cities-index/). The Atlas matches 23 headquarters to Seoul from the top 1,000 companies in the 2026 [Forbes Global 2000](https://www.forbes.com/lists/global2000/). Samsung Electronics is headquartered in nearby Suwon and ranks 15th on the Forbes list.

## 04 · Warszawa w Capital Atlas

22 seconds, 660 frames. Frames 0–119 introduce Warsaw. Frames 120–263 show its overall city rank of 61. Frames 264–383 show three nearby headquarters. Frames 384–464 open PKO Bank Polski at rank 470. Frames 465–569 trace sales and frames 570–659 close on the mark. The copy is in Polish. Captured panels preserve the source labels from the app.

Both city films use the closest listed city in the same economy within 35 km. Company sales are worldwide. The charts track Forbes editions from 2011 to 2026 in constant 2024 USD, with estimated CPI for 2026. A list edition can describe an earlier accounting period.

## Editing and export

The [authoring sources](../scripts/films) use Chrome, FFmpeg and GSAP. Start with the app build in the [README](../README.md#rebuild-and-test). For music, install NumPy in your Python environment. The following commands build the first episode, inspect its frames and export the MP4.

```sh
npm install --no-save gsap@3.15.1
python3 scripts/films/score.py ai
node scripts/films/build.mjs ai
node scripts/films/export.mjs review ai
sh scripts/films/sheets.sh ai
node scripts/films/export.mjs render ai
sh scripts/films/verify.sh 00
```

Use investments or industries for the next two episodes. The cities and poland projects require the additional local ranking data and app captures. After rebuilding the app with those data, run `node scripts/films/shots.mjs` and `node scripts/films/shots.mjs --pl` to capture both languages. These projects use the original snapshot identifiers. Verify them before refreshing the data.

Generated project folders can also be opened in the HyperFrames desktop app. The exporter streams frames from Chrome to FFmpeg without writing each full-size frame to disk.
