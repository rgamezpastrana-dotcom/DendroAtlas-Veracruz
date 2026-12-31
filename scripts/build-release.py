#!/usr/bin/env python3
"""Assemble the native JS modules in dependency order into a version-named module.
No third-party compiler or npm dependencies. Maintains the original modular sources.
"""
from pathlib import Path
import json
import re
ROOT=Path(__file__).resolve().parents[1]
version=json.loads((ROOT/"package.json").read_text())["version"]
ordered=("config.js","geo.js","boundary-geometry.js","map.js","boundary.js","taxonomy.js","catalog-data.js","catalog.js","app.js")
parts=[f"// DendroAtlas Veracruz v{version}; generado por scripts/build-release.py.\n"]
for name in ordered:
    src=(ROOT/"src"/name).read_text()
    src=re.sub(r'^import\s+.*?;\s*$', '', src, flags=re.M)
    src=re.sub(r'^export\s+(?=const |function |async function |class )','',src,flags=re.M)
    parts.append(f"\n// Módulo original: {name}\n"+src.strip()+"\n")
(ROOT/"src"/f"dendroatlas-{version}.js").write_text("".join(parts))
(ROOT/"assets"/f"styles-{version}.css").write_bytes((ROOT/"assets"/"styles.css").read_bytes())
