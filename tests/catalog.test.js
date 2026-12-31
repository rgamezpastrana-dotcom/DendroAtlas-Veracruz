import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {CATALOG_DATA,validateCatalog,catalogStats,filterCatalog,groupCatalog,getCatalogOptions,catalogPage,catalogCSV,normalizeCatalogText} from "../src/catalog-data.js";
const bytes=readFileSync(new URL("../data/catalog/"+CATALOG_DATA.file,import.meta.url));
const rows=JSON.parse(bytes);
const metadata=JSON.parse(readFileSync(new URL("../data/catalog/"+CATALOG_DATA.metadata,import.meta.url)));
test("integridad byte a byte y recuentos del catálogo auditado",()=>{
 assert.equal(createHash("sha256").update(bytes).digest("hex"),metadata.sha256);
 assert.deepEqual(validateCatalog(rows,metadata),{entradas:1375,familias:119,generos:482,hibridos:1});
});
test("rechazo de catálogo parcial, duplicado y clasificación no verificada",()=>{
 assert.throws(()=>validateCatalog(rows.slice(1),metadata),/Número/);
 const duplicate=[...rows];duplicate[1]=duplicate[0];assert.throws(()=>validateCatalog(duplicate,metadata),/Inconsistencia/);
 const invalid=[...rows];invalid[0]={...invalid[0],validacion_taxonomica:"aceptado"};assert.throws(()=>validateCatalog(invalid,metadata),/Inconsistencia/);
 assert.throws(()=>validateCatalog(rows,{...metadata,conteos:{...metadata.conteos,generos:483}}),/Recuentos/);
});
test("búsqueda sin distinción de mayúsculas, tildes y espacios",()=>{
 assert.equal(normalizeCatalogText("  Cédrela   ODORATA  "),"cedrela odorata");
 assert.equal(filterCatalog(rows,{query:"  Cédrela   ODORATA  "})[0].nombre_cientifico_fuente,"Cedrela odorata");
 assert.equal(filterCatalog(rows,{query:"Rhizophora x harrisonii"})[0].tipo_nombre,"hibrido_nominal");
 assert.equal(filterCatalog(rows,{query:"especie_inexistente"}).length,0);
});
test("filtros por familia y género son intersecciones",()=>{
 const fabaceae=filterCatalog(rows,{family:"Fabaceae"});
 assert.equal(fabaceae.length,225);
 const quercus=filterCatalog(rows,{family:"Fagaceae",genus:"Quercus"});
 assert.equal(quercus.length,48);
 assert.ok(quercus.every(r=>r.familia_fuente==="Fagaceae"&&r.genero_fuente==="Quercus"));
 assert.equal(filterCatalog(rows,{family:"Fabaceae",genus:"Quercus"}).length,0);
 assert.equal(filterCatalog(rows,{family:"Fagaceae",genus:"Quercus",query:"germana"}).length,1);
 assert.deepEqual(getCatalogOptions(filterCatalog(rows,{family:"Fagaceae"}),"genero_fuente"),["Fagus","Quercus"]);
});
test("riqueza calculada por selección y doble adscripción Mayna",()=>{
 assert.deepEqual(groupCatalog(rows,"familia_fuente")[0],{name:"Fabaceae",count:225});
 assert.deepEqual(groupCatalog(rows,"genero_fuente")[0],{name:"Quercus",count:48});
 assert.equal(groupCatalog(rows,"familia_fuente").reduce((n,g)=>n+g.count,0),1375);
 assert.equal(groupCatalog(rows,"genero_fuente").reduce((n,g)=>n+g.count,0),1375);
 const mayna=filterCatalog(rows,{genus:"Mayna"});assert.deepEqual(catalogStats(mayna),{entradas:2,familias:2,generos:1,hibridos:0});
});
test("paginación de catálogo, límites y selección vacía",()=>{
 assert.equal(catalogPage(rows).pages,55);
 const last=catalogPage(rows,900);assert.equal(last.page,55);assert.equal(last.rows.length,25);assert.equal(last.end,1375);
 const empty=catalogPage([],1);assert.deepEqual(empty,{page:0,pages:0,start:0,end:0,rows:[]});
 assert.equal(catalogPage(rows,1,50).rows.length,50);
 assert.equal(catalogPage(rows,1,10).rows.length,25);
});
test("exportación CSV completa, caracteres Unicode, comillas y protección de fórmulas",()=>{
 const filtered=filterCatalog(rows,{family:"Fabaceae"});
 const csv=catalogCSV(filtered);assert.ok(csv.startsWith("\uFEFF"));assert.equal(csv.split("\r\n").length,227);
 assert.ok(csv.includes('"Fabaceae"'));assert.ok(csv.includes('"fuente_doi"'));
 const h=catalogCSV(filterCatalog(rows,{query:"Rhizophora x harrisonii"}));assert.ok(h.includes("×"));
 const crafted=catalogCSV([{...rows[0],texto_fuente:'=SUM(A1:A2) "prueba"'}]);
 assert.ok(crafted.includes('"\'=SUM(A1:A2) ""prueba"""'));
});
