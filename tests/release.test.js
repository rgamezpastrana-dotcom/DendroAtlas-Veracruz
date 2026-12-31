import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {webcrypto} from "node:crypto";
const root=new URL("../",import.meta.url);
const bytes=readFileSync(new URL("data/geo/veracruz.geojson",root));
const metaBytes=readFileSync(new URL("data/geo/veracruz.metadata.json",root));
const catalogBytes=readFileSync(new URL("data/catalog/catalogo-veracruz-2020-v0.1.0.json",root));
const catalogMeta=readFileSync(new URL("data/catalog/catalogo-veracruz-2020-v0.1.0.metadata.json",root));
const taxBytes=readFileSync(new URL("data/taxonomy/conciliacion-2026-v0.1.0.json",root));
const taxMeta=readFileSync(new URL("data/taxonomy/conciliacion-2026-v0.1.0.metadata.json",root));
test("versión empaquetada: HTML y módulo compilado son coherentes",()=>{
 const html=readFileSync(new URL("index.html",root),"utf8"),pkg=JSON.parse(readFileSync(new URL("package.json",root),"utf8"));
 const version=pkg.version;
 assert.ok(html.includes("v"+version));assert.ok(html.includes("./src/dendroatlas-"+version+".js"));
 assert.ok(html.includes("./assets/styles-"+version+".css"));assert.ok(!html.includes('src="./src/app.js"'));
 const bundle=readFileSync(new URL("src/dendroatlas-"+version+".js",root),"utf8");
 assert.ok(bundle.includes("version: \""+version+"\""));assert.ok(!/^import\s/m.test(bundle));assert.ok(bundle.includes("Promise.all([boundary.load(),catalog.load()])"));
});
test("arranque real del módulo empaquetado: carga de datos, validación, canvas, encuadre y control de capa con DOM simulado",async()=>{
 let drawCount=0, moveCount=0,lineCount=0;
 const ctx={setTransform(){},clearRect(){},fill(){},stroke(){drawCount++;}};
 class E{
  constructor(){this.listeners={};this.children=[];this.style={};this.classList={add(){},remove(){},toggle(){}};this.clientWidth=840;this.clientHeight=600;this.hidden=false;this.checked=true;this.disabled=true;this.dataset={};this.textContent="";this.value="";}
  addEventListener(n,f){(this.listeners[n]??=[]).push(f);}
  append(...items){for(const item of items){item.parent=this;this.children.push(item);}}
  replaceChildren(...items){this.children=[];this.append(...items);}
  querySelector(){return null;}
  remove(){if(this.parent)this.parent.children=this.parent.children.filter(c=>c!==this);}
  getContext(){return ctx;}
  setAttribute(){}
  removeAttribute(){}
 }
 const elements=new Map();
 globalThis.document={getElementById:id=>{if(!elements.has(id))elements.set(id,new E());return elements.get(id);},createElement:()=>new E(),querySelectorAll:()=>[]};
 globalThis.ResizeObserver=class{observe(){}};
 globalThis.Path2D=class{moveTo(){moveCount++;}lineTo(){lineCount++;}closePath(){}};
 let cb=null;
 globalThis.requestAnimationFrame=f=>{cb=f;return 1};
 Object.defineProperty(globalThis,"crypto",{value:webcrypto,configurable:true});
 const oldFetch=globalThis.fetch;
 globalThis.fetch=async url=>{
   const path=new URL(url).pathname;
   if(path.endsWith("/data/geo/veracruz.geojson"))return new Response(bytes);
   if(path.endsWith("/data/geo/veracruz.metadata.json"))return new Response(metaBytes);
   if(path.endsWith("/data/catalog/catalogo-veracruz-2020-v0.1.0.json"))return new Response(catalogBytes);
   if(path.endsWith("/data/catalog/catalogo-veracruz-2020-v0.1.0.metadata.json"))return new Response(catalogMeta);
   if(path.endsWith("/data/taxonomy/conciliacion-2026-v0.1.0.json"))return new Response(taxBytes);
   if(path.endsWith("/data/taxonomy/conciliacion-2026-v0.1.0.metadata.json"))return new Response(taxMeta);
   throw Error("Ruta inesperada: "+path);
 };
 try{
   await import(new URL("src/dendroatlas-0.4.0.js",root).href);
   assert.match(elements.get("boundary-status").textContent,/Cargado y verificado/);
   assert.equal(elements.get("boundary-visible").disabled,false);
   assert.equal(elements.get("boundary-legend").hidden,false);
   assert.equal(moveCount,3);
   assert.equal(lineCount,58305);
   assert.equal(typeof cb,"function");cb();
   assert.ok(drawCount>0);assert.ok(elements.get("tiles").children.length>0);
   assert.match(elements.get("map-position").textContent,/Centro:/);
   assert.equal(elements.get("catalog-context-count").textContent,"1,375");
   assert.equal(elements.get("catalog-rows").children.length,25);
   assert.equal(elements.get("catalog-family-count").textContent,"119");assert.equal(elements.get("catalog-consensus-count").textContent,"1,155");
 }finally{globalThis.fetch=oldFetch;}
});
