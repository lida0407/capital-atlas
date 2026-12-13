import openpyxl, collections, heapq, json

flows = collections.defaultdict(list)
for i in [1, 2, 3]:
    for o, d, y, f, *_ in openpyxl.load_workbook(
        "raw/trade%d.xlsx" % i, read_only=True
    ).active.iter_rows(min_row=2, values_only=True):
        if f and f > 0 and o != d:
            a = flows[int(y)]
            (heapq.heappush if len(a) < 600 else heapq.heappushpop)(a, (f, o, d))
    print(i, len(flows), flush=True)
json.dump(
    {k: sorted(v, reverse=True) for k, v in flows.items()}, open("raw/routes.json", "w")
)
