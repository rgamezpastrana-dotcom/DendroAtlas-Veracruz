// Capa de conciliación independiente de los datos de 2020.
export const TAXONOMY = Object.freeze({
 version:"0.1.0",file:"conciliacion-2026-v0.1.0.json",metadata:"conciliacion-2026-v0.1.0.metadata.json",
 sourceHash:"5d37b5cdaebf380da4672db755773cc285c4234ec0e2d2bf2a42cfb60580040b",
 counts:Object.freeze({consenso_triple:1155,revision_gbif_origen:102,revision_discrepancia_gbif:42,candidato_gbif_kew:27,revision_sin_consenso:24,revision_discrepancia_referencias:10,candidato_gbif_wfo:7,revision_rango_hibrido:4,revision_destino_gbif:4})
});
export const TAXONOMY_LABELS=Object.freeze({
 consenso_triple:"Consenso triple",revision_gbif_origen:"Revisión: origen GBIF",revision_discrepancia_gbif:"Revisión: discrepancia GBIF",
 candidato_gbif_kew:"Revisión: GBIF–Kew",revision_sin_consenso:"Revisión: sin consenso",
 revision_discrepancia_referencias:"Revisión: WFO–Kew",candidato_gbif_wfo:"Revisión: GBIF–WFO",
 revision_rango_hibrido:"Revisión: rango o híbrido",revision_destino_gbif:"Revisión: destino GBIF"
});
export function taxonomyStats(rows){
 const consensus=rows.filter(r=>r.estado_2b2b==="consenso_triple");
 return {consensus:consensus.length,review:rows.length-consensus.length,keys:new Set(consensus.map(r=>r.clave_colxr_candidata_2b2b)).size};
}
export function mergeTaxonomy(base,payload,meta){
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
export async function loadTaxonomy(base){
 const root="../data/taxonomy/";
 const [res,mres]=await Promise.all([fetch(new URL(root+TAXONOMY.file+"?v="+TAXONOMY.version,import.meta.url)),fetch(new URL(root+TAXONOMY.metadata+"?v="+TAXONOMY.version,import.meta.url))]);
 if(!res.ok||!mres.ok)throw Error("No se encontraron los archivos de conciliación.");
 const [bytes,meta]=await Promise.all([res.arrayBuffer(),mres.json()]);
 const digest=await crypto.subtle.digest("SHA-256",bytes);
 const hash=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,"0")).join("");
 if(hash!==meta.sha256)throw Error("La huella de integridad de la conciliación no coincide.");
 return mergeTaxonomy(base,JSON.parse(new TextDecoder().decode(bytes)),meta);
}
