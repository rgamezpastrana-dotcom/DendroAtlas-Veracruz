import test from "node:test";
import assert from "node:assert/strict";
import {TileMap} from "../src/map.js";

class FakeElement {
  constructor(){this.listeners={};this.children=[];this.style={};this.classList={add(){},remove(){}};this.clientWidth=840;this.clientHeight=600;this.hidden=false;}
  addEventListener(name, handler){(this.listeners[name]??=[]).push(handler);}
  fire(name,event={}){for(const fn of this.listeners[name]??[])fn(event);}
  append(item){item.parent=this;this.children.push(item);}
  remove(){if(this.parent)this.parent.children=this.parent.children.filter(c=>c!==this);}
  setPointerCapture(){}
}
function setup(){
  const elements=new Map();for(const id of ["tiles","map-status","retry-map","zoom-in","zoom-out","center-map","map-position","map-zoom"])elements.set(id,new FakeElement());
  globalThis.document={getElementById:id=>elements.get(id),createElement:()=>new FakeElement()};
  globalThis.ResizeObserver=class{constructor(){}observe(){}};
  let callback;
  globalThis.requestAnimationFrame=fn=>{callback=fn;return 1;};
  const render=()=>{const f=callback;callback=undefined;if(f)f();};
  const map=new TileMap(new FakeElement());
  map.setActive(true);render();
  return {map,elements,render};
}
test("Mapa: renderizado inicial y estado de zoom",()=>{
  const {map,elements}=setup();assert.ok(map.tiles.size>0);assert.equal(elements.get("map-zoom").textContent,"Zoom: 7");assert.equal(elements.get("map-position").textContent,"Centro: 19.500°, -96.600°");
  assert.ok(elements.get("tiles").children.every(img=>img.src.startsWith("https://tile.openstreetmap.org/7/")));
});
test("Mapa: zoom, desplazamiento y regreso al centro",()=>{
  const {map,elements,render}=setup();elements.get("zoom-in").fire("click");render();assert.equal(map.zoom,8);map.pan(30,70);render();assert.notEqual(map.center.lon,-96.6);elements.get("center-map").fire("click");render();assert.equal(map.center.lon,-96.6);assert.equal(map.center.lat,19.5);assert.equal(map.zoom,7);
});
test("Mapa: errores de teselas y reintento",()=>{
  const {map,elements,render}=setup();for(const item of map.tiles.values())item.img.fire("error");
  assert.match(elements.get("map-status").textContent,/no disponible/);assert.equal(elements.get("retry-map").hidden,false);
  const prior=[...map.tiles.values()][0].img;elements.get("retry-map").fire("click");render();
  assert.ok([...map.tiles.values()].every(item=>item.img!==prior));
  for(const item of map.tiles.values())item.img.fire("load");
  assert.equal(elements.get("map-status").hidden,true);assert.equal(elements.get("retry-map").hidden,true);
});
test("Mapa: centrado después de integrar el límite geográfico",()=>{
 const {map,elements,render}=setup();map.studyBounds=[-98.681547,17.136965,-93.60794,22.471751];
 elements.get("center-map").fire("click");render();assert.ok(map.center.lon>-97&&map.center.lon<-96);assert.ok(map.center.lat>19&&map.center.lat<20);
 assert.ok(map.zoom>=6&&map.zoom<=8);
});
