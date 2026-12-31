export const APP = Object.freeze({
  name: "DendroAtlas Veracruz",
  version: "0.2.1",
  stage: "1B"
});
export const MAP = Object.freeze({
  center: Object.freeze({ lat: 19.5, lon: -96.6 }),
  zoom: 7,
  minZoom: 3,
  maxZoom: 17,
  tileSize: 256,
  url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png"
});
export const SOURCES = Object.freeze([
  { title: "INEGI · Marco Geoestadístico 2025", text: "Área geoestadística de Veracruz, CVEGEO 30, derivada de la disolución topológica de municipios de la misma edición en GeoSOCIAL; verificada sin simplificación adicional.", url: "https://www.inegi.org.mx/servicios/catalogoUnico.html", state: "Capa integrada" },
  { title: "Flores-Ortiz et al. (2025)", text: "Inventario arbóreo nativo estatal; el artículo informa de 1,347 especies. Material suplementario pendiente de procesamiento.", url: "https://doi.org/10.1007/s10457-025-01155-2", state: "Referencia bibliográfica" },
  { title: "GBIF", text: "Registros de ocurrencia y colecciones científicas; requiere consulta, normalización y filtrado espacial.", url: "https://www.gbif.org/", state: "Pendiente de integración" },
  { title: "Naturalista / iNaturalist", text: "Observaciones comunitarias. Parte de los datos también están dentro de GBIF.", url: "https://www.inaturalist.org/", state: "Pendiente de integración" },
  { title: "CONABIO · SNIB", text: "Datos de colecciones y proyectos nacionales. Se deberá evitar duplicación con GBIF.", url: "https://www.snib.mx/", state: "Pendiente de integración" },
  { title: "Flora de Veracruz · INECOL", text: "Referencia regional para distribución y taxonomía.", url: "https://libros.inecol.mx/", state: "Pendiente de validación" },
  { title: "Plants of the World Online · Kew", text: "Nomenclatura aceptada y rangos nativos.", url: "https://powo.science.kew.org/", state: "Pendiente de validación" }
]);
