// Reproductor de escenas: explicación por pasos, controles que siempre responden y un reto que se comprueba solo.
//
// Dos reglas para que el movimiento se sienta natural:
//   1. El tiempo de una figura solo corre hacia adelante. Para volver a empezar no se rebobina: el dibujo de antes
//      se disuelve sobre el nuevo, como un corte suave de cine.
//   2. Lo que mueve la persona contesta de inmediato y se asienta despacio.
import {xml,entre,suave,sale,valorEn,indiceDe,cual,uno} from './dibujo.js';
import {mezclar,igual} from './guion.js';
import {cose} from './cose.js';
import {narrador,RITMO} from './voz.js';

// Abre una ventana y detiene la página de atrás. Al cerrarse la última, la página vuelve a correr.
export function muestraDialogo(d){
 document.body.classList.add('con-dialogo');
 d.addEventListener('close',()=>{if(!document.querySelector('dialog[open]'))document.body.classList.remove('con-dialogo')},{once:true});
 d.showModal();
}

export const quietud=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
const FUNDE=300,MANO=140;      // lo que tarda un fundido y lo que tarda el dibujo en alcanzar a un control
// Lo que un paso se queda quieto después de moverse. Va con la velocidad, pero nunca deja menos tiempo del que hace
// falta para leer su texto: unas 22 letras por segundo, contando lo que duró el movimiento.
export const reposa=(letras,mueve,ritmo)=>Math.max(1700/ritmo,(900+42*letras)/ritmo,400+44*letras-mueve);
const elegida=w=>{const k=cual(w);return w[k]>.3?k:-1};
const toma=(o,claves)=>Object.fromEntries(claves.map(q=>[q,o[q]]));
// Ancho, alto y altura en la que empieza cada lámina.
const panelTam=(e,i)=>{const [w,h,y=0]=Array.isArray(e.tam[0])?e.tam[i]:e.tam;return [w,h,y]};

const mando=(nombre,p,S)=>{
 const id='mando-'+nombre+'-'+p.clave,color=`style="--c:var(--${p.tipo});--ct:var(--${p.tipo}t);--cs:var(--${p.tipo}s)`;
 if(p.clase==='barra'){
  const i=indiceDe(p,S[p.clave]);
  return `<div class="barra" ${color}"><label for="${id}">${p.nombre}</label><input id="${id}" data-clave="${p.clave}" type="range" min="0" max="${p.cuenta}" step="1" value="${i}" aria-valuetext="${xml(p.ver(S[p.clave]))}" style="--lleno:${100*i/p.cuenta}%"><output for="${id}">${xml(p.ver(S[p.clave]))}</output></div>`;
 }
 const k=elegida(S[p.clave]);
 return `<div class="elige" role="group" aria-label="${xml(p.nombre.replace(/<[^>]+>/g,''))}" ${color}"><span>${p.nombre}</span><div>${p.opciones.map((o,i)=>`<button type="button" data-clave="${p.clave}" data-i="${i}" aria-pressed="${i===k}">${o}</button>`).join('')}</div></div>`;
};

// HTML inicial: el primer cuadro de la explicación, con todo el relato escrito para quien lee sin JavaScript.
export function panelInicial(nombre,e,{iconos,pregunta,relato,reto}){
 const S=e.reposo,n=relato.length;
 const arte=e.dibuja(S).map((p,i)=>{const [w,h]=panelTam(e,i);return p.startsWith('<svg')?`<div class="panel" style="--w:${w};--h:${h}"><div class="tinta" style="aspect-ratio:${w}/${h}">${p}</div></div>`:`<div class="panel texto"><div class="tinta libre">${p}</div></div>`}).join('');
 const marcas=relato.map(({titulo},i)=>`<button type="button" class="tramo" aria-label="Paso ${i+1} de ${n}. ${titulo.llano}" title="${titulo.llano}"><i></i></button>`).join('');
 const dicho=relato.map(({titulo,texto,voz,dura})=>`<li data-voz="${xml(voz)}"${dura?` data-dura="${dura}"`:''}><strong>${titulo.html}</strong><span>${texto}</span></li>`).join('');
 const mandos=e.controles.map(p=>mando(nombre,p,S)).join('');
 const accion=e.accion?`<button type="button" class="lanzar">${iconos.play}<span>${xml(e.accion.nombre)}</span></button>`:'';
 // Con el teléfono parado, las letras de una figura ancha quedan muy chicas.
 const gira=e.forma==='una'&&e.tam[0]>=620?'<p class="gira">Con el teléfono de lado se ve más grande.</p>':'';
 return `<div class="lab"><div class="arte ${e.forma}">${arte}</div>${gira}
<div class="guion"><div class="mando"><button type="button" class="redondo antes" aria-label="Paso anterior">${iconos.izq}</button><button type="button" class="toca" aria-label="Reproducir la explicación">${iconos.pausa}${iconos.play}${iconos.otra}</button><button type="button" class="redondo despues" aria-label="Paso siguiente">${iconos.der}</button></div>
<div class="relato"><div class="tramos" role="group" aria-label="Pasos de la explicación">${marcas}</div><ol aria-live="polite"><li class="pregunta activo"><strong>${pregunta}</strong><span>Pulsa ▶ para ver y oír la explicación en ${n} pasos, o avanza con las flechas a tu ritmo.</span></li>${dicho}</ol></div></div>
<div class="explora"><h4>Explora</h4><div class="mandos">${mandos}${accion}<p class="lee" aria-live="off">${e.lee(S)}</p></div></div>
<div class="reto"><h4>Reto</h4><p><span class="meta">${reto.texto}</span> <span class="logro" hidden>${iconos.check}${reto.listo}</span></p></div></div>`;
}

// Copia las clases de un árbol a otro con la misma forma. Dice si se pudo.
function retoca(a,b){
 const x=a.children,y=b.children;if(x.length!==y.length)return false;
 if(!y.length)return a.textContent===b.textContent;
 for(let i=0;i<y.length;i++){if(x[i].tagName!==y[i].tagName||!retoca(x[i],y[i]))return false;if(x[i].className!==y[i].className)x[i].className=y[i].className}
 return true;
}

export function montar(catalogo,almacen,{alEmpezar=()=>{}}={}){
 const visor=document.getElementById('visor'),hueco=visor.querySelector('.visor-hueco');
 const jugadores=[],molde=document.createElement('template');
 let activo=null,abierto=null,dormido=null,ritmo=RITMO,habla=almacen.voz;
 const narra=narrador();
 const calma=()=>Boolean(quietud?.matches);

 function jugador(el){
  const nombre=el.dataset.lab,e=catalogo[nombre],{estados,pasos,controles,abierto:vista,accion,asas,zonas,meta}=e;
  const lab=el.querySelector('.lab'),n=pasos.length;
  const tintas=[...lab.querySelectorAll('.tinta')],paneles=[...lab.querySelectorAll('.panel')];
  const marcas=[...lab.querySelectorAll('.tramo')],dicho=[...lab.querySelectorAll('.relato li')];
  const boton=lab.querySelector('.toca'),antes=lab.querySelector('.antes'),despues=lab.querySelector('.despues');
  const lee=lab.querySelector('.lee'),lanza=lab.querySelector('.lanzar'),reto=lab.querySelector('.reto');
  const barras=controles.filter(p=>p.clase==='barra').map(p=>{const caja=lab.querySelector('input[data-clave="'+p.clave+'"]');return {p,caja,sale:caja.nextElementSibling,visto:null}});
  const eligen=controles.filter(p=>p.clase==='elige').map(p=>({p,botones:[...lab.querySelectorAll('button[data-clave="'+p.clave+'"]')],visto:null}));
  const vectores=Object.keys(e.reposo).filter(q=>Array.isArray(e.reposo[q]));
  const final=i=>calma()?e.quieto(i):estados[i];
  let S={...e.reposo},k=-1,modo='reposo',tarea=null,cuadro=0,pendiente=0,dicha=null,corrido=false;
  // destino: a dónde va lo que movió la persona. Los controles y la lectura lo enseñan desde el primer momento.
  let destino=null,huella=null,brinco=[],fresco=false;
  // inicial: el dibujo es todavía el que vino escrito en la página.
  const visto=tintas.map(()=>null);let leido=null,inicial=true;

  // Puntos que se arrastran y zonas que se pulsan: botones encima del dibujo.
  const agarres=asas.map(h=>{
   const b=document.createElement('button');b.type='button';b.className='asa';b.style.setProperty('--c',`var(--${h.tipo||'N'})`);
   b.setAttribute('aria-label',h.nombre+'. Arrástralo o usa las flechas del teclado');
   paneles[h.panel||0].append(b);
   const [W,H,Y]=panelTam(e,h.panel||0);let tomado=false;
   // Mientras se arrastra, el punto va pegado al dedo. Al soltarlo se acomoda en la rejilla.
   const lleva=ev=>{const r=paneles[h.panel||0].querySelector('.tinta').getBoundingClientRect();explorar(h.pon(S,(ev.clientX-r.left)/r.width*W,Y+(ev.clientY-r.top)/r.height*H),0)};
   b.addEventListener('pointerdown',ev=>{if(ev.button)return;tomado=true;b.setPointerCapture?.(ev.pointerId);b.classList.add('tomada');lleva(ev);ev.preventDefault();b.focus({preventScroll:true})});
   b.addEventListener('pointermove',ev=>{if(tomado)lleva(ev)});
   for(const t of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(t,()=>{if(!tomado)return;tomado=false;b.classList.remove('tomada');explorar(ajusta(toma(S,barras.map(q=>q.p.clave))))});
   b.addEventListener('keydown',ev=>{
    const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[ev.key];
    if(!d||ev.ctrlKey||ev.metaKey||ev.altKey)return;
    ev.preventDefault();ev.stopPropagation();explorar(ajusta(h.tecla({...S,...destino},...d)));
   });
   return {h,b};
  });
  const puestas=(zonas?zonas(S):[]).map((z,i)=>{
   const b=document.createElement('button');b.type='button';b.className='zona'+(z.w?' recta':'');
   b.addEventListener('click',()=>{const q=zonas({...S,...destino})[i];if(q.parche)explorar(q.parche,q.ms??480)});
   paneles[z.panel||0].append(b);return b;
  });
  const ajusta=p=>{const s={...p};for(const {p:q} of barras)if(q.clave in s)s[q.clave]=valorEn(q,indiceDe(q,s[q.clave]));return s};

  // Disuelve lo que está a la vista sobre lo que se va a pintar. Cada foto queda debajo de las anteriores,
  // así dos fundidos seguidos no brincan. Ir más rápido no los acorta: un fundido corto se ve como un parpadeo.
  const calmado=ms=>ms/Math.min(1,ritmo);
  function funde(ms=FUNDE,cuales=null){
   if(fresco||calma())return;fresco=true;
   for(const x of paneles){const v=x.querySelectorAll('.foto');if(v.length>3)v[v.length-1].remove()}
   for(const [i,x] of tintas.entries()){
    if(x.classList.contains('libre')||!x.firstElementChild||cuales&&!cuales.includes(i))continue;
    const f=document.createElement('div');f.className='foto';f.setAttribute('aria-hidden','true');
    f.append(x.firstElementChild.cloneNode(true));x.after(f);
    f.animate([{opacity:1},{opacity:0}],{duration:calmado(ms),easing:'ease-in-out',fill:'forwards'}).finished.then(()=>f.remove(),()=>f.remove());
   }
  }
  // Una opción distinta cambia letreros y colores de golpe. Se nota aquí y se disuelve. Las escenas con fluida:true
  // no lo necesitan, porque pasan de una opción a la otra poco a poco. Una escena puede avisar de otros cambios de
  // golpe con salto: da una clave por panel, y el panel cuya clave cambia también se disuelve.
  const lugares=()=>vectores.map(q=>{const w=S[q],i=cual(w);return w[i]>.02?i:-1}),salto=()=>e.salto?e.salto(S):[];
  const relee=()=>{const l=e.lee({...S,...destino});if(l!==leido){leido=l;lee.innerHTML=l}};
  function pinta(listo=false){
   const h=lugares(),j=salto();
   if(!listo){
    if(huella){if(!e.fluida&&h.some((x,i)=>x!==huella[i]&&x>=0&&huella[i]>=0))funde(240);else{const q=j.map((x,i)=>x!==brinco[i]?i:-1).filter(i=>i>=0);if(q.length)funde(220,q)}}
    const a=e.dibuja(S),escrito=inicial?e.dibuja(e.reposo):[];inicial=false;
    tintas.forEach((x,i)=>{
     if(a[i]===visto[i])return;visto[i]=a[i];
     // En las ventanas de código solo cambian las clases, para que el encendido sea gradual.
     if(x.classList.contains('libre')){molde.innerHTML=a[i];if(retoca(x,molde.content))return;x.innerHTML=a[i];return}
     cose(x,a[i],escrito[i]);
    });
    // Durante la explicación la lectura está oculta: no se toca hasta que haga falta.
    if(modo!=='guion')relee();
   }
   huella=h;brinco=j;fresco=false;
   for(const b of barras){
    const v=destino&&b.p.clave in destino?destino[b.p.clave]:S[b.p.clave],x=(v-b.p.min)/b.p.paso,i=indiceDe(b.p,v);
    if(b.visto!==x){
     // Durante la explicación el control se desliza en lugar de brincar de un número al siguiente.
     const suelto=Math.abs(x-i)>1e-6;b.visto=x;
     b.caja.step=suelto?'any':'1';if(Number(b.caja.value)!==(suelto?x:i))b.caja.value=String(suelto?x:i);
     b.caja.style.setProperty('--lleno',100*entre(x/b.p.cuenta)+'%');
     const t=b.p.ver(valorEn(b.p,i));if(b.sale.value!==t){b.sale.value=t;b.caja.setAttribute('aria-valuetext',t)}
    }
   }
   for(const q of eligen){const i=elegida(destino&&q.p.clave in destino?destino[q.p.clave]:S[q.p.clave]);if(q.visto!==i){q.visto=i;q.botones.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))}}
   for(const {h,b} of agarres){
    const p=h.donde(S),[W,H,Y]=panelTam(e,h.panel||0);b.hidden=!p;
    if(p){b.style.left=p[0]/W*100+'%';b.style.top=(p[1]-Y)/H*100+'%'}
   }
   if(zonas)zonas({...S,...destino}).forEach((z,i)=>{
    const b=puestas[i],[W,H,Y]=panelTam(e,z.panel||0),t=b.style;
    b.hidden=!!z.oculta;t.left=z.x/W*100+'%';t.top=(z.y-Y)/H*100+'%';
    if(z.w){t.width=z.w/W*100+'%';t.height=z.h/H*100+'%'}else t.width=2*z.r/W*100+'%';
    if(b.getAttribute('aria-label')!==z.nombre)b.setAttribute('aria-label',z.nombre);
    if('puesta' in z){const v=String(Boolean(z.puesta));if(b.getAttribute('aria-pressed')!==v)b.setAttribute('aria-pressed',v)}
   });
  }

  // Una tarea es una lista de tramos con duración. Solo hay una a la vez.
  function late(ahora){
   cuadro=0;if(!tarea)return;
   tarea.t+=Math.min(60,ahora-(tarea.ult??ahora));tarea.ult=ahora;
   while(tarea){
    const p=tarea.lista[tarea.i],dura=typeof p.ms==='function'?p.ms():p.ms;
    // Si cambió la velocidad a la mitad, se conserva la fracción que ya se había andado.
    if(p.duraba&&p.duraba!==dura)tarea.t*=dura/p.duraba;p.duraba=dura;
    if(p.aguarda&&p.aguarda())tarea.t=Math.min(tarea.t,dura-1);
    const u=dura<=0?1:entre(tarea.t/dura);
    p.paso?.(u);
    if(u<1)break;
    tarea.t-=Math.max(0,dura);tarea.i++;
    if(tarea.i>=tarea.lista.length){const f=tarea.fin;tarea=null;f?.();break}
   }
   if(tarea&&!cuadro)cuadro=requestAnimationFrame(late);
  }
  const corre=(lista,fin)=>{cancelAnimationFrame(cuadro);tarea={lista,i:0,t:0,fin};cuadro=requestAnimationFrame(late)};
  // Detiene lo que esté corriendo. Lo que la persona ya había pedido se da por hecho.
  function alto(){
   cancelAnimationFrame(cuadro);cuadro=0;tarea=null;lanza?.classList.remove('activo');
   if(destino){S={...S,...destino};destino=null}
  }
  function hacia(fin,claves,ms,curva=suave){
   let de=null;
   return {ms:calma()?0:ms,paso(u){de??=toma(S,claves);const v=curva(u),s={};for(const q of claves)s[q]=mezclar(de[q],fin[q],v);S={...S,...s};pinta()}};
  }
  const difieren=(fin,claves=Object.keys(fin))=>claves.filter(q=>!igual(S[q],fin[q]));
  // Pasa a otro momento de la figura con un fundido. Devuelve la pausa que conviene antes de seguir.
  function corta(fin){
   const falta=difieren(fin);if(!falta.length)return [];
   funde();S={...S,...toma(fin,falta)};pinta();
   return [{ms:()=>calma()?0:calmado(FUNDE*.55)}];
  }

  function muestra(i){
   dicho.forEach((x,j)=>x.classList.toggle('activo',j===i+1));
   marcas.forEach((x,j)=>{x.classList.toggle('hecho',j<i);if(j!==i)x.style.setProperty('--u',0);if(j===i)x.setAttribute('aria-current','step');else x.removeAttribute('aria-current')});
   antes.setAttribute('aria-disabled',String(i<=0));despues.setAttribute('aria-disabled',String(i===n-1));
  }
  const llena=(i,u)=>marcas[i].style.setProperty('--u',u);
  function luz(estado){
   boton.classList.toggle('fin',estado==='fin');boton.classList.toggle('tocando',estado==='si');lab.classList.toggle('andando',estado==='si');
   boton.setAttribute('aria-label',estado==='si'?'Pausar la explicación':estado==='fin'?'Repetir la explicación':'Reproducir la explicación');
  }
  function entra(i,solo){
   reclama();alto();modo='guion';k=i;lab.classList.add('en-guion');lab.classList.remove('libre');
   lee.setAttribute('aria-live','off');muestra(i);luz(solo?'si':'no');
   const b=pasos[i],li=dicho[i+1],letras=li.textContent.length,dura=habla?1000*(li.dataset.dura||0):0;corrido=solo;
   // Con narración, el movimiento se estira hasta donde alcanza la frase y el paso termina cuando la voz termina.
   const voz=()=>dura/narra.paso(),ms=()=>{const m=calma()?0:b.ms/ritmo;return dura?Math.min(m*1.9,Math.max(m,voz()*.6)):m};
   const pausa=()=>dura?Math.max(0,voz()-ms())+500/ritmo:reposa(letras,ms(),ritmo),lista=corta(e.en(i,0)),aguarda=()=>habla&&narra.hablando();
   // Se habla desde el propio toque, porque los teléfonos no dejan empezar el sonido después.
   dicha=null;if(habla){narra.di(nombre+'-'+(i+1),li.dataset.voz);if(i<n-1)narra.prepara(nombre+'-'+(i+2))}else narra.calla();
   lista.push({ms,paso(u){S={...(u<1?e.en(i,u):final(i))};pinta();llena(i,solo?u*ms()/(ms()+pausa()):u)}});
   if(solo)lista.push({ms:pausa,aguarda,paso:u=>llena(i,(ms()+u*pausa())/(ms()+pausa()))});
   else if(habla)lista.push({ms:300,aguarda}); // La figura sigue activa mientras se le oye, y se calla si se sale de la pantalla.
   corre(lista,()=>{llena(i,1);if(solo&&i<n-1)entra(i+1,true);else{luz(i===n-1?'fin':'no');acaba()}});
  }
  const repite=()=>{if(modo==='guion'&&k>=0)entra(k,corrido)};
  function pausa(){if(!tarea||tarea.quieta)return false;dicha=narra.pausa()||dicha;tarea.quieta=true;cancelAnimationFrame(cuadro);cuadro=0;luz('no');return true}
  function sigue(){if(!tarea?.quieta)return;const m=dicha;reclama();dicha=null;tarea.quieta=false;tarea.ult=undefined;if(modo==='guion'){luz('si');if(habla)narra.sigue(m)}cuadro=requestAnimationFrame(late)}
  function alterna(){
   if(modo==='guion'&&tarea){if(tarea.quieta)sigue();else pausa();return}
   entra(modo==='guion'&&k<n-1?k+1:modo==='libre'&&k>0&&k<n-1?k:0,true);
  }
  // Avanzar durante un movimiento lo completa. Otra pulsación pasa al paso siguiente.
  function paso(d){
   if(modo==='libre'){entra(Math.max(k,0),false);return}
   if(d>0&&k>=0&&tarea&&difieren(final(k)).length){
    const f=()=>{luz(k===n-1?'fin':'no');acaba()};
    alto();corta(final(k));llena(k,1);luz('no');
    if(habla&&narra.hablando())corre([{ms:300,aguarda:()=>narra.hablando()}],f);else f();return;
   }
   const a=k+d;if(a>=0&&a<n)entra(a,false);
  }
  function suelta(){
   reclama();narra.calla();dicha=null;
   if(modo==='libre')return;
   modo='libre';lab.classList.add('libre');lab.classList.remove('en-guion');lee.setAttribute('aria-live','polite');luz('no');
   if(k>=0)llena(k,1);
  }
  const acaba=()=>{if(activo===yo)activo=null};
  // Si alguien interrumpe un paso a la mitad, los controles que iban en camino se acomodan en el lugar más cercano.
  function asienta(){
   const s={};
   for(const {p:q} of barras){const v=valorEn(q,indiceDe(q,S[q.clave]));if(v!==S[q.clave])s[q.clave]=v}
   for(const q of [...eligen.map(x=>x.p.clave),...e.sueltos])if(Array.isArray(S[q])){const w=S[q],i=cual(w),z=uno(w[i]>.3?i:-1,w.length);if(!igual(w,z))s[q]=z}
   return s;
  }
  // Lo que cambió la persona se sigue con el dibujo. Lo que aún no se había mostrado aparece con un fundido.
  function explorar(parche,ms=MANO,luego=acaba){
   suelta();alto();clearTimeout(pendiente);pendiente=setTimeout(juzga,ms+460);
   parche={...asienta(),...parche};
   corta(toma(vista,Object.keys(vista).filter(q=>!(q in parche))));
   if(!ms||calma()){S={...S,...parche};pinta();luego();return}
   destino=parche;
   corre([hacia(parche,Object.keys(parche),ms,sale)],()=>{destino=null;pinta();luego()});
   pinta();
  }
  // Al soltar un control, la vuelta empieza cuando el dibujo ya alcanzó a la mano.
  function alSoltar(f){if(tarea&&destino)tarea.fin=()=>{destino=null;pinta();f()};else f()}
  function juzga(){if(modo!=='libre'||reto.classList.contains('logrado')||!meta({...S,...destino}))return;logra();almacen.reto(nombre)}
  function logra(){reto.classList.add('logrado');reto.querySelector('.logro').hidden=false}
  // El botón de la figura: todo desde el principio. Con un parche, primero se acomoda lo que se eligió.
  function lanzar(parche){
   suelta();alto();
   parche={...asienta(),...parche};if(!Object.keys(parche).length)parche=null;
   const {clave,ms,de=0,hasta=1}=accion,lista=corta({...vista,[clave]:de});
   if(parche&&!calma()){destino=parche;pinta();lista.push(hacia(parche,Object.keys(parche),460,sale))}else if(parche)S={...S,...parche};
   lista.push({ms:calma()?0:()=>ms/ritmo,paso(u){if(destino){destino=null}S={...S,[clave]:de+(hasta-de)*u};pinta()}});
   lanza.classList.add('activo');corre(lista,()=>{lanza.classList.remove('activo');acaba();juzga()});
  }
  function reinicia(){suelta();alto();funde();S={...e.reposo};k=-1;modo='reposo';lab.classList.remove('libre','en-guion');muestra(-1);marcas.forEach(x=>x.style.setProperty('--u',0));luz('no');acaba();pinta()}
  function reclama(){if(activo&&activo!==yo)activo.pausa();dormido=null;alEmpezar();activo=yo}
  // En papel no hay ▶: la figura que nadie ha tocado se imprime con su cuadro más completo.
  function imprime(si){if(modo==='reposo'&&k<0){S={...(si?e.base:e.reposo)};fresco=true;pinta()}if(si)relee()}

  boton.addEventListener('click',alterna);
  antes.addEventListener('click',()=>paso(-1));despues.addEventListener('click',()=>paso(1));
  marcas.forEach((x,i)=>{
   x.addEventListener('click',()=>entra(i,false));
   x.addEventListener('keydown',ev=>{
    if(ev.ctrlKey||ev.metaKey||ev.altKey)return;
    const a={ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:n-1}[ev.key];
    if(typeof a==='number'&&a>=0&&a<n){ev.preventDefault();ev.stopPropagation();entra(a,false);marcas[a].focus({preventScroll:true})}
   });
  });
  // sola: con true, la animación del botón se repite completa al cambiar un control.
  const vuelve=clave=>accion?.sola&&!calma()&&(!accion.con||accion.con.includes(clave));
  for(const b of barras){
   const {clave}=b.p,entera=()=>{b.caja.step='1'};
   b.caja.addEventListener('pointerdown',entera);b.caja.addEventListener('keydown',entera);
   b.caja.addEventListener('input',()=>{b.visto=null;explorar({[clave]:valorEn(b.p,Math.round(Number(b.caja.value)))})});
   b.caja.addEventListener('change',()=>{if(vuelve(clave))alSoltar(()=>lanzar())});
  }
  for(const q of eligen)q.botones.forEach((b,i)=>b.addEventListener('click',()=>{
   const parche={[q.p.clave]:uno(i,q.p.opciones.length)};
   if(vuelve(q.p.clave))lanzar(parche);else explorar(parche,620);
  }));
  lanza?.addEventListener('click',()=>lanzar());
  const yo={el,nombre,lab,pausa,sigue,alterna,paso,reinicia,repite,pinta,logra,imprime,colorea(){inicial=false;pinta()},estado:()=>S,explorar};
  muestra(-1);pinta(true);
  return yo;
 }

 // Si la figura sale de la pantalla se detiene, y al volver sigue donde iba.
 const duerme=()=>{const j=activo;if(j?.pausa())dormido=j};
 const despierta=()=>{const j=dormido;dormido=null;j?.sigue()};
 const mira=typeof IntersectionObserver==='function'?new IntersectionObserver(es=>{
  if(!visor.open)for(const x of es){if(!x.isIntersecting&&activo?.el===x.target)duerme();else if(x.isIntersecting&&dormido?.el===x.target)despierta()}
 }):null;
 const acerca=typeof IntersectionObserver==='function'?new IntersectionObserver(es=>{for(const x of es)jugadores.find(j=>j.el===x.target).lab.classList.toggle('cerca',x.isIntersecting)},{rootMargin:'60% 0px'}):null;
 for(const el of document.querySelectorAll('[data-lab]')){
  if(!catalogo[el.dataset.lab])continue;
  const j=jugador(el);jugadores.push(j);mira?.observe(el);acerca?.observe(el);
  if(almacen.retos.has(j.nombre))j.logra();
  el.querySelector('.ampliar').addEventListener('click',()=>abrir(j));
 }
 const listas=document.querySelectorAll('.ritmo');
 for(const b of listas)b.addEventListener('change',()=>{ritmo=Number(b.value);narra.ritmo(ritmo);for(const x of listas)x.value=b.value});
 const vozes=document.querySelectorAll('.voz'),muestraVoz=()=>{for(const x of vozes){x.setAttribute('aria-pressed',String(habla));x.title=habla?'Silenciar la narración':'Activar la narración'}};
 for(const b of vozes)b.addEventListener('click',()=>{habla=!habla;almacen.guardaVoz(habla);muestraVoz();if(habla)activo?.repite();else narra.calla()});
 muestraVoz();

 // El visor traslada la figura completa y la devuelve a su lugar.
 function abrir(j){
  if(visor.open)return;
  const vacio=document.createElement('div');vacio.className='vacio';vacio.style.height=j.lab.offsetHeight+'px';
  j.lab.replaceWith(vacio);hueco.replaceChildren(j.lab);
  visor.style.setProperty('--cap',getComputedStyle(j.el).getPropertyValue('--cap'));
  visor.querySelector('h2').textContent=j.el.getAttribute('aria-label');
  visor.querySelector('.visor-numero').textContent='Figura '+j.el.dataset.numero;
  abierto={j,vacio};muestraDialogo(visor);hueco.scrollTop=0;
 }
 function cerrar(){if(!abierto)return;const {j,vacio}=abierto;abierto=null;j.pausa();vacio.replaceWith(j.lab);hueco.replaceChildren()}
 visor.addEventListener('close',cerrar);
 visor.querySelector('.reinicia').addEventListener('click',()=>abierto?.j.reinicia());
 visor.addEventListener('keydown',ev=>{
  if(!abierto||ev.defaultPrevented||ev.ctrlKey||ev.metaKey||ev.altKey||ev.target.matches('input,textarea,a'))return;
  if(ev.key==='ArrowLeft'||ev.key==='ArrowRight'){ev.preventDefault();abierto.j.paso(ev.key==='ArrowLeft'?-1:1)}
  if(ev.key===' '&&!ev.target.matches('button')){ev.preventDefault();abierto.j.alterna()}
 });
 const pausarTodo=()=>{dormido=null;activo?.pausa()};
 document.addEventListener('visibilitychange',()=>{if(document.hidden)duerme();else despierta()});
 window.addEventListener('beforeprint',()=>{pausarTodo();if(visor.open)visor.close();jugadores.forEach(j=>j.imprime(true))});
 window.addEventListener('afterprint',()=>jugadores.forEach(j=>j.imprime(false)));
 quietud?.addEventListener('change',pausarTodo);
 return {pausarTodo,repinta:()=>jugadores.forEach(j=>j.colorea()),jugadores};
}
