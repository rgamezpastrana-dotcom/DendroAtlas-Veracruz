# DendroAtlas Veracruz — Etapa 1A
Nombre provisional. Versión 0.1.0. Aplicación web estática de exploración arbórea.

## Probar localmente
Requiere Python 3 para servir archivos HTTP (no abrir index.html con file://).
Desde la raíz del proyecto:
```sh
python -m http.server 8000
```
Abrir http://localhost:8000. No se requiere instalación npm; el mapa base requiere conexión a Internet. Para pruebas unitarias: Node.js 20+ y `npm test`. Validación HTTP: `python tests/static_check.py`. Para la prueba de navegador: instalar Playwright para Python y Chromium siguiendo sus instrucciones y ejecutar `python tests/browser_check.py`.

## Publicación opcional en GitHub Pages
1. Crear un repositorio de GitHub y subir **el contenido** de esta carpeta a la raíz de main, incluyendo los archivos ocultos.
2. Settings → Pages → Build and deployment → Deploy from a branch → main / (root).
3. Esperar la publicación y abrir la URL que GitHub indique. Las rutas de los archivos son relativas.
4. La acción de CI `.github/workflows/audit.yml` ejecuta las pruebas unitarias, la validación HTTP estática y las pruebas automatizadas de navegador.

La publicación no se ha realizado durante esta etapa. No se incluyen credenciales ni datos personales. Revisar el proveedor cartográfico y sus condiciones antes de un despliegue de uso intensivo.

## Datos
La cifra de 1,347 especies proviene de Flores-Ortiz et al. (2025), DOI https://doi.org/10.1007/s10457-025-01155-2.
No existe aún una base de datos de especies o de presencias integrada.
El mapa utiliza OpenStreetMap bajo su política: https://operations.osmfoundation.org/policies/tiles/ . Solo solicita teselas del área visible, conserva las cabeceras y caché propias del navegador, y muestra atribución. No hay descarga masiva.
El centrado inicial es orientativo (19.5, -96.6); todavía no delimita Veracruz con geometría oficial.

## Decisiones técnicas
La etapa 1A usa HTML, CSS y módulos JavaScript nativos, sin paquetes de terceros, por simplicidad de auditoría y compatibilidad con alojamiento estático. La migración a React/TypeScript o a una biblioteca cartográfica completa puede valorarse en una etapa posterior. Fuentes y parámetros centralizados en src/config.js.

## Control de cambios
- Etapa 1A: infraestructura y mapa de referencia. Ver docs/AUDITORIA-1A.md.
- Etapa 1B (no iniciada): incorporación de límite oficial de Veracruz, geometría de referencia y validación espacial.
