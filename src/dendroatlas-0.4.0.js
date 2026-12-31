// DendroAtlas Veracruz v0.4.0; generado por scripts/build-release.py.

// Módulo original: config.js
const APP = Object.freeze({
  name: "DendroAtlas Veracruz",
  version: "0.4.0",
  stage: "2B.3"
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
  { title: "Téllez et al. (2020) · Apéndice S1", text: "Catálogo nacional de árboles nativos; 1,375 entradas nominales con distribución bibliográfica VER recuperadas. Clasificación y nombres según la fuente; conciliación taxonómica 2026 en capa separada. Natividad estatal pendiente.", url: "https://doi.org/10.7717/peerj.9898/supp-3", state: "Catálogo bibliográfico integrado" },
  { title: "Flores-Ortiz et al. (2025)", text: "Referencia de 1,347 especies; Tabla S1 recuperada y auditada (totales por familia, no listado nominal).", url: "https://doi.org/10.1007/s10457-025-01155-2", state: "Referencia bibliográfica" },
  { title: "GBIF", text: "Exportación oficial de correspondencia de 1,425 consultas de nombres, integrada; ninguna clave validada mediante API. Registros de ocurrencia todavía no consultados.", url: "https://www.gbif.org/", state: "Correspondencia integrada · presencias pendientes" },
  { title: "Naturalista / iNaturalist", text: "Observaciones comunitarias. Parte de los datos también están dentro de GBIF.", url: "https://www.inaturalist.org/", state: "Pendiente de integración" },
  { title: "CONABIO · SNIB", text: "Datos de colecciones y proyectos nacionales. Se deberá evitar duplicación con GBIF.", url: "https://www.snib.mx/", state: "Pendiente de integración" },
  { title: "Flora de Veracruz · INECOL", text: "Referencia regional para distribución y taxonomía.", url: "https://libros.inecol.mx/", state: "Pendiente de validación" },
  { title: "World Flora Online · WFO", text: "Backbone 2026-12, conciliación nomenclatural incluida; no prueba de presencia.", url: "https://doi.org/10.5281/zenodo.25488478", state: "Conciliación integrada" },
  { title: "Plants of the World Online · Kew", text: "WCVP v16 (4 junio 2026), contraste nomenclatural integrado. Distribución nativa regional pendiente.", url: "https://powo.science.kew.org/", state: "Contraste integrado" }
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

// Módulo original: taxonomy.js
// Capa de conciliación independiente de los datos de 2020.
const TAXONOMY = Object.freeze({
 version:"0.1.0",file:"conciliacion-2026-v0.1.0.json",metadata:"conciliacion-2026-v0.1.0.metadata.json",
 sourceHash:"5d37b5cdaebf380da4672db755773cc285c4234ec0e2d2bf2a42cfb60580040b",
 counts:Object.freeze({consenso_triple:1155,revision_gbif_origen:102,revision_discrepancia_gbif:42,candidato_gbif_kew:27,revision_sin_consenso:24,revision_discrepancia_referencias:10,candidato_gbif_wfo:7,revision_rango_hibrido:4,revision_destino_gbif:4})
});
const TAXONOMY_LABELS=Object.freeze({
 consenso_triple:"Consenso triple",revision_gbif_origen:"Revisión: origen GBIF",revision_discrepancia_gbif:"Revisión: discrepancia GBIF",
 candidato_gbif_kew:"Revisión: GBIF–Kew",revision_sin_consenso:"Revisión: sin consenso",
 revision_discrepancia_referencias:"Revisión: WFO–Kew",candidato_gbif_wfo:"Revisión: GBIF–WFO",
 revision_rango_hibrido:"Revisión: rango o híbrido",revision_destino_gbif:"Revisión: destino GBIF"
});
function taxonomyStats(rows){
 const consensus=rows.filter(r=>r.estado_2b2b==="consenso_triple");
 return {consensus:consensus.length,review:rows.length-consensus.length,keys:new Set(consensus.map(r=>r.clave_colxr_candidata_2b2b)).size};
}
function mergeTaxonomy(base,payload,meta){
 if(!meta||meta.version_datos!==TAXONOMY.version||meta.archivo!==TAXONOMY.file||meta.sha256_csv_2b2b!==TAXONOMY.sourceHash||
    !/^[a-f0-9]{64}$/.test(meta.sha256??"")||meta.entradas!==1375||meta.claves_candidatas_distintas!==1154||meta.gbif_api_verificaciones!==0||meta.presencias_consultadas!==0)
   throw Error("Metadatos de conciliación incompatibles.");
 const fields=payload?.fields, rows=payload?.rows;
 if(!Array.isArray(fields)||fields[0]!=="id_catalogo"||fields.length!==new Set(fields).size||
    fields.slice(1).some(k=>typeof k!=="string"||k in base[0]||["__proto__","constructor","prototype"].includes(k))||
    !Array.isArray(rows)||rows.length!==base.length)throw Error("Formato de conciliación incompatible.");
 const index=new Map();
 for(const values of rows){
   if(!Array.isArray(values)||values.length!==fields.length||values.some(v=>typeof v!=="string")||index.has(values[0]))throw Error("Fila de conciliación inválida o repetida.");
   const r=Object.fromEntries(fields.map((f,i)=>[f,values[i]]));
   if(!Object.hasOwn(TAXONOMY.counts,r.estado_2b2b)||!r.motivo_2b2b||r.estado_verificacion_api!=="pendiente_live_check"||r.evidencia_presencias_2b2b!=="no_consultadas"||
     (r.estado_2b2b==="consenso_triple"?(!/^[A-Z0-9]+$/.test(r.clave_colxr_candidata_2b2b)||!r.wfo_nombre_aceptado||!r.kew_original_nombre_aceptado||!r.gbif_nombre_destino_reportado||r.rango_fuente_revision!==""):r.clave_colxr_candidata_2b2b!==""))
     throw Error("Estado de conciliación inválido.");
   index.set(r.id_catalogo,r);
 }
 const merged=base.map(b=>{const t=index.get(b.id_catalogo);if(!t)throw Error("ID sin conciliación.");return {...b,...t};});
 for(const [state,count] of Object.entries(TAXONOMY.counts)){
   if(merged.filter(r=>r.estado_2b2b===state).length!==count||meta.conteos?.[state]!==count)throw Error("Recuentos de conciliación incompatibles.");
 }
 if(taxonomyStats(merged).keys!==1154)throw Error("Número de claves candidatas incompatible.");
 return merged;
}
async function loadTaxonomy(base){
 const root="../data/taxonomy/";
 const [res,mres]=await Promise.all([fetch(new URL(root+TAXONOMY.file+"?v="+TAXONOMY.version,import.meta.url)),fetch(new URL(root+TAXONOMY.metadata+"?v="+TAXONOMY.version,import.meta.url))]);
 if(!res.ok||!mres.ok)throw Error("No se encontraron los archivos de conciliación.");
 const [bytes,meta]=await Promise.all([res.arrayBuffer(),mres.json()]);
 const digest=await crypto.subtle.digest("SHA-256",bytes);
 const hash=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,"0")).join("");
 if(hash!==meta.sha256)throw Error("La huella de integridad de la conciliación no coincide.");
 return mergeTaxonomy(base,JSON.parse(new TextDecoder().decode(bytes)),meta);
}

// Módulo original: catalog-data.js
// Datos y operaciones puras. No se consulta ningún servicio externo.
const CATALOG_DATA = Object.freeze({
  version: "0.1.0",
  file: "catalogo-veracruz-2020-v0.1.0.json",
  metadata: "catalogo-veracruz-2020-v0.1.0.metadata.json",
  source: "10.7717/peerj.9898/supp-3",
  expected: Object.freeze({entradas:1375,familias:119,generos:482,hibridos:1}),
  fields: Object.freeze(["id_catalogo","familia_fuente","genero_fuente","nombre_cientifico_fuente","autoridad_fuente","nombre_completo_fuente","tipo_nombre","estados_fuente","distribucion_texto_fuente","endemicidad_mexico_fuente","natividad_mexico","evidencia_veracruz","natividad_veracruz","validacion_taxonomica","presencias_georreferenciadas","observacion_extraccion","fuente_doi","fila_tabla_docx","texto_fuente"])
});

function catalogStats(rows){
  return {entradas:rows.length,familias:new Set(rows.map(r=>r.familia_fuente)).size,
    generos:new Set(rows.map(r=>r.genero_fuente)).size,hibridos:rows.filter(r=>r.tipo_nombre==="hibrido_nominal").length};
}

function validateCatalog(rows,meta){
  if(!meta||meta.version_datos!==CATALOG_DATA.version||meta.archivo!==CATALOG_DATA.file||
    meta.fuente?.doi_anexo!==CATALOG_DATA.source||!/^[a-f0-9]{64}$/.test(meta.sha256??""))
    throw new Error("Metadatos del catálogo incompatibles con esta versión.");
  if(!Array.isArray(rows)||rows.length!==CATALOG_DATA.expected.entradas)throw new Error("Número de entradas del catálogo inesperado.");
  const ids=new Set(),names=new Set();
  for(const r of rows){
    if(!r||CATALOG_DATA.fields.some(k=>k==="fila_tabla_docx"?!Number.isInteger(r[k])||r[k]<1:typeof r[k]!=="string"))throw new Error("Campo ausente o inválido en el catálogo.");
    if(r.id_catalogo!=="T2020-"+String(r.fila_tabla_docx).padStart(4,"0")||ids.has(r.id_catalogo)||
      names.has(r.nombre_cientifico_fuente)||!r.familia_fuente.endsWith("aceae")||
      !r.nombre_cientifico_fuente.startsWith(r.genero_fuente+" ")||!r.autoridad_fuente||
      r.nombre_completo_fuente!==r.nombre_cientifico_fuente+" "+r.autoridad_fuente||
      !["binomio","hibrido_nominal"].includes(r.tipo_nombre)||!r.estados_fuente.split(",").includes("VER")||
      r.fuente_doi!==CATALOG_DATA.source||r.validacion_taxonomica!=="pendiente"||
      r.natividad_veracruz!=="pendiente_validacion_independiente"||
      r.presencias_georreferenciadas!=="no_consultadas"||
      r.evidencia_veracruz!=="distribucion_bibliografica_VER"||
      r.natividad_mexico!=="catalogada_en_fuente_2020")
      throw new Error("Inconsistencia de identificación, procedencia o estado de validación.");
    ids.add(r.id_catalogo);names.add(r.nombre_cientifico_fuente);
  }
  const stats=catalogStats(rows);
  for(const k of Object.keys(CATALOG_DATA.expected)){
    if(stats[k]!==CATALOG_DATA.expected[k]||stats[k]!==meta.conteos?.[k])throw new Error("Recuentos del catálogo incompatibles con el metadato.");
  }
  return stats;
}

function normalizeCatalogText(value){
  return String(value??"").normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase().replace(/×/g,"x").trim().replace(/\s+/g," ");
}

function filterCatalog(rows,{query="",family="",genus="",state=""}={}){
  const words=normalizeCatalogText(query).split(" ").filter(Boolean);
  return rows.filter(r=>{
    if(family&&r.familia_fuente!==family)return false;
    if(genus&&r.genero_fuente!==genus)return false;
    if(state==="review"&&r.estado_2b2b==="consenso_triple")return false;
    if(state&&state!=="review"&&r.estado_2b2b!==state)return false;
    if(!words.length)return true;
    const text=normalizeCatalogText([r.nombre_completo_fuente,r.familia_fuente,r.genero_fuente,r.id_catalogo,r.wfo_nombre_aceptado,r.kew_original_nombre_aceptado,r.kew_wfo_nombre_aceptado,r.gbif_nombre_destino_reportado,r.clave_colxr_candidata_2b2b].join(" "));
    return words.every(w=>text.includes(w));
  });
}

function groupCatalog(rows,key){
  if(!["familia_fuente","genero_fuente"].includes(key))throw new Error("Agrupación no válida");
  const groups=new Map();
  for(const r of rows)groups.set(r[key],(groups.get(r[key])??0)+1);
  return [...groups].map(([name,count])=>({name,count})).sort((a,b)=>b.count-a.count||a.name.localeCompare(b.name,"es"));
}

function getCatalogOptions(rows,key){
  return groupCatalog(rows,key).map(r=>r.name).sort((a,b)=>a.localeCompare(b,"es"));
}

function catalogPage(rows,requestedPage=1,pageSize=25){
  if(![25,50,100].includes(pageSize))pageSize=25;
  const pages=Math.ceil(rows.length/pageSize);
  const page=pages?Math.max(1,Math.min(pages,Math.trunc(Number(requestedPage))||1)):0;
  const start=page?(page-1)*pageSize:0;
  return {page,pages,start,end:Math.min(start+pageSize,rows.length),rows:rows.slice(start,start+pageSize)};
}

function catalogCSV(rows){
  // RFC 4180. BOM facilita la apertura de caracteres Unicode en Excel.
  // Protege frente a interpretación de texto como fórmulas.
  const cell=v=>{
    let value=String(v??"");
    if(/^[=+\-@\t\r]/.test(value))value="'"+value;
    return '"'+value.replace(/"/g,'""')+'"';
  };
  const fields=[...CATALOG_DATA.fields,...Object.keys(rows[0]??{}).filter(k=>!CATALOG_DATA.fields.includes(k))];
  return "\uFEFF"+[fields.map(cell).join(","),...rows.map(row=>fields.map(key=>cell(row[key])).join(","))].join("\r\n")+"\r\n";
}

// Módulo original: catalog.js
const catalogNumber=new Intl.NumberFormat("es-MX");
const fmtCatalog=n=>catalogNumber.format(n);

class CatalogPanel{
  constructor(){
    this.ui={};
    for(const id of ["loading","error","error-text","retry","ready","context-count","context-status","count","count-note","family-count","genus-count","search","family","genus","clear","result-count","size","empty","table-scroll","rows","pagination","prev","page","next","export","detail","detail-name","detail-author","detail-fields","detail-source-text","detail-close","group","ranking","ranking-more","state","consensus-count","review-count","key-count","tax-detail"]){
      this.ui[id]=document.getElementById("catalog-"+id);
    }
    this.rows=[];this.filtered=[];this.page=1;this.selected=null;this.rankAll=false;this.loading=false;
    const u=this.ui;
    u.search.addEventListener("input",()=>this.refresh(true));
    u.family.addEventListener("change",()=>{this.setGenusOptions();this.refresh(true);});
    u.genus.addEventListener("change",()=>this.refresh(true));
    u.state.addEventListener("change",()=>this.refresh(true));
    u.clear.addEventListener("click",()=>{u.search.value="";u.family.value="";u.state.value="";this.setGenusOptions("");u.genus.value="";this.refresh(true);});
    u.size.addEventListener("change",()=>this.refresh(true));
    u.prev.addEventListener("click",()=>{this.page--;this.refresh();});
    u.next.addEventListener("click",()=>{this.page++;this.refresh();});
    u.export.addEventListener("click",()=>this.download());
    u.retry.addEventListener("click",()=>this.load());
    u["detail-close"].addEventListener("click",()=>this.closeDetail(true));
    u.group.addEventListener("change",()=>{this.rankAll=false;this.renderRanking();});
    u["ranking-more"].addEventListener("click",()=>{this.rankAll=!this.rankAll;this.renderRanking();});
  }
  async load(){
    if(this.loading)return;
    this.loading=true;
    const u=this.ui;
    u.loading.hidden=false;u.error.hidden=true;u.ready.hidden=true;u.export.disabled=true;
    u["context-count"].textContent="—";u["context-status"].textContent="Verificando catálogo";
    try{
      const path=new URL("../data/catalog/"+CATALOG_DATA.file+"?v="+CATALOG_DATA.version,import.meta.url);
      const metaPath=new URL("../data/catalog/"+CATALOG_DATA.metadata+"?v="+CATALOG_DATA.version,import.meta.url);
      const [res,mres]=await Promise.all([fetch(path),fetch(metaPath)]);
      if(!res.ok||!mres.ok)throw new Error("No se encontraron los archivos del catálogo.");
      const [bytes,meta]=await Promise.all([res.arrayBuffer(),mres.json()]);
      if(!globalThis.crypto?.subtle)throw new Error("Se requiere HTTPS o localhost para verificar los datos.");
      const digest=await crypto.subtle.digest("SHA-256",bytes);
      const hash=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,"0")).join("");
      if(hash!==meta.sha256)throw new Error("La huella de integridad del catálogo no coincide.");
      const rows=JSON.parse(new TextDecoder().decode(bytes)),stats=validateCatalog(rows,meta);
      this.rows=await loadTaxonomy(rows);
      u["context-count"].textContent=fmtCatalog(stats.entradas);
      u["context-status"].textContent="Conciliación 2026 · 1,155 consenso / 220 revisión";
      u.search.value="";u.family.value="";u.genus.value="";u.state.value="";u.size.value="25";u.group.value="familia_fuente";
      this.setOptions(u.family,getCatalogOptions(this.rows,"familia_fuente"),"Todas las familias");
      this.setGenusOptions("");this.page=1;this.rankAll=false;
      u.ready.hidden=false;this.refresh(true);
    }catch(error){
      this.rows=[];this.filtered=[];u.export.disabled=true;u.ready.hidden=true;u.error.hidden=false;
      u["error-text"].textContent="Catálogo no disponible: "+(error?.message??"error de carga");
      u["context-status"].textContent="Catálogo no disponible";
    }finally{u.loading.hidden=true;this.loading=false;}
  }
  setOptions(element,values,label,selected=""){
    element.replaceChildren();
    for(const value of ["",...values]){
      const option=document.createElement("option");option.value=value;option.textContent=value||label;element.append(option);
    }
    element.value=values.includes(selected)?selected:"";
  }
  setGenusOptions(selected=this.ui.genus.value){
    const family=this.ui.family.value;
    const candidates=family?this.rows.filter(r=>r.familia_fuente===family):this.rows;
    this.setOptions(this.ui.genus,getCatalogOptions(candidates,"genero_fuente"),"Todos los géneros",selected);
  }
  refresh(reset=false){
    const u=this.ui;
    if(reset){this.page=1;this.rankAll=false;this.closeDetail(false);}
    this.filtered=filterCatalog(this.rows,{query:u.search.value,family:u.family.value,genus:u.genus.value,state:u.state.value});
    const stats=catalogStats(this.filtered),paging=catalogPage(this.filtered,this.page,Number(u.size.value));
    this.page=paging.page;
    const tax=taxonomyStats(this.filtered);
    u["consensus-count"].textContent=fmtCatalog(tax.consensus);
    u["review-count"].textContent=fmtCatalog(tax.review);
    u["key-count"].textContent=fmtCatalog(tax.keys);
    if(this.selected&&!this.filtered.some(r=>r.id_catalogo===this.selected))this.closeDetail(false);
    u.count.textContent=fmtCatalog(stats.entradas);u["family-count"].textContent=fmtCatalog(stats.familias);u["genus-count"].textContent=fmtCatalog(stats.generos);
    u["count-note"].textContent="de "+fmtCatalog(this.rows.length)+" en el catálogo";
    u["result-count"].textContent=stats.entradas?fmtCatalog(stats.entradas)+" resultados · "+fmtCatalog(paging.start+1)+"–"+fmtCatalog(paging.end):"0 resultados";
    u.rows.replaceChildren();
    u.empty.hidden=stats.entradas!==0;u["table-scroll"].hidden=stats.entradas===0;u.pagination.hidden=stats.entradas===0;
    u.export.disabled=stats.entradas===0;
    u.prev.disabled=paging.page<=1;u.next.disabled=paging.page>=paging.pages;
    u.page.textContent=paging.pages?"Página "+paging.page+" de "+paging.pages:"Sin páginas";
    for(const r of paging.rows){
      const tr=document.createElement("tr");
      tr.dataset.id=r.id_catalogo;tr.classList.toggle("selected",this.selected===r.id_catalogo);
      const name=document.createElement("td"),em=document.createElement("i");em.className="catalog-name";em.textContent=r.nombre_cientifico_fuente;
      const author=document.createElement("span");author.className="catalog-author";author.textContent=r.autoridad_fuente;name.append(em,author);
      if(r.tipo_nombre==="hibrido_nominal"){const hybrid=document.createElement("span");hybrid.className="catalog-hybrid";hybrid.textContent="Híbrido nominal";name.append(hybrid);}
      const family=document.createElement("td");family.textContent=r.familia_fuente;
      const taxon=document.createElement("td");
      const status=document.createElement("span");status.className="taxonomy-badge "+(r.estado_2b2b==="consenso_triple"?"consensus":"review");status.textContent=TAXONOMY_LABELS[r.estado_2b2b];taxon.append(status);
      if(r.estado_2b2b==="consenso_triple"){
        const accepted=document.createElement("i");accepted.className="catalog-name";accepted.textContent=r.wfo_nombre_aceptado;taxon.append(accepted);
      }
      if(r.rango_fuente_revision==="infraespecifico"){const note=document.createElement("span");note.className="catalog-hybrid";note.textContent="Rango infraespecífico por revisar";name.append(note);}
      const action=document.createElement("td"),button=document.createElement("button");
      button.type="button";button.className="catalog-view";button.textContent="Ver ficha";
      button.setAttribute("aria-label","Ver ficha de "+r.nombre_cientifico_fuente);
      button.setAttribute("aria-controls","catalog-detail");button.setAttribute("aria-expanded",String(this.selected===r.id_catalogo));
      button.addEventListener("click",()=>this.showDetail(r));action.append(button);
      tr.append(name,taxon,family,action);u.rows.append(tr);
    }
    this.renderRanking();
  }
  renderRanking(){
    const u=this.ui,groups=groupCatalog(this.filtered,u.group.value||"familia_fuente");
    const limit=this.rankAll?groups.length:8,max=groups[0]?.count??1;
    u.ranking.replaceChildren();
    if(!groups.length){const p=document.createElement("p");p.textContent="No hay grupos en la selección.";u.ranking.append(p);}
    for(const g of groups.slice(0,limit)){
      const row=document.createElement("div");row.className="catalog-ranking-row";
      const label=document.createElement("span");label.className="catalog-ranking-label";label.textContent=g.name;
      const track=document.createElement("div");track.className="catalog-bar-track";track.setAttribute("aria-hidden","true");
      const bar=document.createElement("div");bar.className="catalog-bar-fill";bar.style.width=(100*g.count/max)+"%";track.append(bar);
      const value=document.createElement("span");value.className="catalog-ranking-value";value.textContent=fmtCatalog(g.count);
      row.append(label,track,value);u.ranking.append(row);
    }
    u["ranking-more"].hidden=groups.length<=8;
    u["ranking-more"].textContent=this.rankAll?"Mostrar los 8 principales":"Ver todos los grupos ("+fmtCatalog(groups.length)+")";
  }
  showDetail(r){
    const u=this.ui;
    this.selected=r.id_catalogo;
    u["detail-name"].textContent=r.nombre_cientifico_fuente;u["detail-author"].textContent=r.autoridad_fuente;
    const fields=[
      ["Familia (fuente de 2020)",r.familia_fuente],["Género (fuente de 2020)",r.genero_fuente],
      ["Tipo de nombre",r.rango_fuente_revision==="infraespecifico"?"Infraespecífico por revisar (campo original: "+r.tipo_nombre+")":r.tipo_nombre==="hibrido_nominal"?"Híbrido nominal":"Binomio según fuente"],
      ["ID / fila del apéndice",r.id_catalogo+" · fila "+r.fila_tabla_docx],
      ["Distribución estatal reportada",r.estados_fuente.split(",").join(", ")],
      ["Endemicidad de México (fuente)",r.endemicidad_mexico_fuente==="indicada"?"Indicada":"No indicada; no implica ausencia"],
      ["Natividad en México","Incluida en el catálogo de árboles nativos de México (2020)"],
      ["Natividad en Veracruz","Pendiente de validación independiente"],
      ["Evidencia de Veracruz","Distribución bibliográfica con código VER"],
      ["Conciliación taxonómica",TAXONOMY_LABELS[r.estado_2b2b]],
      ["Presencias georreferenciadas","No consultadas"],
      ["Fuente","Téllez et al. (2020), Apéndice S1 · "+r.fuente_doi]
    ];
    if(r.observacion_extraccion)fields.push(["Observación de auditoría",r.observacion_extraccion]);
    u["detail-fields"].replaceChildren();
    for(const [label,value] of fields){
      const dl=document.createElement("div"),dt=document.createElement("dt"),dd=document.createElement("dd");
      dt.textContent=label;dd.textContent=value;dl.append(dt,dd);u["detail-fields"].append(dl);
    }
    this.renderTaxonomyDetail(r);
    u["detail-source-text"].textContent=r.texto_fuente;
    u.detail.hidden=false;
    this.markSelected();u.detail.focus({preventScroll:true});u.detail.scrollIntoView({block:"nearest"});
  }
  renderTaxonomyDetail(r){
    const host=this.ui["tax-detail"];host.replaceChildren();
    const heading=document.createElement("h4");heading.textContent=TAXONOMY_LABELS[r.estado_2b2b];host.append(heading);
    const reason=document.createElement("p");reason.textContent=r.motivo_2b2b;host.append(reason);
    const add=(title,fields,url,label)=>{
      const card=document.createElement("article");card.className="taxonomy-source";
      const h=document.createElement("h5");h.textContent=title;card.append(h);
      const dl=document.createElement("dl");
      for(const [key,value] of fields){const dt=document.createElement("dt"),dd=document.createElement("dd");dt.textContent=key;dd.textContent=value||"No resuelto / no reportado";dl.append(dt,dd);}
      card.append(dl);
      if(url){const a=document.createElement("a");a.href=url;a.target="_blank";a.rel="noopener noreferrer";a.textContent=label;card.append(a);}
      host.append(card);
    };
    const wfo=r.wfo_id_aceptado;
    add("World Flora Online · 2026-12",[
      ["Estado",r.estado_conciliacion_wfo],["Motivo",r.motivo_wfo],["Nombre coincidente",r.wfo_nombre_coincidente],["Estatus reportado",r.wfo_estatus_coincidente],
      ["Destino aceptado",[r.wfo_nombre_aceptado,r.wfo_autoria_aceptada].filter(Boolean).join(" ")],["Familia del destino",r.wfo_familia_aceptada],["ID aceptado",wfo]
    ],/^wfo-[0-9]+$/.test(wfo)?"https://www.worldfloraonline.org/taxon/"+wfo:null,"Consultar WFO ↗");
    const kewURL=/^https:\/\/powo\.science\.kew\.org\/taxon\/[A-Za-z0-9:._-]+$/.test(r.kew_original_powo_url)?r.kew_original_powo_url:null;
    add("Kew · WCVP v16",[
      ["Estado (nombre original)",r.kew_original_estado],["Destino aceptado",[r.kew_original_nombre_aceptado,r.kew_original_autoria_aceptada].filter(Boolean).join(" ")],
      ["Familia del destino",r.kew_original_familia_aceptada],["ID aceptado WCVP",r.kew_original_id_aceptado],["IPNI",r.kew_original_ipni_aceptado],
      ["Contraste WFO–Kew",r.estado_contraste_wfo_kew],["Resultado al consultar nombre WFO",r.kew_wfo_nombre_aceptado]
    ],kewURL,"Consultar POWO ↗");
    const candidate=r.clave_colxr_candidata_2b2b;
    add("GBIF · exportación de correspondencia",[
      ["Coincidencia original",r.gbif_original_scientificName],["Tipo / confianza",r.gbif_original_matchType+" / "+r.gbif_original_confidence],
      ["Estatus / rango",r.gbif_original_status+" / "+r.gbif_original_rank],["Clave original reportada",r.gbif_original_usageKey],
      ["Destino reportado",r.gbif_nombre_destino_reportado],["Clave destino reportada",r.gbif_clave_destino_reportada],
      ["Consulta directa del destino WFO",r.gbif_destino_wfo_scientificName],["Clave de consulta directa",r.gbif_destino_wfo_usageKey],
      ["Familia reportada (original)",r.gbif_original_family],["Familia reportada (destino WFO)",r.gbif_destino_wfo_family],
      ["Clave COL XR candidata (solo consenso)",candidate||"No habilitada: revisión"],["Verificación API","Pendiente; ninguna clave verificada"],
      ["Presencias","No consultadas"]
    ],candidate&&/^[A-Z0-9]+$/.test(candidate)?"https://www.gbif.org/taxon/"+candidate:null,"Consultar clave candidata (sin verificar) ↗");
    const caution=document.createElement("p");caution.className="taxonomy-caution";
    caution.textContent="La exportación GBIF no identifica explícitamente el checklist ni la versión. La clave es candidata, no una clave Backbone validada. WFO y Kew no son evidencias independientes de natividad. La clasificación familiar puede diferir entre referencias.";
    host.append(caution);
    if(r.estado_2b2b==="consenso_triple"){
      if(new Set([r.wfo_familia_aceptada,r.kew_original_familia_aceptada,r.gbif_destino_wfo_family]).size>1){
        const notice=document.createElement("p");notice.className="taxonomy-caution";notice.textContent="Discrepancia de familia entre referencias: se conserva cada clasificación, sin elegir una familia definitiva.";host.append(notice);
      }
      const shared=this.rows.filter(x=>x.clave_colxr_candidata_2b2b===candidate);
      if(shared.length>1){const notice=document.createElement("p");notice.className="taxonomy-caution";notice.textContent="Clave candidata compartida por "+shared.length+" entradas nominales: "+shared.map(x=>x.nombre_cientifico_fuente).join("; ")+". No son especies únicas independientes.";host.append(notice);}
      const pending=this.rows.filter(x=>x.estado_2b2b!=="consenso_triple"&&x.gbif_clave_destino_reportada===candidate);
      if(pending.length){const notice=document.createElement("p");notice.className="taxonomy-caution";notice.textContent="También reportada para "+pending.length+" entrada(s) en revisión; esas asociaciones no están habilitadas.";host.append(notice);}
    }
  }
  markSelected(){
    for(const row of this.ui.rows.children){
      const active=row.dataset.id===this.selected;row.classList.toggle("selected",active);
      row.querySelector("button")?.setAttribute("aria-expanded",String(active));
    }
  }
  closeDetail(restoreFocus){
    const id=this.selected;
    this.selected=null;this.ui.detail.hidden=true;
    this.markSelected();
    if(restoreFocus&&id){const row=[...this.ui.rows.children].find(r=>r.dataset.id===id);(row?.querySelector("button")??this.ui.search).focus();}
  }
  download(){
    if(!this.filtered.length)return;
    const blob=new Blob([catalogCSV(this.filtered)],{type:"text/csv;charset=utf-8;"});
    const url=URL.createObjectURL(blob),a=document.createElement("a");
    a.href=url;a.download="DendroAtlas_Veracruz_conciliacion_2026_seleccion.csv";document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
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
