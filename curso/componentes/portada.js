// Canicas que bajan por el relieve. Cada una sigue la pendiente con un poco de impulso, hasta que llega a un lago.
import {altura,pendiente,ANCHO,ALTO} from './terreno.js';
const COLORES=['#ffffff','#ffd23d','#ff5fa2','#ff8a3c','#b99bff','#ffffff'];
export function canicas(){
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
