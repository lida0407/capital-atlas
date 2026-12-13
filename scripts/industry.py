"""Aggregate WIOD using 43 national buyer tables without counting exports twice."""

import io, json, zipfile, openpyxl, math
from pathlib import Path

src = Path("raw/niot.zip")
years = range(2000, 2015)
values = {y: [[0.0] * 56 for _ in range(56)] for y in years}
codes = None
economies = []
with zipfile.ZipFile(src) as z:
    for member in sorted(z.namelist()):
        country = member[:3]
        book = openpyxl.load_workbook(
            io.BytesIO(z.read(member)), read_only=True, data_only=True
        )
        rows = iter(book.worksheets[1].values)
        keys = list(next(rows)[4:60])
        descriptions = list(next(rows)[4:60])
        if codes is None:
            codes = keys
        assert codes == keys
        for year in years:
            for origin in ["Domestic", "Imports"]:
                for supplier, code in enumerate(codes):
                    row = next(rows)
                    assert row[0] == year and row[1] == code and row[3] == origin, (
                        country,
                        year,
                        code,
                        origin,
                        row[:4],
                    )
                    for buyer, v in enumerate(row[4:60]):
                        assert type(v) in (float, int) and math.isfinite(v)
                        values[year][buyer][supplier] += v
            for _ in range(8):
                next(rows)
        economies.append(country)
        book.close()
assert len(set(economies)) == 43
for year, table in values.items():
    values[year] = [[round(x * 1e6) for x in row] for row in table]
    print(
        year,
        round(sum(map(sum, table))),
        min(map(min, table)),
        [
            codes[i]
            for i, r in enumerate(table)
            if sum(r) + sum(row[i] for row in table) == 0
        ],
    )
Path("src/industry.json").write_text(
    json.dumps(
        dict(
            codes=codes, descriptions=descriptions, economies=economies, values=values
        ),
        separators=(",", ":"),
    )
)
