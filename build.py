"""Build the game into a single self-contained index.html (served by GitHub Pages).

    python3 build.py

Concatenates src/shell.html + data/*.json + src/js/*.js (in filename order).
"""
import pathlib
ROOT = pathlib.Path(__file__).resolve().parent
shell = (ROOT / 'src' / 'shell.html').read_text()
world = (ROOT / 'data' / 'world.json').read_text()
wx = (ROOT / 'data' / 'weather.json').read_text()
rates = (ROOT / 'data' / 'rates.json').read_text()
js = '\n'.join(p.read_text() for p in sorted((ROOT / 'src' / 'js').glob('*.js')))
html = (shell
        + '\n<script type="application/json" id="worlddata">' + world + '</script>'
        + '\n<script type="application/json" id="wxdata">' + wx + '</script>'
        + '\n<script type="application/json" id="ratesdata">' + rates + '</script>'
        + '\n<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>'
        + '\n<script>\n' + js + '\n</script>\n</body>\n</html>\n')
(ROOT / 'index.html').write_text(html)
print(f'wrote index.html ({len(html)/1024:.0f} KB)')
