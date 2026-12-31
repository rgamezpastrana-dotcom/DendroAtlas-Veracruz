# DendroAtlas Veracruz — Auditoría de datos 2A.1

**Fecha:** 31 de diciembre de 2026.  
**Versión del conjunto de datos:** 0.1.0 (preliminar); la aplicación publicada se conserva en v0.2.1.  
**Alcance:** recuperación de fuentes, extracción del catálogo, control de integridad y comparación de totales. No se ha modificado ni publicado código de la aplicación.

## 1. Fuentes originales recuperadas

- Tellez, O. et al. (2020), *Native trees of Mexico: diversity, distribution, uses and conservation*, PeerJ 8:e9898. [Artículo](https://doi.org/10.7717/peerj.9898). [Apéndice S1](https://doi.org/10.7717/peerj.9898/supp-3), descargado desde [PubMed Central](https://pmc.ncbi.nlm.nih.gov/articles/PMC7505059/), archivo original **peerj-08-9898-s003.docx**. El apéndice contiene nombres, distribución estatal cuando está disponible, endemicidad mexicana y otros atributos históricos. Artículo CC BY 4.0.
- Flores-Ortiz, C. M. et al. (2025), *Prioritisation of native trees for enhancing carbon sequestration in shade-grown coffee plantations in the State of Veracruz (México): linking conservation and ecological traits to community needs*, Agroforestry Systems 99:55. [Artículo](https://doi.org/10.1007/s10457-025-01155-2). [Tabla S1 original](https://static-content.springer.com/esm/art%3A10.1007%2Fs10457-025-01155-2/MediaObjects/10457_2025_1155_MOESM2_ESM.pdf), segundo suplemento, dos páginas; **10457_2025_1155_MOESM2_ESM.pdf**. Artículo CC BY 4.0. La tabla contiene recuentos de géneros y especies por familia, **no los 1,347 nombres individuales**.

Ambos documentos originales se conservan sin alteraciones en `source/`; la estructura y los datos derivados se atribuyen explícitamente a los autores. Licencia de los artículos: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Los archivos CSV y JSON son transformaciones mediante extracción y normalización de formato, no versiones taxonómicas revisadas por los autores.

## 2. Método reproducible

1. Leer la tabla del XML original de Word, manteniendo el orden y el número de fila de origen (numeración desde 1, incluso encabezados y filas vacías).
2. Interpretar encabezados de familia y género de una sola palabra y verificar que cada nombre corresponda al género del encabezado. Resultado nacional: 3,754 filas estructurales, 127 vacías, 2,885 entradas nominales, 128 familias y 612 géneros únicos; las tres últimas cifras coinciden con el artículo.
3. Seleccionar exclusivamente las entradas cuya distribución estatal, en el campo posterior al nombre, contiene el código exacto VER (Veracruz).
4. Conservar el nombre completo y autoridad según el texto de la fuente, la familia, el género, el texto original con normalización de espacios, los códigos estatales y el ID estable de fila `T2020-NNNN`. No se sustituyen sinónimos. El híbrido indicado con × se conserva explícitamente.
5. Extraer independientemente los totales de la Tabla S1 (2025) de sus dos páginas; verificar 118 familias, 478 géneros sumados por familia y 1,347 especies sumadas. Comparar por familia sin inferir identidad de taxones a partir de diferencias de conteo.
6. Generar CSV (UTF-8 con BOM), JSON y reporte de auditoría legible por máquina. Verificar consistencia, unicidad e integridad; el script no depende de acceso a Internet.

## 3. Resultados

| Indicador | Tellez 2020 (distribución VER) | Flores-Ortiz 2025 (Tabla S1) |
|---|---:|---:|
| Entradas nominales extraídas / especies publicadas | 1,375 | 1,347 |
| Familias | 119 | 118 |
| Géneros únicos (2020) / suma de géneros por familia (2025) | 482 | 478 |
| Pares familia–género (suma por familia) | 483 | 478 |
| Binomios no marcados como híbridos | 1,374 | No disponible |
| Híbridos explícitos | 1 | No disponible |

Se detectan **30 familias** con diferencias de número de entradas y/o géneros o de inclusión, y 89 con ambos totales iguales. Ejemplos:

| Familia | Entradas 2020 | Especies 2025 |
|---|---:|---:|
| Fabaceae | 225 | 227 |
| Rubiaceae | 109 | 105 |
| Lauraceae | 69 | 63 |
| Fagaceae | 49 | 51 |
| Arecaceae | 17 | 14 |
| Zamiaceae | 1 | No listada |

La diferencia neta de 28 entradas **no identifica 28 especies que deban eliminarse**. Las cifras de 2020 y 2025 tienen orígenes y criterios posiblemente distintos; únicamente una lista nominal de 2025 o evidencia taxonómica adicional permite conciliar individualmente. Tampoco se puede inferir que familias con iguales totales contengan exactamente los mismos nombres.

## 4. Hallazgos auditables a nivel de fila

- Cero nombres científicos extraídos duplicados literalmente (1375 claves nominales únicas). Esto no excluye sinonimia.
- La entrada *Rhizophora × harrisonii* está explícitamente marcada como híbrido nominal; no se altera ni se equipara a un binomio.
- En las filas 590 (*Bursera linanoe*) y 2830 (*Ardisia escallonioides*) hay códigos estatales repetidos; se deduplican en el campo normalizado, y el texto original se conserva.
- Fila 3239: puntuación final irregular en distribución; la presencia del código VER es inequívoca.
- *Mayna odorata* y *Mayna suaveolens* aparecen en Achariaceae y Salicaceae, respectivamente, en el apéndice. Se mantienen las familias originales; de ahí 482 géneros nominales distintos vs. 483 pares familia–género.
- 363 entradas están indicadas como endémicas de **México**. En 43 solo figura el código VER como distribución estatal del apéndice. No se infiere endemismo de Veracruz de ninguna de esas dos observaciones.

## 5. Diccionario de datos y estados

| Campo | Significado |
|---|---|
| id_catalogo | Identificador persistente de la importación, basado en fila fuente. No es un identificador global de taxón. |
| familia_fuente, genero_fuente | Clasificación según el catálogo de 2020. |
| nombre_cientifico_fuente, autoridad_fuente, nombre_completo_fuente | Nombre y autor según fuente, con espacios normalizados. |
| tipo_nombre | Binomio o híbrido nominal explícito. |
| estados_fuente, distribucion_texto_fuente | Códigos estatales normalizados / distribución original. |
| endemicidad_mexico_fuente | Indicada como endémica de México; no indicada no equivale a no endémica. |
| natividad_mexico | Inclusión en el catálogo de árboles nativos de México de 2020. |
| evidencia_veracruz | Distribución bibliográfica con código VER, no registro georreferenciado. |
| natividad_veracruz | Pendiente de validación independiente. |
| validacion_taxonomica | Pendiente de conciliación actual. |
| presencias_georreferenciadas | No consultadas; nunca equivale a cero registros reales. |
| observacion_extraccion | Anomalías de extracción o clasificación detectadas. |
| fuente_doi, fila_tabla_docx, texto_fuente | Trazabilidad a la fuente original y fila. |

## 6. Control de calidad y limitaciones

- La selección exige código VER explícito; no se incluyen nombres sin información estatal ni se agregan registros inferidos.
- Se verifica extracción completa del catálogo nacional contra totales de 2020, y extracción completa de Tabla S1 contra totales de 2025.
- Se verifica ausencia de claves literales duplicadas, coincidencia de géneros de encabezados, trazabilidad, existencia de autoridad y equivalencia de IDs entre CSV/JSON.
- Las atribuciones históricas de conservación y usos se conservan solo dentro de `texto_fuente`; no se interpretan como estado actualizado.
- La natividad a nivel estatal, circunscripción taxonómica vigente, sinonimias y datos de ocurrencia siguen pendientes; no hay capas de presencias ni consultas GBIF, Naturalista o CONABIO en esta entrega.
- El catálogo usa el concepto arbóreo de la fuente de 2020 (incluye algunos taxones arborescentes, cactáceas, palmas y helechos arbóreos según sus criterios). La definición operativa para DendroAtlas podrá acordarse antes de otra fase.
- No se modificó la app v0.2.1 ni GitHub Pages. No subir este ZIP al repositorio de la app como reemplazo de la versión actual.

## 7. Archivos y reproducción

- `datos/DendroAtlas_Catalogo_Veracruz_Tellez_2020.csv`: catálogo para revisión tabular.
- `datos/catalogo_veracruz_2020.json`: mismo conjunto para futura integración.
- `datos/comparacion_familias_2020_2025.csv`: recuentos y diferencias para las 119 familias combinadas; cuando una familia no está enumerada en Tabla S1 se deja vacío el valor publicado, y para la diferencia aritmética se trata como no listada (0).
- `datos/auditoria.json`: cantidades, procedencia, SHA-256 e incidencias.
- `extraer_catalogo.py`: script reproducible con Python 3 estándar y pdftotext (Poppler).
- `MANIFEST.sha256`: hashes de los archivos del paquete, excluido el manifiesto.

Para reproducir, descomprimir el ZIP y ejecutar `python extraer_catalogo.py` con Python 3 y Poppler instalados. Las fuentes originales no se reescriben. Para validar las sumas y hashes se puede emplear `sha256sum -c MANIFEST.sha256`.

**Criterio de aceptación de 2A.1:** aceptar el catálogo nominal de 2020 como base provisional, conservando 1,347 como referencia bibliográfica 2025 y no como total del catálogo integrado. Una vez aprobada esta etapa, integrar el catálogo en una nueva versión de la app con buscador, familias y géneros; la validación taxonómica y fuentes de ocurrencia serán etapas posteriores.
