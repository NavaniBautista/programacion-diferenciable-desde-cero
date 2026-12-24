// Lo que hace la página: avance, ejercicios, índice, búsqueda, modo noche y el encendido de figuras y programas.
import {pintar} from './dibujo.js';
import {montar,muestraDialogo} from './figuras.js';
import {talleres} from './python.js';

const id=x=>document.getElementById(x),todos=(q,e=document)=>[...e.querySelectorAll(q)];
const CLAVE='diferenciable:';
const guarda=(k,v)=>{try{v===null?localStorage.removeItem(CLAVE+k):localStorage.setItem(CLAVE+k,v)}catch{}};
const lee=k=>{try{return localStorage.getItem(CLAVE+k)}catch{return null}};
const lista=k=>{try{const v=JSON.parse(lee(k));return Array.isArray(v)?v:[]}catch{return []}};

// alPintar: lo que hay que volver a dibujar al cambiar de modo. alAvanzar: a quién avisar cuando se resuelve algo.
export function enciende(escenas={},{alPintar=()=>{},alAvanzar=()=>{}}={}){
const catalogo=Object.fromEntries(Object.entries(escenas).filter(([,e])=>e?.pasos));
const indice=id('indice'),buscar=id('buscar'),campo=id('q'),hallazgos=id('hallazgos');
const formas=todos('form.ejercicio'),aqui=document.body.dataset.pagina,[nEj,nFig,nProg]=document.body.dataset.totales.split(',').map(Number);
const metas=todos('.leccion,.hoja,.mapa'),marcas=todos('[data-leccion]').filter(a=>a.tagName==='A');
const resueltas=new Set(lista('ejercicios')),retos=new Set(lista('retos')),hechos=new Set(lista('talleres'));
let ultimo='',pedido=0;

// ---------- Avance ----------
function avance(){
 id('cuenta').textContent=`${resueltas.size} de ${nEj} ejercicios, ${retos.size} de ${nFig} retos y ${hechos.size} de ${nProg} programas`;
 for(const a of marcas)a.classList.toggle('resuelto',resueltas.has('ej-'+a.dataset.leccion));
 alAvanzar(resueltas);
}
const almacen={retos,talleres:hechos,voz:lee('voz')!=='no',guardaVoz(v){guarda('voz',v?null:'no')},
 reto(n){retos.add(n);guarda('retos',JSON.stringify([...retos]));avance()},
 taller(n){hechos.add(n);guarda('talleres',JSON.stringify([...hechos]));avance()},
 codigo:n=>lee('codigo:'+n),guarda:(n,v)=>guarda('codigo:'+n,v)};
function ejercicios(){
 for(const f of formas){
  const dice=f.querySelector('small'),bp=f.querySelector('.pide-pista'),bs=f.querySelector('.pide-solucion'),pista=f.querySelector('.pista'),por=f.querySelector('.porque');
  const verPista=v=>{pista.hidden=!v;bp.setAttribute('aria-expanded',String(v));bp.textContent=v?'Ocultar pista':'Pista'};
  const verSol=v=>{por.hidden=!v;bs.setAttribute('aria-expanded',String(v));bs.textContent=v?'Ocultar solución':'Ver solución';if(v)verPista(false)};
  const limpia=()=>{dice.textContent='';todos('.opciones label',f).forEach(x=>x.classList.remove('bien','mal'))};
  bp.addEventListener('click',()=>{if(pista.hidden)verSol(false);verPista(pista.hidden)});
  bs.addEventListener('click',()=>verSol(por.hidden));
  f.addEventListener('change',()=>{limpia();verSol(false)});
  f.addEventListener('submit',e=>{
   e.preventDefault();limpia();
   const x=f.querySelector('input:checked');
   if(!x){dice.textContent='Elige una opción antes de comprobar.';f.querySelector('input').focus();return}
   const bien=x.value===f.dataset.respuesta;
   x.closest('label').classList.add(bien?'bien':'mal');dice.textContent=bien?'Correcto.':'Todavía no. Vuelve a intentar.';
   if(bien){f.classList.add('resuelto');resueltas.add(f.id);guarda('ejercicios',JSON.stringify([...resueltas]));avance();verSol(true)}
  });
  if(resueltas.has(f.id))f.classList.add('resuelto');
 }
}
// ---------- Lugar en la página ----------
const enTemario=todos('.temario a[data-leccion]');
function lugar(){
 pedido=0;
 const max=document.documentElement.scrollHeight-innerHeight;
 document.querySelector('.avance').style.setProperty('--v',Math.min(1,Math.max(0,scrollY/Math.max(1,max))).toFixed(4));
 const corte=Math.min(innerHeight*.3,220);let k=-1;
 for(let j=0;j<metas.length;j++){if(metas[j].getBoundingClientRect().top>corte)break;k=j}
 const a=metas[k],nuevo=a?.id||'-';if(ultimo===nuevo)return;ultimo=nuevo;
 if(a?.matches('.leccion'))guarda('leccion',JSON.stringify([aqui+'.html#'+a.id,a.querySelector('h3').textContent.trim()]));
 for(const e of [...enTemario,...todos('.paradas-cap a')])if(e.dataset.leccion===nuevo)e.setAttribute('aria-current','location');else e.removeAttribute('aria-current');
}
const pide=()=>{if(!pedido)pedido=requestAnimationFrame(lugar)};
// Al pulsar un enlace, lo cercano se alcanza deslizando la página. A lo lejano se llega de un salto y solo se desliza
// el último tramo: se nota hacia dónde se fue sin recorrer todo el capítulo.
function lleva(hash=location.hash,foco=false,desliza=false){
 if(!hash||hash.length>90)return;
 const n=id(decodeURIComponent(hash.slice(1)));if(!n||n.closest('dialog'))return;
 for(let p=n;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;
 if(foco){const h=n.matches('section')?n.querySelector('h2,h3,h4')||n:n;h.setAttribute('tabindex','-1');h.focus({preventScroll:true})}
 const va=modo=>n.id==='inicio'?scrollTo({top:0,behavior:modo}):n.scrollIntoView({block:'start',behavior:modo});
 if(desliza&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  const d=n.id==='inicio'?-scrollY:n.getBoundingClientRect().top;
  if(Math.abs(d)>innerHeight*1.4)scrollBy({top:d-Math.sign(d)*innerHeight*.4,behavior:'instant'});
  va('smooth');
 }else va('instant');
 pide();
}
// ---------- Búsqueda ----------
let filtro='todo',cargando=null;
const normal=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim();
const trae=()=>cargando??=new Promise((bien,mal)=>{const s=document.createElement('script');s.src=document.body.dataset.busca;s.onload=()=>bien(globalThis.BUSCA);s.onerror=mal;document.head.append(s)});
async function halla(){
 let fichas;try{fichas=await trae()}catch{id('cuantos').textContent='No se pudo cargar el índice de búsqueda.';return}
 const t=normal(campo.value),ps=t.split(' '),v=fichas.filter(x=>(filtro==='todo'||filtro===x.k)&&ps.every(p=>x.x.includes(p)));
 const nota=x=>{const y=normal(x.t);return (y.startsWith(t)?4:0)+(y.includes(t)?2:0)+(x.k==='lecciones'?1:0)};
 if(t)v.sort((a,b)=>nota(b)-nota(a));
 id('cuantos').textContent=v.length===1?'1 resultado':v.length+' resultados';
 const f=document.createDocumentFragment();
 for(const x of v.slice(0,80)){const a=document.createElement('a'),s=document.createElement('small'),b=document.createElement('span');a.href=x.u.startsWith(aqui+'.html#')?x.u.slice(aqui.length+5):x.u;s.textContent=x.d;b.textContent=x.t;a.append(s,b);f.append(a)}
 if(!v.length){const p=document.createElement('p');p.textContent='Nada con esas palabras. Prueba con «adjunta», «Gumbel» o «Newton».';f.append(p)}
 hallazgos.replaceChildren(f);hallazgos.scrollTop=0;
}
const filtra=t=>{filtro=t;for(const b of todos('[data-filtro]'))b.setAttribute('aria-pressed',String(b.dataset.filtro===t));halla()};
function abreBuscar(){figuras.pausarTodo();if(indice.open)indice.close();if(!buscar.open)muestraDialogo(buscar);campo.focus();campo.select();filtra(filtro)}
function abreIndice(){
 figuras.pausarTodo();
 const r=id('continuar');let m=null;try{m=JSON.parse(lee('leccion'))}catch{}
 r.hidden=!(Array.isArray(m)&&/^[\w-]+\.html#[\w-]+$/.test(m[0]));if(!r.hidden){r.href=m[0];r.textContent='Seguir en la lección '+m[1]}
 muestraDialogo(indice);
 const c=indice.querySelector('.temario [aria-current]');
 if(c){const l=indice.querySelector('.temario'),a=c.getBoundingClientRect(),b=l.getBoundingClientRect();l.scrollTop+=a.top-b.top-(b.height-a.height)/2}
}
function navegacion(){
 id('menuBtn').addEventListener('click',abreIndice);document.querySelector('[data-menu]').addEventListener('click',abreIndice);
 id('buscarBtn').addEventListener('click',abreBuscar);
 for(const d of todos('dialog')){
  d.querySelector('.cierra').addEventListener('click',()=>d.close());
  d.addEventListener('click',e=>{if(e.target!==d)return;const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()});
 }
 campo.addEventListener('input',halla);
 campo.addEventListener('keydown',e=>{
  if(e.isComposing)return;
  if(e.key==='Enter'){e.preventDefault();hallazgos.querySelector('a')?.click()}
  if(e.key==='ArrowDown'){e.preventDefault();hallazgos.querySelector('a')?.focus()}
 });
 hallazgos.addEventListener('keydown',e=>{
  if(e.key==='ArrowDown'){e.preventDefault();e.target.nextElementSibling?.focus()}
  if(e.key==='ArrowUp'){e.preventDefault();(e.target.previousElementSibling||campo).focus()}
 });
 for(const b of todos('[data-filtro]'))b.addEventListener('click',()=>filtra(b.dataset.filtro));
 document.addEventListener('keydown',e=>{if(e.key==='/'&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!e.target.matches('input,textarea,select,[contenteditable=true]')&&!id('visor').open){e.preventDefault();abreBuscar()}});
 document.addEventListener('click',e=>{
  const a=e.target.closest('a[href]');if(!a||e.defaultPrevented||e.ctrlKey||e.shiftKey||e.metaKey||e.altKey||e.button)return;
  const d=a.closest('dialog');
  if(!a.getAttribute('href').startsWith('#')||!id(a.hash.slice(1))){if(d)d.close();return}
  e.preventDefault();if(d)d.close();
  if(location.hash!==a.hash){try{history.pushState(null,'',a.hash)}catch{location.hash=a.hash}}
  lleva(a.hash,Boolean(d)||e.detail===0,true);
 });
 addEventListener('hashchange',()=>lleva());addEventListener('popstate',()=>lleva());
 addEventListener('scroll',pide,{passive:true});addEventListener('resize',pide);
}
// ---------- Modo noche ----------
function tema(){
 const b=id('temaBtn'),raiz=document.documentElement;
 const aplica=primera=>{
  const n=raiz.dataset.tema==='noche';pintar(n);b.setAttribute('aria-pressed',String(n));b.title=n?'Modo claro':'Modo noche';
  if(!primera||n){figuras.repinta();alPintar(n);todos('[data-paisaje-de]').forEach(x=>x.dispatchEvent(new Event('repinta')))}
 };
 b.addEventListener('click',()=>{const n=raiz.dataset.tema!=='noche';if(n)raiz.dataset.tema='noche';else delete raiz.dataset.tema;guarda('tema',n?'noche':'claro');aplica()});
 aplica(true);
 let papel=false;
 addEventListener('beforeprint',()=>{if(raiz.dataset.tema==='noche'){papel=true;delete raiz.dataset.tema;aplica()}});
 addEventListener('afterprint',()=>{if(papel){papel=false;raiz.dataset.tema='noche';aplica()}});
}
const figuras=montar(catalogo,almacen);
const datos=id('datos-talleres');if(datos)talleres(JSON.parse(datos.textContent),almacen);
tema();navegacion();ejercicios();avance();
const llegada=location.hash;lleva();pide();
document.fonts.ready.then(()=>{pide();if(llegada&&location.hash===llegada&&performance.getEntriesByType('navigation')[0]?.type!=='back_forward')lleva()});
}
