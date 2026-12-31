# Auditoría de la etapa 1A
**Versión:** 0.1.0 · **Nombre provisional:** DendroAtlas Veracruz · **Fecha:** 31 de diciembre de 2026.

## Alcance
Infraestructura web estática, tres vistas, cartografía de referencia y documentación de datos previstos. No incluye registros, catálogo de especies, contorno oficial estatal, procesamiento ambiental ni publicación.

## Criterios de control
1. Carga por HTTP con rutas relativas.
2. Navegación y visibilidad de los tres paneles.
3. Proyección Web Mercator, teselas visibles, zoom, arrastre y recentrado.
4. Manejo explícito de errores de conexión y posibilidad de reintento.
5. Separación entre el inventario bibliográfico (1,347) y los datos efectivamente integrados (ninguno).
6. Atribución visible del proveedor de mapa base.
7. Adaptación a escritorio y móvil.
8. Preparación para GitHub Pages (sin publicar).
9. Ausencia de claves, API de pago o dependencias npm.

## Decisiones de esta versión
Nombre provisional, centro 19.5° N, 96.6° O, zoom inicial 7, mapa de OpenStreetMap, arquitectura sin dependencias. El centro es de referencia, no es un resultado de análisis del perímetro oficial. Se deberá evaluar el proveedor del mapa si se prevé uso público intenso.
La referencia de 1,347 especies corresponde a Flores-Ortiz et al. (2025): https://doi.org/10.1007/s10457-025-01155-2.

## Resultados verificables
| Prueba | Resultado | Evidencia o límite |
|---|---|---|
| Unitarios de proyección y selección de teselas | APROBADO (7/7) | `npm test` |
| Unitarios de comportamiento del mapa | APROBADO (3/3) | DOM simulado: inicio, zoom, paneo, centro, error y reintento |
| IDs, referencias DOM y carga HTTP bajo un prefijo de proyecto | APROBADO | `python tests/static_check.py` |
| Sintaxis de JavaScript y Python | APROBADO | `node --check` y AST Python |
| Pruebas de navegador, visualización y diseño móvil | PENDIENTE | Chromium no dispone de un ejecutable utilizable en el entorno; `tests/browser_check.py` queda incluido y CI lo ejecutará |
| Acceso real a teselas OSM | PENDIENTE | No se verificó conectividad real; la prueba unitaria utiliza un DOM simulado |
| Publicación en GitHub Pages | NO INICIADA | Requiere repositorio y habilitación de Pages |

En total, 10 pruebas unitarias ejecutadas correctamente, sin fallos. La prueba estática HTTP y la validación sintáctica también fueron superadas. No se considera una certificación de la interfaz en navegador.

**Dictamen:** infraestructura preparada; aprobación final de la etapa pendiente de revisar en navegador real y de la aceptación del responsable del proyecto.

## Próxima etapa — no iniciada
Etapa 1B: obtener el límite oficial de Veracruz, documentar fuente y versión, validar geometría y mostrar su perímetro sin confundir el mapa base con el límite oficial. Mantener los módulos actuales sin integrar aún registros de presencia.

