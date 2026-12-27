from pathlib import Path
from base64 import b64encode
import re
d=Path(__file__).resolve().parent
h=(d/'index.html').read_text()
css=(d/'forge.css').read_text()
for f,t in [('hearth.webp','image/webp'),('basin.webp','image/webp'),('grain.svg','image/svg+xml'),('Caveat_400Regular.ttf','font/ttf')]:
 css=css.replace(f,'data:'+t+';base64,'+b64encode((d/f).read_bytes()).decode())
h=h.replace('<link rel=stylesheet href=forge.css>','<style>'+css+'</style>')
for f in ['catalog.js','stories.js','engine.js','drawings.js','sound.js','forge.js','readings.js']:
 h=h.replace('<script src="'+f+'"></script>','<script>'+(d/f).read_text()+'</script>')
h=h.replace('</html>','<!--'+(d/'OFL.txt').read_text()+'--></html>')
assert h.count('data:')>=4 and h.count('</script>')==7 and '<script src' not in h
Path('SARD-0.3.html').write_text(h)
