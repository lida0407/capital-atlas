"""Rebuild UNCTAD rankings and verify source rows with a separate XLSX XML reader."""

from pathlib import Path
import csv, json, zipfile, math, sys, openpyxl
from xml.etree import ElementTree as ET
from decimal import Decimal
from string import ascii_uppercase

C = json.loads(Path("src/data.json").read_text())["C"]
names = {r[0]: k for k, r in C.items() if len(k) == 3}
names.update(
    dict(
        zip(
            """Republic of Moldova|Russian Federation|Republic of Korea|Congo|Congo, Democratic Republic of|São Tomé and Principe|Reunion|United Republic of Tanzania|Cabo Verde|Côte d'Ivoire|Saint Helena|Democratic People’s Republic of Korea|Hong Kong, China|Macao, China|Taiwan Province of China|Brunei Darussalam|Lao People's Democratic Republic|Viet Nam|Iran, Islamic Republic of|Syrian Arab Republic|State of Palestine|Bolivia, Plurinational State of|Venezuela, Bolivarian Republic of|Netherlands Antilles|Bahamas (the)|Marshall Islands (the)|Micronesia, Federated States of""".split(
                "|"
            ),
            "MDA RUS KOR COG COD STP REU TZA CPV CIV SHN PRK HKG MAC TWN BRN LAO VNM IRN SYR PSE BOL VEN ANT BHS MHL FSM".split(),
        )
    )
)
# Exclude Caribbean centres left out of the report's regional totals.
centres = set(
    "ANT TCA ATG BRB DMA GRD KNA LCA VCT AIA ABW BHS VGB CYM CUW MSR SXM".split()
)
obsolete = {"Belgium / Luxembourg", "Serbia and Montenegro", "Czechoslovakia (former)"}


# Check the independently inspected geography boundaries for this specific release.
def xml_rows(path):
    ns = "{http://schemas.openxmlformats.org/spreadsheetml/2006/main}"
    with zipfile.ZipFile(path) as z:
        strings = [
            "".join(t.itertext()) for t in ET.fromstring(z.read("xl/sharedStrings.xml"))
        ]
        cells = {}
        for c in ET.fromstring(z.read("xl/worksheets/sheet1.xml")).iter(ns + "c"):
            v = c.findtext(ns + "v")
            if v is not None:
                cells[c.attrib["r"]] = strings[int(v)] if c.get("t") == "s" else v
        return cells


results = {}
audit = []
for table, direction in enumerate(["in", "out"], 1):
    path = Path(f"raw/wir0{table}.xlsx")
    sheet = openpyxl.load_workbook(path, data_only=True).active
    rows = list(sheet.values)
    assert (
        "FDI " + direction + "flows" in rows[0][0]
        and rows[1][0] == "(Millions of dollars)"
    )
    assert rows[3][0] == "World"
    stop = next(i for i, r in enumerate(rows) if r[0] == "Memorandum")
    lookup = {}
    for i, row in enumerate(rows[4:stop], 5):
        name = row[0]
        if sheet[f"A{i}"].font.b:
            continue
        if name in obsolete:
            assert not any(row[16:])
            continue
        code = names[name]
        assert code in C and code not in lookup
        lookup[code] = i
    assert len(lookup) == (212 if table == 1 else 187), len(lookup)
    caribbean = next(i for i, row in enumerate(rows) if row[0] == "Caribbean")
    oceania = next(i for i, row in enumerate(rows) if row[0] == "Oceania")
    xml = xml_rows(path)
    years = {}
    for j in range(16, 37):
        y = int(rows[2][j])
        assert y == 1989 + j
        # Check our exclusions against the published subtotal in each independent table.
        subtotal = sum(
            r[j] for r in rows[caribbean + 1 : oceania] if names[r[0]] not in centres
        )
        assert abs(subtotal - rows[caribbean][j]) < 0.00001, (
            direction,
            y,
            subtotal,
            rows[caribbean][j],
        )
        values = []
        for code, i in lookup.items():
            v = rows[i - 1][j]
            assert type(v) in (float, int) and math.isfinite(v)
            if code not in centres and v != 0:
                values.append([code, v * 1_000_000, i])
        values.sort(key=lambda t: (-t[1], t[0]))
        col = ascii_uppercase[j] if j < 26 else "A" + ascii_uppercase[j - 26]
        assert xml[col + "3"] == str(y)
        # This path selects by name, independent of style and column conversion.
        check = []
        for i in range(5, stop + 1):
            n = xml["A" + str(i)]
            if n in names and names[n] not in centres:
                num = Decimal(xml[col + str(i)]) * 1_000_000
                if num:
                    check.append((num, names[n], i, n))
        check.sort(key=lambda t: (-t[0], t[1]))
        assert len(check) == len(values) >= 100
        for k, (usd, code, i, n) in enumerate(check):
            assert (
                values[k][0] == code
                and abs(float(usd) - values[k][1]) < 0.001
                and i == values[k][2]
            )
            if k < 100:
                assert usd > 0
                audit.append(
                    [
                        y,
                        direction,
                        1 + sum(a[0] > usd for a in check),
                        code,
                        n,
                        usd,
                        "wir26_tab0" + str(table) + ".xlsx",
                        col + str(i),
                    ]
                )
        years[y] = dict(world=rows[3][j] * 1e6, values=values)
    results[direction] = years
assert results["in"][2007]["values"][0] == ["USA", 215952000000, 53]
assert len(audit) == 4200
target = Path("src/fdi.json")
if "--check" in sys.argv:
    assert json.loads(target.read_text()) == json.loads(json.dumps(results))
    assert list(csv.reader(open("FDI Top 100.csv", encoding="utf-8-sig")))[1:] == [
        list(map(str, r)) for r in audit
    ]
else:
    target.write_text(json.dumps(results, separators=(",", ":")))
    with open("FDI Top 100.csv", "w", encoding="utf-8-sig") as file:
        w = csv.writer(file)
        w.writerow(
            [
                "year",
                "direction",
                "rank",
                "code",
                "economy",
                "current_USD",
                "UNCTAD_file",
                "cell",
            ]
        )
        w.writerows(audit)
print(
    "Verified", len(audit), "ranked values for 2005–2025 against UNCTAD source cells."
)
print(results["in"][2007]["values"][:10])
