# DendroAtlas Veracruz — Etapa 1B
Nombre provisional. Versión 0.2.1. Aplicación web estática de exploración arbórea.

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

La actualización 1B no se ha publicado durante su preparación. La versión 1A sí fue publicada y el usuario confirmó la carga del mapa base. No se incluyen credenciales ni datos personales. Revisar el proveedor cartográfico y sus condiciones antes de un despliegue de uso intensivo.

## Datos
La cifra de 1,347 especies proviene de Flores-Ortiz et al. (2025), DOI https://doi.org/10.1007/s10457-025-01155-2.
No existe aún una base de datos de especies o de presencias integrada.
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
- Etapa 2A (no iniciada): recuperación y auditoría del inventario de árboles nativos.
