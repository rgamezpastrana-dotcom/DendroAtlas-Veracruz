// DendroAtlas Veracruz v0.2.1; generado por scripts/build-release.py.

// Módulo original: config.js
const APP = Object.freeze({
  name: "DendroAtlas Veracruz",
  version: "0.2.1",
  stage: "1B"
});
const MAP = Object.freeze({
  center: Object.freeze({ lat: 19.5, lon: -96.6 }),
  zoom: 7,
  minZoom: 3,
  maxZoom: 17,
  tileSize: 256,
  url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png"
});
const SOURCES = Object.freeze([
  { title: "INEGI · Marco Geoestadístico 2025", text: "Área geoestadística de Veracruz, CVEGEO 30, derivada de la disolución topológica de municipios de la misma edición en GeoSOCIAL; verificada sin simplificación adicional.", url: "https://www.inegi.org.mx/servicios/catalogoUnico.html", state: "Capa integrada" },
  { title: "Flores-Ortiz et al. (2025)", text: "Inventario arbóreo nativo estatal; el artículo informa de 1,347 especies. Material suplementario pendiente de procesamiento.", url: "https://doi.org/10.1007/s10457-025-01155-2", state: "Referencia bibliográfica" },
  { title: "GBIF", text: "Registros de ocurrencia y colecciones científicas; requiere consulta, normalización y filtrado espacial.", url: "https://www.gbif.org/", state: "Pendiente de integración" },
  { title: "Naturalista / iNaturalist", text: "Observaciones comunitarias. Parte de los datos también están dentro de GBIF.", url: "https://www.inaturalist.org/", state: "Pendiente de integración" },
  { title: "CONABIO · SNIB", text: "Datos de colecciones y proyectos nacionales. Se deberá evitar duplicación con GBIF.", url: "https://www.snib.mx/", state: "Pendiente de integración" },
  { title: "Flora de Veracruz · INECOL", text: "Referencia regional para distribución y taxonomía.", url: "https://libros.inecol.mx/", state: "Pendiente de validación" },
  { title: "Plants of the World Online · Kew", text: "Nomenclatura aceptada y rangos nativos.", url: "https://powo.science.kew.org/", state: "Pendiente de validación" }
]);

// Módulo original: geo.js
const MAX_LAT = 85.0511287798066;
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const wrapLongitude = lon => ((lon + 180) % 360 + 360) % 360 - 180;
const worldSize = (zoom, tileSize = 256) => tileSize * 2 ** zoom;
function project(lat, lon, zoom, tileSize = 256) {
  const size = worldSize(zoom, tileSize);
  const phi = clamp(lat, -MAX_LAT, MAX_LAT) * Math.PI / 180;
  return {x: (lon + 180) / 360 * size, y: (1 - Math.asinh(Math.tan(phi)) / Math.PI) / 2 * size};
}
function unproject(x, y, zoom, tileSize = 256) {
  const size = worldSize(zoom, tileSize);
  return {lat: Math.atan(Math.sinh(Math.PI * (1 - 2 * clamp(y, 0, size) / size))) * 180 / Math.PI, lon: wrapLongitude(x / size * 360 - 180)};
}
function visibleTiles(center, width, height, zoom, tileSize = 256) {
  const {x, y} = project(center.lat, center.lon, zoom, tileSize);
  const left = x - width/2, top = y - height/2, side = 2 ** zoom;
  const firstX = Math.floor(left/tileSize), lastX = Math.ceil((left+width)/tileSize)-1;
  const firstY = Math.max(0, Math.floor(top/tileSize)), lastY = Math.min(side-1, Math.ceil((top+height)/tileSize)-1);
  const tiles=[];
  for(let iy=firstY; iy<=lastY; iy++) for(let ix=firstX; ix<=lastX; ix++) {
    const wrappedX=((ix%side)+side)%side;
    tiles.push({ key:zoom+"/"+ix+"/"+iy, z:zoom, x:wrappedX, y:iy, left:ix*tileSize-left, top:iy*tileSize-top });
  }
  return tiles;
}

// Módulo original: boundary-geometry.js
function validateBoundary(fc,meta){
  if(fc?.type!=="FeatureCollection"||fc.features?.length!==1)throw new Error("La colección debe contener una sola entidad.");
  const f=fc.features[0],g=f.geometry;
  if(f?.properties?.cvegeo!=="30"||f?.properties?.cve_ent!=="30")throw new Error("La clave no corresponde a Veracruz (30).");
  if(!["Polygon","MultiPolygon"].includes(g?.type))throw new Error("La geometría no es poligonal.");
  const polygons=g.type==="Polygon"?[g.coordinates]:g.coordinates;
  if(!Array.isArray(polygons)||!polygons.length)throw new Error("Geometría vacía.");
  let n=0,rings=0,bounds=[Infinity,Infinity,-Infinity,-Infinity];
  for(const poly of polygons){
    if(!Array.isArray(poly)||!poly.length)throw new Error("Polígono vacío.");
    for(const ring of poly){
      if(!Array.isArray(ring)||ring.length<4)throw new Error("Anillo incompleto.");
      rings++;
      for(const coord of ring){
        if(!Array.isArray(coord)||coord.length!==2)throw new Error("Posición inválida.");
        const [lon,lat]=coord;
        if(!Number.isFinite(lon)||!Number.isFinite(lat)||lon < -99||lon > -93||lat < 17||lat > 23)throw new Error("Coordenada fuera del dominio de Veracruz.");
        n++;bounds=[Math.min(bounds[0],lon),Math.min(bounds[1],lat),Math.max(bounds[2],lon),Math.max(bounds[3],lat)];
      }
      const first=ring[0],last=ring[ring.length-1];
      if(first[0]!==last[0]||first[1]!==last[1])throw new Error("Anillo no cerrado.");
    }
  }
  if(!meta||!Array.isArray(meta.bbox)||meta.bbox.length!==4||!Array.isArray(fc.bbox)||fc.bbox.length!==4
     ||bounds.some((v,i)=>!Number.isFinite(meta.bbox[i])||!Number.isFinite(fc.bbox[i])||Math.abs(v-meta.bbox[i])>1e-7||Math.abs(v-fc.bbox[i])>1e-7)
     ||n!==meta.coordinate_count_including_closure||rings!==meta.ring_count||polygons.length!==meta.polygon_count
     ||meta.validation?.state_valid!==true||meta.validation?.topologically_equal_to_union!==true){
    throw new Error("El límite no coincide con sus metadatos de auditoría.");
  }
  return {polygons,bounds,coordinateCount:n};
}
function fitStudyBounds(bounds,width,height,padding=28){
  const westNorth=project(bounds[3],bounds[0],0),eastSouth=project(bounds[1],bounds[2],0);
  const w=Math.max(1,width-padding*2),h=Math.max(1,height-padding*2);
  const spanX=eastSouth.x-westNorth.x,spanY=eastSouth.y-westNorth.y;
  const zoom=clamp(Math.floor(Math.log2(Math.min(w/spanX,h/spanY))),MAP.minZoom,MAP.maxZoom);
  const center=unproject((westNorth.x+eastSouth.x)/2,(westNorth.y+eastSouth.y)/2,0);
  return {center,zoom};
}

// Módulo original: map.js
class TileMap {
  constructor(element){
    this.el=element;this.layer=document.getElementById("tiles");this.status=document.getElementById("map-status");
    this.retry=document.getElementById("retry-map");this.retry.addEventListener("click",()=>this.retryFailed());
    this.center={...MAP.center};this.zoom=MAP.zoom;this.tiles=new Map();this.active=false;this.drag=null;this.frame=0;
    this.zoomIn=document.getElementById("zoom-in"); this.zoomOut=document.getElementById("zoom-out");
    this.zoomIn.addEventListener("click",()=>this.changeZoom(1));this.zoomOut.addEventListener("click",()=>this.changeZoom(-1));
    document.getElementById("center-map").addEventListener("click",()=>this.reset());
    this.el.addEventListener("pointerdown",e=>this.pointerDown(e));
    this.el.addEventListener("pointermove",e=>this.pointerMove(e));
    this.el.addEventListener("pointerup",e=>this.pointerEnd(e));
    this.el.addEventListener("pointercancel",e=>this.pointerEnd(e));
    this.el.addEventListener("lostpointercapture",e=>this.pointerEnd(e));
    this.el.addEventListener("wheel",e=>{if(!this.active)return;e.preventDefault();this.changeZoom(e.deltaY<0?1:-1);},{passive:false});
    this.el.addEventListener("keydown",e=>this.keyDown(e));
    new ResizeObserver(()=>this.requestRender()).observe(this.el);
  }
  setActive(active){this.active=active;if(active)this.requestRender();}
  reset(){
    if(this.studyBounds&&this.el.clientWidth&&this.el.clientHeight){
      const view=fitStudyBounds(this.studyBounds,this.el.clientWidth,this.el.clientHeight);this.center=view.center;this.zoom=view.zoom;
    }else{this.center={...MAP.center};this.zoom=MAP.zoom;}
    this.requestRender();
  }
  changeZoom(delta){this.zoom=clamp(this.zoom+delta,MAP.minZoom,MAP.maxZoom);this.requestRender();}
  pan(dx,dy){const p=project(this.center.lat,this.center.lon,this.zoom);this.center=unproject(p.x-dx,p.y-dy,this.zoom);this.requestRender();}
  keyDown(e){
    const d={"ArrowLeft":[80,0],"ArrowRight":[-80,0],"ArrowUp":[0,80],"ArrowDown":[0,-80]}[e.key];
    if(d){e.preventDefault();this.pan(...d);} else if(e.key==="+"||e.key==="="){e.preventDefault();this.changeZoom(1);}else if(e.key==="-"){e.preventDefault();this.changeZoom(-1);}
  }
  pointerDown(e){if(e.button!==0||e.target.closest("button,a"))return;this.drag={id:e.pointerId,x:e.clientX,y:e.clientY};this.el.setPointerCapture(e.pointerId);this.el.classList.add("dragging");}
  pointerMove(e){if(!this.drag||e.pointerId!==this.drag.id)return;this.pan(e.clientX-this.drag.x,e.clientY-this.drag.y);this.drag.x=e.clientX;this.drag.y=e.clientY;}
  pointerEnd(e){if(this.drag?.id===e.pointerId){this.drag=null;this.el.classList.remove("dragging");}}
  requestRender(){if(!this.active||this.frame)return;this.frame=requestAnimationFrame(()=>{this.frame=0;this.render();});}
  retryFailed(){for(const [key,item] of this.tiles)if(item.state==="failed"){item.img.remove();this.tiles.delete(key);}this.requestRender();}
  updateStatus(){
    const items=[...this.tiles.values()];const loaded=items.some(t=>t.state==="loaded");const failed=items.some(t=>t.state==="failed");const pending=items.some(t=>t.state==="pending");
    this.status.hidden=items.length>0&&loaded&&!failed&&!pending;this.retry.hidden=!failed;
    if(!items.length||pending)this.status.textContent="Cargando mapa base…";
    else if(failed&&loaded)this.status.textContent="Mapa base parcialmente disponible. Comprueba la conexión.";
    else if(failed)this.status.textContent="Mapa base no disponible. Comprueba la conexión a Internet.";
  }
  render(){
    if(!this.active)return;
    const width=this.el.clientWidth,height=this.el.clientHeight;if(!width||!height)return;
    const specs=visibleTiles(this.center,width,height,this.zoom,MAP.tileSize);const wanted=new Set(specs.map(t=>t.key));
    for(const [key,item] of this.tiles)if(!wanted.has(key)){item.img.remove();this.tiles.delete(key);}
    for(const spec of specs){
      let item=this.tiles.get(spec.key);
      if(!item){
        const img=document.createElement("img");img.alt="";img.draggable=false;img.referrerPolicy="strict-origin-when-cross-origin";item={img,state:"pending"};this.tiles.set(spec.key,item);
        img.addEventListener("load",()=>{item.state="loaded";this.updateStatus();});
        img.addEventListener("error",()=>{item.state="failed";img.style.visibility="hidden";this.updateStatus();});
        img.src=MAP.url.replace("{z}",spec.z).replace("{x}",spec.x).replace("{y}",spec.y);
        this.layer.append(img);
      }
      item.img.style.transform="translate("+Math.round(spec.left)+"px,"+Math.round(spec.top)+"px)";
    }
    document.getElementById("map-position").textContent="Centro: "+this.center.lat.toFixed(3)+"°, "+this.center.lon.toFixed(3)+"°";
    document.getElementById("map-zoom").textContent="Zoom: "+this.zoom;
    this.zoomIn.disabled=this.zoom>=MAP.maxZoom;this.zoomOut.disabled=this.zoom<=MAP.minZoom;this.updateStatus();
    this.onViewChange?.({width,height,center:this.center,zoom:this.zoom});
  }
}

// Módulo original: boundary.js
class BoundaryLayer {
  constructor(map){
    this.map=map;
    this.canvas=document.getElementById("study-boundary");
    this.context=this.canvas.getContext("2d");
    this.checkbox=document.getElementById("boundary-visible");
    this.status=document.getElementById("boundary-status");
    this.legend=document.getElementById("boundary-legend");
    this.checkbox.addEventListener("change",()=>{this.legend.hidden=!this.checkbox.checked||!this.path;this.map.requestRender();});
    map.onViewChange=frame=>this.draw(frame);
  }
  async load(){
    this.status.textContent="Cargando límite geoestadístico…";
    try{
      if(!this.context)throw new Error("No está disponible el renderizador cartográfico.");
      const href=new URL("../data/geo/veracruz.geojson?v=0.2.1",import.meta.url);
      const metaUrl=new URL("../data/geo/veracruz.metadata.json?v=0.2.1",import.meta.url);
      const [response,metaResponse]=await Promise.all([fetch(href),fetch(metaUrl)]);
      if(!response.ok||!metaResponse.ok)throw new Error("No se encontró el archivo geográfico o su metadato.");
      const bytes=await response.arrayBuffer(),meta=await metaResponse.json();
      if(typeof meta.geojson_sha256!=="string"||!/^[a-f0-9]{64}$/.test(meta.geojson_sha256))throw new Error("Huella de integridad no disponible.");
      if(!globalThis.crypto?.subtle)throw new Error("Se requiere un contexto seguro (HTTPS o localhost) para verificar el límite.");
      const digest=await crypto.subtle.digest("SHA-256",bytes);
      const hash=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,"0")).join("");
      if(hash!==meta.geojson_sha256)throw new Error("La huella del GeoJSON no coincide.");
      const result=validateBoundary(JSON.parse(new TextDecoder().decode(bytes)),meta);
      // Cache the complete geometry in Web Mercator world pixels at z=0.
      // Preserves every vertex. No decimation or smoothing at any zoom.
      const path=new Path2D();
      for(const polygon of result.polygons){
        for(const ring of polygon){
          for(let i=0;i<ring.length;i++){
            const [lon,lat]=ring[i],p=project(lat,lon,0);
            if(i===0)path.moveTo(p.x,p.y);else path.lineTo(p.x,p.y);
          }
          path.closePath();
        }
      }
      this.path=path;this.bounds=result.bounds;
      this.checkbox.disabled=false;
      this.legend.hidden=!this.checkbox.checked;
      this.status.textContent="Cargado y verificado · diciembre 2025";
      this.map.studyBounds=this.bounds;
      if(this.map.active)this.map.reset();else this.map.requestRender();
    }catch(error){
      this.path=null;this.bounds=null;this.checkbox.disabled=true;
      this.legend.hidden=true;
      this.status.textContent="Límite no disponible: "+(error?.message??"error de carga");
      this.map.requestRender();
    }
  }
  draw({width,height,center,zoom}){
    if(!this.context)return;
    const ratio=Math.min(3,globalThis.devicePixelRatio||1);
    const W=Math.round(width*ratio),H=Math.round(height*ratio);
    if(this.canvas.width!==W)this.canvas.width=W;if(this.canvas.height!==H)this.canvas.height=H;
    const ctx=this.context;ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,W,H);
    if(!this.path||!this.checkbox.checked)return;
    const scale=2**zoom,p=project(center.lat,center.lon,zoom);
    const span=worldSize(zoom);
    // Draw adjacent wraps only when they intersect the viewport.
    const a=project(this.bounds[3],this.bounds[0],zoom).x;
    const b=project(this.bounds[1],this.bounds[2],zoom).x;
    const xmin=p.x-width/2,xmax=p.x+width/2;
    const first=Math.ceil((xmin-b)/span),last=Math.floor((xmax-a)/span);
    for(let k=first;k<=last;k++){
      ctx.setTransform(scale*ratio,0,0,scale*ratio,(-xmin+k*span)*ratio,(height/2-p.y)*ratio);
      ctx.lineWidth=2.2/scale;ctx.lineJoin="round";ctx.lineCap="round";
      ctx.strokeStyle="#14553f";ctx.fillStyle="rgba(27,117,77,0.08)";
      ctx.fill(this.path,"evenodd");ctx.stroke(this.path);
    }
    ctx.setTransform(1,0,0,1,0,0);
  }
}

// Módulo original: app.js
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
await boundary.load();
