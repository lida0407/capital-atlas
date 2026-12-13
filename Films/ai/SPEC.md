# EP00 · From Punch Cards to AI

134 seconds at 30 fps. A single 1920 × 1080 camera moves between diagrams, event locations, a teaching example and investment data. Atlas navy, gold grains, blue connections and DM Sans remain consistent. One question links the scenes. How did the machines that once counted records become systems that can assess a payment?

| Frames | Story and motion |
| --- | --- |
| 0–119 | Golden particles form AI. The 1890–2026 date range covers the story. |
| 120–359 | Five branches of IT converge on data processing. Names and examples build together. |
| 360–1439 | Nine milestones share one chronological sequence. Each has 120 frames. Illustrations show a punched card, shared software on mainframes, a desktop PC, linked pages and servers for rent. Atlas pins mark Hanover and Toronto. The last two shots connect a pronoun with its context and show a follow-up question. |
| 1440–1679 | Relate AI, machine learning, neural networks and generative AI by example. |
| 1680–1919 | Follow the information behind a card payment. Highlight the role of the risk model. |
| 1920–2099 | Explain which financing events and companies enter the data. |
| 2100–2399 | Follow annual private AI investment in current dollars, 2017–2025. |
| 2400–2639 | Compare selected AI focus areas, preserving the combined category for infrastructure, models, research and governance. |
| 2640–3029 | Turn the globe from the US to Asia and show the seven leading countries. |
| 3030–3209 | Zoom to China for DeepSeek’s October financing round. |
| 3210–3389 | Show November’s global AI venture funding and its share of total venture rounds by value. |
| 3390–3629 | Introduce Gartner’s 2026 IT spending forecast. |
| 3630–3929 | Break out six AI markets and show that the spending forecasts overlap. |
| 3930–4019 | Resolve on the Atlas mark. |

The score uses a 120 BPM pulse, a sparse historical section and an arpeggio leading into the country comparison. On-screen titles carry the narration. The connections in the IT map show relationships. The payment sequence shows information passing through a simplified system. Neither depicts measured money transfers.

## Sources

- [NIST IT glossary](https://csrc.nist.gov/glossary/term/information_technology) and [IBM on AI](https://www.ibm.com/think/topics/artificial-intelligence) inform the conceptual diagrams. The branches are illustrative and can overlap. [Visa risk models](https://www.visa.com/en-us/products/visa-risk-models-cards) inform the card example.
- [US Census Bureau](https://www.census.gov/programs-surveys/decennial-census/decade/1890/about-1890.html) on the 1890 census. [Dartmouth College](https://home.dartmouth.edu/research/research-milestones) on the research workshop.
- IBM on [System/360](https://www.ibm.com/history/system-360) and the [personal computer](https://www.ibm.com/history/personal-computer). [CERN](https://home.cern/world-wide-web-35/) on releasing the web software. [AWS](https://aws.amazon.com/blogs/aws/new-per-second-billing-for-ec2-instances-and-ebs-volumes/) on hourly server rental.
- [University of Toronto](https://learning.cs.toronto.ca/about.html) on AlexNet. [Vaswani et al.](https://research.google/pubs/attention-is-all-you-need/) on the Transformer. [OpenAI](https://openai.com/index/chatgpt/) on conversational follow-ups. The word connections and chat are illustrative.
- [Stanford AI Index 2026, chapter 4](https://hai.stanford.edu/assets/files/ai_index_report_2026_chapter_4_economy.pdf) uses Quid data. Figures 4.2.1, 4.2.2, 4.2.8 and 4.2.17 give private investment in billions of current USD for AI and machine learning companies with over $1.5 million in funding since 2013. Focus areas are selected examples and are not summed. Country values use the source's geography and representative map positions.

Run python3 scripts/films/score.py ai, node scripts/films/build.mjs ai, then node scripts/films/export.mjs render ai from the Atlas root. Source values are in scripts/films/ai.json. Run python3 scripts/films/figures.py to regenerate the [source table](EP00%20-%20Figures.csv). The table includes the additional countries and smaller AI markets omitted from the screen for legibility. Regional totals, industries and countries overlap. Use each breakdown separately. The fourteen chapter markers are in scripts/films/ai.ffmeta. The industry diagrams are in scripts/films/it.js.

## 2026 update

The 2025 country ranking remains the last complete year of the Quid series used here. Two separate Crunchbase snapshots introduce 2026. Its [October report](https://news.crunchbase.com/venture/october-2026-global-startup-funding-strong-china-deepseek/) covers DeepSeek’s $15.9 billion round in China. Its [November report](https://news.crunchbase.com/venture/november-2026-global-startup-funding-anthropic-ipo-numbers/) reports $37 billion in AI-related venture funding worldwide and a 75% share. Both figures are rounded by the publisher. These are distinct observations, not annualized estimates.

The last two chapters switch to spending on products and services. Gartner’s October [worldwide IT forecast](https://www.gartner.com/en/newsroom/press-releases/2026-10-21-gartner-forecasts-worldwide-it-spending-to-grow-15-percent-in-2027-totaling-7-point-35-trillion) lists $6,391 billion for 2026. Its November [worldwide AI forecast](https://www.gartner.com/en/newsroom/press-releases/2026-11-12-gartner-forecasts-artificial-intelligence-infrastructure-spending-to-represent-59-percent-of-total-global-artificial-intelligence-spending-in-2027) lists $2,746 billion for 2026. Both numbers come from the 2026 columns of Table 1. The estimates overlap and use different forecast vintages. Do not sum them or treat their ratio as a precise market share. Each panel uses a separate scale. The six largest AI categories appear in the film. Source rounding accounts for the $1 billion difference between the nine published AI components and the total.
