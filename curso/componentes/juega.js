// Juega primero: encontrar el punto más bajo de un terreno cubierto de niebla, sin la pendiente y con ella.
import {C,n2,entre,veces,texto,fuerte,rect,punto,linea,flecha,op,valor,ovalo,fase,cifra} from './dibujo.js';
import {relieve,terreno} from './planos.js';
const W=640,H=420,X0=12,Y0=8;
export const marcoJuego=()=>`<div class="juego" id="juego"><div class="sala" tabindex="0" role="application" aria-label="Terreno con niebla. Mueve la mira con las flechas y mide con Enter."></div><div class="dicho"><h3>Baja a ciegas</h3><div class="elige" role="group" aria-label="Qué dice el aparato"><div><button type="button" data-modo="0" aria-pressed="true">Solo la altura</button><button type="button" data-modo="1" aria-pressed="false">Altura y pendiente</button></div></div><p class="aviso" role="status">Debajo de la niebla hay un terreno. Toca donde quieras para medir su altura. Encuentra el punto más bajo con las menos medidas que puedas.</p><p class="marcador"></p><div class="jugadas"><button type="button" class="boton otro">Otro terreno</button><button type="button" class="linea-boton rinde">Quitar la niebla</button></div></div></div>`;
export function jugar(){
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
