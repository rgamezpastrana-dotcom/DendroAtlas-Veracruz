import {SOURCES} from "./config.js";
import {TileMap} from "./map.js";
import {BoundaryLayer} from "./boundary.js";
import {CatalogPanel} from "./catalog.js";
const map=new TileMap(document.getElementById("map"));
const buttons=[...document.querySelectorAll(".nav-button")];
const panels=[...document.querySelectorAll(".panel")];
function showPanel(name){
  for(const panel of panels)panel.hidden=panel.id!=="panel-"+name;
  for(const button of buttons){
    const active=button.dataset.panel===name;
    button.classList.toggle("active",active);
    if(active)button.setAttribute("aria-current","page");else button.removeAttribute("aria-current");
  }
  map.setActive(name==="map");
}
buttons.forEach(button=>button.addEventListener("click",()=>showPanel(button.dataset.panel)));
document.getElementById("catalog-open").addEventListener("click",()=>showPanel("catalog"));
for(const source of SOURCES){
  const card=document.createElement("article");card.className="source-card";
  const h=document.createElement("h3");h.textContent=source.title;
  const description=document.createElement("p");description.textContent=source.text;
  const a=document.createElement("a");a.textContent="Consultar fuente ↗";a.href=source.url;a.target="_blank";a.rel="noopener noreferrer";
  const p=document.createElement("p");p.className="source-state";p.textContent=source.state;
  card.append(h,description,a,document.createElement("br"),p);
  document.getElementById("source-grid").append(card);
}
const boundary=new BoundaryLayer(map);
showPanel("map");
const catalog=new CatalogPanel();
await Promise.all([boundary.load(),catalog.load()]);
