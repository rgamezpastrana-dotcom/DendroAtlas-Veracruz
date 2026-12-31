import {CATALOG_DATA,catalogStats,validateCatalog,filterCatalog,groupCatalog,getCatalogOptions,catalogPage,catalogCSV} from "./catalog-data.js";

const catalogNumber=new Intl.NumberFormat("es-MX");
const fmtCatalog=n=>catalogNumber.format(n);

export class CatalogPanel{
  constructor(){
    this.ui={};
    for(const id of ["loading","error","error-text","retry","ready","context-count","context-status","count","count-note","family-count","genus-count","search","family","genus","clear","result-count","size","empty","table-scroll","rows","pagination","prev","page","next","export","detail","detail-name","detail-author","detail-fields","detail-source-text","detail-close","group","ranking","ranking-more"]){
      this.ui[id]=document.getElementById("catalog-"+id);
    }
    this.rows=[];this.filtered=[];this.page=1;this.selected=null;this.rankAll=false;this.loading=false;
    const u=this.ui;
    u.search.addEventListener("input",()=>this.refresh(true));
    u.family.addEventListener("change",()=>{this.setGenusOptions();this.refresh(true);});
    u.genus.addEventListener("change",()=>this.refresh(true));
    u.clear.addEventListener("click",()=>{u.search.value="";u.family.value="";this.setGenusOptions("");u.genus.value="";this.refresh(true);});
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
      this.rows=rows;
      u["context-count"].textContent=fmtCatalog(stats.entradas);
      u["context-status"].textContent="Téllez et al. (2020) · validación pendiente";
      u.search.value="";u.family.value="";u.genus.value="";u.size.value="25";u.group.value="familia_fuente";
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
    this.filtered=filterCatalog(this.rows,{query:u.search.value,family:u.family.value,genus:u.genus.value});
    const stats=catalogStats(this.filtered),paging=catalogPage(this.filtered,this.page,Number(u.size.value));
    this.page=paging.page;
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
      const genus=document.createElement("td");genus.textContent=r.genero_fuente;
      const action=document.createElement("td"),button=document.createElement("button");
      button.type="button";button.className="catalog-view";button.textContent="Ver ficha";
      button.setAttribute("aria-label","Ver ficha de "+r.nombre_cientifico_fuente);
      button.setAttribute("aria-controls","catalog-detail");button.setAttribute("aria-expanded",String(this.selected===r.id_catalogo));
      button.addEventListener("click",()=>this.showDetail(r));action.append(button);
      tr.append(name,family,genus,action);u.rows.append(tr);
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
      ["Tipo de nombre",r.tipo_nombre==="hibrido_nominal"?"Híbrido nominal":"Binomio"],
      ["ID / fila del apéndice",r.id_catalogo+" · fila "+r.fila_tabla_docx],
      ["Distribución estatal reportada",r.estados_fuente.split(",").join(", ")],
      ["Endemicidad de México (fuente)",r.endemicidad_mexico_fuente==="indicada"?"Indicada":"No indicada; no implica ausencia"],
      ["Natividad en México","Incluida en el catálogo de árboles nativos de México (2020)"],
      ["Natividad en Veracruz","Pendiente de validación independiente"],
      ["Evidencia de Veracruz","Distribución bibliográfica con código VER"],
      ["Validación taxonómica","Pendiente de conciliación actual"],
      ["Presencias georreferenciadas","No consultadas"],
      ["Fuente","Téllez et al. (2020), Apéndice S1 · "+r.fuente_doi]
    ];
    if(r.observacion_extraccion)fields.push(["Observación de auditoría",r.observacion_extraccion]);
    u["detail-fields"].replaceChildren();
    for(const [label,value] of fields){
      const dl=document.createElement("div"),dt=document.createElement("dt"),dd=document.createElement("dd");
      dt.textContent=label;dd.textContent=value;dl.append(dt,dd);u["detail-fields"].append(dl);
    }
    u["detail-source-text"].textContent=r.texto_fuente;
    u.detail.hidden=false;
    this.markSelected();u.detail.focus({preventScroll:true});u.detail.scrollIntoView({block:"nearest"});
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
    a.href=url;a.download="DendroAtlas_Veracruz_Tellez2020_seleccion.csv";document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
}
