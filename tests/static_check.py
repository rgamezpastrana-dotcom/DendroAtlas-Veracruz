from pathlib import Path
from html.parser import HTMLParser
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from urllib.request import urlopen
import functools, re
base=Path(__file__).resolve().parents[1]
class Parser(HTMLParser):
    def __init__(self):
        super().__init__(); self.ids=[]; self.urls=[]
    def handle_starttag(self,tag,attrs):
        attrs=dict(attrs)
        if "id" in attrs:self.ids.append(attrs["id"])
        for key in ("href","src"):
            if key in attrs and attrs[key].startswith("./"):self.urls.append(attrs[key])
p=Parser();p.feed((base/"index.html").read_text())
assert len(p.ids)==len(set(p.ids)), "IDs duplicados"
for string in re.findall(r'getElementById\("([^"]+)"\)',"\n".join(f.read_text() for f in (base/"src").glob("*.js"))):
    assert string in p.ids, f"ID inexistente {string}"
assert len(p.urls)>=2
assert 'import("./src/dendroatlas-0.4.0.js")' in (base/"index.html").read_text()
class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass
server=ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Handler,directory=str(base.parent)))
Thread(target=server.serve_forever,daemon=True).start()
url=f"http://127.0.0.1:{server.server_port}/{base.name}/"
try:
    for path in ["index.html","assets/styles.css","src/app.js","src/config.js","src/map.js","src/geo.js","docs/AUDITORIA-1A.md","docs/AUDITORIA-1B.md","docs/AUDITORIA-1B-1.md","src/dendroatlas-0.4.0.js","assets/styles-0.4.0.css","src/boundary.js","src/boundary-geometry.js","data/geo/veracruz.geojson","data/geo/veracruz.metadata.json","src/catalog-data.js","src/catalog.js","docs/AUDITORIA-2A-1.md","docs/AUDITORIA-2A-2.md","data/catalog/catalogo-veracruz-2020-v0.1.0.json","data/catalog/catalogo-veracruz-2020-v0.1.0.metadata.json","data/catalog/comparacion-familias-2020-2025.csv","data/catalog/auditoria-2A-1.json","data/taxonomy/conciliacion-2026-v0.1.0.json","data/taxonomy/conciliacion-2026-v0.1.0.metadata.json","src/taxonomy.js","docs/AUDITORIA-2B-3.md"]:
        with urlopen(url+path) as r:
            assert r.status==200 and len(r.read())>0,path
finally:
    server.shutdown()
for file in p.urls:
    assert (base/file).is_file(),file
assert (base/".nojekyll").is_file()
print("PASS: IDs únicos y referencias DOM válidas; archivos accesibles bajo una ruta de proyecto; enlaces locales y .nojekyll presentes.")
