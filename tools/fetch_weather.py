"""Refresh the baked-in LA weather forecast (used when the live fetch is unavailable)."""
import json, pathlib, urllib.request
ROOT = pathlib.Path(__file__).resolve().parent.parent
url = ('https://api.open-meteo.com/v1/forecast?latitude=34.0206&longitude=-118.2854'
       '&hourly=temperature_2m,weather_code,cloud_cover,precipitation,wind_speed_10m&daily=sunrise,sunset'
       '&temperature_unit=fahrenheit&wind_speed_unit=mph&timezone=America%2FLos_Angeles&past_days=1&forecast_days=7')
w = json.load(urllib.request.urlopen(url, timeout=30)); h = w['hourly']
out = {'start': h['time'][0], 'src': 'Open-Meteo forecast (baked)',
       'T': [round(x) for x in h['temperature_2m']], 'C': h['weather_code'], 'K': h['cloud_cover'],
       'P': h['precipitation'], 'W': [round(x) for x in h['wind_speed_10m']],
       'sun': [[d, a, b] for d, a, b in zip(w['daily']['time'], w['daily']['sunrise'], w['daily']['sunset'])]}
(ROOT / 'data' / 'weather.json').write_text(json.dumps(out, separators=(',', ':')))
print('updated data/weather.json from', out['start'])
