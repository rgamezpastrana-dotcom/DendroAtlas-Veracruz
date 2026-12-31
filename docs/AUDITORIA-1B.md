# Auditoría de etapa 1B — límite geoestadístico de Veracruz
Versión 0.2.0 · 31 de diciembre de 2026 · Pendiente de revisión visual del despliegue.

## Alcance
Incorporación de la geometría estatal local y su metadato, capa superpuesta, control de visibilidad y encuadre ajustado al límite. Se preservan el diseño (incluido el ancho máximo adaptable), mapa base, navegación y separación de evidencia bibliográfica respecto a datos integrados. No comienza la integración taxonómica ni de registros.

## Procedencia
INEGI, Marco Geoestadístico, diciembre de 2025. Reutilización de la copia preparada en GeoSOCIAL-main.zip (aportado previamente por el responsable del proyecto), miembro public/data/geo/municipios_municipal/30.topo.json, objeto entidad, CVEGEO 30. El metadato original indica resolución máxima (100%), limpieza topológica Mapshaper, rejilla de 1e-6 grados y disolución de municipios de la misma edición. No se simplifica adicionalmente. No es una descarga directa reciente del polígono estatal AGEE: el endpoint oficial no fue accesible para descarga en este entorno. Se documenta la diferencia.
La documentación oficial del servicio está disponible en https://www.inegi.org.mx/servicios/catalogoUnico.html y el servicio AGEE 30 en https://gaia.inegi.org.mx/wscatgeo/v2/geo/mgee/30.
Este límite tiene fines geoestadísticos, no es certificación de límites jurídicos.
La elección de la capa municipal de máxima resolución evita usar los productos nacional (8%) o estatal (35%) de GeoSOCIAL.

## Validación de la geometría
- Clave de entidad: 30.
- Tipo: MultiPolygon; 3 polígonos y 3 anillos cerrados.
- Posiciones de coordenadas: 58,308 (incluyendo cierres).
- Extensión [oeste, sur, este, norte]: [-98.681547, 17.136965, -93.607940, 22.471751].
- CRS de distribución: GeoJSON en longitud y latitud (EPSG:4326).
- Validación independiente GEOS: geometría estatal válida, 212 municipios válidos, unión municipal válida.
- Igualdad topológica GEOS del límite y unión de municipios: verdadera. Diferencia simétrica: 0.
- Superficie geodésica calculada de la geometría: 71,829.8235 km², mediante PROJ / geod_polygonarea, elipsoide WGS84. No se presenta como cifra administrativa oficial.
- GeoJSON SHA-256: 2d61782fbb05ac58daaac3dba7263857699c4e87afac636c4c0826a1c0aa02a7.
- Metadato JSON incluye huellas de origen, método y resultados. El script reproducible scripts/prepare-boundary.py permite repetir la extracción y verificación desde el archivo fuente, con GEOS y PROJ instalados.

## Criterios de aceptación
- La capa llega desde archivo local del repositorio, no necesita API ni una consulta externa del perímetro en cada visita.
- Verificar SHA-256 antes de representar; no mostrar una geometría si falla la validación.
- Mostrar el límite en verde, con relleno translúcido y fuente explícita.
- Posibilidad de activar/desactivar y ajustar el encuadre con Centrar en Veracruz.
- El mapa de base y la interfaz preexistente deben seguir funcionando.
- No cargar registros de biodiversidad ni aumentar cifras de especies integradas.

## Resultado de pruebas
| Verificación | Resultado |
|---|---|
| Extracción de la geometría desde GeoSOCIAL | APROBADO |
| Validación independiente GEOS y área geodésica PROJ | APROBADO |
| Identidad, huella, anillos y posiciones reales | APROBADO |
| Pruebas unitarias anteriores y nuevas | APROBADO (18/18) |
| Carga de recursos HTTP bajo prefijo de proyecto, enlaces e identificadores DOM | APROBADO |
| Sintaxis JS y Python | APROBADO |
| Prueba Playwright de navegador real | PENDIENTE: falta ejecutable Chromium en entorno de preparación |
| Verificación visual de capa, control y encuadre en GitHub Pages | PENDIENTE: requiere actualizar repositorio |
| Sincronización con GitHub | NO INICIADA: se entrega paquete; el repositorio no se ha modificado desde aquí |

Dictamen: datos y pruebas ejecutables aprobados; aprobación integral de etapa pendiente de validar visualmente el despliegue.

## Próxima etapa, no iniciada
2A: recuperación y auditoría del inventario bibliográfico de especies de árboles nativos. No iniciar hasta aprobar etapa 1B.
