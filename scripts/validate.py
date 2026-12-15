"""Independent cross-check using the read-only SQLite release and Python 3."""
import sqlite3
from pathlib import Path
from statistics import mean, median
from itertools import groupby

path = Path(__file__).resolve().parents[1] / 'data/college_town_home_sales.sqlite'
db = sqlite3.connect(path.as_uri() + '?mode=ro', uri=True)
db.row_factory = sqlite3.Row
rows = list(db.execute("""
    SELECT listing_id, city || ', ' || state city, university, sale_price p,
           beds, tax_annual_amount tax, miles_to_campus miles,
           strftime('%Y',sale_date) yr, strftime('%m',sale_date) mo,
           julianday(contract_date)-julianday(list_date) days
    FROM home_sales
"""))
assert len({r['listing_id'] for r in rows}) == len(rows)


def valid(r):
    return r['p'] is not None and 10000 <= r['p'] <= 5000000


def groups(field):
    def key(r):
        return r[field]
    for name, group in groupby(sorted(rows, key=key), key):
        yield name, list(group)


def summarize(values):
    return (median(values) if values else None, len(values))


cities = {}
for city, group in groups('city'):
    prices = [r['p'] for r in group if r['p'] is not None]
    clean = [r['p'] for r in group if valid(r)]
    avg, mid = mean(prices), median(prices)
    cities[city] = avg, mean(clean)
    print('Q1', city, median(clean))
    print('Q2', city, avg, mid, 100*(avg-mid)/mid, 'top', sorted(prices)[-3:])
    print('Q7', city, summarize([r['p'] for r in group if valid(r) and r['beds'] == 3]))
    print('Q8', city, summarize([r['days'] for r in group if valid(r)
                                and 200000 <= r['p'] <= 400000 and r['days'] is not None]))

for city, pair in cities.items():
    a, b = [1 + sum(other[i] > pair[i] for other in cities.values()) for i in range(2)]
    print('Q3', city, a, b, 'gain', a-b, 'valid mean', pair[1])

for campus, group in groups('university'):
    clean = [r for r in group if valid(r)]
    a, b = [median(r['p'] for r in clean if r['yr'] == year) for year in ('2024','2025')]
    print('Q4', campus, a, b, 100*(b-a)/a)
    print('Q5', campus, median(r['days'] for r in clean if r['days'] is not None))
    taxed = [r for r in clean if r['tax'] is not None and 0 < 10*r['tax'] < r['p']]
    print('Q6', campus, 100*sum(r['tax'] for r in taxed)/sum(r['p'] for r in taxed))

print('Q9 Ann Arbor, MI 2025', [sum(r['city'] == 'Ann Arbor, MI' and r['yr'] == '2025'
                                    and r['mo'] == f'{m:02}' for r in rows) for m in range(1,13)])
matches = [r for r in rows if valid(r) and r['university'] == 'Purdue University'
           and r['p'] <= 400000 and r['beds'] is not None and r['beds'] >= 3]
print('Q10 Purdue', median(r['miles'] for r in matches if r['miles'] is not None), len(matches))
