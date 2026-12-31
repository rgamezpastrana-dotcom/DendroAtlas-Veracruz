# DendroAtlas Veracruz — Auditoría de etapa 2B.3
**Versión 0.4.0 · 31 de diciembre de 2026 · Pendiente de aprobación en GitHub Pages.**

## 1. Alcance y datos
Integración de la conciliación de las etapas 2B.1, 2B.2a y 2B.2b en la interfaz de la etapa 2A.2, previamente aprobada. No se descargaron datos nuevos ni se ejecutó una consulta API. No se publicó en GitHub.

| Indicador | Resultado |
|---|---:|
| Entradas nominales originales | 1,375 |
| Familias originales | 119 |
| Géneros originales | 482 |
| Consenso nomenclatural triple | 1,155 (84.00%) |
| Revisión: origen GBIF | 102 |
| Revisión: discrepancia GBIF | 42 |
| Revisión: candidato GBIF–Kew | 27 |
| Revisión: sin consenso | 24 |
| Revisión: discrepancia WFO–Kew | 10 |
| Revisión: candidato GBIF–WFO | 7 |
| Revisión: rango o híbrido | 4 |
| Revisión: destino GBIF | 4 |
| **Total en revisión** | **220 (16.00%)** |
| Claves COL XR candidatas distintas (consenso) | 1,154 |
| Verificaciones de namespace/clave por API | 0 |
| Registros de presencia consultados | No consultados |

La cifra de 1,347 de Flores-Ortiz et al. (2025) sigue siendo una referencia independiente, no una riqueza calculada por la app. No se ha confirmado natividad estatal ni se afirma que todas las entradas del catálogo representen especies distintas. El acuerdo triple no es evidencia independiente en tres referencias, pues comparten información nomenclatural.

## 2. Integridad y reproducibilidad
Se preservaron byte por byte todos los archivos de `data/catalog`, `data/geo`, y los módulos `map.js`, `geo.js`, `boundary.js` y `boundary-geometry.js` de 2A.2. La capa nueva contiene 1,375 IDs y los 92 campos adicionales del CSV 2B.2b sin transformar sus valores; los 19 originales se recuperan del JSON previo. Se comprobó igualdad exacta de todos los campos entre el CSV de 2B.2b y el resultado de la unión. No se reemplazan nombres, autoridades, familia o género de 2020.

- CSV auditado de entrada, SHA-256: `5d37b5cdaebf380da4672db755773cc285c4234ec0e2d2bf2a42cfb60580040b`.
- Matriz local de conciliación, SHA-256: `dff93037d36378415b2b0fdde3e196c125bdf53c34ef654865d4b4055fce3030`; 2,741,594 bytes.
- `scripts/prepare-taxonomy.py` permite regenerar con el CSV entregado en 2B.2b. La matriz está ordenada por el catálogo original, pero la app une por ID; verifica SHA-256 de los dos conjuntos, metadatos, unicidad de ID, recuentos, estados y número de claves.
- Si falla cualquier archivo del catálogo o conciliación, no se muestra una lista parcial como si estuviera completa; se ofrece reintento. Mapa independiente.
- CSV de interfaz: descarga de toda la selección, 111 columnas; los campos originales y los históricos se conservan. `gbif_estado`, `gbif_checklist_key` y `gbif_colxr_taxon_key` arrastran estados de preparación anteriores, no indican verificación en vivo. Usar para decisiones los campos de 2B.2b. Importar las claves como texto en Excel, en particular `34367` y `75696`. El JSON y JavaScript las conservan como cadenas.

## 3. Cambios visibles
- Recuentos dinámicos de entradas nominales, familias/géneros originales, consenso triple, revisión y claves candidatas distintas.
- Búsqueda original y nombres de destino reportados, familia/género originales e ID; filtros combinables por familia y género según 2020 y estado de conciliación. Paginación, distribución nominal por grupo y CSV conservados.
- Tabla: nombre y autoridad originales; estado; nombre de destino WFO solamente si hay consenso triple; familia original. En pantalla estrecha se prioriza nombre, estado y acceso a la ficha; la familia sigue disponible en ficha y filtros.
- Ficha: destinos, autores, familias, claves e información de correspondencia con WFO, WCVP y GBIF, con vínculos de consulta (no validación remota); motivo de decisión, avisos de familia discrepante y clave compartida.
- 17 discrepancias familiares dentro del consenso conservadas, no se elige una clasificación definitiva. `4C4KQ` está compartida por Palicourea galeottiana y P. perotensis. Seis claves aparecen también en casos pendientes; esas asociaciones no se promueven. Tres entradas infraespecíficas y el híbrido nominal no se promueven, preservando texto y campos originales.
- Se conserva diseño adaptable de ancho máximo 1,800 px. No se amplió a ultrapanorámico.
- No se ha verificado que el resultado de GBIF pertenezca efectivamente a COL XR; la exportación no identifica explícitamente checklist ni versión. No interpretar candidatas como IDs Backbone; no se autorizan todavía solicitudes de ocurrencias.

## 4. Pruebas y limitaciones
- 33/33 pruebas Node.js aprobadas (incluidas las pruebas anteriores de mapa, límite, catálogo y arranque empaquetado; nuevas pruebas de huellas, decisiones, unión, claves, búsqueda, filtros, descarga y fallos/reintento de conciliación).
- Validación HTTP en subdirectorio (simula ruta de GitHub Pages), IDs, enlaces locales y archivos versionados: aprobada.
- Conservación íntegra del límite y datos originales y correspondencia completa de la matriz con CSV auditado: aprobadas.
- Se intentó ejecutar Playwright con Chromium del sistema, pero el ejecutable real de Chromium está ausente (el lanzador /usr/bin/chromium no puede iniciar /usr/lib/chromium/chromium). **No se verificó renderizado en navegador real ni ancho visual de escritorio/móvil en esta sesión.** Las pruebas permanecen en tests/browser_check.py y en .github/workflows/audit.yml, para ejecutar en un entorno con Chromium completo. La maquetación adaptable previa se preservó y se añadieron reglas para la nueva tabla/fichas. No se comprobaron teselas reales ni páginas externas en esta etapa.
- Solo se comprobó la versión local; publicación y revisión visual en Pages siguen pendientes.

## 5. Protocolo de aceptación
1. Subir el contenido del ZIP a la raíz de main del repositorio existente, esperar el despliegue y abrir la URL Pages con `?v=0.4.0`; comprobar encabezado Etapa 2B.3 · v0.4.0.
2. Mapa: activar/desactivar el límite, centrar, ampliar y volver al catálogo.
3. Catálogo: 1,375, 119, 482; 1,155 consenso, 220 revisión y 1,154 claves únicas. Filtro revisión: 220 y 0 claves; consenso: 1,155 y 1,154 claves. Combinar con Fagaceae y Quercus.
4. Quercus germana: consenso; ficha con las tres fuentes y clave candidata 4R4ZP sin verificar.
5. Buscar Muraltia rubeacea: debe aparecer Heisteria media como caso en revisión por discrepancia entre WFO y Kew, no destino consolidado. Buscar Palicourea perotensis y Palicourea galeottiana (misma clave candidata 4C4KQ).
6. Buscar Taxodium distichum: rango infraespecífico en revisión; Rhizophora × harrisonii: híbrido nominal en revisión. Ver Cordia alliodora: diferencia familiar entre WFO y Kew.
7. Exportar CSV con el filtro de 220 casos en revisión; 220 filas de datos, claves candidatas vacías. Comprobar ficha, exportación, y visualización móvil de 390 px y portátil 1366 px.
8. Revisar Fuentes de datos y Auditoría. No debe haber puntos inventados ni un número 0 presentado como ausencia de presencias.

## 6. Fuentes y atribución
- Téllez et al. (2020), PeerJ 8:e9898, Apéndice S1, https://doi.org/10.7717/peerj.9898/supp-3, CC BY 4.0. Extracción y normalización de formato.
- The World Flora Online Consortium et al., World Flora Online Plant List, diciembre de 2026, DOI https://doi.org/10.5281/zenodo.25488478. Términos de la descarga original en https://wfoplantlist.org/. Datos derivados por cruce de nombres/autoría.
- Govaerts, R. / Royal Botanic Gardens, Kew, World Checklist of Vascular Plants (WCVP) v16, 4 junio 2026, CC BY 3.0 (https://creativecommons.org/licenses/by/3.0/); https://kew.iro.bl.uk/entities/product/998399a0-4b87-4a93-8303-6abc8a2de281. DOI reportado: 10.34885/egs6-cp24; no resolvía al recuperar datos. Enlaces POWO proceden de WCVP, no de consulta en vivo.
- GBIF, exportación oficial de herramienta de correspondencia (1,425 consultas, 31 diciembre de 2026), conservada en 2B.2b. Resultado de coincidencia, no observaciones; no identifica checklist/versión explícitos. No se incluyen fotos, ocurrencias ni datos personales.
- INEGI, Marco Geoestadístico diciembre 2025 (límite derivado de municipios GeoSOCIAL); OpenStreetMap contributors (teselas); Flores-Ortiz et al. (2025), https://doi.org/10.1007/s10457-025-01155-2.
- Auditorías científicas anteriores incluidas: 2A.1, 2A.2, 2B.1, 2B.2a, 2B.2b; mantienen archivos y huellas de insumos.

## 7. Puerta de control
No iniciar descargas de presencias hasta aprobación de esta interfaz y verificación de namespace y claves mediante API. Después decidir los criterios de admisión, licencias/atribución, delimitación espacial con el límite de Veracruz, incertidumbre y duplicados entre fuentes, y evidencia de natividad por separado.
