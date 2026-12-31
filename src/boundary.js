import {validateBoundary} from "./boundary-geometry.js";
import {project,worldSize} from "./geo.js";

export class BoundaryLayer {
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
      const href=new URL("../data/geo/veracruz.geojson?v=0.2.0",import.meta.url);
      const metaUrl=new URL("../data/geo/veracruz.metadata.json?v=0.2.0",import.meta.url);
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
