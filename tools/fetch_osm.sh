#!/usr/bin/env bash
# Download OpenStreetMap data for the USC area in tiles (the OSM API caps each request).
# Output: raw/t_*.osm   Then run: python3 tools/parse_osm.py && python3 tools/prep_world_1.py && python3 tools/prep_world_2.py
set -euo pipefail
cd "$(dirname "$0")/.."; mkdir -p raw
i=0
for la in 34.0140 34.0184 34.0228 34.0272 34.0316; do
  for lo in -118.2935 -118.2895 -118.2855 -118.2815; do
    la2=$(python3 -c "print(round(min($la+0.0044,34.0352),4))"); lo2=$(python3 -c "print(round($lo+0.0040,4))")
    curl -s -m 120 -A "usc-simulator (github.com/shyamsubramanyam/usc-simulator)" \
      "https://api.openstreetmap.org/api/0.6/map?bbox=$lo,$la,$lo2,$la2" -o raw/t_$i.osm
    echo "tile $i: $(stat -c%s raw/t_$i.osm 2>/dev/null || stat -f%z raw/t_$i.osm) bytes"; i=$((i+1)); sleep 1
  done
done
