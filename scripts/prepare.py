from cache import read_json

"""Generate compact offline snapshots. See README for inputs."""

import csv, json, zipfile, re, unicodedata, datetime
from pathlib import Path
from collections import defaultdict


def read(n):
    return read_json("raw/" + n)


C = {
    x["cca3"]: [x["name"]["common"], *x["latlng"], x["cca2"], x["ccn3"]]
    for x in json.load(open("node_modules/world-countries/countries.json"))
}
iso = {v[3]: k for k, v in C.items()}
iso.update(EL="GRC", UK="GBR")
for k, (a, b) in dict(
    USA=(38, -96),
    CAN=(53, -104),
    GBR=(53, -2),
    FRA=(46.5, 2),
    CHN=(34, 106),
    AUS=(-28, 134),
    RUS=(57, 65),
    JPN=(36, 138),
    BRA=(-12, -51),
    NLD=(52.3, 5.4),
    DEU=(51, 10.5),
    ITA=(42, 12),
    NOR=(61, 9),
).items():
    C[k][1:3] = [a, b]
historical = dict(
    GBRIND=["British India", 23, 80],
    USSR=["Russia / USSR", 57, 58],
    WDEU=["West Germany", 50, 8],
    AUTHUN=["Habsburg territories", 48, 16],
    OTTO=["Ottoman Empire", 39, 34],
    CZSK=["Czechoslovakia", 49, 18],
    STRAITS=["Straits Settlements", 2, 103],
    YUG=["Yugoslav territories", 44, 20],
    AUSNSW=["New South Wales", -33, 148],
    ZOLL=["Zollverein", 51, 10],
    AUSVIC=["Victoria", -37, 145],
    ANT=["Dutch Antilles", 12, -69],
    NFLD=["Newfoundland", 49, -56],
    ZAFCAP=["Cape Colony", -33, 19],
    GBRWINDIES=["British West Indies", 16, -65],
    AUSSTH=["South Australia", -32, 135],
    PRUS=["Prussia", 52, 14],
    HAMBG=["Hamburg", 53, 10],
    INDOCHI=["French Indochina", 16, 106],
    EDEU=["East Germany", 52, 13],
    AUSQUE=["Queensland", -22, 145],
    AUSTAS=["Tasmania", -42, 147],
    ADEN=["Aden", 13, 45],
    SARD=["Kingdom of Sardinia", 45, 7],
    SWENOR=["Sweden–Norway", 60, 15],
    UKNLD=["United Kingdom of the Netherlands", 51, 5],
)
historical["2SICIL"] = ["Two Sicilies", 40, 15]
C.update(historical)
data = {k: defaultdict(list) for k in ["fdi", "trade", "pc", "gdp", "metro", "firms"]}
seen = set()
for x in csv.DictReader(open("raw/fdi.csv")):
    a, b, y = x["COUNTERPART_AREA"], x["REF_AREA"], x["TIME_PERIOD"]
    if (
        not x["OBS_VALUE"]
        or x["CONF_STATUS"] != "F"
        or a not in C
        or b not in C
        or a == b
    ):
        continue
    assert (y, a, b) not in seen and x["UNIT_MULT"] == "6" and x["CURRENCY"] == "USD"
    seen.add((y, a, b))
    data["fdi"][y].append([a, b, round(float(x["OBS_VALUE"]) * 1e6, 2)])
for y, rows in read("routes.json").items():
    for value, a, b in rows:
        a, b = ["ROU" if k == "ROM" else k for k in (a, b)]
        if a in C and b in C:
            data["trade"][y].append([a, b, round(value, 2)])
        if len(data["trade"][y]) >= 300:
            break
for name, mode in [("percap", "pc"), ("gdp", "gdp")]:
    for _, k, y, v in list(csv.reader(open("raw/" + name + ".csv")))[1:]:
        if k in C and int(y) >= 1800 and v:
            data[mode][y].append([k, None, float(v)])


def norm(s):
    return re.sub(
        "[^a-z]",
        "",
        unicodedata.normalize(
            "NFKD", s.lower().replace("ł", "l").replace("ø", "o").replace("ß", "ss")
        ),
    )


cities = {}
for ln in zipfile.ZipFile("raw/geo.zip").read("cities15000.txt").decode().splitlines():
    r = ln.split("\t")
    if r[7].startswith("PPLX"):
        continue
    for s in r[1:3] + r[3].split(","):
        key = (iso.get(r[8]), norm(s))
        if key not in cities or int(r[14]) > int(cities[key][14]):
            cities[key] = r
M = {}
m = read("metro.json")
g = m["dimension"]["metroreg"]["category"]
for k, n in g["label"].items():
    if not re.match("^[A-Z]{2}[0-9]", k):
        continue
    c = iso.get(k[:2])
    r = cities.get((c, norm(n.split(" / ")[0].split(" (")[0])))
    if not r or not c:
        continue
    M[k] = [n, c, float(r[4]), float(r[5]), r[1]]
    for y, i in m["dimension"]["time"]["category"]["index"].items():
        v = m["value"].get(str(g["index"][k] * m["size"][-1] + i))
        if v:
            data["metro"][y].append([k, c, round(v * 1e6)])
A = {
    "Santa Clara": (37.35, -121.96),
    "Sunnyvale": (37.37, -122.04),
    "San Jose": (37.34, -121.89),
    "San Francisco": (37.77, -122.42),
    "Redmond": (47.67, -122.12),
    "Austin": (30.27, -97.74),
    "Cupertino": (37.32, -122.03),
    "Mountain View": (37.39, -122.08),
    "Menlo Park": (37.45, -122.18),
    "Seattle": (47.61, -122.33),
    "Issaquah": (47.53, -122.03),
    "Bentonville": (36.37, -94.21),
    "Atlanta": (33.75, -84.39),
    "Dearborn": (42.32, -83.18),
    "Irving": (32.81, -96.95),
    "Spring": (30.08, -95.42),
    "Houston": (29.76, -95.37),
    "Purchase": (41.04, -73.71),
    "New Brunswick": (40.49, -74.45),
    "New York": (40.71, -74.01),
    "Dublin": (53.35, -6.26, "IRL"),
    "Hsinchu": (24.8, 120.97, "TWN"),
    "Ottawa": (45.42, -75.69, "CAN"),
    "Tel Aviv": (32.09, 34.78, "ISR"),
    "Bengaluru": (12.97, 77.59, "IND"),
    "Veldhoven": (51.42, 5.41, "NLD"),
    "Basel": (47.56, 7.59, "CHE"),
    "London": (51.51, -0.13, "GBR"),
}
F = {}
for line in Path("scripts/companies.txt").read_text().splitlines():
    k, n, path = line.split("|")
    a = (
        read("address" + k + ".json")["addresses"]["business"]["city"]
        .strip()
        .title()
        .split(",")[0]
    )
    a = {
        "Karnataka": "Bengaluru",
        "Bangalore": "Bengaluru",
        "Dr Veldhoven": "Veldhoven",
    }.get(a, a)
    geo = A[a]
    country = geo[2] if len(geo) == 3 else "USA"
    doc = read("facts" + k + ".json")["facts"]
    facts = doc.get("us-gaap", doc.get("ifrs-full", {}))
    years = {}
    for tag in [
        "RevenueFromContractWithCustomerExcludingAssessedTax",
        "RevenueFromContractWithCustomerIncludingAssessedTax",
        "Revenues",
        "Revenue",
        "SalesRevenueNet",
        "RevenueFromContractsWithCustomers",
        "RevenueFromSaleOfGoods",
    ]:
        for x in reversed(facts.get(tag, {}).get("units", {}).get("USD", [])):
            if x["form"] not in ["10-K", "20-F", "40-F"] or "start" not in x:
                continue
            if (
                350
                <= (
                    datetime.date.fromisoformat(x["end"])
                    - datetime.date.fromisoformat(x["start"])
                ).days
                <= 375
            ):
                years.setdefault(
                    x["end"][:4], [k, country, x["val"], x["end"], x["accn"], tag]
                )
    print(n, a, sorted(years.values(), key=lambda x: x[3])[-1:] or "NONE")
    if years:
        F[k] = [n, country, a, geo[0], geo[1], path.split("/")]
        for y, r in years.items():
            data["firms"][y].append(r)
for key, rows in data.items():
    print(key, len(rows), min(rows), max(rows), sum(len(x) for x in rows.values()))
print("companies", len(F), "metros", len(M))
json.dump(
    dict(C=C, M=M, F=F, data=data),
    open("src/data.json", "w"),
    separators=(",", ":"),
    ensure_ascii=False,
)
places = []
for r in {r[0]: r for r in cities.values()}.values():
    if int(r[14]) >= 150000 or r[7] == "PPLC":
        places.append([r[1], round(float(r[4]), 3), round(float(r[5]), 3), int(r[14])])
places.sort(key=lambda r: r[-1], reverse=True)
json.dump(
    places, open("src/places.json", "w"), separators=(",", ":"), ensure_ascii=False
)
