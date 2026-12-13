from bs4 import BeautifulSoup
import csv, json


def col(f):
    r = {}
    for row in BeautifulSoup(open("raw/" + f), "html.parser").select("tr"):
        cells = [c.get_text(strip=True) for c in row.select("td")]
        if len(cells) > 1 and cells[0].strip("*").isdigit():
            r[int(cells[0].strip("*"))] = float(cells[1].strip("$").replace(",", ""))
    return r


cpi, gbp = col("cpi"), col("gbp")
eur = {int(y[:4]): float(v) for y, v in list(csv.reader(open("raw/euro")))[1:]}
assert len(cpi) == 227 and len(gbp) == 188 and all(0.5 < x < 10 for x in gbp.values())
json.dump(dict(cpi=cpi, gbp=gbp, eur=eur), open("src/prices.json", "w"))
