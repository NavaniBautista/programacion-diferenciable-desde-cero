#!/usr/bin/env python3
"""Filma algunas figuras para el README y compone la imagen que se ve al compartir el enlace.

    python3 curso/herramientas/filmar.py                 todo
    python3 curso/herramientas/filmar.py inercia         una figura
    python3 curso/herramientas/filmar.py portada         imagenes/portada.webp y docs/assets/portada.png

Necesita Playwright con Chrome y ffmpeg. Cada figura es una función del tiempo, así que se piden los
cuadros uno por uno y siempre salen iguales. Los textos se leen de la página ya construida.
"""
import asyncio, http.server, os, re, shutil, subprocess, sys, tempfile, threading
from functools import partial
from pathlib import Path
from playwright.async_api import async_playwright

RAIZ = Path(__file__).resolve().parents[2]
FPS = 12.5
# figura: (escenas, pasos que se filman contados desde 0, colores)
FIGURAS = {'laderas': ('02-derivar', None, 160), 'regreso': ('08-automatica', None, 96), 'deforma': ('12-integrales', None, 128), 'inercia': ('16-primer-orden', [0, 1, 2, 3], 128)}
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')

PAGINA = '''<!doctype html><html lang="es"><meta charset="utf-8">
<link rel="stylesheet" href="/docs/css/katex.min.css"><link rel="stylesheet" href="/docs/css/curso.css">
<style>html{scrollbar-gutter:auto}body{margin:0}#cuadro{width:880px;background:var(--lamina);padding:14px 14px 0;box-sizing:border-box}
#cuadro svg{display:block;width:100%;height:auto;font-family:var(--sf)}
#cuadro p{margin:0;padding:6px 26px 22px;font:400 25px/1.4 var(--sf);color:var(--texto);height:calc(4.2em + 28px);overflow:hidden;box-sizing:border-box}#cuadro p b{font-family:var(--rm);color:var(--tinta)}
#cartel{width:1200px}#cartel svg{display:block}</style>
<div id="cuadro"><div class="arte"></div><p></p></div><div id="cartel" hidden></div>
<script type="module">
import {pintar} from '/curso/componentes/dibujo.js';
import {altura,pendiente,ANCHO,ALTO} from '/curso/componentes/terreno.js';
let e,relato;const arte=document.querySelector('.arte'),p=document.querySelector('#cuadro p');
window.elige=async(archivo,n,noche,r)=>{document.documentElement.dataset.tema=noche?'noche':'dia';pintar(noche);e=(await import(`/curso/componentes/escenas/${archivo}.js`))[n];relato=r;return e.pasos.map(x=>x.ms)};
window.cuadro=(i,u)=>{arte.innerHTML=e.dibuja(e.en(i,u)).join('');p.innerHTML=`<b>${relato[i][0]}.</b> ${relato[i][1]}`};
// Las canicas de la portada, ya con su camino. Son las mismas reglas que en portada.js.
const COLORES=['#ffffff','#ffd23d','#ff5fa2','#ff8a3c','#b99bff'];
function baja(x,y,n){let vx=0,vy=0;const r=[[x,y]];for(let i=0;i<n;i++){const [a,b]=pendiente(x,y),h=.012;vx+=(-5.2*a-1.35*vx)*h;vy+=(-5.2*b-1.35*vy)*h;x+=vx*h;y+=vy*h;if(i%5===4)r.push([x,y])}return r}
window.cartel=(alto,resumen,imagen)=>{
 document.querySelector('#cuadro').hidden=true;const z=document.querySelector('#cartel');z.hidden=false;pintar(false);
 const W=1200,esc=Math.max(W/ANCHO,alto/ALTO),ox=(W-ANCHO*esc)*.72,oy=(alto-ALTO*esc)/2,X=x=>ox+x*esc,Y=y=>oy+y*esc;
 const deja=[[16.95,5.7,260],[16.2,4.3,300],[17.6,4.4,210],[11.9,1.9,330],[12.6,3.1,250],[11.0,3.2,300],[18.9,1.9,200],[8.2,6.6,260]];
 const d=deja.map(([x,y,n],i)=>{const v=baja(x,y,n),q='M'+v.map(([a,b])=>X(a).toFixed(1)+' '+Y(b).toFixed(1)).join('L'),[a,b]=v.at(-1),c=COLORES[i%5];return `<path d="${q}" fill="none" stroke="#14262b" stroke-opacity=".32" stroke-width="7" stroke-linecap="round"/><path d="${q}" fill="none" stroke="${c}" stroke-width="3.4" stroke-linecap="round"/><circle cx="${X(a)}" cy="${Y(b)}" r="8" fill="${c}" stroke="#14262b" stroke-width="2.4"/>`}).join('');
 const h=alto>500?356:300,y=(alto-h)/2;
 z.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${alto}" width="${W}" height="${alto}"><image href="${imagen}" x="${ox}" y="${oy}" width="${ANCHO*esc}" height="${ALTO*esc}" preserveAspectRatio="none"/>${d}<g transform="translate(56 ${y})"><rect x="-6" y="-6" width="632" height="${h+12}" rx="12" fill="#fff" stroke="#14262b" stroke-width="2"/><rect width="620" height="${h}" rx="7" fill="#fff" stroke="#14262b" stroke-width="1.6"/><g fill="#14262b" style="font-family:var(--rm)"><text x="40" y="${h/2-54}" font-size="66" font-weight="700">Programación</text><text x="40" y="${h/2+12}" font-size="66" font-weight="700">diferenciable</text><text x="40" y="${h/2+66}" font-size="45">desde cero</text></g><text x="42" y="${h/2+112}" font-size="24" fill="#4a5a5e" style="font-family:var(--sf)">${resumen}</text></g></svg>`;
 return Promise.all([...z.querySelectorAll('image')].map(i=>new Promise(r=>{const m=new Image();m.onload=r;m.onerror=r;m.src=imagen})))};
window.lista=true;
</script>'''

class Servidor(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path.startswith('/filmar'):
            cuerpo = PAGINA.encode()
            self.send_response(200); self.send_header('Content-Type', 'text/html; charset=utf-8'); self.send_header('Content-Length', str(len(cuerpo))); self.end_headers(); self.wfile.write(cuerpo)
        else:
            super().do_GET()
    def log_message(self, *a): pass

def relato(nombre):
    """Los pasos de la figura, tal como los cuenta la página ya construida."""
    for f in sorted((RAIZ/'docs').glob('*.html')):
        h = f.read_text(encoding='utf8')
        if f'id="fig-{nombre}"' in h:
            fig = h[h.index(f'id="fig-{nombre}"'):]; fig = fig[:fig.index('</figure>')]
            return re.findall(r'<li data-voz="[^"]*"[^>]*>\s*<strong>(.*?)</strong>\s*<span>(.*?)</span></li>', fig, re.S)
    raise SystemExit(f'No encontré la figura {nombre} en docs/. Construye la página primero.')

def gif(carpeta, cuadros, salida, ancho, colores):
    lista = carpeta/'lista.txt'
    lista.write_text(''.join(f"file '{c}'\nduration {d:.3f}\n" for c, d in cuadros) + f"file '{cuadros[-1][0]}'\n")
    filtro = f'scale={ancho}:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors={colores}:stats_mode=full[p];[b][p]paletteuse=dither=none:diff_mode=rectangle'
    salida.parent.mkdir(exist_ok=True)
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', str(lista), '-vf', filtro, '-fps_mode', 'vfr', '-loop', '0', str(salida)], check=True)
    print(salida.relative_to(RAIZ), round(salida.stat().st_size/1024), 'KB', flush=True)

async def figura(pagina, nombre, noche, tmp):
    archivo, cuales, colores = FIGURAS[nombre]; r = relato(nombre)
    await pagina.evaluate("()=>{document.querySelector('#cuadro').hidden=false;document.querySelector('#cartel').hidden=true}")
    ms = await pagina.evaluate('([a,n,o,r])=>elige(a,n,o,r)', [archivo, nombre, noche, r])
    carpeta = tmp/f'{nombre}-{noche}'; carpeta.mkdir()
    zona, cuadros, k = pagina.locator('#cuadro'), [], 0
    for i in cuales or range(len(ms)):
        n = max(2, round(ms[i]/1000/1.25*FPS))
        for j in range(1, n+1):
            await pagina.evaluate('([i,u])=>cuadro(i,u)', [i, j/n])
            f = carpeta/f'{k:04}.png'; await zona.screenshot(path=str(f)); k += 1
            cuadros.append((f, 1/FPS if j < n else 1.9))
    gif(carpeta, cuadros, RAIZ/f'imagenes/{nombre}-{"noche" if noche else "dia"}.gif', 800, colores)

async def portada(pagina, tmp):
    s = ''.join(f.read_text(encoding='utf8') for f in (RAIZ/'docs').glob('*.html'))
    n = len(re.findall(r'<section class="leccion"', s))
    for alto, salida, texto in ((630, RAIZ/'docs/assets/portada.png', f'{n} lecciones con figuras que se mueven'), (460, RAIZ/'imagenes/portada.webp', 'De la derivada a los programas que aprenden')):
        await pagina.evaluate('([a,t,i])=>cartel(a,t,i)', [alto, texto, '/docs/assets/relieve.webp']); await pagina.wait_for_timeout(300)
        f = tmp/'cartel.png'; await pagina.locator('#cartel').screenshot(path=str(f)); salida.parent.mkdir(exist_ok=True)
        orden = ['-c:v', 'libwebp', '-quality', '86'] if salida.suffix == '.webp' else ['-filter_complex', 'split[a][b];[a]palettegen=max_colors=256:stats_mode=full[p];[b][p]paletteuse=dither=sierra2_4a', '-compression_level', '9']
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', str(f), *orden, str(salida)], check=True)
        print(salida.relative_to(RAIZ), round(salida.stat().st_size/1024), 'KB', flush=True)

async def main():
    pide = sys.argv[1:]
    Servidor.extensions_map = {**Servidor.extensions_map, '.mjs': 'text/javascript', '.webp': 'image/webp'}
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), partial(Servidor, directory=str(RAIZ)))
    threading.Thread(target=s.serve_forever, daemon=True).start(); url = f'http://127.0.0.1:{s.server_port}'
    tmp = Path(tempfile.mkdtemp(prefix='filmar-'))
    async with async_playwright() as p:
        nav = await p.chromium.launch(executable_path=CHROME, args=['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1'])
        pagina = await nav.new_page(viewport={'width': 1300, 'height': 1000})
        await pagina.goto(url+'/filmar'); await pagina.wait_for_function('window.lista')
        await pagina.evaluate("Promise.all(['700 20px LM','400 20px LM','400 20px Figtree','700 20px Figtree'].map(f=>document.fonts.load(f))).then(()=>document.fonts.ready).then(()=>0)")
        if not pide or 'portada' in pide: await portada(pagina, tmp)
        for n in FIGURAS:
            if not pide or n in pide:
                for noche in (False, True): await figura(pagina, n, noche, tmp)
        await nav.close()
    shutil.rmtree(tmp)

asyncio.run(main())
