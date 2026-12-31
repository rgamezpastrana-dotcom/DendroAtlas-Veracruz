import {TAXONOMY_LABELS,taxonomyStats,loadTaxonomy} from "./taxonomy.js";
import {CATALOG_DATA,catalogStats,validateCatalog,filterCatalog,groupCatalog,getCatalogOptions,catalogPage,catalogCSV} from "./catalog-data.js";

const catalogNumber=new Intl.NumberFormat("es-MX");
const fmtCatalog=n=>catalogNumber.format(n);

export class CatalogPanel{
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
