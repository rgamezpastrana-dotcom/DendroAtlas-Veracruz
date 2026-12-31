# DendroAtlas Veracruz — Auditoría etapa 2A.2

**Versión:** 0.3.0 · **Fecha:** 31 de diciembre de 2026.  
**Estado:** entrega candidata, pendiente de aprobación y publicación por el responsable del proyecto.

## 1. Alcance y controles

Integra solamente el conjunto bibliográfico auditado en 2A.1. Navegación, búsqueda, filtros combinables por familia y género, paginación, estadísticos dinámicos, recuentos por grupo, ficha bibliográfica y exportación CSV de toda la selección. No se ha agregado ninguna consulta de registros de presencia, ni conciliación taxonómica, ni verificación independiente de natividad estatal.

- Catálogo basado en Téllez et al. (2020), DOI del apéndice https://doi.org/10.7717/peerj.9898/supp-3; [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- 1,375 entradas (1,374 binomios y un híbrido nominal), 119 familias, 482 géneros únicos; 483 asociaciones familia–género por la discrepancia de *Mayna* señalada en 2A.1. No son 1,375 especies actualmente aceptadas o confirmadas como nativas de Veracruz.
- data/catalog/catalogo-veracruz-2020-v0.1.0.json: copia byte a byte del JSON auditado en 2A.1. Se contrastaron los 19 campos de las 1,375 entradas con el CSV aprobado: cero discrepancias. SHA-256 6fbfaf847eb0e1b9c4b2b320bca2e7e6949a729ad916403094400a489cad961b.
- El navegador verifica SHA-256, versión de datos, DOI, estructura, estados de validación, códigos VER, IDs, nombres nominales únicos, familias/géneros y recuentos globales antes de habilitar el catálogo. Si la comprobación falla, no muestra datos y ofrece reintento. Los estados del mapa y catálogo son independientes.
- Se mantienen la referencia de 1,347 especies publicadas en 2025 y el documento de auditoría de 2A.1, más la comparación por familia. No se fuerza la igualdad de cifras.
- Inicio con módulo Mapa. No se ha modificado la geometría del límite ni su metadato; se preservan los módulos cartográficos (map.js, geo.js, boundary-geometry.js, boundary.js) byte a byte. El límite sigue cargándose y verificando su SHA-256.
- Se mantiene el ancho máximo de 1800 px y el diseño adaptable. En pantalla estrecha se prioriza nombre, familia y botón de ficha; el género está en el nombre científico y en la ficha. No se agregan dependencias, claves API ni datos privados.
- Se conserva el flujo de publicación estática, con JS y CSS nombrados por versión, y el JSON de catálogo por versión de datos. GitHub no se ha modificado desde esta sesión.

## 2. Pruebas realizadas

| Prueba | Resultado |
|---|---|
| npm test: 28 pruebas unitarias, integración en DOM simulado y casos de catálogo | 28/28 aprobadas |
| python tests/static_check.py: IDs y rutas relativas, carga HTTP de archivos en subdirectorio | Aprobada |
| Comparación byte a byte de recursos geográficos, módulos cartográficos y JSON de 2A.1 | Aprobada |
| Verificación de estructura y sintaxis del JS empaquetado | Aprobada |
| Carga y reintento tras error de huella del catálogo, filtros, navegación, detalle, selección vacía, recuentos, exportación CSV (DOM simulado) | Aprobada |
| Pruebas de navegador Chromium/Playwright (1280–1440 px, 1366×768 y móvil 390 px) | Preparadas, **pendientes de ejecución real**: el ejecutable de Chromium local no está disponible. La acción GitHub puede instalarlas y ejecutarlas. |

El ensayo de navegación real no se considera aprobado. El script tests/browser_check.py cubre los controles definidos en 1B.1 y los nuevos controles de catálogo. No se cuenta como prueba de conectividad real al mapa base; en el navegador de prueba se simulan teselas.

## 3. Protocolo de aceptación tras publicar

1. Confirmar que la esquina superior dice **Etapa 2A.2 · v0.3.0**. Confirmar límite verde visible y activable/desactivable, y comprobar «Centrar en Veracruz».
2. Abrir **Catálogo de especies**. Deben aparecer 1,375 entradas, 119 familias y 482 géneros, además de la aclaración de carácter preliminar. La referencia 1,347 permanece en el lateral.
3. Familia Fagaceae, género Quercus → 48 entradas según fuente. Buscar germana → 1, *Quercus germana*, y abrir ficha. Debe conservarse el ID T2020-1772. Los estados taxonómicos y de presencias deben ser «Pendiente» y «No consultadas».
4. Limpiar filtros → 1,375. Familia Fabaceae → 225. Descargar CSV: debe contener 225 filas de datos (más la cabecera), no solo las 25 visibles. Buscar un nombre inexistente → cero resultados y botón de descarga deshabilitado.
5. Limpiar y probar paginación (55 páginas de 25); cambiar a 50 por página (28 páginas). Abrir «Riqueza taxonómica de la selección», elegir género: Quercus debe mostrar 48 entradas.
6. Abrir fuentes y auditoría; verificar que Téllez (2020) figura como integrado y GBIF, Naturalista, SNIB continúan pendientes. Verificar que el mapa se conserva al regresar desde el catálogo.
7. Probar en portátil o reducir el ancho del navegador (y móvil si está disponible). Revisar legibilidad y que no haya desbordamiento horizontal de la página.

**Puerta de control:** solo tras confirmar la aceptación de esta versión se iniciará la validación taxonómica. No se han iniciado fases posteriores.
