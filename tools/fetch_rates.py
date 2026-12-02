"""Refresh Treasury yields and ICE BofA credit spreads from FRED (seeds the trading terminal)."""
import json, pathlib, urllib.request
ROOT = pathlib.Path(__file__).resolve().parent.parent
SERIES = ['DGS3MO','DGS1','DGS2','DGS5','DGS7','DGS10','DGS20','DGS30','BAMLC0A0CM','BAMLH0A0HYM2',
          'BAMLC0A1CAAA','BAMLC0A2CAA','BAMLC0A3CA','BAMLC0A4CBBB','BAMLH0A1HYBB','BAMLH0A2HYB','BAMLH0A3HYC']
out = {}
for s in SERIES:
    rows = urllib.request.urlopen(f'https://fred.stlouisfed.org/graph/fredgraph.csv?id={s}', timeout=30).read().decode().splitlines()
    d, v = [r for r in rows[1:] if not r.endswith(',.')][-1].split(',')
    out[s] = {'date': d, 'value': float(v)}; print(s, d, v)
(ROOT / 'data' / 'rates.json').write_text(json.dumps({'source': 'FRED (St. Louis Fed)', 'series': out}, indent=1))
