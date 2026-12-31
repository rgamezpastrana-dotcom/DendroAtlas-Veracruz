"""Pruebas reproducibles con Chromium y Playwright (Python).
Simula respuestas de teselas, no prueba la conectividad a OpenStreetMap.
Ejecutar desde la raíz del proyecto: python tests/browser_check.py
"""
from pathlib import Path
from urllib.parse import urlparse
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
import base64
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
        assert desktop.locator(".source-card").count()==7
        expect(desktop.locator("#panel-map")).to_be_hidden()
        desktop.get_by_role("button",name="Auditoría").click()
        expect(desktop.locator("#panel-audit")).to_be_visible()
        desktop.get_by_role("button",name="Mapa",exact=True).click()
        expect(desktop.locator("#panel-map")).to_be_visible()
        print("PASS: navegación entre los tres módulos y siete fuentes documentales")
        assert desktop.locator(".data-status strong").all_text_contents()==["—","—"]
        assert not errors, errors
        print("PASS: sin errores JavaScript ni datos de biodiversidad simulados")
        mobile = browser.new_page(viewport={"width":390,"height":844},is_mobile=True,has_touch=True)
        mobile.route(tile_pattern,lambda route:route.abort())
        mobile.goto(url)
        expect(mobile.get_by_role("heading",name="Exploración geográfica")).to_be_visible()
        expect(mobile.locator("#boundary-status")).to_contain_text("Cargado y verificado",timeout=15000)
        assert mobile.evaluate("document.documentElement.scrollWidth <= window.innerWidth"), "desbordamiento horizontal"
        mobile.get_by_role("button",name="Fuentes de datos").click()
        expect(mobile.locator("#panel-sources")).to_be_visible()
        print("PASS: navegación y diseño móvil (390 px), sin desbordamiento horizontal")
        if (project.parent / "screenshots").exists():
            desktop.unroute(tile_pattern)
            desktop.route(tile_pattern,lambda route:route.abort())
            desktop.reload()
            expect(desktop.locator("#map-status")).to_contain_text("no disponible")
            desktop.screenshot(path=str(project.parent/"screenshots"/"desktop.png"),full_page=True)
            mobile.get_by_role("button",name="Mapa",exact=True).click()
            mobile.screenshot(path=str(project.parent/"screenshots"/"mobile.png"),full_page=True)
        browser.close()
finally:
    server.shutdown()
