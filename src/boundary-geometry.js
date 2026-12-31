import {project,unproject,clamp} from "./geo.js";
import {MAP} from "./config.js";
export function validateBoundary(fc,meta){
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
export function fitStudyBounds(bounds,width,height,padding=28){
  const westNorth=project(bounds[3],bounds[0],0),eastSouth=project(bounds[1],bounds[2],0);
  const w=Math.max(1,width-padding*2),h=Math.max(1,height-padding*2);
  const spanX=eastSouth.x-westNorth.x,spanY=eastSouth.y-westNorth.y;
  const zoom=clamp(Math.floor(Math.log2(Math.min(w/spanX,h/spanY))),MAP.minZoom,MAP.maxZoom);
  const center=unproject((westNorth.x+eastSouth.x)/2,(westNorth.y+eastSouth.y)/2,0);
  return {center,zoom};
}
