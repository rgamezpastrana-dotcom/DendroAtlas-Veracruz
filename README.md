# DendroAtlas Veracruz — Etapa 2B.3
Nombre provisional. Versión 0.4.0. Aplicación web estática de exploración arbórea.

## Probar localmente
Requiere Python 3 para servir archivos HTTP (no abrir index.html con file://).
Desde la raíz del proyecto:
```sh
python -m http.server 8000
```
Abrir http://localhost:8000. No se requiere instalación npm; el mapa base requiere conexión a Internet. Para pruebas unitarias: Node.js 20+ y `npm test`. Validación HTTP: `python tests/static_check.py`. Para la prueba de navegador: instalar Playwright para Python y Chromium siguiendo sus instrucciones y ejecutar `python tests/browser_check.py`.

## Publicación opcional en GitHub Pages
1. Utilizar el repositorio existente DendroAtlas-Veracruz (o crear uno nuevo si es una instalación independiente). Subir **el contenido** de esta carpeta a la raíz de main, incluyendo los archivos ocultos.
2. Settings → Pages → Build and deployment → Deploy from a branch → main / (root).
3. Esperar la publicación y abrir la URL que GitHub indique. Las rutas de los archivos son relativas.
4. La acción de CI `.github/workflows/audit.yml` ejecuta las pruebas unitarias, la validación HTTP estática y las pruebas automatizadas de navegador.

La versión 0.4.0 no se ha publicado durante su preparación. Conserva la versión 0.2.1 de cartografía previamente aprobada. Para actualizar, reemplazar los archivos de la raíz de main por los de esta carpeta (incluyendo los directorios y archivos ocultos); conservar la rama y la configuración de Pages. Los archivos de versiones antiguas con nombres específicos pueden permanecer sin ser utilizados. No se incluyen credenciales ni datos personales. Revisar el proveedor cartográfico y sus condiciones antes de un despliegue de uso intensivo.

## Datos
La cifra de 1,347 especies proviene de Flores-Ortiz et al. (2025), DOI https://doi.org/10.1007/s10457-025-01155-2.
Catálogo bibliográfico integrado: 1,375 entradas nominales (1,374 entradas etiquetadas como binomio en extracción original (tres infraespecíficos por revisar) y 1 híbrido nominal), 119 familias y 482 géneros únicos de Téllez et al. (2020), apéndice S1, DOI https://doi.org/10.7717/peerj.9898/supp-3. La cifra de 2025 es independiente y no se fuerza la coincidencia. El JSON local conserva los registros auditados de la etapa 2A.1 y posee un archivo de metadatos con SHA-256. Clasificación según 2020 y conciliación nomenclatural 2026 en capa separada; natividad estatal aún pendiente de validación independiente; sin registros georreferenciados integrados. Los datos se atribuyen a los autores (CC BY 4.0); se realizó extracción y normalización de formato. Consultar docs/AUDITORIA-2A-1.md y docs/AUDITORIA-2A-2.md.
El mapa utiliza OpenStreetMap bajo su política: https://operations.osmfoundation.org/policies/tiles/ . Solo solicita teselas del área visible, conserva las cabeceras y caché propias del navegador, y muestra atribución. No hay descarga masiva.
La capa del área geoestadística de Veracruz utiliza el límite derivado de la disolución de 212 municipios de la misma edición del Marco Geoestadístico de INEGI, diciembre de 2025 (GeoSOCIAL). No es una descarga directa del AGEE; conserva toda la resolución del producto de origen. El botón de centrar ajusta la extensión del estado, y el control lateral activa o desactiva su representación. La aplicación verifica la huella SHA-256 del GeoJSON local antes de mostrarlo. No necesita conexión a INEGI en tiempo de ejecución. La cartografía de referencia OpenStreetMap sí requiere Internet. Ver docs/AUDITORIA-1B.md y data/geo/veracruz.metadata.json.

## Decisiones técnicas
La etapa 1A usa HTML, CSS y módulos JavaScript nativos, sin paquetes de terceros, por simplicidad de auditoría y compatibilidad con alojamiento estático. La migración a React/TypeScript o a una biblioteca cartográfica completa puede valorarse en una etapa posterior. Fuentes y parámetros centralizados en src/config.js.

## Empaquetado de versiones (corrección 1B.1)
Ejecutar `python scripts/build-release.py` para producir los archivos JS y CSS nombrados por versión. El HTML importa el módulo de versión única, no los archivos compartidos entre versiones.

## Control de cambios
- Etapa 1A: infraestructura y mapa de referencia. Ver docs/AUDITORIA-1A.md.
- Etapa 1B: límite geoestadístico de Veracruz derivado de INEGI, validación y control de capa. Ver docs/AUDITORIA-1B.md.
- Corrección 1B.1: distribución de archivos con nombre de versión, diagnóstico de inicialización y prueba integral con DOM simulado. Ver docs/AUDITORIA-1B-1.md.
- Etapa 2A.1: recuperación y auditoría del inventario bibliográfico. Ver docs/AUDITORIA-2A-1.md.
- Etapa 2A.2 (v0.3.0): módulo de catálogo, filtros, estadísticas, fichas y CSV; ver docs/AUDITORIA-2A-2.md.
- Etapas 2B.1, 2B.2a y 2B.2b: conciliación WFO, WCVP y exportación de GBIF. Ver las respectivas auditorías.
- Etapa 2B.3 (v0.4.0): integración de la capa de conciliación en el catálogo; 1,155 entradas con consenso triple y 220 en revisión. 1,154 claves COL XR candidatas distintas; no verificadas por API. Ver docs/AUDITORIA-2B-3.md.
- Siguiente etapa: verificar las claves y el namespace por API antes de iniciar una descarga de ocurrencias.

## Reproducibilidad de la capa taxonómica
`python scripts/prepare-taxonomy.py /ruta/DendroAtlas_Conciliacion_Integrada_WFO_Kew_GBIF_2026.csv` valida el SHA-256 del CSV de 2B.2b y la igualdad de los 19 campos originales, y genera la matriz JSON de 92 campos adicionales y metadatos. No requiere acceso externo. El CSV original fue entregado por separado en etapa 2B.2b.
La app verifica ambas huellas y todos los IDs y recuentos; si falta un archivo o no es válido, el catálogo no se muestra para evitar una presentación incompleta y permite reintentar. El mapa carga independientemente. La capa añade 2.74 MB sin compresión; no se descargan bases globales. 
La selección exportada contiene 111 columnas (19 originales + 92 de conciliación), con campos históricos conservados: `gbif_estado`, `gbif_checklist_key` y `gbif_colxr_taxon_key` son campos de la preparación de 2B.2a, no confirmaciones en vivo; las decisiones actuales están en `estado_2b2b`, `clave_colxr_candidata_2b2b` y `estado_verificacion_api`. Importar los campos de claves como texto en Excel/hojas de cálculo, también cuando se componen únicamente de números. Consultar las atribuciones en la auditoría.

