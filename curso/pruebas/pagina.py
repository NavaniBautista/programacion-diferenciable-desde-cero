"""Abre el curso en un navegador de verdad y revisa que todo responda.

    python3 curso/pruebas/pagina.py            todas las páginas
    python3 curso/pruebas/pagina.py derivar    una sola
Necesita playwright con Chromium.
"""
import asyncio, http.server, os, re, sys, threading, time
from functools import partial
from pathlib import Path
from playwright.async_api import async_playwright
DOCS = Path(__file__).resolve().parents[2] / 'docs'
class Sirve(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
Sirve.extensions_map = {**Sirve.extensions_map, '.mjs': 'text/javascript', '.wasm': 'application/wasm'}
servidor = http.server.ThreadingHTTPServer(('127.0.0.1', 0), partial(Sirve, directory=str(DOCS)))
threading.Thread(target=servidor.serve_forever, daemon=True).start()
BASE = f'http://127.0.0.1:{servidor.server_port}/'
mal, hecho = [], {'páginas': 0, 'figuras': 0, 'pasos': 0, 'programas': 0}

async def abre(nav, pag, ancho, alto, noche=False, toca=False):
    ctx = await nav.new_context(viewport={'width': ancho, 'height': alto}, color_scheme='dark' if noche else 'light', reduced_motion='reduce', has_touch=toca)
    p = await ctx.new_page(); quien = f'{pag} a {ancho}' + (' de noche' if noche else '')
    p.on('pageerror', lambda e: mal.append(f'{quien}: {str(e)[:300]}'))
    p.on('console', lambda m: mal.append(f'{quien}: {m.text[:300]}') if m.type == 'error' and '/voz/' not in str(m.location) else None)
    await p.goto(BASE + pag); await p.wait_for_timeout(250)
    return ctx, p, quien

async def desborda(p, quien):
    r = await p.evaluate('''()=>{const w=document.documentElement.clientWidth,mal=[];
      if(document.documentElement.scrollWidth>w+1)for(const e of document.querySelectorAll('main *')){const r=e.getBoundingClientRect();
        if(r.right>w+2&&r.width>0&&getComputedStyle(e).position!=='fixed'&&!e.closest('svg,.katex-mathml,.tabla,.ecuacion,.editor,.salida,.katex-display')){mal.push(e.tagName+'.'+e.className+' '+Math.round(r.right));if(mal.length>3)break}}
      return document.documentElement.scrollWidth>w+1?[document.documentElement.scrollWidth,...mal]:[]}''')
    if r: mal.append(f'{quien}: la página se sale de ancho {r}')

async def recorre(nav, pag):
    ctx, p, quien = await abre(nav, pag, 1280, 900); hecho['páginas'] += 1
    await desborda(p, quien)
    for e in await p.evaluate('''()=>{document.querySelectorAll('details').forEach(d=>d.open=true);return [...document.querySelectorAll('.formula')].filter(e=>e.scrollWidth>e.clientWidth+2).map(e=>(e.querySelector('annotation')||e).textContent.slice(0,110))}'''): mal.append(f'{quien}: no cabe la ecuación {e}')
    ids = await p.evaluate("[...document.querySelectorAll('[id]')].map(e=>e.id)")
    for i in {i for i in ids if ids.count(i) > 1}: mal.append(f'{quien}: id repetido {i}')
    for f in await p.query_selector_all('[data-lab]'):
        n = await f.get_attribute('data-lab'); await f.scroll_into_view_if_needed(); pasos = await f.query_selector_all('.tramo')
        for i, b in enumerate(pasos):
            await b.click(); await p.wait_for_timeout(30); hecho['pasos'] += 1
            if not await f.evaluate('(e,i)=>e.querySelectorAll(".relato li")[i+1].classList.contains("activo")', i): mal.append(f'{quien}: {n} no muestra el paso {i + 1}')
        for c in await f.query_selector_all('input[type=range]'):
            await c.focus(); await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowLeft')
        hecho['figuras'] += 1
    for t in await p.query_selector_all('[data-taller]'):
        n = await t.get_attribute('data-taller'); await t.scroll_into_view_if_needed()
        for fase in ('hueco', 'solución'):
            if fase == 'solución':
                v = await t.query_selector('.ver')
                if v: await v.click()
            await (await t.query_selector('.correr')).click()
            try: await p.wait_for_function('t=>!t.querySelector(".correr").disabled', arg=t, timeout=60000)
            except Exception: mal.append(f'{quien}: {n} no terminó'); break
            ok = await t.evaluate('t=>t.classList.contains("logrado")')
            if fase == 'solución' and not ok: mal.append(f'{quien}: {n} no llega a la salida buscada: ' + (await t.eval_on_selector('.salida', 'e=>e.textContent'))[:300])
            if fase == 'hueco' and ok and await t.query_selector('.ver'): mal.append(f'{quien}: {n} se logra sin completar el hueco')
        hecho['programas'] += 1
    for f in await p.query_selector_all('form.ejercicio'):
        r = await f.get_attribute('data-respuesta'); await (await f.query_selector(f'input[value="{r}"]')).check(); await (await f.query_selector('button[type=submit]')).click()
        if not await f.evaluate('f=>f.classList.contains("resuelto")'): mal.append(f'{quien}: el ejercicio {await f.get_attribute("id")} no se resuelve')
    await ctx.close()
    for ancho, noche in ((390, False), (820, True)):
        ctx, p, quien = await abre(nav, pag, ancho, 844, noche, ancho < 500); await desborda(p, quien); await ctx.close()

async def main():
    pide = sys.argv[1:]; pags = [p.name for p in sorted(DOCS.glob('*.html')) if not pide or p.stem in pide]
    async with async_playwright() as pw:
        chrome = next((c for c in ('/usr/bin/google-chrome', '/usr/bin/chromium') if os.path.exists(c)), None)
        nav = await pw.chromium.launch(executable_path=chrome, args=['--no-sandbox','--disable-background-networking','--disable-component-update','--disable-sync','--disable-default-apps','--no-first-run','--disable-features=OptimizationHints,MediaRouter,Translate'])
        for pag in pags: await recorre(nav, pag)
        await nav.close()
    if mal: print('\n'.join(dict.fromkeys(mal))); sys.exit(1)
    print(', '.join(f'{v} {k}' for k, v in hecho.items()) + '. Sin errores.')
asyncio.run(main())
