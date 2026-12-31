"""Pruebas reproducibles con Chromium y Playwright (Python).
Simula respuestas de teselas, no prueba la conectividad a OpenStreetMap.
Ejecutar desde la raíz del proyecto: python tests/browser_check.py
"""
from pathlib import Path
from urllib.parse import urlparse
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
import base64
import csv
import contextlib
import functools
import shutil
import os
from playwright.sync_api import sync_playwright, expect

project = Path(__file__).resolve().parents[1]
# Sirve la carpeta desde un subdirectorio para simular GitHub Pages de proyecto.
class Handler(SimpleHTTPRequestHandler):
    def log_message(self, fmt, *args):
        pass

server = ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Handler, directory=str(project.parent)))
Thread(target=server.serve_forever, daemon=True).start()
url = f"http://127.0.0.1:{server.server_port}/{project.name}/"
tile_pattern = "https://tile.openstreetmap.org/**"
# Tesela de prueba PNG de 1px. No representa información geográfica.
png = base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/PGEAAAAASUVORK5CYII=")
try:
    with sync_playwright() as p:
        browser_options = {"headless": True, "args": ["--no-sandbox"]}
        if os.environ.get("CHROMIUM_EXECUTABLE"):
            browser_options["executable_path"] = os.environ["CHROMIUM_EXECUTABLE"]
        browser = p.chromium.launch(**browser_options)
        desktop = browser.new_page(viewport={"width":1440,"height":900})
        errors = []
        desktop.on("pageerror", lambda e: errors.append(str(e)))
        desktop.route(tile_pattern, lambda route: route.abort())
        response = desktop.goto(url)
        assert response.status == 200
        expect(desktop.get_by_role("heading",name="Exploración geográfica")).to_be_visible()
        expect(desktop.locator("#map-status")).to_contain_text("no disponible")
        expect(desktop.locator("#map-position")).to_contain_text("Centro:")
        expect(desktop.get_by_role("button",name="Reintentar mapa")).to_be_visible()
        expect(desktop.locator("#boundary-status")).to_contain_text("Cargado y verificado",timeout=15000)
        expect(desktop.locator("#boundary-legend")).to_be_visible()
        desktop.get_by_role("button",name="Centrar en Veracruz").click()
        initial_position=desktop.locator("#map-position").inner_text()
        initial_zoom=int(desktop.locator("#map-zoom").inner_text().split(": ")[1])
        assert desktop.locator("#map-position").inner_text().startswith("Centro:")
        def nonempty_canvas():
            return desktop.locator("#study-boundary").evaluate("c => c.getContext('2d').getImageData(0,0,c.width,c.height).data.some((x,i)=>i%4===3&&x>0)")
        desktop.wait_for_function("document.querySelector('#study-boundary').getContext('2d').getImageData(0,0,document.querySelector('#study-boundary').width,document.querySelector('#study-boundary').height).data.some((x,i)=>i%4===3&&x>0)")
        assert nonempty_canvas()
        desktop.locator("#boundary-visible").uncheck()
        expect(desktop.locator("#boundary-legend")).to_be_hidden()
        desktop.wait_for_function("!document.querySelector('#study-boundary').getContext('2d').getImageData(0,0,document.querySelector('#study-boundary').width,document.querySelector('#study-boundary').height).data.some((x,i)=>i%4===3&&x>0)")
        desktop.locator("#boundary-visible").check()
        expect(desktop.locator("#boundary-legend")).to_be_visible()
        print("PASS: inicio en subdirectorio, fallo cartográfico controlado, capa local verificada y visibilidad")
        desktop.unroute(tile_pattern)
        desktop.route(tile_pattern, lambda route: route.fulfill(status=200, content_type="image/png", body=png))
        desktop.get_by_role("button",name="Reintentar mapa").click()
        expect(desktop.locator("#map-status")).to_be_hidden()
        assert desktop.locator("#tiles img").count() > 0
        print("PASS: reintento y carga de teselas simuladas")
        desktop.get_by_role("button",name="Acercar mapa").click()
        expect(desktop.locator("#map-zoom")).to_have_text(f"Zoom: {initial_zoom+1}")
        desktop.get_by_role("button",name="Alejar mapa").click()
        expect(desktop.locator("#map-zoom")).to_have_text(f"Zoom: {initial_zoom}")
        desktop.locator("#map").focus()
        desktop.keyboard.press("ArrowRight")
        expect(desktop.locator("#map-position")).not_to_have_text(initial_position)
        desktop.get_by_role("button",name="Centrar en Veracruz").click()
        expect(desktop.locator("#map-position")).to_have_text(initial_position)
        box=desktop.locator("#map").bounding_box()
        desktop.mouse.move(box["x"]+box["width"]/2,box["y"]+box["height"]/2)
        desktop.mouse.down()
        desktop.mouse.move(box["x"]+box["width"]/2+70,box["y"]+box["height"]/2+30,steps=3)
        desktop.mouse.up()
        expect(desktop.locator("#map-position")).not_to_have_text(initial_position)
        print("PASS: zoom, centrado, desplazamiento por teclado y arrastre")
        desktop.get_by_role("button",name="Fuentes de datos").click()
        expect(desktop.locator("#panel-sources")).to_be_visible()
        assert desktop.locator(".source-card").count()==9
        expect(desktop.locator("#panel-map")).to_be_hidden()
        desktop.get_by_role("button",name="Auditoría").click()
        expect(desktop.locator("#panel-audit")).to_be_visible()
        desktop.get_by_role("button",name="Mapa",exact=True).click()
        expect(desktop.locator("#panel-map")).to_be_visible()
        print("PASS: navegación entre mapa, fuentes y auditoría; nueve fuentes documentales")
        expect(desktop.locator("#catalog-context-count")).to_have_text("1,375")
        assert desktop.locator(".data-status strong").all_text_contents()==["1,375","—"]
        desktop.get_by_role("button",name="Explorar catálogo").click()
        expect(desktop.get_by_role("heading",name="Catálogo de especies")).to_be_visible()
        expect(desktop.locator("#catalog-count")).to_have_text("1,375")
        expect(desktop.locator("#catalog-family-count")).to_have_text("119")
        expect(desktop.locator("#catalog-genus-count")).to_have_text("482")
        expect(desktop.locator("#catalog-consensus-count")).to_have_text("1,155")
        expect(desktop.locator("#catalog-review-count")).to_have_text("220")
        expect(desktop.locator("#catalog-key-count")).to_have_text("1,154")
        desktop.locator("#catalog-state").select_option("review")
        expect(desktop.locator("#catalog-count")).to_have_text("220")
        expect(desktop.locator("#catalog-key-count")).to_have_text("0")
        desktop.locator("#catalog-state").select_option("consenso_triple")
        expect(desktop.locator("#catalog-count")).to_have_text("1,155")
        desktop.get_by_role("button",name="Limpiar filtros").click()
        assert desktop.locator("#catalog-rows tr").count()==25
        expect(desktop.locator("#catalog-page")).to_have_text("Página 1 de 55")
        desktop.locator("#catalog-next").click()
        expect(desktop.locator("#catalog-page")).to_have_text("Página 2 de 55")
        desktop.locator("#catalog-prev").click()
        desktop.locator("#catalog-size").select_option("50")
        assert desktop.locator("#catalog-rows tr").count()==50
        expect(desktop.locator("#catalog-page")).to_have_text("Página 1 de 28")
        desktop.locator("#catalog-size").select_option("25")
        print("PASS: catálogo local verificado, recuentos y paginación")
        desktop.locator("#catalog-family").select_option("Fagaceae")
        assert desktop.locator("#catalog-genus option").all_text_contents()==["Todos los géneros","Fagus","Quercus"]
        desktop.locator("#catalog-genus").select_option("Quercus")
        expect(desktop.locator("#catalog-count")).to_have_text("48")
        desktop.locator("#catalog-search").fill("GERMÁNA")
        expect(desktop.locator("#catalog-count")).to_have_text("1")
        desktop.get_by_role("button",name="Ver ficha de Quercus germana").click()
        expect(desktop.locator("#catalog-detail-name")).to_have_text("Quercus germana")
        expect(desktop.locator("#catalog-detail-fields")).to_contain_text("T2020-1772")
        expect(desktop.locator("#catalog-detail-fields")).to_contain_text("No consultadas")
        expect(desktop.locator("#catalog-tax-detail")).to_contain_text("World Flora Online")
        expect(desktop.locator("#catalog-tax-detail")).to_contain_text("ninguna clave verificada")
        desktop.get_by_role("button",name="Cerrar ficha").click()
        expect(desktop.locator("#catalog-detail")).to_be_hidden()
        desktop.locator("#catalog-search").fill("taxon_inexistente")
        expect(desktop.locator("#catalog-empty")).to_be_visible()
        expect(desktop.locator("#catalog-export")).to_be_disabled()
        desktop.get_by_role("button",name="Limpiar filtros").click()
        expect(desktop.locator("#catalog-count")).to_have_text("1,375")
        desktop.locator("#catalog-search").fill("Rhizophora x harrisonii")
        expect(desktop.locator("#catalog-count")).to_have_text("1")
        expect(desktop.locator(".catalog-hybrid")).to_have_text("Híbrido nominal")
        desktop.get_by_role("button",name="Limpiar filtros").click()
        desktop.locator("#catalog-family").select_option("Fabaceae")
        expect(desktop.locator("#catalog-count")).to_have_text("225")
        with desktop.expect_download() as download_info:
            desktop.get_by_role("button",name="Descargar CSV").click()
        download=download_info.value
        assert download.suggested_filename=="DendroAtlas_Veracruz_conciliacion_2026_seleccion.csv"
        with open(download.path(),encoding="utf-8-sig",newline="") as f:
            exported=list(csv.DictReader(f))
        assert len(exported)==225 and all(row["familia_fuente"]=="Fabaceae" for row in exported)
        assert len({row["id_catalogo"] for row in exported})==225
        assert all(row["estado_2b2b"] and row["evidencia_presencias_2b2b"]=="no_consultadas" for row in exported)
        desktop.get_by_role("button",name="Limpiar filtros").click()
        desktop.locator(".catalog-richness summary").click()
        expect(desktop.locator("#catalog-ranking .catalog-ranking-label").first).to_have_text("Fabaceae")
        expect(desktop.locator("#catalog-ranking .catalog-ranking-value").first).to_have_text("225")
        desktop.locator("#catalog-group").select_option("genero_fuente")
        expect(desktop.locator("#catalog-ranking .catalog-ranking-label").first).to_have_text("Quercus")
        expect(desktop.locator("#catalog-ranking .catalog-ranking-value").first).to_have_text("48")
        desktop.locator("#catalog-ranking-more").click()
        assert desktop.locator("#catalog-ranking .catalog-ranking-row").count()==482
        desktop.locator("#catalog-ranking-more").click()
        assert desktop.locator("#catalog-ranking .catalog-ranking-row").count()==8
        desktop.locator(".catalog-richness summary").click()
        print("PASS: filtros combinados, búsqueda, ficha, selección vacía, híbridos, riqueza y descarga CSV completa")
        # El cambio de paneles no destruye el mapa ni el estado del límite.
        desktop.locator("#boundary-visible").uncheck()
        desktop.get_by_role("button",name="Mapa",exact=True).click()
        expect(desktop.locator("#boundary-legend")).to_be_hidden()
        desktop.locator("#boundary-visible").check()
        expect(desktop.locator("#boundary-legend")).to_be_visible()
        assert not errors, errors
        print("PASS: sin errores JavaScript; estado cartográfico preservado")
        # Error del archivo, recuperación e independencia respecto del mapa.
        failed=browser.new_page(viewport={"width":1280,"height":800})
        failed.route(tile_pattern,lambda route:route.abort())
        dataset_pattern="**/data/catalog/catalogo-veracruz-2020-v0.1.0.json*"
        failed.route(dataset_pattern,lambda route:route.abort())
        failed.goto(url)
        expect(failed.locator("#boundary-status")).to_contain_text("Cargado y verificado",timeout=15000)
        failed.get_by_role("button",name="Explorar catálogo").click()
        expect(failed.locator("#catalog-error")).to_be_visible()
        expect(failed.locator("#catalog-context-count")).to_have_text("—")
        expect(failed.locator("#catalog-export")).to_be_disabled()
        failed.unroute(dataset_pattern)
        failed.get_by_role("button",name="Reintentar carga").click()
        expect(failed.locator("#catalog-count")).to_have_text("1,375",timeout=15000)
        # Validación independiente de la capa de conciliación: bloquearla no impide el mapa.
        taxonomy_pattern="**/data/taxonomy/conciliacion-2026-v0.1.0.json*"
        failed.route(taxonomy_pattern,lambda route:route.abort())
        failed.reload()
        expect(failed.locator("#boundary-status")).to_contain_text("Cargado y verificado",timeout=15000)
        failed.get_by_role("button",name="Explorar catálogo").click()
        expect(failed.locator("#catalog-error")).to_be_visible()
        expect(failed.locator("#catalog-export")).to_be_disabled()
        failed.unroute(taxonomy_pattern)
        failed.get_by_role("button",name="Reintentar carga").click()
        expect(failed.locator("#catalog-consensus-count")).to_have_text("1,155",timeout=15000)
        failed.close()
        print("PASS: error de carga controlado, reintento y mapa independiente")
        mobile = browser.new_page(viewport={"width":390,"height":844},is_mobile=True,has_touch=True)
        mobile.route(tile_pattern,lambda route:route.abort())
        mobile.goto(url)
        expect(mobile.get_by_role("heading",name="Exploración geográfica")).to_be_visible()
        expect(mobile.locator("#boundary-status")).to_contain_text("Cargado y verificado",timeout=15000)
        assert mobile.evaluate("document.documentElement.scrollWidth <= window.innerWidth"), "desbordamiento horizontal"
        mobile.get_by_role("button",name="Fuentes de datos").click()
        expect(mobile.locator("#panel-sources")).to_be_visible()
        mobile.get_by_role("button",name="Catálogo de especies").click()
        expect(mobile.locator("#catalog-count")).to_have_text("1,375",timeout=15000)
        assert mobile.evaluate("document.documentElement.scrollWidth <= window.innerWidth"), "desbordamiento catálogo móvil"
        mobile.locator("#catalog-family").select_option("Fagaceae")
        mobile.locator("#catalog-genus").select_option("Quercus")
        expect(mobile.locator("#catalog-count")).to_have_text("48")
        mobile.locator("#catalog-search").fill("germana")
        mobile.get_by_role("button",name="Ver ficha de Quercus germana").click()
        expect(mobile.locator("#catalog-detail-name")).to_have_text("Quercus germana")
        assert mobile.evaluate("document.documentElement.scrollWidth <= window.innerWidth"), "desbordamiento ficha móvil"
        print("PASS: navegación y catálogo móvil (390 px), sin desbordamiento horizontal")
        # Prueba de ancho de portátil, resolución habitual de usuarios.
        laptop=browser.new_page(viewport={"width":1366,"height":768})
        laptop.route(tile_pattern,lambda route:route.abort())
        laptop.goto(url)
        laptop.get_by_role("button",name="Explorar catálogo").click()
        expect(laptop.locator("#catalog-count")).to_have_text("1,375")
        assert laptop.evaluate("document.documentElement.scrollWidth <= window.innerWidth"), "desbordamiento portátil"
        laptop.close()
        print("PASS: catálogo en portátil (1366 × 768)")
        if (project.parent / "screenshots").exists():
            desktop.unroute(tile_pattern)
            desktop.route(tile_pattern,lambda route:route.abort())
            desktop.reload()
            expect(desktop.locator("#map-status")).to_contain_text("no disponible")
            desktop.screenshot(path=str(project.parent/"screenshots"/"desktop.png"),full_page=True)
            desktop.get_by_role("button",name="Explorar catálogo").click()
            expect(desktop.locator("#catalog-count")).to_have_text("1,375")
            desktop.screenshot(path=str(project.parent/"screenshots"/"catalog-desktop.png"),full_page=False)
            mobile.get_by_role("button",name="Limpiar filtros").click()
            mobile.screenshot(path=str(project.parent/"screenshots"/"catalog-mobile.png"),full_page=False)
            mobile.get_by_role("button",name="Mapa",exact=True).click()
            mobile.screenshot(path=str(project.parent/"screenshots"/"mobile.png"),full_page=True)
        browser.close()
finally:
    server.shutdown()
