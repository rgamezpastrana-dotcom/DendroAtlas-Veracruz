import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {TAXONOMY,mergeTaxonomy,taxonomyStats} from "../src/taxonomy.js";
import {CATALOG_DATA,filterCatalog,catalogCSV} from "../src/catalog-data.js";
const base=JSON.parse(readFileSync(new URL("../data/catalog/"+CATALOG_DATA.file,import.meta.url)));
const bytes=readFileSync(new URL("../data/taxonomy/"+TAXONOMY.file,import.meta.url));
const payload=JSON.parse(bytes),meta=JSON.parse(readFileSync(new URL("../data/taxonomy/"+TAXONOMY.metadata,import.meta.url)));
const rows=mergeTaxonomy(base,payload,meta);
test("integridad SHA y unión por ID preservan todos los campos originales",()=>{
 assert.equal(createHash("sha256").update(bytes).digest("hex"),meta.sha256);
 assert.equal(rows.length,1375);assert.deepEqual(taxonomyStats(rows),{consensus:1155,review:220,keys:1154});
 for(let i=0;i<base.length;i++)for(const k of CATALOG_DATA.fields)assert.equal(rows[i][k],base[i][k]);
 const reversed=mergeTaxonomy(base,{...payload,rows:[...payload.rows].reverse()},meta);
 assert.deepEqual(reversed,rows);
});
test("ningún estado de revisión habilita claves; claves numéricas son cadenas",()=>{
 const reviews=filterCatalog(rows,{state:"review"});
 assert.equal(reviews.length,220);assert.ok(reviews.every(r=>r.clave_colxr_candidata_2b2b===""));
 const consensus=filterCatalog(rows,{state:"consenso_triple"});
 assert.equal(consensus.length,1155);
 assert.deepEqual(consensus.filter(r=>/^\d+$/.test(r.clave_colxr_candidata_2b2b)).map(r=>r.clave_colxr_candidata_2b2b).sort(),["34367","75696"]);
 assert.equal(consensus.filter(r=>r.clave_colxr_candidata_2b2b==="4C4KQ").length,2);
 assert.ok(rows.every(r=>r.evidencia_presencias_2b2b==="no_consultadas"&&r.natividad_veracruz==="pendiente_validacion_independiente"));
});
test("tres infraespecíficos más híbrido permanecen en revisión",()=>{
 const range=filterCatalog(rows,{state:"revision_rango_hibrido"});
 assert.equal(range.length,4);assert.equal(range.filter(r=>r.rango_fuente_revision==="infraespecifico").length,3);
 assert.equal(range.filter(r=>r.rango_fuente_revision==="hibrido").length,1);
});
test("búsqueda por nombre conciliado, estado e ID; exportación conserva campos y filas",()=>{
 const changed=rows.find(r=>r.estado_2b2b==="consenso_triple"&&r.wfo_nombre_aceptado!==r.nombre_cientifico_fuente);
 assert.ok(changed);
 assert.ok(filterCatalog(rows,{query:changed.wfo_nombre_aceptado}).some(r=>r.id_catalogo===changed.id_catalogo));
 assert.deepEqual(filterCatalog(rows,{query:changed.id_catalogo}),[changed]);
 const filtered=filterCatalog(rows,{family:"Fagaceae",state:"consenso_triple"});
 assert.ok(filtered.length>0&&filtered.every(r=>r.familia_fuente==="Fagaceae"&&r.estado_2b2b==="consenso_triple"));
 const csv=catalogCSV(filtered);
 assert.ok(csv.includes('"estado_2b2b"')&&csv.includes('"gbif_original_classification"')&&csv.includes('"texto_fuente"'));
 assert.equal(csv.split("\r\n").length,filtered.length+2);
});
test("rechaza omisiones, duplicados, número como clave, alteraciones de estado y metadatos",()=>{
 const badRows=[...payload.rows];badRows[1]=badRows[0];
 assert.throws(()=>mergeTaxonomy(base,{...payload,rows:badRows},meta),/repetida/);
 assert.throws(()=>mergeTaxonomy(base,{...payload,rows:payload.rows.slice(1)},meta),/Formato/);
 assert.throws(()=>mergeTaxonomy(base,payload,{...meta,gbif_api_verificaciones:1}),/Metadatos/);
 const changed=[...payload.rows];changed[0]=[...changed[0]];changed[0][payload.fields.indexOf("clave_colxr_candidata_2b2b")]=123;
 assert.throws(()=>mergeTaxonomy(base,{...payload,rows:changed},meta),/inválida/);
});
