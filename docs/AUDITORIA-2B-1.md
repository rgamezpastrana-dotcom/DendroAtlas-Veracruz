# DendroAtlas Veracruz — Auditoría etapa 2B.1
**Fecha:** 31 de diciembre de 2026.  
**Estado:** conciliación taxonómica automatizada preliminar con World Flora Online (WFO); pendiente de aprobación. **No es una actualización del sitio web ni una validación de natividad estatal o de ocurrencias.**

## 1. Alcance y fuentes reproducibles

Se conserva íntegramente el catálogo bibliográfico de Téllez et al. (2020), Apéndice S1, https://doi.org/10.7717/peerj.9898/supp-3 (CC BY 4.0). Sus 1,375 entradas identificadas para Veracruz, con 119 familias y 482 géneros originales, son el universo de trabajo. No se altera ningún campo original; se agregan campos con prefijo WFO y estado de conciliación. La referencia de Flores-Ortiz et al. (2025) de 1,347 especies sigue siendo una cifra bibliográfica independiente.

**Referencia taxonómica:** The World Flora Online Consortium et al. (2026), *World Flora Online Plant List December 2026*, publicada el 21 de diciembre de 2026, versión 2026-12, https://doi.org/10.5281/zenodo.25488478. Archivo oficial `_DwC_backbone_R.zip`, descarga directa: https://zenodo.org/records/25488478/files/_DwC_backbone_R.zip?download=1. El archivo contiene `classification.csv`, delimitado por tabulaciones, con nombres y taxones no deprecados. WFO incorpora, entre otras fuentes, datos de la World Checklist of Vascular Plants (WCVP), por lo que contrastar posteriormente WFO con POWO no equivale siempre a comprobar dos fuentes independientes. La lista taxonómica se distribuye con los términos abiertos de WFO; consultar su [página de descargas](https://wfoplantlist.org/).

- 1,690,324 registros WFO leídos en su totalidad: 459,266 Accepted, 1,052,873 Synonym, 178,185 Unchecked (todos los rangos de la referencia global, no especies de Veracruz).
- MD5 publicado y verificado: `9b887f3505374d0c3a9be9881a3f739c`.
- SHA-256 calculado: `1135c49d07d1ec8f4f7952e2785f3686d35c14fdf4deeb53061a2480ba46ba2c`.
- SHA-256 del JSON fuente: `6fbfaf847eb0e1b9c4b2b320bca2e7e6949a729ad916403094400a489cad961b`.
- Evidencia de esta conciliación: 1,525 registros candidatos más 125 registros de nombres aceptados adicionales; 1,650 registros en total. Se encontraron todos los 125 identificadores de destino solicitados.
- En el archivo global aparecen 14 registros con caracteres de sustitución tras decodificar UTF-8 (algunos bytes inválidos); ninguno en el nombre científico o autoría ni en los 1,650 registros de evidencia. No afecta al cruce documentado.

No se ejecutaron consultas a la API de GBIF, Naturalista/iNaturalist ni POWO. La comparación con GBIF y POWO se difiere a la siguiente subetapa para poder auditar la referencia WFO por separado. No se incorporan claves GBIF supuestas ni registros de presencia simulados.

## 2. Regla de conciliación

1. Buscar el nombre canónico completo en rango species, hybrid o nothospecies. Normalización NFC, espacios, mayúsculas/minúsculas y espaciado alrededor de ×; no se aplican coincidencias difusas.
2. Comparar autorías normalizadas (espacios, puntos, mayúsculas/minúsculas y diacríticos); no se omiten paréntesis, orden, partículas, abreviaturas distintas o signos de unión. No se considera que una autoría distinta sea automáticamente incorrecta.
3. Una sola coincidencia de autoría es necesaria; si hay más de una, revisión. Si el registro es Accepted, usar su propio ID; si Synonym, seguir su acceptedNameUsageID únicamente si existe un destino Accepted inequívoco. Unchecked y destinos no resueltos quedan pendientes.
4. Requiere rango de especie en el destino y, conservadoramente, nomenclaturalStatus vacío o Valid en ambos. Otras anotaciones (incluso Conserved) se revisan manualmente; no implican por sí mismas error. El único híbrido nominal se conserva pendiente. No se publica un nombre aceptado para un resultado no resuelto.
5. Mantener todas las entradas; agrupar IDs aceptados compartidos para revisión, sin eliminación ni fusión automática. Las diferencias taxonómicas de familia y género se registran, no se sustituye la clasificación de 2020.

El resultado es un cruce automatizado de confianza alta respecto de **la edición WFO citada**, no una determinación botánica independiente ni un inventario exhaustivo actualizado.

## 3. Resultados

| Estado | Entradas |
|---|---:|
| Nombre y autoría coincidentes, Accepted | 1,247 |
| Nombre y autoría coincidentes, Synonym con destino Accepted | 49 |
| Revisión por autoría distinta | 55 |
| Revisión por múltiples candidatos de igual autoría | 5 |
| Revisión por estatus taxonómico | 5 |
| Revisión por anotación nomenclatural | 7 |
| Revisión por rango distinto de especie o híbrido | 6 |
| Sin coincidencia canónica de rango compatible | 1 |
| **Total** | **1,375** |

- 1,296 entradas conciliadas (94.25%); 79 pendientes (5.75%).
- 1,294 IDs aceptados distintos correspondientes a las 1,296 entradas conciliadas; dos grupos con dos entradas cada uno. **No son 1,294 especies nativas confirmadas**: los 79 casos pendientes no están resueltos; tampoco hay evidencia georreferenciada ni validación independiente de origen estatal.
- 123 familias y 465 géneros distintos de los destinos aceptados en la porción conciliada. 24 entradas cambian de familia y 40 cambian de género según WFO. No comparar estas riquezas directamente con las del universo completo de 2020, porque la cobertura es parcial.

### Ejemplos trazables
| Nombre de fuente (2020) | Resultado WFO |
|---|---|
| Quercus germana | Accepted, wfo-0000290898 |
| Stenanona flagelliflora | Desmopsis flagelliflora (sinónimo) |
| Schefflera morototoni | Didymopanax morototoni (sinónimo) |
| Cordia alliodora | Familia Boraginaceae → Cordiaceae |
| Metopium brownei | Revisión de autoría |
| Chionanthus ligustrinus | Sin coincidencia canónica de rango compatible; no significa ausencia de la especie |
| Rhizophora × harrisonii | Híbrido nominal conservado, pendiente |
 
Grupos de entradas con un mismo ID aceptado:
- Palicourea galeottiana + Palicourea perotensis → Palicourea galeottiana (wfo-0000262909).
- Trichospermum galeottii + Trichospermum mexicanum → Trichospermum mexicanum (wfo-0000457318).

## 4. Controles realizados
- 21/21 pruebas automáticas aprobadas (15 pruebas de reglas y 6 del conjunto). Incluyen comparación exacta de los campos originales, verificación de CSV versus JSON, reconstrucción de cada conciliación desde evidencia, sumas, IDs y estatus de destinos, y preservación de los estados de natividad/presencia.
- Se verificó el manifiesto SHA-256 de la aplicación 2A.2. Sin modificaciones de aplicación, mapa, diseño o GitHub.
- Se conserva un manifiesto SHA-256 de los archivos de esta etapa (datos, evidencia, documentación, script y pruebas). No se incluyen los 123.2 MB de WFO global en la entrega; la descarga oficial está fijada por DOI, URL y huellas reproducibles.

## 5. Revisión y puerta de control
Abrir el CSV principal en Excel o LibreOffice (UTF-8, delimitador coma); filtrar por estado_conciliacion_wfo, comparar nombre_cientifico_fuente con wfo_nombre_aceptado. Auditar los 79 pendientes en revision_manual.csv y buscar sus IDs en evidencia_wfo.csv. Revisar los dos grupos en grupos_aceptados_compartidos.csv y los 24 cambios en cambios_familia.csv. El campo validacion_taxonomica original permanece pendiente para preservar la fuente; el nuevo campo estado_conciliacion_wfo registra el resultado de esta etapa.

Tras la aprobación: **2B.2** contrastar los casos pendientes y obtener correspondencias taxonómicas verificables de GBIF (y revisión selectiva POWO), sin descargar ocurrencias aún. Después, una subetapa separada integrará la conciliación al sitio. Las presencias, duplicados entre GBIF e iNaturalist, filtros espaciales y evidencia de natividad se tratarán en etapas posteriores.
