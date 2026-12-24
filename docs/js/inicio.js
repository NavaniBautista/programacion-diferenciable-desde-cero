'use strict';
(()=>{
const m_terreno_js=(()=>{
// El terreno de la portada: una suma de cerros y hondonadas sobre un rectángulo de 20 por 9. Los valores van de −1 a 1.
const ANCHO=20;
const ALTO=9;
//            x     y    alto   sx   sy   giro
const CERROS=[[11.7,2.6,.98,1.35,1.05,.4],[16.6,5.0,1.04,1.25,1.5,-.5],[7.2,6.6,.62,1.6,1.2,.2],[19.6,1.0,.55,1.7,1.4,0],[3.2,2.2,.72,2.0,1.6,.5],[13.6,8.6,.5,1.7,.9,.1],[.4,7.6,.5,1.8,1.6,0],[8.6,.2,.4,1.4,.9,0],
 [14.3,4.4,-.86,1.05,1.15,.3],[9.6,4.6,-.74,1.25,1.0,-.4],[18.4,8.0,-.8,1.3,1.0,.2],[15.4,.7,-.62,1.35,.8,.1],[5.2,4.4,-.52,1.3,1.2,.3],[10.4,8.0,-.62,1.1,.85,0],[1.3,5.0,-.5,1.3,1.2,0],[5.6,.3,-.45,1.2,.9,0]].map(([x,y,h,a,b,g])=>[x,y,h,a,b,Math.cos(g),Math.sin(g)]);
const onda=(x,y)=>.1+.06*Math.sin(1.7*x+.8*Math.sin(1.3*y))+.05*Math.cos(1.9*y-.6*x);
function altura(x,y){
 let z=onda(x,y);
 for(const [cx,cy,h,a,b,c,s] of CERROS){const dx=x-cx,dy=y-cy,u=(c*dx+s*dy)/a,v=(-s*dx+c*dy)/b;z+=h*Math.exp(-.5*(u*u+v*v))}
 return z;
}
// La derivada exacta, escrita a mano con la regla de la cadena. En el capítulo 8 aprenderás a no tener que hacerlo.
function pendiente(x,y){
 const i=1.7*x+.8*Math.sin(1.3*y),j=1.9*y-.6*x;
 let gx=.06*Math.cos(i)*1.7+.05*Math.sin(j)*.6,gy=.06*Math.cos(i)*1.04*Math.cos(1.3*y)-.05*Math.sin(j)*1.9;
 for(const [cx,cy,h,a,b,c,s] of CERROS){const dx=x-cx,dy=y-cy,u=(c*dx+s*dy)/a,v=(-s*dx+c*dy)/b,e=-h*Math.exp(-.5*(u*u+v*v));gx+=e*(u*c/a-v*s/b);gy+=e*(u*s/a+v*c/b)}
 return [gx,gy];
}

return {ANCHO,ALTO,altura,pendiente};
})();
const m_portada_js=(()=>{
// Canicas que bajan por el relieve. Cada una sigue la pendiente con un poco de impulso, hasta que llega a un lago.
const {altura,pendiente,ANCHO,ALTO}=m_terreno_js;
const COLORES=['#ffffff','#ffd23d','#ff5fa2','#ff8a3c','#b99bff','#ffffff'];
function canicas(){
 const caja=document.querySelector('.portada'),lona=caja.querySelector('canvas'),p=lona.getContext('2d'),boton=caja.querySelector('.toca'),dice=caja.querySelector('.lectura span'),carta=caja.querySelector('.cartela');
 const calma=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let W=0,H=0,esc=1,ox=0,oy=0,v=[],ult=0,cuadro=0,anda=!calma,aLaVista=true,siguiente=0,mia=null,k=0;
 // El fondo es una imagen que cubre la portada; aquí se calcula lo mismo para saber dónde está cada punto.
 function mide(){
  const r=caja.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);W=r.width;H=r.height;lona.width=W*d;lona.height=H*d;p.setTransform(d,0,0,d,0,0);
  esc=Math.max(W/ANCHO,H/ALTO);ox=(W-ANCHO*esc)*.72;oy=(H-ALTO*esc)/2;
 }
 const X=x=>ox+x*esc,Y=y=>oy+y*esc;
 function suelta(x,y,propia){
  const c={x,y,vx:0,vy:0,r:propia?9:6.5,color:propia?'#ffffff':COLORES[k++%COLORES.length],rastro:[],t:0,quieta:0,propia};
  v.push(c);if(v.length>16)v.splice(v.findIndex(q=>q!==mia),1);if(propia)mia=c;return c;
 }
 function azar(){
  // Se sueltan en lo alto y fuera de la cartela.
  const q=carta.getBoundingClientRect(),r=caja.getBoundingClientRect();let mejor=null;
  for(let i=0;i<24;i++){
   const px=Math.random()*W,py=Math.random()*H,x=(px-ox)/esc,y=(py-oy)/esc;
   if(px>q.left-r.left-20&&px<q.right-r.left+20&&py>q.top-r.top-20&&py<q.bottom-r.top+20)continue;
   const z=altura(x,y);if(!mejor||z>mejor[2])mejor=[x,y,z];
  }
  if(mejor)suelta(mejor[0],mejor[1],false);
 }
 function mueve(c,h){
  const [gx,gy]=pendiente(c.x,c.y),G=5.2,M=1.35;
  c.vx+=(-G*gx-M*c.vx)*h;c.vy+=(-G*gy-M*c.vy)*h;c.x+=c.vx*h;c.y+=c.vy*h;c.t+=h;
  const a=-ox/esc+.1,b=(W-ox)/esc-.1,d=-oy/esc+.1,e=(H-oy)/esc-.1;
  if(c.x<a||c.x>b){c.x=Math.min(b,Math.max(a,c.x));c.vx*=-.5}if(c.y<d||c.y>e){c.y=Math.min(e,Math.max(d,c.y));c.vy*=-.5}
  c.quieta=Math.hypot(c.vx,c.vy)<.05&&Math.hypot(gx,gy)<.06?c.quieta+h:0;
 }
 function pinta(){
  p.clearRect(0,0,W,H);p.lineCap='round';p.lineJoin='round';
  for(const c of v){
   const o=c.quieta>2.2&&c!==mia?Math.max(0,1-(c.quieta-2.2)/1.2):1,x=X(c.x),y=Y(c.y);
   if(c.rastro.length>1){for(const [g,col,a] of [[c.r*.95,'#14262b',.32],[c.r*.42,c.color,.95]]){p.strokeStyle=col;p.lineWidth=g;p.globalAlpha=a*o;p.beginPath();c.rastro.forEach((q,i)=>i?p.lineTo(X(q[0]),Y(q[1])):p.moveTo(X(q[0]),Y(q[1])));p.lineTo(x,y);p.stroke()}}
   if(c.quieta&&altura(c.x,c.y)<0)for(const f of [0,.5]){const u=(c.quieta*.7+f)%1;p.globalAlpha=(1-u)*.7*o;p.strokeStyle='#ffffff';p.lineWidth=1.6;p.beginPath();p.arc(x,y,c.r+u*20,0,7);p.stroke()}
   p.globalAlpha=o;p.fillStyle='rgba(16,30,34,.35)';p.beginPath();p.ellipse(x+2.5,y+4,c.r,c.r*.8,0,0,7);p.fill();
   p.fillStyle=c.color;p.strokeStyle='#14262b';p.lineWidth=2;p.beginPath();p.arc(x,y,c.r,0,7);p.fill();p.stroke();
   p.globalAlpha=1;
  }
 }
 function lee(){
  if(!mia)return;const g=Math.hypot(...pendiente(mia.x,mia.y)),z=altura(mia.x,mia.y);
  dice.textContent=mia.quieta>.6?`Llegó a un mínimo${z<0?', el fondo de un lago':''}. Ahí la pendiente vale 0.`:`Altura ${z.toFixed(2).replace('-','−')}, pendiente ${g.toFixed(2)}.`;
 }
 let aviso=0;
 function late(t){
  cuadro=0;const h=Math.min(.05,(t-(ult||t))/1000);ult=t;
  if(anda){siguiente-=h;if(siguiente<=0){azar();siguiente=1.5+Math.random()*1.4}}
  for(const c of v){for(let i=0;i<4;i++)mueve(c,h/4*1.25);if(!c.quieta){const q=c.rastro.at(-1);if(!q||Math.hypot(q[0]-c.x,q[1]-c.y)>.045)c.rastro.push([c.x,c.y]);if(c.rastro.length>900)c.rastro.shift()}}
  v=v.filter(c=>c===mia||c.quieta<3.4);
  pinta();if(t-aviso>130){aviso=t;lee()}
  if(aLaVista&&!document.hidden&&(anda||v.some(c=>c.quieta<2.6)))cuadro=requestAnimationFrame(late);
 }
 const despierta=()=>{if(!cuadro){ult=0;cuadro=requestAnimationFrame(late)}};
 boton.addEventListener('click',()=>{anda=!anda;boton.classList.toggle('tocando',anda);boton.setAttribute('aria-label',anda?'Detener las canicas':'Soltar canicas');if(anda)despierta()});
 caja.addEventListener('click',e=>{
  if(e.target.closest('.cartela,.lectura'))return;const r=caja.getBoundingClientRect();
  const c=suelta((e.clientX-r.left-ox)/esc,(e.clientY-r.top-oy)/esc,true);
  if(calma){for(let i=0;i<4000&&c.quieta<1;i++){mueve(c,.012);if(i%4===0)c.rastro.push([c.x,c.y])}pinta();lee()}else despierta();
 });
 mide();boton.classList.toggle('tocando',anda);
 if('ResizeObserver' in window)new ResizeObserver(()=>{mide();pinta()}).observe(caja);
 if('IntersectionObserver' in window)new IntersectionObserver(([x])=>{aLaVista=x.isIntersecting;if(aLaVista)despierta()}).observe(caja);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&aLaVista)despierta()});
 if(anda){for(let i=0;i<3;i++)azar();for(const c of v)for(let i=0;i<60;i++){mueve(c,.02);c.rastro.push([c.x,c.y])}despierta()}
 return {repinta:pinta};
}

return {canicas};
})();
const m_juega_js=(()=>{
// Juega primero: encontrar el punto más bajo de un terreno cubierto de niebla, sin la pendiente y con ella.
const {C,n2,entre,veces,texto,fuerte,rect,punto,linea,flecha,op,valor,ovalo,fase,cifra}=CURSO.m_dibujo_js;
const {relieve,terreno}=CURSO.m_planos_js;
const W=640,H=420,X0=12,Y0=8;
const marcoJuego=()=>`<div class="juego" id="juego"><div class="sala" tabindex="0" role="application" aria-label="Terreno con niebla. Mueve la mira con las flechas y mide con Enter."></div><div class="dicho"><h3>Baja a ciegas</h3><div class="elige" role="group" aria-label="Qué dice el aparato"><div><button type="button" data-modo="0" aria-pressed="true">Solo la altura</button><button type="button" data-modo="1" aria-pressed="false">Altura y pendiente</button></div></div><p class="aviso" role="status">Debajo de la niebla hay un terreno. Toca donde quieras para medir su altura. Encuentra el punto más bajo con las menos medidas que puedas.</p><p class="marcador"></p><div class="jugadas"><button type="button" class="boton otro">Otro terreno</button><button type="button" class="linea-boton rinde">Quitar la niebla</button></div></div></div>`;
function jugar(){
 const caja=document.getElementById('juego');if(!caja)return {repinta(){}};
 const sala=caja.querySelector('.sala'),aviso=caja.querySelector('.aviso'),marcador=caja.querySelector('.marcador'),modos=[...caja.querySelectorAll('[data-modo]')];
 let modo=0,n=0,t,medidas=[],listo=false,mira=null,mejores=[null,null],velo=0,cuadro=0;
 const azar=(a,b)=>a+(b-a)*Math.random();
 function nuevo(){
  const a=azar(2.2,9.8),b=azar(1.8,6.2),g=azar(-.8,.8),c=Math.cos(g),s=Math.sin(g),p=azar(.55,.8),q=azar(1.2,1.7);
  // Dos cerros estorban, pero solo hay un lugar más bajo que todos.
  const cerros=veces(3,()=>{let x,y;do{x=azar(0,12);y=azar(0,8)}while(Math.hypot(x-a,y-b)<2.6);return [x,y,azar(9,17),azar(1,1.7)]});
  const f=(x,y)=>{const dx=x-a,dy=y-b,u=c*dx+s*dy,v=-s*dx+c*dy;return 100*(1-Math.exp(-(p*u*u+q*v*v)/16))*.86+cerros.reduce((z,[i,j,h,w])=>z+h*Math.exp(-((x-i)**2+(y-j)**2)/(2*w*w)),0)};
  // El mínimo exacto se busca bajando desde el fondo del valle.
  let x=a,y=b;for(let k=0;k<400;k++){const e=1e-4;x-=.02*(f(x+e,y)-f(x-e,y))/(2*e);y-=.02*(f(x,y+e)-f(x,y-e))/(2*e)}
  t={f,x,y,min:f(x,y),c:relieve('juego'+ ++n,f,{x:[0,X0],y:[0,Y0],en:[0,0,W,H],n:72})};
 }
 const nivel=z=>Math.round(z-t.min);
 function pinta(){
  const c=t.c;let s='';
  if(velo>0)s+=terreno(c,veces(11,i=>t.min+3+i*9.5),{bajo:C.Xs,alto:C.Ps});
  if(velo<1)s+=op(1-velo,rect(0,0,W,H,C.niebla)+veces(9,i=>ovalo(40+i*72,60+(i*137)%340,120,46,C.lamina,'none')).join('')+veces(9,i=>ovalo(80+(i*193)%600,30+(i*89)%400,90,30,C.Ns,'none',0,'opacity=".7"')).join(''));
  if(medidas.length>1)s+=op(.5,linea(medidas.map(m=>[c.X(m.x),c.Y(m.y)]),C.suave,1.6,'none','stroke-dasharray="4 5"'));
  medidas.forEach((m,i)=>{
   const x=c.X(m.x),y=c.Y(m.y),ultima=i===medidas.length-1;
   if(m.modo){const k=entre(m.d*2.3,0,110)/(m.d||1);s+=flecha(x,y,x-m.gx*k,y+m.gy*k,C.T,ultima?4:2.6)}
   s+=punto(x,y,ultima?7:5,m.z<=2?C.S:C.X,C.papel,2)+valor(entre(x,24,W-24),y<34?y+25:y-20,String(m.z),m.z<=2?'S':'X',{t:ultima?18:15,o:ultima?1:.8});
  });
  if(velo>0)s+=op(velo,punto(c.X(t.x),c.Y(t.y),10,'none',C.S,3)+punto(c.X(t.x),c.Y(t.y),3.4,C.S));
  if(mira&&!listo)s+=linea([[c.X(mira[0])-13,c.Y(mira[1])],[c.X(mira[0])+13,c.Y(mira[1])]],C.tinta,2)+linea([[c.X(mira[0]),c.Y(mira[1])-13],[c.X(mira[0]),c.Y(mira[1])+13]],C.tinta,2);
  sala.innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Terreno del juego, con ${medidas.length} medidas">${s}${rect(1,1,W-2,H-2,'none',C.raya,2,10)}</svg>`;
 }
 const cuenta=()=>{marcador.innerHTML=mejores.some(x=>x!==null)?`Tu mejor marca: ${mejores[0]===null?'—':mejores[0]} sin la pendiente y ${mejores[1]===null?'—':mejores[1]} con ella.`:''};
 function destapa(){
  listo=true;const t0=performance.now(),dura=matchMedia('(prefers-reduced-motion: reduce)').matches?1:900;
  const va=a=>{velo=fase((a-t0)/dura,0,1);pinta();if(velo<1)cuadro=requestAnimationFrame(va)};cancelAnimationFrame(cuadro);cuadro=requestAnimationFrame(va);
 }
 function mide(x,y){
  if(listo)return;x=entre(x,.05,X0-.05);y=entre(y,.05,Y0-.05);
  const e=1e-4,gx=(t.f(x+e,y)-t.f(x-e,y))/(2*e),gy=(t.f(x,y+e)-t.f(x,y-e))/(2*e),z=nivel(t.f(x,y)),k=medidas.length+1;
  medidas.push({x,y,z,gx,gy,d:Math.hypot(gx,gy),modo});
  if(z<=2){
   mejores[modo]=Math.min(mejores[modo]??1e9,k);aviso.innerHTML=`<strong>Lo encontraste en ${k} ${k===1?'medida':'medidas'}.</strong> ${modo?'La flecha dice hacia dónde baja el terreno y qué tan empinado está. Esa flecha sale de la derivada.':mejores[1]===null?'Ahora prueba con otro terreno y con la pendiente.':'Compara tus dos marcas.'}`;cuenta();destapa();
  }else aviso.textContent=modo?`Medida ${k}: altura ${z}. La flecha apunta hacia donde baja más rápido. Mientras más larga, más empinado.`:k<3?`Medida ${k}: altura ${z}. Aquí no sabes hacia dónde baja. Solo puedes comparar.`:`Medida ${k}: altura ${z}. La más baja hasta ahora es ${Math.min(...medidas.map(m=>m.z))}.`;
  pinta();
 }
 const empieza=()=>{cancelAnimationFrame(cuadro);nuevo();medidas=[];listo=false;velo=0;mira=null;aviso.textContent=modo?'Ahora cada medida trae una flecha: hacia dónde baja el terreno y qué tan empinado está.':'Debajo de la niebla hay un terreno. Toca donde quieras para medir su altura. Encuentra el punto más bajo con las menos medidas que puedas.';pinta()};
 sala.addEventListener('click',e=>{const r=sala.querySelector('svg').getBoundingClientRect();mira=null;mide(...t.c.de((e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H))});
 sala.addEventListener('keydown',e=>{
  const d={ArrowLeft:[-.3,0],ArrowRight:[.3,0],ArrowUp:[0,.3],ArrowDown:[0,-.3]}[e.key];
  if(d){e.preventDefault();mira=mira||[X0/2,Y0/2];mira=[entre(mira[0]+d[0],.1,X0-.1),entre(mira[1]+d[1],.1,Y0-.1)];pinta()}
  if((e.key==='Enter'||e.key===' ')&&mira){e.preventDefault();mide(...mira)}
 });
 modos.forEach((b,i)=>b.addEventListener('click',()=>{modo=i;modos.forEach((x,j)=>x.setAttribute('aria-pressed',String(i===j)));empieza()}));
 caja.querySelector('.otro').addEventListener('click',empieza);
 caja.querySelector('.rinde').addEventListener('click',()=>{if(!listo){aviso.textContent=`El punto más bajo estaba en el círculo verde. Llevabas ${medidas.length} ${medidas.length===1?'medida':'medidas'}.`;destapa()}});
 empieza();cuenta();
 return {repinta:pinta};
}

return {marcoJuego,jugar};
})();
const m_mapa_js=(()=>{
// El mapa del curso es una gráfica de cómputo: cada lección depende de otras. Al escoger un destino se recorre hacia
// atrás, como en el modo hacia atrás de la diferenciación automática, y se enciende solo lo que hace falta.
const {paisaje}=CURSO.m_paisajes_js;
const RUTAS=[
 {id:'autodiff',nombre:'Diferenciación automática',texto:'Lo justo para entender y programar tu propia biblioteca de derivadas.',paradas:['derivada','gradiente','jacobiana','jvp-vjp','cadena','graficas','modo-adelante','modo-atras','costo','retropropagacion','grafica-atras','biblioteca','recordar']},
 {id:'redes',nombre:'Redes y transformers',texto:'De la capa más simple a la atención, y cómo se entrena todo eso.',paradas:['perillas','gradiente','predecir','graficas','capas','softargmax','normalizar','recurrentes','atencion','posicion','transformer','modo-atras','retropropagacion','descenso','impulso','estocastico']},
 {id:'azar',nombre:'Gradientes con azar',texto:'Cómo se deriva un promedio, una muestra o un programa que tira dados.',paradas:['verosimilitud','predecir','exponencial','bajo-integral','puntaje','trayectoria','empujar','estocasticas','caja-negra','gumbel','gumbel-softargmax']},
 {id:'suave',nombre:'Suavizar lo que no se deriva',texto:'Si, si no, máximos, ordenamientos y ciclos, convertidos en funciones con gradiente útil.',paradas:['esquinas','softargmax','comparar','iguales','logica','si-no','ramas','for','while','listas','diccionarios','moreau','legendre','dual','entropias','maximos','argmax','convolucion','gumbel']},
 {id:'optimizacion',nombre:'Optimización',texto:'Con el gradiente, con la curvatura y con la pareja dual del problema.',paradas:['gradiente','hessiana','moreau','legendre','oraculos','clases','garantias','descenso','impulso','estocastico','proyectar','proximal','newton','metodo-gn','natural','bfgs','normas','fenchel','bregman','fenchel-young']}
];
function mapa(){
 const el=document.getElementById('mapa'),plano=el.querySelector('.plano'),nota=el.querySelector('.mapa-nota'),base=nota.textContent,destino=document.getElementById('destino');
 const paradas=[...plano.querySelectorAll('[data-req]')],de=new Map(paradas.map(p=>[p.dataset.leccion,p])),botones=[...el.querySelectorAll('[data-ruta]')];
 let relojes=[];
 const limpia=()=>{relojes.forEach(clearTimeout);relojes=[];plano.classList.remove('con-ruta');for(const p of paradas)p.classList.remove('en-ruta','meta')};
 // Todo lo que hace falta para llegar, con la distancia más larga hasta el destino: así nadie se enciende antes que lo que depende de él.
 function atras(fin){
  const d=new Map([[fin,0]]),pila=[fin];
  while(pila.length){const x=pila.pop();for(const r of de.get(x).dataset.req.split(' ').filter(Boolean))if((d.get(r)??-1)<d.get(x)+1){d.set(r,d.get(x)+1);pila.push(r)}}
  return d;
 }
 const dice=(texto,ids)=>{
  const orden=paradas.filter(p=>ids.has(p.dataset.leccion)),p=orden.find(x=>!x.classList.contains('resuelto'))||orden[0];
  nota.textContent=texto+' ';const a=document.createElement('a');a.href=p.getAttribute('href');a.textContent='Empieza en '+p.getAttribute('aria-label');nota.append(a);
 };
 for(const b of botones)b.addEventListener('click',()=>{
  const ya=b.getAttribute('aria-pressed')==='true',r=RUTAS.find(x=>x.id===b.dataset.ruta);
  limpia();destino.value='';botones.forEach(x=>x.setAttribute('aria-pressed',String(!ya&&x===b)));
  if(ya){nota.textContent=base;return}
  plano.classList.add('con-ruta');const ids=new Set(r.paradas);for(const p of paradas)p.classList.toggle('en-ruta',ids.has(p.dataset.leccion));
  dice(`${r.texto} Son ${ids.size} lecciones.`,ids);
 });
 destino.addEventListener('change',()=>{
  limpia();botones.forEach(x=>x.setAttribute('aria-pressed','false'));if(!destino.value){nota.textContent=base;return}
  const d=atras(destino.value),quieto=matchMedia('(prefers-reduced-motion: reduce)').matches;
  plano.classList.add('con-ruta');de.get(destino.value).classList.add('meta');
  for(const [x,k] of d)relojes.push(setTimeout(()=>de.get(x).classList.add('en-ruta'),quieto?0:k*170));
  const n=d.size-1;dice(n?`Para llegar ahí necesitas ${n===1?'una lección':n+' lecciones'} antes.`:'Esa lección no necesita ninguna otra antes.',new Set(d.keys()));
 });
 return {avanza(){},repinta(){for(const a of plano.querySelectorAll('[data-paisaje]'))a.innerHTML=paisaje(Number(a.dataset.paisaje),a.dataset.color,{lado:88,niveles:7,id:'m'})}};
}

return {RUTAS,mapa};
})();
const m_inicio_js=(()=>{
// La portada: canicas en el relieve, el juego del principio y el mapa.
const {enciende}=CURSO.m_curso_js;
const {canicas}=m_portada_js;
const {jugar}=m_juega_js;
const {mapa}=m_mapa_js;
const relieve=canicas(),juego=jugar(),plano=mapa();
enciende({},{alPintar(){juego.repinta();plano.repinta();relieve.repinta()},alAvanzar:plano.avanza});

return {};
})();
})();
