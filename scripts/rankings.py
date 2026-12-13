from cache import read_json

"""Build two fixed 2026 cohorts and match earlier observations by publisher ID."""
import json, re, zipfile, unicodedata, math
from collections import defaultdict, Counter
from pathlib import Path


def read(n):
    return read_json(n)


def norm(n):
    return re.sub(
        "[^a-z0-9]",
        "",
        unicodedata.normalize(
            "NFKD", n.lower().replace("ł", "l").replace("ø", "o").replace("ß", "ss")
        ),
    )


base = read("src/data.json")
C = base["C"]
codes = {v[0]: k for k, v in C.items()}
codes.update(
    {
        "Czech Republic": "CZE",
        "Turkey": "TUR",
        "Congo": "COG",
        "Côte d'Ivoire": "CIV",
        "Democratic Republic of the Congo": "COD",
        "Hong Kong, China": "HKG",
        "Lao PDR": "LAO",
        "Macao, China": "MAC",
    }
)
iso = {v[3]: k for k, v in C.items() if len(v) > 3}
U = {}
for name, country, region, lat, lon, rank, econ, *_ in read("raw/oxcities"):
    U["u" + str(rank)] = [name, codes[country], lat, lon, rank, econ]
states = dict(
    zip(
        "Alabama Alaska Arizona Arkansas California Colorado Connecticut Delaware Florida Georgia Hawaii Idaho Illinois Indiana Iowa Kansas Kentucky Louisiana Maine Maryland Massachusetts Michigan Minnesota Mississippi Missouri Montana Nebraska Nevada New-Hampshire New-Jersey New-Mexico New-York North-Carolina North-Dakota Ohio Oklahoma Oregon Pennsylvania Rhode-Island South-Carolina South-Dakota Tennessee Texas Utah Vermont Virginia Washington West-Virginia Wisconsin Wyoming".split(),
        "AL AK AZ AR CA CO CT DE FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY".split(),
    )
)
states["District-of-Columbia"] = "DC"


def listing(y):
    return read("raw/list" + str(y))["organizationList"]["organizationsLists"]


f = listing(26)[:1000]
names = {norm(x["city"]) for x in f} | {norm(x[0]) for x in U.values()}
centres = defaultdict(list)
geo = {}
for line in zipfile.ZipFile("raw/cities500.zip").open("cities500.txt"):
    ln = line.decode()
    r = ln.split("\t")
    if r[7] != "PPLX" and int(r[14]) > 20000:
        for alias in {norm(r[1]), norm(r[2])} & names:
            centres[iso.get(r[8]), alias].append([float(r[4]), float(r[5])])
    if r[7] == "PPLX" and norm(r[1]) not in names:
        continue
    co = iso.get(r[8])
    st = r[10] if co == "USA" else ""
    for n in r[1:3] + r[3].split(","):
        key = co, st, norm(n)
        if key[2] in names and (key not in geo or int(r[14]) > int(geo[key][14])):
            geo[key] = r


def fid(x):
    return "f" + x["naturalId"].split("/")[-1]


heads = {}
for x in f:
    c = codes[x["country"]]
    name = x["city"].strip()
    state = states.get(x.get("state", "").replace(" ", "-"), "") if c == "USA" else ""
    r = geo.get((c, state, norm(name)))
    heads[(c, state, name)] = (r[1], float(r[4]), float(r[5])) if r else None
# Approximate city centres for unmatched localities and ambiguous aliases.
manual = {
    "BMU Pembroke": (32.30, -64.79),
    "CAN Woodbridge": (43.79, -79.59),
    "CHE Worblaufen": (46.98, 7.46),
    "CHN Wuhu City": (31.35, 118.38),
    "CHN Zouping": (36.86, 117.74),
    "DNK Bagsværd": (55.76, 12.46),
    "FRA Nanterre Cedex": (48.89, 2.21),
    "KOR Pohang-si": (36.02, 129.36),
    "NOR Fornebu": (59.90, 10.63),
    "USA Abbott Park": (42.30, -87.89),
    "USA Mayfield Village": (41.55, -81.44),
    "ZAF Bellville": (-33.9, 18.63),
    "ZAF Fairland": (-26.13, 27.95),
    "IND New Delhi": (28.61, 77.21),
}
macro = {
    "Finance": [
        "Banking",
        "Insurance",
        "Diversified Financials",
        "Banking and Financial Services",
    ],
    "Technology": [
        "IT Software & Services",
        "Technology Hardware & Equipment",
        "Semiconductors",
        "Semiconductor",
        "Telecommunications Services",
    ],
    "Healthcare": [
        "Drugs & Biotechnology",
        "Health Care Equipment & Services",
        "Medical Equipment & Services",
    ],
    "Energy": ["Oil & Gas Operations", "Utilities"],
    "Industrials": [
        "Construction",
        "Capital Goods",
        "Transportation",
        "Business Services & Supplies",
        "Aerospace & Defense",
        "Trading Companies",
        "Conglomerates",
    ],
    "Materials": ["Chemicals", "Materials", "Construction, Chemicals, Raw Materials"],
    "Consumer": [
        "Consumer Durables",
        "Food, Drink & Tobacco",
        "Retailing",
        "Household & Personal Products",
        "Food Markets",
        "Hotels, Restaurants & Leisure",
        "Media",
        "Retail and Wholesale",
        "Restaurants",
    ],
}
parent = {sector: group for group, children in macro.items() for sector in children}
paths = {norm(v[0]): v[5] for v in base["F"].values()}


def classify(x):
    n = norm(x["organizationName"])
    if n in paths:
        return paths[n]
    s = x["industry"]
    if s == "Technology Hardware & Equipment":
        return ["Technology", "Hardware", "Other hardware & equipment"]
    if s in ["Semiconductors", "Semiconductor"]:
        return ["Technology", "Hardware", "Semiconductors"]
    if s == "IT Software & Services":
        if n in ["oracle", "sap", "servicenow", "intuit"]:
            return ["Technology", "Software", "Enterprise software"]
        if n in ["tencentholdings", "baidu", "naver", "netease", "meituan"]:
            return ["Technology", "Internet", "Online platforms"]
        return ["Technology", "IT software & services"]
    return [parent[s], s]


def dist(a, b):
    x, y = map(math.radians, a)
    u, v = map(math.radians, b)
    return 12742 * math.asin(
        math.sqrt(
            math.sin((x - u) / 2) ** 2
            + math.cos(x) * math.cos(u) * math.sin((y - v) / 2) ** 2
        )
    )


# Prefer a city-centre point over the centroid of an extended urban area.
for u in U.values():
    candidates = centres[u[1], norm(u[0])]
    if candidates:
        match = min(candidates, key=lambda ll: dist(u[2:4], ll))
        if dist(u[2:4], match) < 100:
            u[2:4] = match


def nearest(c, ll):
    return min(
        [(dist(ll, v[2:4]), k) for k, v in U.items() if v[1] == c], default=(1e6, None)
    )


P = {}
ambiguous = Counter(h[2] for h in heads)
for x in f:
    c = codes[x["country"]]
    name = x["city"].strip()
    state = states.get(x.get("state", "").replace(" ", "-"), "") if c == "USA" else ""
    found = heads[c, state, name]
    ll = manual.get(c + " " + name) or found[1:]
    city = name + (", " + (state or c) if ambiguous[name] > 1 else "")
    km, uk = nearest(c, ll)
    P[fid(x)] = [
        x["organizationName"].strip(),
        c,
        city,
        *[round(v, 4) for v in ll],
        classify(x),
        x["rank"],
        x["uri"],
        uk if km <= 35 else None,
        x["industry"],
    ]
for v in U.values():
    v.append(None)
for k, v in base["M"].items():
    km, uk = nearest(v[1], v[2:4])
    if km < 10 and norm(U[uk][0]) in [norm(v[0]), norm(v[4])]:
        U[uk][6] = k
annual = {}
for y in range(11, 27):
    src = Path("raw/list" + str(y).zfill(2))

    series = []
    for x in read(src)["organizationList"]["organizationsLists"]:
        k = fid(x)
        if (
            k not in P
            or x.get("revenue") is None
            or "TEST-" in x.get("organizationName", "")
        ):
            continue
        assert x["year"] == 2000 + y
        series.append([k, P[k][1], round(x["revenue"] * 1e6)])
    if len(series) > 100:
        assert len(series) == len(set(row[0] for row in series))
        annual[2000 + y] = series
print(
    len(U),
    len(set(u[1] for u in U.values())),
    sum(bool(u[6]) for u in U.values()),
    len(P),
    len(set(p[1] for p in P.values())),
    sum(bool(p[8]) for p in P.values()),
    len(set(p[8] for p in P.values() if p[8])),
)
print({y: len(r) for y, r in annual.items()})
print(sum(map(len, annual.values())))
Path("src/rankings.json").write_text(
    json.dumps(dict(U=U, P=P, annual=annual), ensure_ascii=False, separators=(",", ":"))
)
