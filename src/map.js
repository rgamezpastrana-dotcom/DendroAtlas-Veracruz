import {MAP} from "./config.js";
import {clamp, project, unproject, visibleTiles} from "./geo.js";
import {fitStudyBounds} from "./boundary-geometry.js";
export class TileMap {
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
