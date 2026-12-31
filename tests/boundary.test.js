import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {validateBoundary,fitStudyBounds} from "../src/boundary-geometry.js";
import {project} from "../src/geo.js";
const bytes=readFileSync(new URL("../data/geo/veracruz.geojson",import.meta.url));
const fc=JSON.parse(bytes),meta=JSON.parse(readFileSync(new URL("../data/geo/veracruz.metadata.json",import.meta.url)));
test("datos: la huella SHA-256 coincide con la geometría entregada",()=>assert.equal(createHash("sha256").update(bytes).digest("hex"),meta.geojson_sha256));
test("datos: superficie y número de municipios auditados",()=>{assert.equal(meta.validation.municipal_count,212);assert.equal(meta.validation.municipal_invalid.length,0);assert.equal(meta.validation.symmetric_difference_pct,0);assert.ok(meta.geodesic_area_km2>70000&&meta.geodesic_area_km2<74000);});
test("geometría: clave 30, 3 polígonos y todas las posiciones esperadas",()=>{
 const result=validateBoundary(fc,meta);
 assert.equal(result.coordinateCount,58308);assert.equal(result.polygons.length,3);assert.deepEqual(result.bounds,[-98.681547,17.136965,-93.60794,22.471751]);
});
test("rechaza clave estatal incorrecta",()=>{
 const altered={...fc,features:[{...fc.features[0],properties:{...fc.features[0].properties,cvegeo:"21"}}]};
 assert.throws(()=>validateBoundary(altered,meta),/clave/);
});
test("rechaza geometría abierta",()=>{
 const altered=structuredClone(fc);altered.features[0].geometry.coordinates[0][0].pop();
 assert.throws(()=>validateBoundary(altered,meta),/Anillo no cerrado/);
});
test("rechaza discrepancias de metadatos",()=>assert.throws(()=>validateBoundary(fc,{...meta,coordinate_count_including_closure:1}),/metadatos/));
test("encuadre incluye la extensión de Veracruz en portátil, escritorio y móvil",()=>{
 const bounds=fc.bbox;
 for(const [w,h] of [[550,390],[840,600],[360,310],[1000,700]]){
   const view=fitStudyBounds(bounds,w,h),p=project(view.center.lat,view.center.lon,view.zoom);
   for(const [lat,lon] of [[bounds[3],bounds[0]],[bounds[1],bounds[2]]]){
     const c=project(lat,lon,view.zoom);
     assert.ok(Math.abs(c.x-p.x)<=w/2-28+1e-8);
     assert.ok(Math.abs(c.y-p.y)<=h/2-28+1e-8);
   }
 }
});
