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
        expect(desktop.locator("#map-position")).to_have_text("Centro: 19.500°, -96.600°")
        expect(desktop.get_by_role("button",name="Reintentar mapa")).to_be_visible()
        print("PASS: inicio en subdirectorio, fallo cartográfico controlado y centro inicial")
        desktop.unroute(tile_pattern)
        desktop.route(tile_pattern, lambda route: route.fulfill(status=200, content_type="image/png", body=png))
        desktop.get_by_role("button",name="Reintentar mapa").click()
        expect(desktop.locator("#map-status")).to_be_hidden()
        assert desktop.locator("#tiles img").count() > 0
        print("PASS: reintento y carga de teselas simuladas")
        desktop.get_by_role("button",name="Acercar mapa").click()
        expect(desktop.locator("#map-zoom")).to_have_text("Zoom: 8")
        desktop.get_by_role("button",name="Alejar mapa").click()
        expect(desktop.locator("#map-zoom")).to_have_text("Zoom: 7")
        desktop.locator("#map").focus()
        desktop.keyboard.press("ArrowRight")
        expect(desktop.locator("#map-position")).not_to_have_text("Centro: 19.500°, -96.600°")
        desktop.get_by_role("button",name="Centrar en Veracruz").click()
        expect(desktop.locator("#map-position")).to_have_text("Centro: 19.500°, -96.600°")
        box=desktop.locator("#map").bounding_box()
        desktop.mouse.move(box["x"]+box["width"]/2,box["y"]+box["height"]/2)
        desktop.mouse.down()
        desktop.mouse.move(box["x"]+box["width"]/2+70,box["y"]+box["height"]/2+30,steps=3)
        desktop.mouse.up()
        expect(desktop.locator("#map-position")).not_to_have_text("Centro: 19.500°, -96.600°")
        print("PASS: zoom, centrado, desplazamiento por teclado y arrastre")
        desktop.get_by_role("button",name="Fuentes de datos").click()
        expect(desktop.locator("#panel-sources")).to_be_visible()
        assert desktop.locator(".source-card").count()==6
        expect(desktop.locator("#panel-map")).to_be_hidden()
        desktop.get_by_role("button",name="Auditoría").click()
        expect(desktop.locator("#panel-audit")).to_be_visible()
        desktop.get_by_role("button",name="Mapa",exact=True).click()
        expect(desktop.locator("#panel-map")).to_be_visible()
        print("PASS: navegación entre los tres módulos y seis fuentes documentales")
        assert desktop.locator(".data-status strong").all_text_contents()==["—","—"]
        assert not errors, errors
        print("PASS: sin errores JavaScript ni datos de biodiversidad simulados")
        mobile = browser.new_page(viewport={"width":390,"height":844},is_mobile=True,has_touch=True)
        mobile.route(tile_pattern,lambda route:route.abort())
        mobile.goto(url)
        expect(mobile.get_by_role("heading",name="Exploración geográfica")).to_be_visible()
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
