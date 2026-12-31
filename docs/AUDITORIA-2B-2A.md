# DendroAtlas Veracruz — Etapa 2B.2a
**Fecha:** 31 de diciembre de 2026. **Estado:** contraste con WCVP ejecutado; consulta de GBIF pendiente. No es una actualización del sitio.

## 1. Fuentes y alcance
- Universo de 1,375 entradas del catálogo de Téllez et al. (2020, Apéndice S1, https://doi.org/10.7717/peerj.9898/supp-3, CC BY 4.0) y resultado aprobado de la etapa 2B.1 (WFO 2026-12; https://doi.org/10.5281/zenodo.25488478). El CSV WFO se conserva sin cambios; SHA-256 `9e663b09ba4fe8da8697a7c2352d76a2a311a88ac593c64d316f96ff72b3901c`.
- Govaerts, R. / Royal Botanic Gardens, Kew: *World Checklist of Vascular Plants (WCVP), v16*, 4 de junio de 2026, CC BY 3.0, DOI indicado por el repositorio `10.34885/egs6-cp24`. Se descargó la edición Darwin Core (`wcvp_dwca__7_.zip`) directamente del [repositorio oficial](https://kew.iro.bl.uk/entities/product/998399a0-4b87-4a93-8303-6abc8a2de281), enlace [archivo](https://kew.iro.bl.uk/bitstreams/3a0f8bce-4ac4-4076-9a5f-93a91792a0b3/download), porque el resolver DOI devolvió “DOI NOT FOUND”. SHA-256 calculado del archivo recibido: `6ff1e084d7e1de5bce526a9952c96fbb0f13b4f2c615b0fc30c055f88bfb5483`. Se verificó la estructura y leyó completamente el núcleo taxonómico. No se calculó el checksum CRC64NVME del repositorio; la huella SHA-256 fija los bytes usados.
- El WCVP es una de las fuentes de POWO y WFO incorpora datos WCVP. La concordancia entre ambas fuentes no implica independencia estadística ni taxonómica. Los enlaces POWO proceden de referencias del WCVP, no de consultas individuales a POWO en vivo.
- Según [GBIF, 23 de junio de 2026](https://data-blog.gbif.org/post/catalogue-of-life-taxonomic-backbone/), el portal pasó al Catalogue of Life Extended Release (COL XR), dejando el antiguo GBIF Backbone de 2023 sin actualizaciones. La API de ocurrencias aún requiere indicar explícitamente la taxonomía al usar claves COL XR. Para consulta futura: `checklistKey=7ddf754f-d193-4cc9-b351-99906754a03b`. Véase la [documentación de interpretación taxonómica](https://techdocs.gbif.org/en/data-processing/taxonomy-interpretation).
- GBIF web: la [herramienta oficial](https://www.gbif.org/tools/species-lookup) quedó en un ciclo de verificación de seguridad con HTTP 403. No se cargó el CSV autorizado. Se intentó descargar la [edición COL XR del 18 de diciembre de 2026](https://download.checklistbank.org/col/monthly/2026-12-18_xr_dwca.zip), 672 MB según el índice, pero la operación excedió el tiempo de espera y no se recibió un archivo completo verificable. **Cero consultas de GBIF ejecutadas, cero identificadores de GBIF validados.** No se utilizaron claves de GBIF antiguas como sustitución ni se asignaron IDs inventados. La fase 2B.2 se divide en 2B.2a (Kew) y 2B.2b (GBIF).

## 2. Método y balance WCVP
Se inspeccionaron 1,448,984 registros WCVP de todos los rangos y estados. Se buscaron 1,421 nombres canónicos distintos (de la fuente y de los destinos WFO), recuperando 1,533 candidatos y 94 destinos adicionales, todos localizados (1,627 registros de evidencia). Se mantuvo el criterio conservador previo: nombre exacto canónico normalizado, autoría única normalizada (espacios, puntos, mayúsculas y diacríticos; conserva orden, conexiones y paréntesis), estado Accepted o Synonym con ID de destino Accepted, rango species en destino, nomenclatura vacía/Valid, sin híbrido. No se autorizan cambios por similitud ortográfica o rango superior. No se infiere natividad a partir del rango mundial.

| Resultado del cruce original→Kew | Entradas |
|---|---:|
| Accepted | 1,271 |
| Synonym con destino Accepted | 51 |
| Revisión de autoría | 26 |
| Revisión de estatus | 6 |
| Sin coincidencia de rango compatible | 2 |
| Revisión por múltiples coincidencias de autoría | 2 |
| Revisión de nomenclatura | 11 |
| Revisión de rango/híbrido | 6 |
| **Total** | **1,375** |

1,322 entradas con correspondencia estricta WCVP (96.15%), 1,319 IDs de destino Kew distintos. No es un total de especies nativas verificadas. Hay tres grupos de IDs compartidos en Kew, dos ya detectados en WFO y otro con *Quercus splendens* y *Q. peduncularis*.

## 3. Comparación con WFO
Se clasifica cada fila una sola vez:

| Estado exclusivo | Entradas |
|---|---:|
| Concordancia de nombre aceptado y autoría en ambos | 1,271 |
| Candidato Kew entre los 79 pendientes WFO | 41 |
| Pendiente en ambas referencias | 38 |
| WFO tiene destino y Kew encuentra ese nombre, pero no enlaza de forma estricta el original | 2 |
| Discrepancia de nombre aceptado | 8 |
| WFO tiene destino sin confirmación Kew | 13 |
| Mismo nombre aceptado, autoría del destino distinta | 2 |
| **Total** | **1,375** |

El acuerdo de 1,271 filas representa 92.44% del catálogo de entrada. Los 41 candidatos Kew mejoran la evidencia pero **no** se marcan como aprobados ni se modifican los estados originales WFO. 17 entradas difieren en familia aceptada entre ambas referencias en la intersección de resultados estrictos. A continuación los 8 cambios de nombre aceptado discordantes:

| Nombre fuente | WFO | Kew |
|---|---|---|
| Dracaena americana | Dracaena americana | Dracaena ghiesbreghtii |
| Eremosis salicifolia | Critoniopsis salicifolia | Eremosis corymbosa |
| Telanthophora uspantanensis | Senecio uspantanensis | Telanthophora uspantanensis |
| Lophocereus marginatus | Lophocereus marginatus | Marginatocereus marginatus |
| Quercus splendens | Quercus splendens | Quercus peduncularis |
| Magnolia rzedowskiana | Magnolia rzedowskiana | Magnolia dealbata |
| Heisteria media | Muraltia rubeacea | Heisteria media |
| Coccoloba hirtella | Coccoloba hirtella | Coccoloba hirsuta |

Especial atención: WFO enlaza Heisteria media (wfo-0000717136) a Muraltia rubeacea (wfo-0001100547; Polygalaceae), mientras Kew acepta Heisteria media (Olacaceae). No debe usarse ese destino WFO para descargar presencias antes de revisión taxonómica. No se concluye que una fuente tenga razón; se documenta la discrepancia. Magnolia rzedowskiana y Quercus splendens también requieren criterio experto.

## 4. Hallazgo de calidad del catálogo original: rango infraespecífico
Tres entradas etiquetadas originalmente como binomios contienen el marcador varietal y epíteto en el campo de autoría:
- T2020-0926 — Taxodium distichum var. mexicanum (Carrière) Gordon & Glend.
- T2020-1193 — Calliandra houstoniana var. calothyrsus (Meisn.) Barneby.
- T2020-2751 — Pinus strobus var. chiapensis Martínez.

Los tres ya estaban pendientes en las dos conciliaciones estrictas. Se documentó la propuesta de separar nombre canónico infraespecífico de autoría y se revisaron los archivos WFO y Kew con el nombre completo correcto, recuperando seis evidencias. WFO y Kew registran las dos últimas variedades como sinónimos con sus respectivos ID de destino. Kew acepta Taxodium distichum var. mexicanum, mientras WFO la registra como sinónimo con autoría distinta. Los destinos infraespecíficos no se resolvieron aquí y no se sumaron a las cifras del cruce de especies. Se conserva el original sin reescritura. Ver `revision_rango_fuente.csv` y `evidencia_rango_fuente.csv`. Se recomienda corregir el esquema con separación explícita del rango antes de publicar la conciliación.

## 5. Auditoría y archivos
- 19/19 pruebas locales pasaron, incluidas la preservación íntegra del CSV WFO, reproducción del estado de cada fila a partir de la evidencia, conteos, lista GBIF de una sola columna de nombres públicos, ausencia de falsas claves GBIF, casos sintéticos de API y rango.
- Se verificó el manifiesto de la versión web 2A.2, sin cambios de la aplicación ni del repositorio GitHub.
- CSV principal: `contraste_wfo_kew.csv` con los 1,375 registros, campos WFO preservados, estado del cruce Kew, IDs Kew/IPNI, URL de referencia POWO y estado GBIF pendiente. 
- `pendientes_wfo_79.csv`, `revision_contraste.csv`, `evidencia_kew.csv`, listados de rango, `resumen.json` y scripts incluidos.
- `nombres_publicos_GBIF.csv`: 1,425 nombres completos únicos (originales y aceptados WFO), una sola columna scientificName, UTF-8, sin datos personales ni coordenadas. Archivo preparado, no enviado. Se adjunta script opcional de consulta API v2, con control de ritmo, reintentos para errores transitorios y caché local de respuestas. Las salidas se deben revisar antes de considerar cualquier clave validada. El script se probó solo localmente con datos sintéticos; no se afirma que la consulta masiva se haya ejecutado.

## 6. Puerta de control
No subir este paquete a GitHub Pages como reemplazo de la aplicación. Para completar 2B.2b, obtener las respuestas GBIF COL XR y conservar los candidatos y claves aceptadas verificadas. El usuario puede cargar el CSV público en la herramienta de correspondencia taxonómica de GBIF y devolver el CSV de resultados, o ejecutar el script de consulta. Si el sitio no está disponible, se puede planificar una ejecución fuera de esta sesión. Solo después revisaremos las discrepancias y el rango, y pasaremos a la integración web. Las evidencias de presencia y natividad estatal siguen pendientes.
