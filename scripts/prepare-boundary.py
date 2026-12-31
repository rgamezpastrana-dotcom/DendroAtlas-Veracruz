#!/usr/bin/env python3
"""Extract only state 30 from the existing GeoSOCIAL INEGI-based full-resolution topology.
Usage: python scripts/prepare-boundary.py /path/GeoSOCIAL-main.zip
Uses native GEOS and PROJ for independent geometric and geodesic checks.
"""
import ctypes as c
import ctypes.util
import json
import hashlib
import math
from pathlib import Path
import sys
import zipfile

ROOT=Path(__file__).resolve().parents[1]
MEMBER="GeoSOCIAL-main/public/data/geo/municipios_municipal/30.topo.json"
MANIFEST="GeoSOCIAL-main/public/data/geo/manifest.json"
DIAG="GeoSOCIAL-main/public/data/geo/topology_diagnostics.json"
def sha(b):return hashlib.sha256(b).hexdigest()
def decode_topo(t):
    scale=t["transform"]["scale"]; translate=t["transform"]["translate"]
    arcs=[]
    for arc in t["arcs"]:
        x=y=0; out=[]
        for dx,dy in arc:
            x+=dx;y+=dy
            out.append([round(x*scale[0]+translate[0],6),round(y*scale[1]+translate[1],6)])
        arcs.append(out)
    def ring(ids):
        out=[]
        for i in ids:
            a=arcs[i] if i>=0 else list(reversed(arcs[~i]))
            if out:
                assert out[-1]==a[0], "Arcos desconectados"
                out.extend(a[1:])
            else:out.extend(a)
        assert len(out)>=4 and out[0]==out[-1], "Anillo no cerrado"
        return out
    def geometry(g):
        if g["type"]=="Polygon": coords=[ring(a) for a in g["arcs"]]
        elif g["type"]=="MultiPolygon":coords=[[ring(a) for a in p] for p in g["arcs"]]
        else:raise ValueError("Tipo no poligonal")
        return {"type":g["type"],"coordinates":coords}
    return geometry
def geos_checks(state, municipalities):
    lib=c.CDLL(ctypes.util.find_library("geos_c") or "libgeos_c.so.1")
    P=c.c_void_p
    def bind(n,ret,*args):
        f=getattr(lib,n);f.restype=ret;f.argtypes=list(args);return f
    ctx=bind("GEOS_init_r",P)()
    reader=bind("GEOSGeoJSONReader_create_r",P,P)(ctx)
    read=bind("GEOSGeoJSONReader_readGeometry_r",P,P,P,c.c_char_p)
    valid=bind("GEOSisValid_r",c.c_byte,P,P)
    destroy=bind("GEOSGeom_destroy_r",None,P,P)
    area=bind("GEOSArea_r",c.c_int,P,P,c.POINTER(c.c_double))
    def obj(g):
        p=read(ctx,reader,json.dumps(g,separators=(",",":")).encode())
        if not p:raise RuntimeError("GEOS no pudo leer geometría")
        return p
    def a(g):
        result=c.c_double()
        assert area(ctx,g,c.byref(result))==1
        return result.value
    items=[]
    try:
        sp=obj(state);items.append(sp)
        result={"state_valid":valid(ctx,sp)==1}
        invalid=[]
        for key,geometry in municipalities:
            gp=obj(geometry)
            if valid(ctx,gp)!=1:invalid.append(key)
            destroy(ctx,gp)
        result["municipal_count"]=len(municipalities)
        result["municipal_invalid"]=invalid
        assert result["state_valid"],"El polígono estatal es inválido"
        assert not invalid,"Municipios no válidos en topología de origen"
        mp=obj({"type":"GeometryCollection","geometries":[g for _,g in municipalities]});items.append(mp)
        union=bind("GEOSUnaryUnion_r",P,P,P)(ctx,mp)
        assert union,"Fallo de disolución independiente de municipios"
        items.append(union)
        result["municipal_union_valid"]=valid(ctx,union)==1
        result["topologically_equal_to_union"]=bind("GEOSEquals_r",c.c_byte,P,P,P)(ctx,sp,union)==1
        sym=bind("GEOSSymDifference_r",P,P,P,P)(ctx,sp,union)
        assert sym,"Fallo al comparar áreas"
        items.append(sym)
        result["state_area_degree2"]=a(sp)
        result["symmetric_difference_degree2"]=a(sym)
        result["symmetric_difference_pct"]=a(sym)/a(sp)*100
        assert result["municipal_union_valid"] and result["symmetric_difference_pct"]<0.0001
        return result
    finally:
        for p in reversed(items):destroy(ctx,p)
        bind("GEOSGeoJSONReader_destroy_r",None,P,P)(ctx,reader)
        bind("GEOS_finish_r",None,P)(ctx)
def geodesic_area(geom):
    proj=c.CDLL(ctypes.util.find_library("proj") or "libproj.so.25")
    init=proj.geod_init;init.argtypes=[c.c_void_p,c.c_double,c.c_double];init.restype=None
    polygonarea=proj.geod_polygonarea;polygonarea.argtypes=[c.c_void_p,c.POINTER(c.c_double),c.POINTER(c.c_double),c.c_int,c.POINTER(c.c_double),c.POINTER(c.c_double)];polygonarea.restype=None
    geod=c.create_string_buffer(4096);init(geod,6378137.,1/298.257223563)
    def arearing(r):
        n=len(r);lat=(c.c_double*n)(*[p[1] for p in r]);lon=(c.c_double*n)(*[p[0] for p in r])
        A=c.c_double();P=c.c_double();polygonarea(geod,lat,lon,n,c.byref(A),c.byref(P))
        return abs(A.value)
    polys=[geom["coordinates"]] if geom["type"]=="Polygon" else geom["coordinates"]
    return sum(arearing(p[0])-sum(arearing(r) for r in p[1:]) for p in polys)/1e6

def main():
    archive=Path(sys.argv[1])
    with zipfile.ZipFile(archive) as z:
        raw=z.read(MEMBER);m=json.loads(z.read(MANIFEST));d=json.loads(z.read(DIAG))
    t=json.loads(raw)
    assert t["metadatos"]["cve_ent"]=="30"
    assert "diciembre de 2025" in t["metadatos"]["Fuente_informacion_vectorial"]
    assert t["transform"]["scale"]==[1e-6,1e-6]
    geometry=decode_topo(t)
    e=t["objects"]["entidad"]["geometries"]
    assert len(e)==1 and e[0]["properties"]["cvegeo"]=="30"
    g=geometry(e[0])
    ms=t["objects"]["municipios"]["geometries"]
    assert len(ms)==212 and len({m["properties"]["cvegeo"] for m in ms})==212
    municipios=[(m["properties"]["cvegeo"],geometry(m)) for m in ms]
    result=geos_checks(g,municipios)
    area=geodesic_area(g)
    polygons=[g["coordinates"]] if g["type"]=="Polygon" else g["coordinates"]
    coords=[p for polygon in polygons for ring in polygon for p in ring]
    bbox=[min(x[0] for x in coords),min(x[1] for x in coords),max(x[0] for x in coords),max(x[1] for x in coords)]
    assert -99<bbox[0]<-98 and -94<bbox[2]<-93 and 17<bbox[1]<18 and 22<bbox[3]<23
    assert 70000<area<74000
    assert all(math.isfinite(x) for p in coords for x in p)
    fc={"type":"FeatureCollection","bbox":bbox,"features":[{"type":"Feature","properties":e[0]["properties"],"geometry":g}]}
    out=ROOT/"data/geo/veracruz.geojson";out.parent.mkdir(parents=True,exist_ok=True)
    text=(json.dumps(fc,ensure_ascii=False,separators=(",",":"))+"\n").encode()
    out.write_bytes(text)
    meta={"source":"INEGI — Marco Geoestadístico, diciembre de 2025 (derivado por GeoSOCIAL)",
         "source_documentation":"https://www.inegi.org.mx/servicios/catalogoUnico.html",
         "direct_entity_service":"https://gaia.inegi.org.mx/wscatgeo/v2/geo/mgee/30",
         "direct_entity_service_checked":False,
         "source_archive":archive.name,"source_archive_sha256":sha(archive.read_bytes()),
         "source_member":MEMBER,"source_member_sha256":sha(raw),
         "source_manifest_generated":m["generatedAtIso"],"source_topology_generated":d["generatedAtIso"],
         "source_metadata":t["metadatos"],"source_methodology":d["methodology"],
         "original_or_derived":"Derivado de la disolución de municipios oficiales, no descarga directa de AGEE.",
         "retained_simplification":"Sin simplificación adicional; cuantización preexistente de 1e-6 grados.",
         "crs":"EPSG:4326 (longitud, latitud; datum representado en WGS84)", "bbox":bbox,
         "geometry_type":g["type"],"polygon_count":len(polygons),"ring_count":sum(len(p) for p in polygons),
         "coordinate_count_including_closure":len(coords),"geodesic_area_km2":round(area,4),
         "geodesic_method":"PROJ geod_polygonarea, WGS84, anillos interiores restados",
         "validation":result,"geojson_sha256":sha(text)}
    (ROOT/"data/geo/veracruz.metadata.json").write_text(json.dumps(meta,ensure_ascii=False,indent=2)+"\n")
    print(json.dumps({k:meta[k] for k in ["bbox","geometry_type","polygon_count","ring_count","coordinate_count_including_closure","geodesic_area_km2","validation","geojson_sha256"]},indent=2))
if __name__=="__main__":main()
