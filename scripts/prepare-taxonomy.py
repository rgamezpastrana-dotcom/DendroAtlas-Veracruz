#!/usr/bin/env python3
"""Construye la capa taxonómica de 2B.3 desde el CSV auditado de 2B.2b.
Uso: python scripts/prepare-taxonomy.py /ruta/conciliacion_integrada_2026.csv
"""
from pathlib import Path
from collections import Counter
import csv, hashlib, json, sys
ROOT = Path(__file__).resolve().parents[1]
INPUT = Path(sys.argv[1])
expected_source = "5d37b5cdaebf380da4672db755773cc285c4234ec0e2d2bf2a42cfb60580040b"
assert hashlib.sha256(INPUT.read_bytes()).hexdigest() == expected_source, "CSV distinto del auditado"
base = json.loads((ROOT/"data/catalog/catalogo-veracruz-2020-v0.1.0.json").read_text())
with INPUT.open(encoding="utf-8-sig", newline="") as f:
    reader = csv.DictReader(f)
    extra = [k for k in reader.fieldnames if k not in base[0]]
    rows = list(reader)
assert len(rows) == len(base) == 1375
by_id = {r["id_catalogo"]:r for r in rows}
assert len(by_id) == len(rows)
for b in base:
    r = by_id[b["id_catalogo"]]
    assert all(str(v)==r[k] for k,v in b.items()), b["id_catalogo"]
    assert r["evidencia_presencias_2b2b"] == "no_consultadas"
    assert r["estado_verificacion_api"] == "pendiente_live_check"
counts = Counter(r["estado_2b2b"] for r in rows)
keys = [r["clave_colxr_candidata_2b2b"] for r in rows if r["estado_2b2b"]=="consenso_triple"]
assert counts["consenso_triple"]==1155 and len(set(keys))==1154 and all(keys)
assert not any(r["clave_colxr_candidata_2b2b"] for r in rows if r["estado_2b2b"]!="consenso_triple")
file = "conciliacion-2026-v0.1.0.json"
# Matriz para evitar repetir decenas de nombres de campo por entrada; todos los valores se conservan como cadenas.
payload = {"fields":["id_catalogo",*extra],"rows":[[b["id_catalogo"],*[by_id[b["id_catalogo"]][k] for k in extra]] for b in base]}
out = ROOT/"data/taxonomy"
out.mkdir(exist_ok=True)
raw = json.dumps(payload, ensure_ascii=False, separators=(",",":")).encode()
(out/file).write_bytes(raw)
meta = {"version_datos":"0.1.0","archivo":file,"sha256":hashlib.sha256(raw).hexdigest(),"sha256_csv_2b2b":expected_source,"conteos":dict(counts),"entradas":1375,"claves_candidatas_distintas":1154,"wfo":"2026-12","kew":"16 (2026-06-04)","gbif_export_consultas":1425,"gbif_api_verificaciones":0,"presencias_consultadas":0,"namespace":"COL XR probable; checklist y versión no explícitos en exportación"}
(out/"conciliacion-2026-v0.1.0.metadata.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2)+"\n")
print("Capa:",len(raw),"bytes",meta["sha256"],counts)
