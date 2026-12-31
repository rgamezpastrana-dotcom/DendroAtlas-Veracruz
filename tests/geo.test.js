import test from "node:test";
import assert from "node:assert/strict";
import {project,unproject,visibleTiles,wrapLongitude,MAX_LAT} from "../src/geo.js";
test("proyección de Veracruz y transformación inversa",()=>{
 const p=project(19.5,-96.6,7);const c=unproject(p.x,p.y,7);assert.ok(Math.abs(c.lat-19.5)<1e-9);assert.ok(Math.abs(c.lon+96.6)<1e-9);
});
test("proyección del ecuador y meridiano central",()=>assert.deepEqual(project(0,0,0),{x:128,y:128}));
test("limita latitudes a Mercator",()=>assert.ok(Math.abs(project(90,0,7).y-project(MAX_LAT,0,7).y)<1e-8));
test("envuelve longitud",()=>{assert.equal(wrapLongitude(181),-179);assert.equal(wrapLongitude(-181),179);});
test("tiles con índices válidos y claves únicas",()=>{
 const ts=visibleTiles({lat:19.5,lon:-96.6},1000,650,7);assert.ok(ts.length>0);assert.equal(new Set(ts.map(t=>t.key)).size,ts.length);assert.ok(ts.every(t=>t.x>=0&&t.x<128&&t.y>=0&&t.y<128));
});
test("tiles a ambos lados del antimeridiano",()=>{
 const ts=visibleTiles({lat:0,lon:179.9},700,500,3);assert.ok(ts.some(t=>t.x===0));assert.ok(ts.some(t=>t.x===7));
});
test("sin solicitud de tiles fuera del área visible",()=>{
 for(const t of visibleTiles({lat:19.5,lon:-96.6},640,480,7)){assert.ok(t.left<640&&t.left+256>0);assert.ok(t.top<480&&t.top+256>0);}
});
