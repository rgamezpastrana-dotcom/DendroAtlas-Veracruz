import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {webcrypto} from "node:crypto";
import {CatalogPanel} from "../src/catalog.js";
import {TAXONOMY} from "../src/taxonomy.js";
import {CATALOG_DATA} from "../src/catalog-data.js";
const bytes=readFileSync(new URL("../data/catalog/"+CATALOG_DATA.file,import.meta.url));
const meta=readFileSync(new URL("../data/catalog/"+CATALOG_DATA.metadata,import.meta.url));
const taxBytes=readFileSync(new URL("../data/taxonomy/"+TAXONOMY.file,import.meta.url));
const taxMeta=readFileSync(new URL("../data/taxonomy/"+TAXONOMY.metadata,import.meta.url));
class Element {
 constructor(tag="div"){
  this.tagName=tag;this.children=[];this.listeners={};this.dataset={};this.style={};this.attributes={};this.value="";this.hidden=false;this.disabled=false;this.textContent="";
  this.classList={toggle:(k,v)=>{this.attributes[k]=v}};
 }
 addEventListener(name,fn){(this.listeners[name]??=[]).push(fn)}
 dispatch(name){return Promise.all((this.listeners[name]??[]).map(f=>f({target:this})))}
 append(...nodes){for(const n of nodes){n.parent=this;this.children.push(n)}}
 replaceChildren(...nodes){this.children=[];this.append(...nodes)}
 remove(){if(this.parent)this.parent.children=this.parent.children.filter(n=>n!==this)}
 setAttribute(k,v){this.attributes[k]=v}
 querySelector(tag){for(const c of this.children){if(c.tagName===tag)return c;const nested=c.querySelector(tag);if(nested)return nested}return null}
 focus(){this.focused=true}
 scrollIntoView(){this.scrolled=true}
 click(){this.clicked=true;return this.dispatch("click")}
}
test("módulo catálogo, fallo, reintento, filtros, fichas, riqueza y descarga",async()=>{
 const saved={document:globalThis.document,fetch:globalThis.fetch,create:URL.createObjectURL,revoke:URL.revokeObjectURL};
 const nodes=new Map(),body=new Element("body");
 globalThis.document={getElementById:id=>{if(!nodes.has(id))nodes.set(id,new Element());return nodes.get(id)},createElement:tag=>new Element(tag),body};
 Object.defineProperty(globalThis,"crypto",{value:webcrypto,configurable:true});
 let fail=true,failTax=false;
 globalThis.fetch=async url=>{
   const path=new URL(url).pathname;
   if(path.endsWith(CATALOG_DATA.file))return new Response(fail?new Uint8Array([0,1]):bytes);
   if(path.endsWith(CATALOG_DATA.metadata))return new Response(meta);
   if(path.endsWith(TAXONOMY.file))return new Response(failTax?new Uint8Array([0,1]):taxBytes);
   if(path.endsWith(TAXONOMY.metadata))return new Response(taxMeta);
   throw Error("Ruta inesperada");
 };
 let blob=null;
 URL.createObjectURL=x=>{blob=x;return "blob:simulated"};URL.revokeObjectURL=()=>{};
 try{
  const panel=new CatalogPanel(),u=panel.ui;
  await panel.load();
  assert.equal(u.error.hidden,false);assert.match(u["error-text"].textContent,/huella/);assert.equal(u["context-count"].textContent,"—");
  fail=false;failTax=true;await u.retry.dispatch("click");
  assert.equal(u.error.hidden,false);assert.match(u["error-text"].textContent,/conciliación/);assert.equal(u.export.disabled,true);
  failTax=false;await u.retry.dispatch("click");
  assert.equal(u.ready.hidden,false);assert.equal(u.error.hidden,true);assert.equal(u["context-count"].textContent,"1,375");
  assert.equal(u.count.textContent,"1,375");assert.equal(u["family-count"].textContent,"119");assert.equal(u["genus-count"].textContent,"482");
  assert.equal(u["consensus-count"].textContent,"1,155");assert.equal(u["review-count"].textContent,"220");assert.equal(u["key-count"].textContent,"1,154");
  u.state.value="review";await u.state.dispatch("change");assert.equal(u.count.textContent,"220");assert.equal(u["key-count"].textContent,"0");
  u.state.value="consenso_triple";await u.state.dispatch("change");assert.equal(u.count.textContent,"1,155");
  await u.clear.dispatch("click");
  assert.equal(u.family.children.length,120);assert.equal(u.genus.children.length,483);assert.equal(u.rows.children.length,25);
  await u.next.dispatch("click");assert.match(u.page.textContent,/Página 2 de 55/);
  await u.prev.dispatch("click");assert.match(u.page.textContent,/Página 1 de 55/);
  u.family.value="Fagaceae";await u.family.dispatch("change");assert.deepEqual(u.genus.children.map(c=>c.value),["","Fagus","Quercus"]);
  u.genus.value="Quercus";await u.genus.dispatch("change");assert.equal(u.count.textContent,"48");
  u.search.value="GERMÁNA";await u.search.dispatch("input");assert.equal(u.rows.children.length,1);assert.equal(u.count.textContent,"1");
  const b=u.rows.children[0].querySelector("button");await b.dispatch("click");
  assert.equal(u.detail.hidden,false);assert.equal(u["detail-name"].textContent,"Quercus germana");assert.equal(b.attributes["aria-expanded"],"true");
  assert.ok(u["detail-fields"].children.some(n=>n.children[1].textContent.includes("T2020-1772")));
  await u["detail-close"].dispatch("click");assert.equal(u.detail.hidden,true);assert.ok(b.focused);
  u.search.value="sin_coincidencias";await u.search.dispatch("input");assert.equal(u.empty.hidden,false);assert.equal(u.export.disabled,true);
  await u.clear.dispatch("click");assert.equal(u.count.textContent,"1,375");
  u.family.value="Fabaceae";await u.family.dispatch("change");assert.equal(u.count.textContent,"225");
  await u.export.dispatch("click");assert.ok(blob);const csv=await blob.text();assert.equal(csv.split("\r\n").length,227);assert.ok(csv.includes("clave_colxr_candidata_2b2b"));
  await u.clear.dispatch("click");
  assert.equal(u.ranking.children.length,8);
  u.group.value="genero_fuente";await u.group.dispatch("change");assert.equal(u.ranking.children[0].children[0].textContent,"Quercus");
  await u["ranking-more"].dispatch("click");assert.equal(u.ranking.children.length,482);
  await u["ranking-more"].dispatch("click");assert.equal(u.ranking.children.length,8);
  u.search.value="Rhizophora x harrisonii";await u.search.dispatch("input");assert.equal(u.count.textContent,"1");
  assert.equal(u.rows.children[0].children[0].children[2].textContent,"Híbrido nominal");
 }finally{
  globalThis.document=saved.document;globalThis.fetch=saved.fetch;URL.createObjectURL=saved.create;URL.revokeObjectURL=saved.revoke;
 }
});
