// Lee contenido/ y escribe en docs/ una página por capítulo, la portada, el glosario, los guiones y el índice de búsqueda.
// No usa la red ni paquetes.
import {readFileSync,writeFileSync,readdirSync,mkdirSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {motor,capitulo,pagina} from './empacar.mjs';
import {mates,fmt as F,esc,plano,ecuacion} from './marcado.mjs';
import {panelInicial} from './componentes/figuras.js';
import {colorear} from './componentes/colores.js';
import {RITMOS,RITMO} from './componentes/voz.js';
import {paisaje} from './componentes/paisajes.js';
import {marcoJuego} from './componentes/juega.js';
import {RUTAS} from './componentes/mapa.js';

process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const lee=f=>readFileSync(f,'utf8'),sitio='../docs',borrador=process.argv.includes('--borrador');
export const DIRECCION='https://navanibautista.github.io/programacion-diferenciable-desde-cero/';
const REPO='https://github.com/NavaniBautista/programacion-diferenciable-desde-cero',TITULO='Programación diferenciable desde cero';
const LIBRO=JSON.parse(lee('libro.json')),PDF='https://arxiv.org/pdf/2403.14606v4#page=';

const trazos={
 menu:'<path d="M3 6h18M3 12h18M3 18h13"/>',buscar:'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
 ampliar:'<path d="M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6"/>',cerrar:'<path d="M5 5l14 14M5 19 19 5"/>',
 play:'<path d="M7 5v14l12-7z" fill="currentColor"/>',pausa:'<path d="M8 5v14m8-14v14" stroke-width="4"/>',otra:'<path d="M3 4v6h6M3.8 9a9 9 0 1 1 .6 7"/>',alto:'<rect x="6" y="6" width="12" height="12" rx="1.5" fill="currentColor"/>',
 abajo:'<path d="m5 9 7 7 7-7"/>',izq:'<path d="m14 5-7 7 7 7"/>',der:'<path d="m10 5 7 7-7 7"/>',check:'<path d="m4 12 6 6L20 6"/>',
 enlace:'<path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2"/>',
 con:'<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4.2 4.2 0 0 1 0 6M18.3 6.3a8 8 0 0 1 0 11.4"/>',sin:'<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM16 9.5l5 5m0-5-5 5"/>',
 luna:'<path d="M20 14.2A8.3 8.3 0 0 1 9.8 4 8.3 8.3 0 1 0 20 14.2z"/>',sol:'<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.4m0 14.2v2.4M2.5 12h2.4m14.2 0h2.4M5.3 5.3 7 7m10 10 1.7 1.7m0-13.4L17 7M7 17l-1.7 1.7"/>'};
const icono=(n,clase=n)=>`<svg class="icono ${clase}" viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true">${trazos[n]}</svg>`;
const iconos=Object.fromEntries(['play','pausa','otra','izq','der','check'].map(n=>[n,icono(n)]));
const medios=`<button type="button" class="voz" aria-pressed="true" aria-label="Narración en voz alta" title="Silenciar la narración">${icono('con')}${icono('sin')}</button><select class="ritmo" autocomplete="off" aria-label="Velocidad" title="Velocidad de la voz y del dibujo">${RITMOS.map(r=>`<option value="${r}"${r===RITMO?' selected':''}>${r}×</option>`).join('')}</select>`;
const cerrar=`<button class="cierra redondo" type="button" aria-label="Cerrar">${icono('cerrar')}</button>`;
const campos=s=>s.replace(/\s\|$/,'').split(' | ').map(x=>x.trim());
const color=T=>`style="--cap:var(--${T});--capt:var(--${T}t);--caps:var(--${T}s)"`;
const rotulo=t=>esc(plano(t));
const tsv=f=>existsSync(f)?lee(f).split('\n').filter(l=>l.trim()&&!l.startsWith('//')).map(l=>l.split(/\t+/).map(x=>x.trim())):[];
const sello=t=>createHash('sha256').update(t).digest('hex').slice(0,8);

// Cada grabación guarda cuánto dura y la huella del texto con que se hizo. Si el texto cambia, hay que volver a grabar.
const grabado=existsSync(sitio+'/voz/indice.json')?JSON.parse(lee(sitio+'/voz/indice.json')):{},sinVoz=[];
const graba=(clave,texto)=>{const [dura,huella]=grabado[clave]||[],ok=huella===createHash('sha1').update(texto).digest('hex').slice(0,10)&&existsSync(`${sitio}/voz/${clave}.mp3`);if(!ok)sinVoz.push(clave);return ok?dura:0};
const glosario=tsv('contenido/glosario.tsv').map(([lec,ingles,espanol,tambien,de])=>({lec,ingles,espanol,tambien:tambien==='-'?'':tambien||'',de:de&&de!=='-'?de.split(',').map(x=>x.trim()):[]}));
const fuentes=tsv('contenido/fuentes.tsv').map(([id,cita,url])=>({id,cita,url}));
const citas=ids=>ids.length?`<span class="citas">${ids.map(i=>`<a class="cita" href="glosario.html#fuente-${i}" aria-label="Fuente ${i}">${i}</a>`).join('')}</span>`:'';

// ---------- Contenido ----------
const capitulos=[],lecciones=[],busca=[],usadas=new Set();
let pasos=0,figuras=0,ejercicios=0,programas=0,partes=0,parte=null;
const normal=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim();
const apunta=(u,t,d,k,x)=>busca.push({u,t:plano(t),d,k,x:normal(plano(t+' '+x)).slice(0,1500)});

function lector(cap){
 const ids=new Set(['inicio','indice','buscar','visor']),datos={};
 const unico=id=>{if(ids.has(id))throw Error(`Id repetido ${id} en ${cap.archivo}`);ids.add(id);return id};
 let html='',lec=null;
 const permalink=(id,t)=>`<a class="enlace-seccion" href="#${id}" aria-label="Enlace a ${rotulo(t)}" title="Enlace a esta sección">${icono('enlace')}</a>`;
 function figura(filas){
  const [id,nombre,pie,pregunta]=campos(filas[0].slice(2)),e=cap.escenas[id];
  if(!e)throw Error('Falta la escena '+id);
  const relato=[];let reto=null;
  for(const f of filas.slice(1)){
   // Un paso lleva título, texto y lo que dice la voz, escrito con palabras: ni cifras ni símbolos.
   const [a,b,x,y]=campos(f.slice(2));
   if(!b||y!==undefined||(x===undefined)===(f[0]==='-'))throw Error('Revisa el relato de '+id+': '+f);
   if(x&&(/[^a-záéíóúüñ\s.,¿?¡!:;]/i.test(x)||!/[.?!]$/.test(x)))throw Error(`La voz de ${id} solo lleva palabras y termina en punto: `+x);
   if(f[0]==='-')relato.push({titulo:{html:F(a),llano:rotulo(a)},texto:F(b),voz:x,dura:graba(id+'-'+(relato.length+1),x)});
   else reto={texto:F(a),listo:F(b)};
  }
  if(!reto||relato.length!==e.pasos.length)throw Error(`El relato de ${id} tiene ${relato.length} pasos y la escena ${e.pasos.length}`);
  if(!pregunta)throw Error('Falta la pregunta de '+id);
  usadas.add(id);pasos+=relato.length;figuras++;lec.figura??=id;
  const num=lec.numero+(lec.nfig?'bcd'[lec.nfig-1]:'');lec.nfig=(lec.nfig||0)+1;
  apunta(`${cap.archivo}.html#fig-${id}`,'Figura '+num+'. '+nombre,plano(lec.titulo),'figuras',pie+' '+filas.slice(1).join(' '));
  return `<figure class="escena" data-lab="${id}" data-numero="${num}" id="${unico('fig-'+id)}" aria-label="${rotulo(nombre)}"><figcaption><strong><span>Figura ${num}</span> ${F(nombre)}</strong>${F(pie)}</figcaption><div class="herramientas">${medios}<button class="ampliar" type="button" aria-label="Ampliar la figura ${num}" aria-haspopup="dialog" title="Ampliar la figura">${icono('ampliar','')}<span>Ampliar</span></button></div>${panelInicial(id,e,{iconos,pregunta:F(pregunta),relato,reto})}</figure>`;
 }
 function ejercicio(s){
  const [q,a,b,c,r,por,pista,x]=campos(s);
  if(!pista||x!==undefined||!'012'.includes(r))throw Error('Ejercicio incompleto en '+lec.numero+': '+s);
  const k=lec.nej=(lec.nej||0)+1,id=unico('ej-'+lec.id+(k>1?'-'+k:''));ejercicios++;
  return `<form class="ejercicio" id="${id}" data-respuesta="${r}"><fieldset><legend><span class="ejercicio-titulo">Ejercicio ${lec.numero}${k>1?'bcd'[k-2]:''}${icono('check')}</span>${F(q)}</legend><div class="opciones">${[a,b,c].map((t,i)=>`<label><input type="radio" value="${i}" name="op"><span>${F(t)}</span></label>`).join('')}</div><div class="ejercicio-botones"><button type="submit" class="boton">Comprobar</button><button class="texto-boton pide-pista" type="button" aria-expanded="false" aria-controls="p-${id}">Pista</button><button class="texto-boton pide-solucion" type="button" aria-expanded="false" aria-controls="s-${id}">Ver solución</button><small role="status"></small></div><div class="pista" id="p-${id}" hidden><b>Pista.</b> ${F(pista)}</div><div class="porque" id="s-${id}" hidden><b>Solución.</b> ${F(por)}</div></fieldset></form>`;
 }
 // En la ventana del editor caben 66 letras. Las instrucciones largas se reparten en varios renglones.
 const LARGO=66,enRenglones=(t,n)=>t.split(' ').reduce((v,p)=>{const u=v.at(-1);if(u!==undefined&&u.length+1+p.length<=n)v[v.length-1]=u+' '+p;else v.push(p);return v},[]);
 // Un programa vive en codigo/programas. Lo que va entre «#? instrucción => renglón» y «#/» se deja como hueco.
 function taller(s){
  const [id,titulo,consigna]=campos(s),archivo=`../codigo/programas/${id}.py`,filas=lee(archivo).trimEnd().split('\n');
  const inicio=[],solucion=[],antes=[],despues=[];let hueco=null;
  for(const l of filas){
   const m=/^(\s*)#\? (.+?) => (.+)$/.exec(l);
   if(m){if(hueco)throw Error('Hueco dentro de otro en '+id);inicio.push(...enRenglones('Te toca: '+m[2],LARGO-m[1].length-2).map(x=>m[1]+'# '+x));inicio.push(...m[3].split(' // ').map(x=>m[1]+x));antes.push([inicio.length-m[3].split(' // ').length,inicio.length]);hueco=solucion.length+1;continue}
   if(/^\s*#\/$/.test(l)){despues.push([hueco,solucion.length]);hueco=null;continue}
   if([...l].length>LARGO)throw Error(`En ${id}.py hay un renglón de más de ${LARGO} letras: ${l}`);
   solucion.push(l);if(!hueco)inicio.push(l);
  }
  const esperado=lee(`../codigo/programas/${id}.txt`);programas++;
  const num=lec.numero+(lec.nprog?'bcd'[lec.nprog-1]:'');lec.nprog=(lec.nprog||0)+1;
  datos[id]={solucion:solucion.join('\n'),antes,despues,esperado,archivo:id+'.py',deriva:/\bderiva\b/.test(lee(archivo))};
  apunta(`${cap.archivo}.html#prog-${id}`,'Programa '+num+'. '+titulo,plano(lec.titulo),'programas',consigna+' '+solucion.join(' '));
  const cod=inicio.join('\n');
  return `<section class="taller" id="${unico('prog-'+id)}" data-taller="${id}" aria-label="${rotulo(titulo)}"><header><h4><span>Programa ${num}</span> ${F(titulo)}</h4><p>${F(consigna)}</p></header>
<div class="ventana"><div class="cinta"><i></i><i></i><i></i><span>${id}.py</span>${antes.length?'<button type="button" class="hueco">Ir al hueco</button>':''}<button type="button" class="copia">Copiar</button></div><div class="editor${solucion.length>26?' largo':''}"><div class="raya" hidden></div>${antes.map(([a,b])=>`<div class="falta" style="--l:${a-1};--n:${b-a+1}"></div>`).join('')}<pre aria-hidden="true"><code>${colorear(cod)}\n</code></pre><textarea spellcheck="false" autocapitalize="off" autocomplete="off" wrap="off" aria-label="Código de ${rotulo(titulo)}" rows="${inicio.length+1}">${esc(cod)}</textarea></div></div>
<div class="ventana consola"><div class="cinta"><i></i><i></i><i></i><span>Salida</span></div><pre class="salida" aria-live="polite"></pre><div class="consulta"><label for="c-${id}">&gt;&gt;&gt;</label><input id="c-${id}" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Escribe una expresión y pulsa Enter"></div></div>
<div class="acciones"><button type="button" class="boton correr">${icono('play','')}Correr</button><button type="button" class="linea-boton alto" hidden>${icono('alto','')}Detener</button>${antes.length?'<button type="button" class="linea-boton ver" aria-pressed="false">Ver solución</button>':''}<button type="button" class="linea-boton reinicia-codigo">Empezar de nuevo</button><span class="estado" role="status"></span></div>
<details class="meta-salida"><summary>${icono('abajo','baja-icono')}La salida que buscamos</summary><pre>${esc(esperado)}</pre></details><p class="logro" hidden>${icono('check')}Listo. La salida es la que buscábamos.</p></section>`;
 }
 const palabras=id=>{const v=glosario.filter(g=>g.lec===id);return v.length?`<dl class="palabras" aria-label="Palabras de esta lección">${v.map(g=>`<div><dt lang="en">${esc(g.ingles)}</dt><dd>${esc(g.espanol)}${g.tambien?` <small>o ${esc(g.tambien)}</small>`:''}${citas(g.de)}</dd></div>`).join('')}</dl>`:''};
 const cierraLec=()=>{if(lec){if(!lec.nej&&!borrador)throw Error('Sin ejercicio: '+lec.id);html=html.replace(`<!--pal-${lec.id}-->`,palabras(lec.id));html+=`<!--fin-${lec.id}--></section>`;lec=null}};
 const enLibro=v=>{const s=v.split(',').map(x=>x.trim());return `<p class="laminas">En el libro: ${s.map(x=>{const p=LIBRO[x];if(!p)throw Error('Sección desconocida '+x);return `<a href="${PDF}${p+14}" rel="noopener" title="Página ${p} del libro">${x}</a>`}).join(', ')}</p>`};
 return {
  linea(filas,i){
   const f=filas[i];
   const hasta=r=>{const g=[f];while(r.test(filas[i+1]||''))g.push(filas[++i]);return g};
   const s=f.slice(f.indexOf(' ')+1);
   if(f.startsWith('## ')){
    cierraLec();const [id,titulo,corto,libro,req='']=campos(s);
    lec={id:unico(id),titulo,corto:corto||titulo,cap,numero:cap.numero+'.'+(cap.lecciones.length+1),req:req.split(',').map(x=>x.trim()).filter(x=>x&&x!=='-')};cap.lecciones.push(lec);lecciones.push(lec);
    let texto='';for(let j=i+1;j<filas.length&&!/^##? /.test(filas[j]);j++)if(/^[^%$?|=>@+-]/.test(filas[j]))texto+=' '+filas[j];
    apunta(`${cap.archivo}.html#${id}`,lec.numero+'. '+titulo,'Lección','lecciones',lec.corto+' '+texto+' '+glosario.filter(g=>g.lec===id).map(g=>g.ingles+' '+g.espanol+' '+g.tambien).join(' '));
    html+=`<section class="leccion" id="${id}"><h3><span class="num">${lec.numero}</span> ${F(titulo)}${permalink(id,titulo)}</h3>${libro&&libro!=='-'?enLibro(libro):''}`;
   }else if(f.startsWith('### '))html+=`<h4>${F(s)}</h4>`;
   else if(f.startsWith('# ')){const [id,titulo]=campos(s);html+=`<h2 class="apartado" id="${unico(id)}">${F(titulo)}${permalink(id,titulo)}</h2>`}
   else if(f.startsWith('~ '))html+=`<p class="entrada">${F(s)}</p>`;
   else if(f.startsWith('* '))html+=`<ul class="puntos">${hasta(/^\* /).map(x=>`<li>${F(x.slice(2))}</li>`).join('')}</ul>`;
   else if(f.startsWith('% '))html+=figura(hasta(/^(?:-|\+) /));
   else if(f.startsWith('$ '))html+=taller(s);
   else if(f.startsWith('? ')){if(!lec.nej)html+=`<!--pal-${lec.id}-->`;html+=ejercicio(s)}
   else if(f.startsWith('= '))html+=ecuacion(s);
   else if(f.startsWith('!! ')||f.startsWith('! ')){const [a,b]=campos(s);html+=`<p class="caja${f[1]==='!'?' ojo':''}"><b>${F(a)}</b> ${F(b)}</p>`}
   else if(f.startsWith(': ')){const [a,b]=campos(s);html+=`<aside class="al-margen"><b>${F(a)}</b> ${F(b)}</aside>`}
   else if(f.startsWith('?? ')){const [a,b]=campos(s);if(!b)throw Error('Falta la respuesta de '+a);html+=`<details class="pensar"><summary><span>Para pensar</span><b>${F(a)}</b>${icono('abajo','baja-icono')}</summary>${b.split(' // ').map(x=>x.startsWith('= ')?ecuacion(x.slice(2)):`<p>${F(x)}</p>`).join('')}</details>`}
   else if(f.startsWith('@ ')){
    const [a,b]=campos(s);html+=`<div class="definicion"><b>${F(a)}</b> ${b?`<p>${F(b)}</p>`:''}`;
    while(filas[++i]!=='@/'){const g=filas[i];if(g===undefined)throw Error('Falta @/ en '+a);if(!g.trim())continue;html+=g.startsWith('= ')?ecuacion(g.slice(2)):g.startsWith('* ')?`<ul class="puntos"><li>${F(g.slice(2))}</li></ul>`:`<p>${F(g)}</p>`}
    html=html.replaceAll('</li></ul><ul class="puntos"><li>','</li><li>')+'</div>';
   }else if(f.startsWith('> ')){
    html+=`<details class="prueba-larga"><summary>${icono('abajo','baja-icono')}<span>${F(s)}</span></summary><ol>`;let abierto=false;
    while(filas[++i]!=='>/'){const g=filas[i];if(g===undefined)throw Error('Falta >/ en '+s);if(!g.trim())continue;
     if(g.startsWith('+ ')){html+=(abierto?'</li>':'')+`<li><b>${F(g.slice(2))}</b>`;abierto=true}
     else html+=g.startsWith('= ')?ecuacion(g.slice(2)):`<p>${F(g)}</p>`}
    html+=(abierto?'</li>':'')+'</ol></details>';
   }else if(f.startsWith('& ')){
    // La hoja de fórmulas con la que cierra cada capítulo.
    cierraLec();const g=hasta(/^& /).map(x=>campos(x.slice(2)));
    html+=`<section class="hoja" id="${unico('hoja')}"><h3>El capítulo en una hoja</h3><dl>${g.map(([a,b,c])=>`<div><dt>${F(a)}</dt><dd>${mates(b,true)}${c?`<p>${F(c)}</p>`:''}</dd></div>`).join('')}</dl></section>`;
   }else if(f==='<glosario>')html+=`<div class="tabla-datos glosario"><table><thead><tr><th>En inglés</th><th>En este curso</th><th>También se dice</th><th>Fuentes</th></tr></thead><tbody>${[...glosario].sort((a,b)=>a.ingles.localeCompare(b.ingles,'en')).map(g=>`<tr><td lang="en">${esc(g.ingles)}</td><td><a href="${enlaza('#'+g.lec)}">${esc(g.espanol)}</a></td><td>${esc(g.tambien)}</td><td>${citas(g.de)}</td></tr>`).join('')}</tbody></table></div>`;
   else if(f==='<fuentes>')html+=`<ol class="fuentes">${fuentes.map(x=>`<li id="${unico('fuente-'+x.id)}" value="${x.id}">${F(x.cita)}${x.url?` <a href="${x.url}" rel="noopener">Consultar</a>`:''}</li>`).join('')}</ol>`;
   else if(f.startsWith('|')){const g=hasta(/^\|/).map(x=>x.trim().slice(1,-1).split(/\s\|\s?/).map(y=>y.trim()));html+=`<div class="tabla-datos"><table><thead><tr>${g[0].map(x=>`<th>${F(x)}</th>`).join('')}</tr></thead><tbody>${g.slice(1).map(r=>`<tr>${r.map(x=>`<td>${F(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`}
   else html+=`<p>${F(f)}</p>`;
   return i;
  },
  fin(){cierraLec();return {html,ids,datos}}
 };
}
// A qué página pertenece cada lección o figura. Sirve para enlazar de un capítulo a otro solo con su nombre.
const lugar=new Map();
const enlaza=h=>{const p=lugar.get(h.slice(1));if(!p){if(borrador)return h;throw Error('Enlace a '+h+', que no existe')}return p+'.html'+h};

const archivos=readdirSync('contenido').filter(x=>/^\d\d-.*\.curso$/.test(x)).sort();
// Primero se anota dónde vive cada cosa; así un capítulo puede enlazar a otro que viene después.
const textos=archivos.map(a=>[a,lee('contenido/'+a).split('\n').map(s=>s.replace(/\s+$/,''))]);
for(const [,filas] of textos){const c=filas.find(f=>f.startsWith('# '));if(!c)continue;const n=campos(c.slice(2))[0];for(const f of filas){const m=/^## ([\w-]+)|^% (\w+)|^\$ (\w+)/.exec(f);if(m)lugar.set(m[1]||(m[2]?'fig-'+m[2]:'prog-'+m[3]),n)}}
for(const [archivo,filas] of textos){
 let cap=null,L=null;
 const nombre=archivo.replace('.curso','.js'),hay=existsSync('componentes/escenas/'+nombre);
 const escenas=hay?await import('./componentes/escenas/'+nombre):{};
 for(let i=0;i<filas.length;i++){
  const f=filas[i];if(!f.trim()||f.startsWith('//'))continue;
  if(f.startsWith('=== ')){const [titulo,texto]=campos(f.slice(4));parte={titulo,texto,n:++partes};continue}
  if(f.startsWith('# ')){
   const [a,n,titulo,corto,T,resumen]=campos(f.slice(2));
   cap={archivo:a,numero:Number(n),titulo,corto,T,resumen,parte,lecciones:[],escenas:Object.fromEntries(Object.entries(escenas).filter(([,e])=>e&&e.pasos)),guion:hay?'cap-'+String(n).padStart(2,'0')+'.js':'',fuente:'escenas/'+nombre};
   parte=null;capitulos.push(cap);L=lector(cap);apunta(a+'.html',n+'. '+titulo,'Capítulo','lecciones',resumen);continue;
  }
  i=L.linea(filas,i);
 }
 Object.assign(cap,L.fin());
 for(const n of Object.keys(cap.escenas))if(!usadas.has(n)&&!borrador)throw Error('La escena '+n+' no aparece en el capítulo '+cap.numero);
}
for(const l of lecciones)for(const r of l.req)if(!lecciones.some(x=>x.id===r)&&!borrador)throw Error(`La lección ${l.id} pide ${r}, que no existe`);
for(const r of RUTAS)for(const p of r.paradas||[])if(!lecciones.some(l=>l.id===p)&&!borrador)throw Error('La ruta '+r.id+' pide '+p);
for(const g of glosario)if(!lecciones.some(l=>l.id===g.lec)&&!borrador)throw Error('El glosario pide la lección '+g.lec);
if(sinVoz.length&&!borrador)throw Error(`Falta grabar la voz de ${sinVoz.length} pasos (${sinVoz.slice(0,6).join(', ')}${sinVoz.length>6?'…':''}). Ejecuta python3 curso/herramientas/narrar.py`);
for(const [i,l] of lecciones.entries()){
 const a=lecciones[i-1],b=lecciones[i+1],va=x=>x.cap===l.cap?'#'+x.id:x.cap.archivo+'.html'+(x.cap.lecciones[0]===x?'':'#'+x.id);
 l.cap.html=l.cap.html.replace(`<!--fin-${l.id}-->`,()=>`<nav class="sigue" aria-label="Continuar desde la lección ${l.numero}">${a?`<a href="${va(a)}">${icono('izq')}Anterior ${a.numero}</a>`:`<a href="index.html#mapa">${icono('izq')}Mapa</a>`}${l.figura?`<a href="#fig-${l.figura}">Volver a la figura</a>`:''}${b?`<a href="${va(b)}">Siguiente ${b.numero}${icono('der')}</a>`:`<a href="glosario.html">Glosario${icono('der')}</a>`}</nav>`);
}
// Un enlace que dice «4.3» tiene que llevar a la lección 4.3.
const numeros=(h,archivo)=>{for(const [,id,n] of h.matchAll(/href="#([^"]+)"[^>]*>(\d+\.\d+)<\/a>/g)){const l=lecciones.find(x=>x.id===id);if(l&&l.numero!==n)throw Error(`En ${archivo} un enlace dice ${n} y lleva a la ${l.numero} (${id})`)}};
const resuelve=(h,ids,archivo)=>h.replace(/href="#([^"]+)"/g,(m,id)=>ids.has(id)?m:`href="${(()=>{try{return enlaza('#'+id)}catch(e){throw Error(e.message+' (en '+archivo+')')}})()}"`);

// ---------- Páginas ----------
mkdirSync(sitio+'/js',{recursive:true});
const escribe=(f,t)=>{writeFileSync(sitio+'/'+f,t);return sello(t)};
const vMotor=escribe('js/motor.js',motor()),vCss=sello(lee(sitio+'/css/curso.css'));
const vInicio=escribe('js/inicio.js',pagina('inicio.js')),vSolo=escribe('js/solo.js',pagina('solo.js'));
for(const c of capitulos)c.version=c.guion?escribe('js/'+c.guion,capitulo(c.fuente)):'';
const vBusca=escribe('js/busca.js','globalThis.BUSCA='+JSON.stringify(busca)+';\n');
const totales={lecciones:lecciones.length,figuras,ejercicios,programas};
const temario=actual=>`<a href="index.html"${actual==='index'?' aria-current="page"':''}>Portada</a><a href="index.html#mapa">Mapa del curso</a>
${capitulos.map(c=>`${c.parte?`<span class="nombre-parte">${F(c.parte.titulo)}</span>`:''}<div ${color(c.T)}><a class="nombre" href="${c.archivo}.html">${c.numero}. ${F(c.titulo)}</a>${c.lecciones.map(l=>`<a data-leccion="${l.id}" href="${c.archivo===actual?'':c.archivo+'.html'}#${l.id}"><span>${l.numero}</span><b>${F(l.titulo)}</b>${icono('check')}</a>`).join('')}</div>`).join('')}
<a class="nombre" href="glosario.html"${actual==='glosario'?' aria-current="page"':''}>Glosario y fuentes</a>`;
const marco=({archivo,titulo,descripcion,cuerpo,cap=null,guiones,extra=''})=>`<!doctype html>
<html lang="es-MX">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${titulo}</title>
<meta name="description" content="${esc(descripcion)}">
<meta name="theme-color" content="#14262b">
<meta property="og:title" content="${titulo}"><meta property="og:description" content="${esc(descripcion)}">
<meta property="og:type" content="website"><meta property="og:locale" content="es_MX"><meta property="og:url" content="${DIRECCION}${archivo==='index'?'':archivo+'.html'}">
<meta property="og:image" content="${DIRECCION}assets/portada.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Un relieve con curvas de nivel y el título ${TITULO}">
<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="${DIRECCION}${archivo==='index'?'':archivo+'.html'}">
<link rel="icon" href="./assets/simbolo.svg" type="image/svg+xml">
<link rel="preload" href="./css/fonts/lmroman12-bold.otf" as="font" type="font/otf" crossorigin>
<link rel="preload" href="./css/fonts/figtree.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="./css/katex.min.css"><link rel="stylesheet" href="./css/curso.css?v=${vCss}">
<script>try{const t=localStorage.getItem('diferenciable:tema');if(t==='noche'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.dataset.tema='noche'}catch{}</script>
${guiones.map(([g,v])=>`<script defer src="./js/${g}?v=${v}"></script>`).join('\n')}
<noscript><style>.alta button,.herramientas,.mando,.tramos,.pregunta,.rutas,.mapa-nota,.barra,.elige,.lanzar,.reto,.ejercicio-botones,.juego,.portada .toca,.acciones,.consola{display:none!important}.relato ol{gap:.8rem}.relato li:not(.pregunta){grid-area:auto;visibility:visible;opacity:1}.guion{grid-template-columns:1fr}.porque[hidden]{display:block!important}</style></noscript>
</head>
<body id="inicio" data-pagina="${archivo}"${cap?' '+color(cap.T):''} data-totales="${totales.ejercicios},${totales.figuras},${totales.programas}" data-busca="./js/busca.js?v=${vBusca}">
<a class="salta" href="#contenido">Saltar al contenido</a>
<header class="alta"><nav aria-label="Navegación principal">
<button type="button" id="menuBtn" aria-haspopup="dialog" aria-controls="indice">${icono('menu')} Índice</button>
<div class="capitulos">${capitulos.map(c=>`<a href="${c.archivo}.html" ${color(c.T)} aria-label="${c.numero}. ${rotulo(c.titulo)}"${c===cap?' aria-current="page"':''}><b>${c.numero}</b><span>${c.corto}</span></a>`).join('')}</div>
<a href="index.html" class="nombre-corto">${cap?cap.numero+'. '+cap.corto:'Programación diferenciable'}</a>
<div class="fin"><button id="buscarBtn" type="button" aria-label="Buscar en el curso" aria-haspopup="dialog" aria-controls="buscar">${icono('buscar','')}<span>Buscar</span><kbd>/</kbd></button><button id="temaBtn" type="button" aria-label="Modo noche" aria-pressed="false" title="Modo noche">${icono('luna')}${icono('sol')}</button></div>
</nav><div class="avance"></div></header>
<main id="contenido">
${cuerpo}
</main>
<footer class="pie"><a href="index.html">Portada</a><button type="button" data-menu>Índice del curso</button><a href="${REPO}" rel="noopener">Código en GitHub</a></footer><div class="cinta-final"></div>
<dialog id="indice" aria-labelledby="t-indice"><div class="dialogo-alto"><h2 id="t-indice">Índice del curso</h2>${cerrar}</div>
<a class="retoma" id="continuar" hidden></a><nav class="temario" aria-label="Temario">${temario(archivo)}</nav><div class="dialogo-pie"><span id="cuenta"></span></div></dialog>
<dialog id="buscar" aria-labelledby="t-buscar"><div class="dialogo-alto"><h2 id="t-buscar">Buscar en el curso</h2>${cerrar}</div>
<div class="campo">${icono('buscar','')}<input id="q" type="search" autocomplete="off" spellcheck="false" placeholder="Un tema o una palabra, en español o en inglés" aria-label="Tema o palabra"></div>
<div class="filtros" role="group" aria-label="Tipo de resultado">${[['todo','Todo'],['lecciones','Lecciones'],['figuras','Figuras'],['programas','Programas'],['palabras','Palabras']].map(([t,n])=>`<button type="button" aria-pressed="${t==='todo'}" data-filtro="${t}">${n}</button>`).join('')}</div>
<div id="cuantos" role="status"></div><div id="hallazgos"></div></dialog>
<dialog id="visor" aria-labelledby="t-visor"><div class="dialogo-alto visor-alto"><div><div class="visor-numero"></div><h2 id="t-visor">Figura</h2></div>${medios}<button class="redondo reinicia" type="button" aria-label="Restablecer la figura" title="Restablecer la figura">${icono('otra','')}</button>${cerrar}</div><div class="visor-hueco"></div></dialog>
${extra}<noscript><p>Para mover las figuras y correr los programas, activa JavaScript. El texto y las soluciones se pueden leer sin él.</p></noscript>
</body></html>`;
for(const g of glosario){const l=lecciones.find(x=>x.id===g.lec);if(l)busca.push({u:`${l.cap.archivo}.html#${l.id}`,t:g.espanol,d:g.ingles,k:'palabras',x:normal(g.ingles+' '+g.espanol+' '+g.tambien)})}
escribe('js/busca.js','globalThis.BUSCA='+JSON.stringify(busca)+';\n');

let peso=0;
for(const [i,c] of capitulos.entries()){
 const a=capitulos[i-1],b=capitulos[i+1];
 const cuerpo=`<div class="cabeza"><div class="cabeza-dentro"><div class="ventanita">${paisaje(c.numero-1,c.T,{lado:240,niveles:10,id:'g'})}</div><div><p class="capitulo-num">Capítulo ${c.numero}</p><h1>${F(c.titulo)}</h1><p class="resumen">${F(c.resumen)}</p></div></div></div>
<article id="curso"><nav class="paradas-cap" aria-label="Lecciones del capítulo">${c.lecciones.map(l=>`<a href="#${l.id}" data-leccion="${l.id}"><span>${l.numero}</span>${F(l.corto)}${icono('check')}</a>`).join('')}</nav>
${numeros(c.html,c.archivo)||resuelve(c.html,c.ids,c.archivo)}</article>
<nav class="vecinos" aria-label="Otros capítulos">${a?`<a href="${a.archivo}.html" ${color(a.T)}><span>${icono('izq')}Capítulo ${a.numero}</span><b>${F(a.titulo)}</b></a>`:'<span></span>'}${b?`<a href="${b.archivo}.html" ${color(b.T)}><span>Capítulo ${b.numero}${icono('der')}</span><b>${F(b.titulo)}</b></a>`:`<a href="glosario.html" ${color('N')}><span>Para consultar${icono('der')}</span><b>Glosario y fuentes</b></a>`}</nav>`;
 const t=marco({archivo:c.archivo,cap:c,titulo:`${plano(c.titulo)} · ${TITULO}`,descripcion:plano(c.resumen),cuerpo,guiones:[['motor.js',vMotor],c.guion?[c.guion,c.version]:['solo.js',vSolo]],
  extra:Object.keys(c.datos).length?`<script type="application/json" id="datos-talleres">${JSON.stringify(c.datos).replaceAll('<','\\u003c')}</script>\n`:''});
 escribe(c.archivo+'.html',t);peso+=t.length;
}
// La portada, el juego del principio y el mapa.
const cuantas=(n,a,b)=>`${n} ${n===1?a:b}`;
const intro=lee('contenido/intro.html').replace('<!--juego-->',marcoJuego(iconos)).replace(/\$\$([^$]+)\$\$/g,(_,m)=>mates(m)).replace(/href="#([^"]+)"/g,(m,id)=>['mapa','motivacion','contenido'].includes(id)?m:`href="${enlaza('#'+id)}"`).replaceAll('{lecciones}',lecciones.length).replaceAll('{programas}',programas);
const mapa=`<section class="mapa" id="mapa"><h2>Mapa del curso</h2><p>Son ${lecciones.length} lecciones en ${capitulos.length} capítulos. Cada una dice de cuáles otras depende, así que el curso completo es una gráfica, igual que un programa. Escoge una lección como destino y el mapa la recorre <strong>hacia atrás</strong> para encender solo lo que necesitas antes.</p>
<div class="rutas">${RUTAS.map(r=>`<button type="button" data-ruta="${r.id}" aria-pressed="false">${r.nombre}</button>`).join('')}<label class="destino">Quiero llegar a <select id="destino" autocomplete="off"><option value="">escoge una lección</option>${capitulos.map(c=>`<optgroup label="${c.numero}. ${rotulo(c.titulo)}">${c.lecciones.map(l=>`<option value="${l.id}">${l.numero} ${rotulo(l.titulo)}</option>`).join('')}</optgroup>`).join('')}</select></label></div><p class="mapa-nota" role="status">Un círculo lleno marca una lección con sus ejercicios resueltos.</p>
<div class="plano">${capitulos.map(c=>`${c.parte?`<div class="tramo-parte"><h3>${F(c.parte.titulo)}</h3><p>${F(c.parte.texto)}</p></div>`:''}<div class="via" data-capitulo="${c.numero}" ${color(c.T)}><a class="mini" href="${c.archivo}.html" data-paisaje="${c.numero-1}" data-color="${c.T}" tabindex="-1" aria-hidden="true">${paisaje(c.numero-1,c.T,{lado:88,niveles:7,id:'m'})}</a><a class="via-nombre" href="${c.archivo}.html"><span>${c.numero}</span> ${F(c.titulo)}</a><ol class="paradas">${c.lecciones.map(l=>`<li><a href="${c.archivo}.html#${l.id}" data-leccion="${l.id}" data-req="${l.req.join(' ')}" aria-label="${l.numero}. ${rotulo(l.titulo)}"><i>${icono('check','')}</i>${F(l.corto).replace('Retropropagación','Retropropa&shy;gación').replace('Transformaciones','Transforma&shy;ciones')}</a></li>`).join('')}</ol></div>`).join('')}</div></section>`;
const portada=`<div class="portada"><canvas class="canicas" aria-hidden="true"></canvas><div class="cartela"><h1>Programación diferenciable <span>desde cero</span></h1><p class="subtitulo">Un curso visual y riguroso, de la derivada a los programas que aprenden</p><div class="entradas"><a class="boton" href="#motivacion">Empezar</a><a class="linea-boton" href="#mapa">Ver el mapa</a></div></div>
<div class="lectura"><button class="toca tocando" type="button" aria-label="Detener las canicas">${iconos.pausa}${iconos.play}</button><p><b>Toca el relieve para soltar una canica.</b> <span role="status">Baja por donde el terreno baja más rápido.</span></p></div></div>
<p class="firma">Un curso de <b>NeoCats</b>. Sigue los temas y la notación de <a href="https://arxiv.org/abs/2403.14606" rel="noopener"><i>The Elements of Differentiable Programming</i></a>, de Mathieu Blondel y Vincent Roulet, con explicaciones, figuras, programas y ejercicios propios. La narración es una voz sintética.</p>`;
escribe('index.html',marco({archivo:'index',titulo:TITULO+' · Curso animado',descripcion:`Curso animado y riguroso de programación diferenciable en español. ${lecciones.length} lecciones con figuras que se mueven, programas en Python que corren en la página, demostraciones y ejercicios.`,
 cuerpo:`${portada}\n<article id="curso"><section id="motivacion" class="intro">${intro}</section>\n${mapa}</article>`,guiones:[['motor.js',vMotor],['inicio.js',vInicio]]}));
// Glosario, fuentes y erratas.
const g={archivo:'glosario',numero:0,lecciones:[],escenas:{},T:'N'},Lg=lector(g),filas=existsSync('contenido/glosario.curso')?lee('contenido/glosario.curso').split('\n').map(s=>s.trimEnd()):[];
for(let i=0;i<filas.length;i++)if(filas[i].trim()&&!filas[i].startsWith('//'))i=Lg.linea(filas,i);
const hechoG=Lg.fin();
escribe('glosario.html',marco({archivo:'glosario',titulo:'Glosario y fuentes · '+TITULO,descripcion:'Las palabras del curso en inglés y en español de México, con sus fuentes, y las erratas encontradas en el libro.',cuerpo:`<div class="cabeza llana"><div class="cabeza-dentro"><div><h1>Glosario y fuentes</h1><p class="resumen">Las palabras del curso, en inglés y en español, y de dónde salió cada traducción.</p></div></div></div><article id="curso">${resuelve(hechoG.html,hechoG.ids,'glosario')}</article>`,guiones:[['motor.js',vMotor],['solo.js',vSolo]]}));
console.log(`${lecciones.length} lecciones, ${figuras} figuras con ${pasos} pasos, ${ejercicios} ejercicios, ${programas} programas y ${glosario.length} palabras. Las páginas pesan ${Math.round(peso/1024)} KB en total.${sinVoz.length?` Faltan ${sinVoz.length} grabaciones.`:''}`);
