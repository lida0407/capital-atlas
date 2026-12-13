"""Recreate the source table for EP00 from the same data used by the film."""

from pathlib import Path
import csv
import json

root = Path(__file__).resolve().parents[2]
data = json.loads((root / "scripts/films/ai.json").read_text())
out = root / "Films/ai/EP00 - Figures.csv"
stanford = (
    "https://hai.stanford.edu/assets/files/ai_index_report_2026_chapter_4_economy.pdf"
)
crunch = "https://news.crunchbase.com/venture/"
gartner = "https://www.gartner.com/en/newsroom/press-releases/"
rows = []


def row(
    period, status, metric, geography, group, value, source, url, units="USD billions"
):
    rows.append([period, status, metric, geography, group, value, units, source, url])


names = json.loads((root / "src/data.json").read_text())["C"]
for year, value in data["global"].items():
    row(
        year,
        "Historical",
        "Private AI investment",
        "World",
        "Total",
        value,
        "Stanford AI Index 2026 / Quid, Fig. 4.2.1",
        stanford + "#page=8",
    )
for country, value in data["countries2025"].items():
    row(
        "2025",
        "Historical",
        "Private AI investment",
        names[country][0],
        "By country",
        value,
        "Stanford AI Index 2026 / Quid, Fig. 4.2.8",
        stanford + "#page=12",
    )
for group, value in data["areas2025"].items():
    row(
        "2025",
        "Historical",
        "Private AI investment",
        "World",
        group,
        value,
        "Stanford AI Index 2026 / Quid, Fig. 4.2.17",
        stanford + "#page=18",
    )
update = data["update2026"]
v = update["venture"]
row(
    "2026-10",
    "Reported",
    "Single financing round",
    "China",
    "DeepSeek",
    v["octoberDeepSeek"],
    "Crunchbase, 3 Nov 2026",
    crunch + "october-2026-global-startup-funding-strong-china-deepseek/",
)
november = crunch + "november-2026-global-startup-funding-anthropic-ipo-numbers/"
row(
    "2026-11",
    "Reported",
    "AI venture funding",
    "World",
    "Month total",
    v["novemberAI"],
    "Crunchbase, 3 Dec 2026",
    november,
)
row(
    "2026-11",
    "Reported",
    "AI share of all venture funding",
    "World",
    "Monthly share",
    v["novemberAIshare"],
    "Crunchbase, 3 Dec 2026",
    november,
    "%",
)
for key, release in [
    (
        "IT",
        "2026-10-21-gartner-forecasts-worldwide-it-spending-to-grow-15-percent-in-2027-totaling-7-point-35-trillion",
    ),
    (
        "AI",
        "2026-11-12-gartner-forecasts-artificial-intelligence-infrastructure-spending-to-represent-59-percent-of-total-global-artificial-intelligence-spending-in-2027",
    ),
]:
    forecast = update[key]
    for group, value in {"Total": forecast["total"], **forecast["segments"]}.items():
        row(
            "2026",
            "Full-year forecast",
            key + " spending",
            "World",
            group,
            value,
            forecast["source"],
            gartner + release,
        )
with out.open("w", newline="", encoding="utf-8-sig") as file:
    writer = csv.writer(file)
    writer.writerow(
        [
            "Period",
            "Status",
            "Measure",
            "Geography",
            "Category",
            "Value",
            "Unit",
            "Source",
            "Source URL",
        ]
    )
    writer.writerows(rows)
print(len(rows), "observations")
