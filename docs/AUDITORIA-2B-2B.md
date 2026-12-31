# DendroAtlas Veracruz — Auditoría etapa 2B.2b
**Fecha:** 31 de diciembre de 2026. **Estado:** análisis offline de la respuesta de GBIF entregada por el responsable del proyecto; pendiente de aprobación. No modifica la web.

## 1. Trazabilidad y control de completitud
El archivo `species-match.csv` fue entregado por el usuario tras realizar la consulta de los nombres públicos en la herramienta oficial de correspondencia de GBIF. Se usa como evidencia primaria de esta etapa, sin modificar sus bytes. Se conservan los 1,375 registros originales de Téllez et al. (2020, Apéndice S1, DOI https://doi.org/10.7717/peerj.9898/supp-3) y todos los campos anteriores de WFO 2026-12 y Kew WCVP v16. Los nuevos resultados se agregan como columnas de la etapa 2B.2b; los campos GBIF previos siguen reflejando su estado histórico, no se sobrescriben.

| Archivo de entrada | SHA-256 |
|---|---|
| contraste_wfo_kew.csv | affac6f3bfc41ace3120852afa3e2d321b05840199049f27967465075dd25af6 |
| nombres_publicos_GBIF.csv | 5748a87316d1b2b4da62983c1e27db5320e6545cb85a773ee09abc8480d13080 |
| species-match.csv | fd47b391acad1b4e55bbfd3120d42386c8eeee29ee0a6e9ec0634ce3efde08fc |

- 1,425 nombres consultados y 1,425 respuestas: coincidencia exacta de conjuntos, sin duplicados, faltantes o nombres extra. La unión se realiza por nombre completo verbatimScientificName, no por número de fila.
- Los 1,425 resultados pertenecen a Plantae y todos tienen `key` = `usageKey`. Las claves son cadenas de 4–5 caracteres alfanuméricos; dos usageKey son exclusivamente numéricas. Se preservan como texto.
- 1,425 consultas incluyen tanto las 1,375 entradas bibliográficas como nombres de destino WFO adicionales. Son consultas nominales, no número de especies ni registros de presencia.

Fuentes taxonómicas: WFO Plant List 2026-12 (https://doi.org/10.5281/zenodo.25488478); WCVP v16 de Royal Botanic Gardens, Kew (https://kew.iro.bl.uk/entities/product/998399a0-4b87-4a93-8303-6abc8a2de281); GBIF Species Matching (https://www.gbif.org/tools/species-lookup), exportación del usuario. La [nota oficial de GBIF sobre la migración a COL XR](https://data-blog.gbif.org/post/catalogue-of-life-taxonomic-backbone/) confirma el cambio de referencia y recomienda explicitar el checklistKey `7ddf754f-d193-4cc9-b351-99906754a03b` al usar claves COL XR en la API de ocurrencias.

**Limitación de procedencia:** el CSV de GBIF no contiene un campo checklistKey ni una versión de la lista. La estructura de claves alfanuméricas y clasificación es consistente con COL XR y con el contexto de la consulta, pero no demuestra por sí sola la versión exacta. No se efectuó comprobación directa por API en esta etapa. Las claves se conservan como candidatas, no como claves ya habilitadas para el módulo de ocurrencias. Antes de consultar presencias, verificar mediante GBIF con la taxonomía explícita; no permitir inferencia automática por tipo numérico de la clave.

## 2. Resultados brutos de GBIF (1,425 nombres consultados)

| Variable | Resultados |
|---|---|
| Tipo de correspondencia | EXACT 1,424; VARIANT 1 |
| Confianza | 100: 1,412; 88: 12; 86: 1 |
| Estado | ACCEPTED 1,327; SYNONYM 97; AMBIGUOUS_SYNONYM 1 |
| Rango | SPECIES 1,422; VARIETY 3 |
| Reino | Plantae 1,425 |

EXACT no implica necesariamente autoría idéntica. Entre las 1,375 entradas de origen existe discrepancia de autoría normalizada en 103 (incluidos los casos de variedades mal segmentadas en el catálogo original). Se evita confundir confianza del algoritmo con aprobación científica.

## 3. Criterio conservador para las claves candidatas
1. Para cada entrada bibliográfica se exige EXACT, confianza 100, reino Plantae, rango SPECIES, nombre canónico y autoría iguales tras normalización conservadora (espacios, puntos, diacríticos, mayúsculas; conserva paréntesis y orden).
2. Estado ACCEPTED con usageKey propio, o SYNONYM con acceptedUsageKey diferente y no vacío. Se exige coherencia de key y usageKey; conservar las claves reportadas para revisión aun si no cumplen.
3. Excluir del consenso el híbrido nominal y las tres variedades previamente identificadas como problemas del esquema original (no se elimina ninguna de las cuatro filas).
4. WFO y Kew deben coincidir en nombre y autoría aceptados, y el campo species del resultado de GBIF del nombre original debe ser el mismo destino canónico. Además, la consulta del nombre y autoría aceptados de WFO debe devolver directamente ACCEPTED, EXACT, confianza 100 y la misma clave de destino, con coincidencia de autoría y rango. Esto permite corroborar el acceptedUsageKey de los sinónimos mediante una segunda fila del propio archivo. La concordancia entre WFO, Kew y GBIF no representa tres fuentes completamente independientes debido al intercambio de datos taxonómicos entre ellas.
5. Si un resultado no supera cualquiera de las reglas, conservar nombre y clave reportados como evidencia, dejar vacía la clave candidata para futuras consultas y clasificar el motivo. Mantener también candidatos de acuerdo parcial con Kew o WFO, sin promoción automática.
6. Las claves candidatas se agrupan en un registro por ID para evitar duplicidad de consultas. La aplicación aún no usa estas claves. Para la fase de ocurrencias se requerirá verificación en vivo de la taxonomía y nombre aceptado.

## 4. Balance por entrada bibliográfica (1,375 filas)
- 1,269 cumplen coincidencia GBIF estricta del nombre original, antes del contraste triple.
- 1,155 (84.00%) satisfacen las reglas de consenso triple. Corresponden a 1,154 claves candidatas únicas (no 1,154 especies nativas verificadas).
- 220 (16.00%) permanecen en revisión.

| Estado de decisión exclusivo | Entradas |
|---|---:|
| Consenso WFO–Kew–GBIF | 1,155 |
| Revisión de coincidencia GBIF del original (autoría, confianza, estatus, variante u otro) | 102 |
| Candidato parcial GBIF–Kew | 27 |
| Candidato parcial GBIF–WFO | 7 |
| GBIF difiere del nombre aceptado acordado por WFO y Kew | 42 |
| WFO y Kew discrepan (nombre o autoría del destino), con original estricto GBIF | 10 |
| Revisión del destino GBIF aunque coincida su nombre canónico | 4 |
| Revisión de rango infraespecífico/híbrido | 4 |
| Revisión sin consenso suficiente | 24 |
| **Total** | **1,375** |

Advertencia: las clases son exclusivas y se aplican en orden. Una fila puede tener más de un problema, visible en las columnas de flags; no sumar los conteos de flags como entradas distintas.

### Ejemplos relevantes
| Nombre fuente | GBIF (nombre especie / clave destino reportada) | Decisión |
|---|---|---|
| Quercus germana | Quercus germana / 4R4ZP | Consenso triple |
| Heisteria media | Heisteria media / 3K3ZB | Kew y GBIF coinciden frente a Muraltia rubeacea en WFO. Revisar, no asignar automáticamente. |
| Magnolia rzedowskiana | Magnolia dealbata / 3XH8L | Kew y GBIF coinciden frente a nombre original en WFO. Revisión. |
| Quercus splendens | Quercus peduncularis / 4R5RX | Kew y GBIF coinciden frente a nombre original en WFO. Revisión. |
| Trichospermum galeottii | Trichospermum galeottii / 58K7S | GBIF lo acepta mientras WFO y Kew enlazan a T. mexicanum. No fusionar. |
| Lonchocarpus purpureus Pittier | Robinia purpurea / BTSL4 | Autoría GBIF distinta, confianza 88. No usar clave. |
| Trichilia minutiflora | Trichilia mexicoensis / 588TG | AMBIGUOUS_SYNONYM, aunque confianza 100. No usar clave. |
| Xylosma quichensis | Xylosma quichense / 5CMRL | VARIANT, revisar corrección ortográfica. |

Un único grupo de consenso comparte clave: Palicourea galeottiana + Palicourea perotensis → Palicourea galeottiana (4C4KQ). Las dos entradas se mantienen, aunque en el futuro la consulta por taxón deberá ejecutarse una sola vez. Otras seis claves de consenso también aparecen como destino reportado de entradas pendientes: estas entradas **no** se incluyen en las asociaciones aprobables del grupo.
Dentro del consenso de especie, 17 filas difieren en clasificación familiar entre las referencias. No cambia el consenso del nombre y clave, pero se conservará clasificación por fuente, sin elegir familia definitiva todavía. Dos claves candidatas están formadas solamente por dígitos: 75696 (Oreopanax xalapensis) y 34367 (Damburneya ambigens). Mantener como cadenas y verificar con checklistKey explícito. No tratar como IDs del antiguo Backbone por su apariencia.

## 5. Auditorías y entregables
- 26/26 pruebas automáticas aprobadas: hashes de tres insumos, correspondencia completa de consultas, conservación exacta de los campos previos, reproducción de cada decisión, reglas de rango/estatus/autoría, uso de clave de destino para sinónimo, grupos y claves compartidas, contabilidad de estados y ausencia de presencias/API ficticias. 
- Manifiesto de la aplicación 2A.2 verificado sin cambios. No se realizaron modificaciones en GitHub ni se consultaron ocurrencias. Ninguna entrada ha sido eliminada ni se ha validado natividad estatal.
- Archivo principal `conciliacion_integrada_2026.csv`, 1,375 entradas con todos los estados y campos anteriores más resultados de GBIF y nueva decisión. Campos operativos: estado_2b2b, motivo_2b2b, clave_colxr_candidata_2b2b, estado_verificacion_api. 
- `revision_2b2b.csv`, 220 entradas no promovidas; `claves_colxr_candidatas.csv`, 1,154 claves únicas pendientes de verificación; `grupos_clave_compartida.csv`, `claves_compartidas_con_pendientes.csv` y `familias_discrepantes_en_consenso.csv`.
- Paquete incluye respuestas originales y búsquedas, procedencia, script, tests y manifiesto SHA-256. No incluye ningún registro de ocurrencia.

## 6. Puerta de control
Tras aprobación de 2B.2b, la etapa 2B.3 integrará la conciliación en la interfaz: mostrar nombre y autoría originales, destinos por fuente, estados de acuerdo y filtros; mostrar todas las 1,375 entradas, distinguir las 220 revisables, mostrar claves candidatas con estado de verificación y conservar el mapa y la referencia bibliográfica. Antes de la etapa de ocurrencias será obligatorio verificar namespace/clave por API y decidir qué entradas son admisibles, con controles de calidad espacial, duplicados, licencias y evidencia de natividad por separado. 
