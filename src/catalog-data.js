// Datos y operaciones puras. No se consulta ningún servicio externo.
export const CATALOG_DATA = Object.freeze({
  version: "0.1.0",
  file: "catalogo-veracruz-2020-v0.1.0.json",
  metadata: "catalogo-veracruz-2020-v0.1.0.metadata.json",
  source: "10.7717/peerj.9898/supp-3",
  expected: Object.freeze({entradas:1375,familias:119,generos:482,hibridos:1}),
  fields: Object.freeze(["id_catalogo","familia_fuente","genero_fuente","nombre_cientifico_fuente","autoridad_fuente","nombre_completo_fuente","tipo_nombre","estados_fuente","distribucion_texto_fuente","endemicidad_mexico_fuente","natividad_mexico","evidencia_veracruz","natividad_veracruz","validacion_taxonomica","presencias_georreferenciadas","observacion_extraccion","fuente_doi","fila_tabla_docx","texto_fuente"])
});

export function catalogStats(rows){
  return {entradas:rows.length,familias:new Set(rows.map(r=>r.familia_fuente)).size,
    generos:new Set(rows.map(r=>r.genero_fuente)).size,hibridos:rows.filter(r=>r.tipo_nombre==="hibrido_nominal").length};
}

export function validateCatalog(rows,meta){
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

export function normalizeCatalogText(value){
  return String(value??"").normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase().replace(/×/g,"x").trim().replace(/\s+/g," ");
}

export function filterCatalog(rows,{query="",family="",genus="",state=""}={}){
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

export function groupCatalog(rows,key){
  if(!["familia_fuente","genero_fuente"].includes(key))throw new Error("Agrupación no válida");
  const groups=new Map();
  for(const r of rows)groups.set(r[key],(groups.get(r[key])??0)+1);
  return [...groups].map(([name,count])=>({name,count})).sort((a,b)=>b.count-a.count||a.name.localeCompare(b.name,"es"));
}

export function getCatalogOptions(rows,key){
  return groupCatalog(rows,key).map(r=>r.name).sort((a,b)=>a.localeCompare(b,"es"));
}

export function catalogPage(rows,requestedPage=1,pageSize=25){
  if(![25,50,100].includes(pageSize))pageSize=25;
  const pages=Math.ceil(rows.length/pageSize);
  const page=pages?Math.max(1,Math.min(pages,Math.trunc(Number(requestedPage))||1)):0;
  const start=page?(page-1)*pageSize:0;
  return {page,pages,start,end:Math.min(start+pageSize,rows.length),rows:rows.slice(start,start+pageSize)};
}

export function catalogCSV(rows){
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
