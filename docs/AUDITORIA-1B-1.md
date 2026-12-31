# Auditoría de corrección 1B.1 — distribución de archivos de una sola versión
Versión 0.2.1. No amplía el alcance de la etapa 1B.

## Incidencia observada
La versión publicada de HTML indicaba v0.2.0, mientras que el mapa base seguía funcionando y el indicador del límite permanecía «Pendiente de carga». La explicación más probable es una combinación de un HTML actualizado con un módulo anterior en caché o con archivos no actualizados en el repositorio. No se pudo confirmar la causa directamente mediante inspección del repositorio remoto.

## Corrección
- Generar un único módulo JS con nombre de versión nuevo (src/dendroatlas-0.2.1.js) a partir de los seis módulos fuente, sin dependencias adicionales.
- Usar una hoja de estilo con nombre de versión nuevo (assets/styles-0.2.1.css).
- Modificar el HTML para importar únicamente el módulo nuevo y mostrar un diagnóstico explícito en caso de fallo de inicialización.
- Mantener los módulos originales como fuentes y la herramienta reproducible scripts/build-release.py.
- Mantener idéntico el GeoJSON de Veracruz, su SHA-256 y la topología auditada de la etapa 1B. No se cambia la distribución, el tamaño máximo de la interfaz ni se incorporan registros de biodiversidad.
- Mantener los controles de mapa, encuadre, fuentes, auditoría y visibilidad de la capa.

## Validación
- 20/20 pruebas unitarias, integración con DOM simulado y regresión superadas.
- Arranque del módulo exacto 0.2.1 con los datos reales locales: SHA-256 validado, 3 polígonos, 58,305 segmentos de línea más 3 posiciones iniciales, control habilitado y dibujo ejecutado en Canvas simulado.
- Carga HTTP de archivos bajo subruta y referencias DOM: aprobadas.
- Geometría idéntica respecto a la versión 0.2.0; no se cambia la evidencia de validación GEOS.
- Verificación de renderizado real en navegador y publicación en GitHub Pages: pendientes.
- La causa de la incidencia remota es probable, no confirmada. La reparación elimina el riesgo de mezclar los seis módulos compartidos en caché y registra errores de carga si faltan archivos.

No avanzar a 2A hasta comprobar la capa verde, el texto «Cargado y verificado · diciembre 2025» y el control activable en la aplicación desplegada.
