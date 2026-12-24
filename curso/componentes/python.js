// Programas de Python que corren en la página: editor con colores, Python y NumPy de verdad en el navegador (Pyodide)
// y una comprobación que compara la salida con la que se busca.
import {colorear} from './colores.js';
const $=(q,e=document)=>e.querySelector(q);
const limpia=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const normal=s=>s.replace(/[ \t]+$/gm,'').replace(/\n+$/,'').trim();

// ---------- El intérprete vive en un obrero aparte, así un ciclo infinito nunca congela la página ----------
const LIMITE=30000;
let obrero=null,listo=null,turno=null;
function despierta(alAvanzar){
 if(!obrero){
  obrero=new Worker(new URL('python/obrero.mjs',document.baseURI),{type:'module'});
  listo=new Promise((bien,mal)=>{
   obrero.addEventListener('message',({data})=>{if(data.listo)bien();if(data.falla)mal(Error(data.falla));if(data.paso)turno?.paso(data.paso)});
   obrero.addEventListener('error',e=>{e.preventDefault?.();mal(Error('No se pudo cargar Python'))});
  });
  listo.catch(()=>{obrero?.terminate();obrero=null;listo=null});
 }
 return listo;
}
const mata=()=>{obrero?.terminate();obrero=null;listo=null};
async function corre(pedido,{alEscribir,alAvanzar}){
 turno?.acaba({estado:'otro',texto:''});
 return new Promise((bien,mal)=>{
  let texto='',reloj=0;const t={paso:alAvanzar,acaba};turno=t;
  function acaba(r){if(turno!==t)return;clearTimeout(reloj);turno=null;w?.removeEventListener('message',oye);if(r.estado==='tiempo'||r.estado==='alto')mata();bien(r)}
  let w=null;
  const oye=({data})=>{
   if(data.texto!==undefined){texto+=data.texto;if(texto.length>60000)acaba({estado:'tiempo',texto:texto.slice(0,4000)});else alEscribir(texto)}
   if(data.fin!==undefined)acaba({estado:data.fin,texto,error:data.error,linea:data.linea,valor:data.valor,ms:data.ms});
  };
  despierta().then(()=>{if(turno!==t)return;w=obrero;w.addEventListener('message',oye);reloj=setTimeout(()=>acaba({estado:'tiempo',texto}),LIMITE);w.postMessage(pedido)},e=>{if(turno===t)turno=null;mal(e)});
 });
}
// Los errores más comunes, explicados.
const CASOS=[
 [/^NameError: name '(.+?)' is not defined/,(_,n)=>`No conozco el nombre <code>${n}</code>. Revisa cómo está escrito o si falta definirlo.`],
 [/^TypeError: unsupported operand type\(s\) for (.+?): '(.+?)' and '(.+?)'/,(_,o,a,b)=>/ellipsis/.test(a+b)?'Aquí queda un hueco <code>...</code> por completar.':`No se puede usar <code>${o}</code> entre <code>${a}</code> y <code>${b}</code>.`],
 [/ellipsis/i,()=>'Aquí queda un hueco <code>...</code> por completar.'],
 [/^IndentationError|^TabError/,()=>'La sangría de este renglón no coincide con la de los demás.'],
 [/^SyntaxError/,()=>'No pude leer el programa a partir de aquí. Revisa paréntesis, comas, dos puntos y sangría.'],
 [/^ValueError: .*(?:shapes?|broadcast|mismatch)/,()=>'Los tamaños de los arreglos no coinciden.'],
 [/^ZeroDivisionError/,()=>'Se dividió entre cero.'],
 [/^AttributeError: '(.+?)' object has no attribute '(.+?)'/,(_,a,b)=>`Un valor de tipo <code>${a}</code> no tiene <code>${b}</code>.`],
 [/^IndexError/,()=>'Se pidió un lugar que no existe en una lista o en un arreglo.']
];
const explica=e=>{const u=limpia(e.trim().split('\n').at(-1));for(const [r,f] of CASOS){const m=r.exec(u);if(m)return f(...m)}return u};

function editor(caja,{alCambiar,alCorrer}){
 const area=$('textarea',caja),tinta=$('pre code',caja),raya=$('.raya',caja);
 // Los renglones por completar llevan una franja que se mueve con el texto.
 let huecos=[],renglones=area.value.split('\n').length;
 const franjas=()=>{caja.querySelectorAll('.falta').forEach(x=>x.remove());for(const [a,b] of huecos){const d=document.createElement('div');d.className='falta';d.style.setProperty('--l',a-1);d.style.setProperty('--n',b-a+1);caja.prepend(d)}};
 const marca=h=>{huecos=h.map(x=>[...x]);renglones=area.value.split('\n').length;franjas()};
 const sigue=()=>{const n=area.value.split('\n').length,d=n-renglones;renglones=n;if(!d||!huecos.length)return;const en=area.value.slice(0,area.selectionStart).split('\n').length-Math.max(d,0);huecos=huecos.map(([a,b])=>en<a?[a+d,b+d]:en<=b?[a,b+d]:[a,b]).filter(([a,b])=>b>=a);franjas()};
 const muestra=l=>{const alto=parseFloat(getComputedStyle(area).lineHeight)||24;caja.scrollTo({top:Math.max(0,(l-1)*alto-caja.clientHeight*.38),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})};
 const pinta=()=>{tinta.innerHTML=colorear(area.value)+'\n';area.style.height='auto';area.style.height=area.scrollHeight+'px'};
 const senala=l=>{raya.hidden=!l;if(l){raya.style.setProperty('--l',l-1);const y=raya.offsetTop;if(y<caja.scrollTop||y>caja.scrollTop+caja.clientHeight-40)muestra(l)}};
 const inserta=t=>{area.setRangeText(t,area.selectionStart,area.selectionEnd,'end');area.dispatchEvent(new Event('input'))};
 area.addEventListener('input',()=>{pinta();sigue();senala(0);alCambiar(area.value)});
 area.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();alCorrer();return}
  if(e.key==='Escape'){area.blur();return}
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key==='Tab'&&!e.shiftKey){e.preventDefault();inserta('    ')}
  if(e.key==='Enter'){const antes=area.value.slice(0,area.selectionStart),r=antes.slice(antes.lastIndexOf('\n')+1);e.preventDefault();inserta('\n'+/^\s*/.exec(r)[0]+(/:\s*$/.test(r)?'    ':''))}
 });
 area.addEventListener('scroll',()=>{tinta.parentElement.scrollLeft=area.scrollLeft});
 pinta();
 return {get valor(){return area.value},pon(t,h=[]){area.value=t;pinta();senala(0);marca(h)},senala,marca,muestra,area,get huecos(){return huecos}};
}
export function talleres(datos,almacen){
 for(const t of document.querySelectorAll('[data-taller]')){
  const id=t.dataset.taller,d=datos[id],pantalla=$('.salida',t),boton=$('.correr',t),alto=$('.alto',t),consulta=$('.consulta input',t),logro=$('.logro',t),estado=$('.estado',t),guardado=almacen.codigo(id);
  const avisa=s=>{estado.textContent=s},escribe=(h,c='')=>{pantalla.innerHTML=h;pantalla.className='salida '+c};
  let inicio=null,ocupado=false;
  const ed=editor($('.editor',t),{alCambiar(v){almacen.guarda(id,v===inicio?null:v)},alCorrer:()=>lanza()});
  inicio=ed.valor;ed.marca(d.antes);
  if(guardado&&guardado!==inicio){ed.pon(guardado,guardado.split('\n').length===inicio.split('\n').length?d.antes:[]);avisa('Recuperé lo que escribiste la última vez.')}
  const libre=s=>{ocupado=s;boton.disabled=s;alto.hidden=!s};
  const logra=nuevo=>{t.classList.add('logrado');logro.hidden=false;if(nuevo)almacen.taller(id)};
  if(almacen.talleres.has(id))logra(false);
  async function lanza(expresion=null){
   if(ocupado)return;
   if(location.protocol==='file:'){escribe('Los navegadores no dejan cargar Python cuando la página se abre como archivo. Abre el curso en línea o usa <code>npm run ver</code>.','mal');return}
   libre(true);ed.senala(0);avisa('Preparando Python…');
   let r;
   try{r=await corre({programa:ed.valor,expresion},{alEscribir:x=>{if(expresion===null)escribe(limpia(x))},alAvanzar:p=>avisa(p)})}
   catch{libre(false);avisa('');escribe('No se pudo cargar Python. Revisa tu conexión y vuelve a intentar.','mal');return}
   libre(false);avisa('');
   if(r.estado==='otro')return;
   if(r.estado==='alto'){avisa('Detenido.');return}
   if(r.estado==='tiempo'){escribe(limpia(r.texto)+'\n<strong>Lo detuve.</strong> Tal vez hay un ciclo que nunca termina.','mal');return}
   if(r.estado==='mal'){if(r.linea)ed.senala(r.linea);escribe((r.texto&&expresion===null?limpia(r.texto)+'\n':'')+`<strong>${r.linea?`Línea ${r.linea}. `:''}</strong>${explica(r.error)}<details><summary>Mensaje original</summary>${limpia(r.error)}</details>`,'mal');return}
   if(expresion!==null){escribe(`<span class="pide">&gt;&gt;&gt; ${colorear(expresion)}</span>\n${limpia(r.valor??'')}`);return}
   escribe(limpia(r.texto)||'<span class="nada">El programa terminó sin escribir nada.</span>');
   if(normal(r.texto)===normal(d.esperado))logra(true);else avisa(`Corrió en ${(r.ms/1000).toFixed(1)} s. Compara con la salida que buscamos.`);
  }
  boton.addEventListener('click',()=>lanza());alto.addEventListener('click',()=>turno?.acaba({estado:'alto',texto:''}));
  consulta.addEventListener('keydown',e=>{if(e.key==='Enter'&&consulta.value.trim()){e.preventDefault();lanza(consulta.value.trim())}});
  $('.hueco',t)?.addEventListener('click',()=>{const l=ed.huecos[0]?.[0]||d.antes[0][0],ini=ed.valor.split('\n').slice(0,l-1).join('\n').length+(l>1?1:0),fin=ed.valor.indexOf('\n',ini);ed.area.focus({preventScroll:true});ed.area.setSelectionRange(fin<0?ed.valor.length:fin,fin<0?ed.valor.length:fin);ed.muestra(l)});
  $('.reinicia-codigo',t).addEventListener('click',()=>{ed.pon(inicio,d.antes);almacen.guarda(id,null);escribe('');avisa('Volviste al código inicial.')});
  $('.ver',t)?.addEventListener('click',({currentTarget:b})=>{
   if(b.getAttribute('aria-pressed')==='true'){ed.pon(b.dataset.mio,JSON.parse(b.dataset.huecos));b.setAttribute('aria-pressed','false');b.textContent='Ver solución'}
   else{b.dataset.mio=ed.valor;b.dataset.huecos=JSON.stringify(ed.huecos);ed.pon(d.solucion,d.despues);b.setAttribute('aria-pressed','true');b.textContent='Volver a lo mío'}
  });
  $('.copia',t).addEventListener('click',async({currentTarget:b})=>{try{await navigator.clipboard.writeText(ed.valor);b.textContent='Copiado'}catch{ed.area.select();b.textContent='Usa Ctrl+C'}setTimeout(()=>{b.textContent='Copiar'},1600)});
 }
}
