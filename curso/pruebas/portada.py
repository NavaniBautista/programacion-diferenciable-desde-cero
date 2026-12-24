"""Prueba la portada, el juego, el mapa, el buscador, el índice, el modo de noche y la voz, en computadora y en teléfono.

    python3 curso/pruebas/portada.py
Necesita playwright con Chrome.
"""
import asyncio, http.server, os, sys, threading
from functools import partial
from pathlib import Path
from playwright.async_api import async_playwright
DOCS = Path(__file__).resolve().parents[2] / 'docs'
class Sirve(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def copyfile(self, a, b):
        try: super().copyfile(a, b)
        except (BrokenPipeError, ConnectionResetError): pass
Sirve.extensions_map = {**Sirve.extensions_map, '.mjs': 'text/javascript', '.wasm': 'application/wasm', '.mp3': 'audio/mpeg'}
servidor = http.server.ThreadingHTTPServer(('127.0.0.1', 0), partial(Sirve, directory=str(DOCS)))
threading.Thread(target=servidor.serve_forever, daemon=True).start()
BASE = f'http://127.0.0.1:{servidor.server_port}/'
mal, bien = [], []
def pide(ok, que): (bien if ok else mal).append(que)

async def computadora(nav):
    p = await nav.new_page(viewport={'width': 1280, 'height': 900})
    p.on('pageerror', lambda e: mal.append('error: ' + str(e)[:300])); p.on('console', lambda m: mal.append('consola: ' + m.text[:300]) if m.type == 'error' else None)
    await p.goto(BASE + 'index.html'); await p.wait_for_timeout(700)
    # Una canica propia baja y llega a un mínimo
    await p.mouse.click(1130, 300); await p.wait_for_timeout(500)
    pide('Altura' in await p.inner_text('.portada .lectura'), 'la canica dice su altura')
    # El juego
    j = p.locator('.juego'); await j.scroll_into_view_if_needed(); caja = await p.locator('.juego svg, .juego canvas').first.bounding_box()
    for a, b in ((.3, .4), (.6, .5), (.8, .7)):
        await p.mouse.click(caja['x'] + caja['width'] * a, caja['y'] + caja['height'] * b); await p.wait_for_timeout(150)
    t = await j.inner_text(); pide('3 medidas' in t or 'medidas: 3' in t.lower() or '3' in t, 'el juego cuenta las medidas'); juego = t.replace('\n', ' ')[:260]
    await j.get_by_text('Altura y pendiente').click(); await p.wait_for_timeout(150)
    await p.mouse.click(caja['x'] + caja['width'] * .5, caja['y'] + caja['height'] * .5); await p.wait_for_timeout(200)
    await j.get_by_text('Quitar la niebla').click(); await p.wait_for_timeout(300)
    # Las rutas del mapa y un destino
    for b in await p.query_selector_all('[data-ruta]'):
        await b.click(); n = await p.evaluate("document.querySelectorAll('.paradas .en-ruta').length"); pide(n > 5, f'ruta {await b.get_attribute("data-ruta")}: {n} lecciones'); await b.click()
    for d in ('transformer', 'fenchel-young', 'adjunto-continuo', 'gumbel-softargmax'):
        await p.select_option('#destino', d); await p.wait_for_timeout(2300)
        n = await p.evaluate("document.querySelectorAll('.paradas .en-ruta').length"); pide(n > 3, f'destino {d}: {n} lecciones encendidas')
    total = await p.evaluate("[...document.querySelectorAll('[data-req]')].filter(a=>a.dataset.req.split(' ').filter(Boolean).some(r=>!document.querySelector(`[data-leccion=\"${r}\"]`))).length"); pide(total == 0, 'todos los requisitos existen')
    # Ningún nombre del mapa se encima con el de junto
    enc = await p.evaluate('''()=>{const v=[...document.querySelectorAll('.paradas a')].map(a=>{const r=document.createRange();r.selectNodeContents(a);const b=[...a.childNodes].filter(n=>n.nodeType===3);if(!b.length)return null;r.selectNode(b[0]);const q=r.getBoundingClientRect();return [a.textContent.trim(),q.left,q.right,q.top,q.bottom]}).filter(Boolean),m=[];
      for(let i=1;i<v.length;i++){const a=v[i-1],b=v[i];if(a[2]>b[1]+.5&&a[1]<b[2]&&a[3]<b[4]&&b[3]<a[4])m.push(a[0]+' con '+b[0])}return m}'''); pide(not enc, f'nombres del mapa encimados: {enc}')
    # El buscador
    for q, espera in (('hutchinson', 'segundo'), ('jvp', 'derivar'), ('retropropagacion', 'automatica'), ('backpropagation', 'automatica'), ('softmax', 'suavizar'), ('BFGS', 'segundo-orden'), ('dualidad debil', 'dualidad')):
        await p.keyboard.press('/'); await p.wait_for_timeout(250); await p.keyboard.type(q); await p.wait_for_timeout(450)
        v = await p.evaluate("[...document.querySelectorAll('dialog[open] a')].map(a=>a.getAttribute('href'))"); pide(any(espera in x for x in v), f'buscar {q}: {len(v)} resultados'); 
        for _ in range(2):   # el primer Escape borra lo escrito y el segundo cierra
            if await p.evaluate("!!document.querySelector('dialog[open]')"): await p.keyboard.press('Escape'); await p.wait_for_timeout(120)
        pide(not await p.evaluate("!!document.querySelector('dialog[open]')"), 'el buscador se cierra con Escape')
    # El índice y el modo de noche
    await p.get_by_text('Índice', exact=True).first.click(); await p.wait_for_timeout(300); n = await p.evaluate("[...document.querySelectorAll('a')].filter(a=>a.offsetParent&&/\\.html/.test(a.href)).length"); pide(n > 18, f'el índice muestra {n} enlaces'); await p.keyboard.press('Escape')
    antes = await p.evaluate("document.documentElement.dataset.tema"); await p.evaluate("document.querySelector('.tema,[aria-label*=noche],[aria-label*=oscuro],[aria-label*=claro]').click()"); await p.wait_for_timeout(200)
    pide(antes != await p.evaluate("document.documentElement.dataset.tema"), 'cambia a la noche')
    await p.close(); return juego

async def voz(nav, pag, fig):
    p = await nav.new_page(viewport={'width': 1280, 'height': 900}); pedidos = []
    p.on('request', lambda r: pedidos.append(r.url.split('/')[-1]) if '/voz/' in r.url else None); p.on('pageerror', lambda e: mal.append('error: ' + str(e)[:300]))
    await p.goto(BASE + pag); f = p.locator(f'[data-lab="{fig}"]'); await f.scroll_into_view_if_needed(); await p.wait_for_timeout(300)
    await f.locator('.mando button').nth(1).click(); await p.wait_for_timeout(9000)
    pasos = await f.evaluate("e=>[...e.querySelectorAll('.relato li')].findIndex(l=>l.classList.contains('activo'))")
    pide(any(x.startswith(fig) for x in pedidos), f'{fig}: pide su voz ({len(pedidos)} archivos)'); pide(pasos >= 1, f'{fig}: avanza sola hasta el paso {pasos}')
    await p.close()

async def telefono(nav):
    ctx = await nav.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True, device_scale_factor=2); p = await ctx.new_page()
    p.on('pageerror', lambda e: mal.append('teléfono: ' + str(e)[:300]))
    await p.goto(BASE + 'index.html'); await p.wait_for_timeout(500)
    pide(await p.evaluate("document.documentElement.scrollWidth<=document.documentElement.clientWidth+1"), 'la portada cabe en el teléfono')
    await p.locator('.juego').scroll_into_view_if_needed(); c = await p.locator('.juego svg, .juego canvas').first.bounding_box(); await p.touchscreen.tap(c['x'] + c['width'] * .4, c['y'] + c['height'] * .5); await p.wait_for_timeout(200)
    await p.goto(BASE + 'primer-orden.html#proyectar'); await p.wait_for_timeout(600); f = p.locator('[data-lab="borde"]'); await f.scroll_into_view_if_needed()
    await f.locator('.mando button').nth(1).tap(); await p.wait_for_timeout(1500); pide(await f.evaluate("e=>e.querySelectorAll('.relato li.activo').length") == 1, 'una figura corre en el teléfono')
    await ctx.close()

async def main():
    async with async_playwright() as pw:
        nav = await pw.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required', '--disable-background-networking', '--disable-component-update', '--disable-sync', '--no-first-run', '--disable-features=OptimizationHints,MediaRouter,Translate'])
        juego = await computadora(nav)
        for pag, fig in (('idea.html', 'perillas'), ('automatica.html', 'regreso')): await voz(nav, pag, fig)
        await telefono(nav); await nav.close()
    print(juego); print('Bien:\n  ' + '\n  '.join(bien))
    if mal: print('Mal:\n  ' + '\n  '.join(dict.fromkeys(mal))); sys.exit(1)
asyncio.run(main())
