// Planos, curvas de nivel, matrices, barras y gráficas de cómputo. Es la caja de herramientas de las figuras.
import {C,n2,entre,mezcla,veces,junta,cifra,texto,fuerte,mat,rect,punto,linea,trazo,raya,op,flecha,corriente,xml} from './dibujo.js';

// ---------- Un plano con ejes ----------
//   const p=plano({x:[-2,2],y:[0,4],en:[60,20,500,280]});
//   p.X(v), p.Y(v) pasan de números a lugares; p.arte son los ejes; p.curva(f,C.X) traza una función.
export function plano({x=[0,1],y=[0,1],en=[56,24,520,280],xs=[],ys=[],nx='',ny='',fx=cifra,fy=cifra,rejilla=true,cruz=false,t=15}={}){
 const [l,u,w,h]=en,r=l+w,b=u+h,[x0,x1]=x,[y0,y1]=y,X=v=>l+(v-x0)*w/(x1-x0),Y=v=>b-(v-y0)*h/(y1-y0);
 let a='';
 for(const k of ys)a+=(rejilla?linea([[l,Y(k)],[r,Y(k)]],C.linea,1):'')+texto(l-9,Y(k)+5,fy(k),C.suave,t,'end');
 for(const k of xs)a+=(rejilla?linea([[X(k),u],[X(k),b]],C.linea,1):'')+texto(X(k),b+20,fx(k),C.suave,t);
 // Con cruz, los ejes pasan por el cero. Sin ella, van en la orilla.
 const ex=cruz?Y(entre(0,y0,y1)):b,ey=cruz?X(entre(0,x0,x1)):l;
 a+=linea([[l,ex],[r,ex]],C.raya,1.4)+linea([[ey,u],[ey,b]],C.raya,1.4);
 if(nx)a+=typeof nx==='string'?texto((l+r)/2,b+(xs.length?42:24),nx,C.grafito,15):nx;
 if(ny)a+=texto(l,u-9,ny,C.grafito,15,'start');
 // Corta una quebrada en la orilla del plano, para que nada se salga.
 const dentro=q=>q[1]>=u-.5&&q[1]<=b+.5,borde=(p,q)=>{const k=(q[1]<u?u:b),f=(k-p[1])/((q[1]-p[1])||1e-9);return [mezcla(p[0],q[0],f),k]};
 const recorta=ps=>{
  const v=[];let va=null;
  for(const [i,q] of ps.entries()){
   const p=ps[i-1],d=Number.isFinite(q[1])&&dentro(q);
   if(d){if(!va){va=p&&Number.isFinite(p[1])&&!dentro(p)?[borde(q,p)]:[];v.push(va)}va.push(q)}
   else{if(va&&Number.isFinite(q[1]))va.push(borde(p,q));va=null}
  }
  return v.filter(s=>s.length>1);
 };
 const muestra=(f,{de=x0,a:A=x1,n=120}={})=>veces(n+1,i=>{const v=de+(A-de)*i/n;return [X(v),Y(f(v))]});
 return {X,Y,l,u,r,b,arte:a,
  de:(px,py)=>[x0+(px-l)*(x1-x0)/w,y0+(b-py)*(y1-y0)/h],
  curva:(f,color=C.X,g=3,o={})=>recorta(muestra(f,o)).map(s=>linea(s,color,g,'none',o.guion?`stroke-dasharray="${o.guion}"`:'')).join(''),
  quebrada:(ps,color=C.X,g=3,extra='')=>recorta(ps.map(p=>[X(p[0]),Y(p[1])])).map(s=>linea(s,color,g,'none',extra)).join(''),
  // Una función escalonada: cada valor se queda hasta el siguiente punto.
  escalon:(ps,color=C.X,g=3)=>linea(ps.flatMap((p,i)=>i?[[X(p[0]),Y(ps[i-1][1])],[X(p[0]),Y(p[1])]]:[[X(p[0]),Y(p[1])]]),color,g),
  // Sombra entre una curva y otra. Sin la segunda, hasta el cero.
  sombra:(f,color=C.Xs,o={})=>{const g=o.hasta||(()=>entre(0,y0,y1)),A=muestra(s=>entre(f(s),y0,y1),o),B=muestra(s=>entre(g(s),y0,y1),o).reverse();return linea([...A,...B],'none',0,color,o.extra||'')},
  recta:(m,k,color=C.T,g=2.4,o={})=>recorta(muestra(v=>m*v+k,{de:o.de??x0,a:o.a??x1,n:48})).map(s=>linea([s[0],s.at(-1)],color,g,'none',o.guion?`stroke-dasharray="${o.guion}"`:'')).join(''),
  punto:(a,b,color=C.X,r=7)=>punto(X(a),Y(b),r,color,C.lamina,2.4),
  baja:(a,b,color=C.suave)=>raya([X(a),Y(entre(b,y0,y1))],[X(a),ex],color),
  lado:(a,b,color=C.suave)=>raya([X(a),Y(b)],[ey,Y(b)],color)};
}

// ---------- Curvas de nivel ----------
// La carta de una función de dos variables. Los cálculos se guardan, porque el terreno casi nunca cambia.
const cartas=new Map();
export function relieve(clave,f,{x=[-2,2],y=[-2,2],en=[20,20,320,320],n=54}={}){
 const k=clave+'|'+x+'|'+y+'|'+en+'|'+n;let c=cartas.get(k);if(c)return c;
 const [l,u,w,h]=en,m=Math.max(8,Math.round(n*h/w)),z=[],X=v=>l+(v-x[0])*w/(x[1]-x[0]),Y=v=>u+h-(v-y[0])*h/(y[1]-y[0]);
 for(let j=0;j<=m;j++){z[j]=[];for(let i=0;i<=n;i++)z[j][i]=f(x[0]+(x[1]-x[0])*i/n,y[0]+(y[1]-y[0])*j/m)}
 const lugar=(i,j)=>[l+w*i/n,u+h-h*j/m],memoria=new Map();
 // Cuadros que marchan: cada celda aporta los pedazos de curva que la cruzan, y luego se unen por sus puntas.
 function junta2(nivel,cerrada){
  const v=(i,j)=>i<0||j<0||i>n||j>m?-1e9:z[j][i],segs=new Map(),pega=(a,b)=>{const s=segs.get(a.k);if(s)s.push(b);else segs.set(a.k,[b])};
  const corte=(i,j,I,J)=>{const a=v(i,j),b=v(I,J),t=a<-1e8||b<-1e8?(a<-1e8?1:0):(nivel-a)/(b-a);const p=lugar(mezcla(i,I,entre(t)),mezcla(j,J,entre(t)));p.k=i+','+j+','+I+','+J;return p};
  const d=cerrada?1:0;
  for(let j=-d;j<m+d;j++)for(let i=-d;i<n+d;i++){
   const a=v(i,j)>=nivel,b=v(i+1,j)>=nivel,c=v(i+1,j+1)>=nivel,e=v(i,j+1)>=nivel,q=a+2*b+4*c+8*e;
   if(!q||q===15)continue;
   const S=()=>corte(i,j,i+1,j),D=()=>corte(i+1,j,i+1,j+1),N=()=>corte(i,j+1,i+1,j+1),O=()=>corte(i,j,i,j+1);
   const une={1:[[O,S]],2:[[S,D]],3:[[O,D]],4:[[D,N]],5:[[O,N],[S,D]],6:[[S,N]],7:[[O,N]],8:[[N,O]],9:[[N,S]],10:[[O,S],[D,N]],11:[[N,D]],12:[[D,O]],13:[[D,S]],14:[[S,O]]}[q];
   for(const [A,B] of une){const p=A(),r=B();pega(p,r);pega(r,p)}
  }
  const puntos=new Map();for(const [,s] of segs)for(const p of s)puntos.set(p.k,p);
  const usados=new Set(),res=[];const llave2=(a,b)=>a<b?a+'>'+b:b+'>'+a;
  const camina=k0=>{const r=[puntos.get(k0)];let k1=k0;for(;;){const s=segs.get(k1).find(p=>!usados.has(llave2(k1,p.k)));if(!s)break;usados.add(llave2(k1,s.k));r.push(s);k1=s.k}return r};
  for(const [k1,s] of segs)if(s.length===1&&!usados.has(llave2(k1,s[0].k)))res.push(camina(k1));
  for(const k1 of segs.keys())if(segs.get(k1).some(p=>!usados.has(llave2(k1,p.k))))res.push(camina(k1));
  return res.filter(r=>r.length>2);
 }
 const d1=q=>q.map(p=>Math.round(p[0]*10)/10+' '+Math.round(p[1]*10)/10).join('L');
 const saca=(nv,c)=>{const q=nv+(c?'c':'');if(!memoria.has(q))memoria.set(q,junta2(nv,c).map(r=>'M'+d1(r)+(c?'Z':'')).join(''));return memoria.get(q)};
 c={X,Y,l,u,w,h,f,r:l+w,b:u+h,
  de:(px,py)=>[x[0]+(px-l)*(x[1]-x[0])/w,y[0]+(u+h-py)*(y[1]-y[0])/h],
  // Una curva por nivel. color puede ser una función del número de nivel.
  niveles:(v,color=C.cota,g=1.2)=>v.map((nv,i)=>trazo(saca(nv,false),typeof color==='function'?color(i,nv):color,typeof g==='function'?g(i):g)).join(''),
  // Terreno coloreado: cada tinta cubre lo que está arriba de su cota.
  tintas:(v,colores,fondo)=>rect(l,u,w,h,fondo)+v.map((nv,i)=>`<path d="${saca(nv,true)}" fill="${colores[i]}" fill-rule="evenodd" stroke="none"/>`).join(''),
  marco:(s=C.raya,g=1.4)=>rect(l,u,w,h,'none',s,g),
  curva:(ps,color=C.X,g=2.6,extra='')=>linea(ps.map(p=>[X(p[0]),Y(p[1])]),color,g,'none',extra),
  punto:(a,b,color=C.X,r=7)=>punto(X(a),Y(b),r,color,C.lamina,2.4),
  dentro:(a,b)=>[entre(a,...x),entre(b,...y)]};
 if(cartas.size>160)cartas.clear();cartas.set(k,c);return c;
}
// Los colores de una carta física: del agua a la nieve.
export const FISICA=[[-1,[31,95,168]],[-.45,[79,154,214]],[-.04,[158,211,236]],[0,[233,224,178]],[.07,[176,211,140]],[.24,[122,186,116]],[.42,[196,212,122]],[.58,[242,220,130]],[.74,[226,170,90]],[.88,[190,114,66]],[1,[250,246,240]]];
export function altura(v){let i=0;while(i<FISICA.length-2&&FISICA[i+1][0]<v)i++;const [a,p]=FISICA[i],[b,q]=FISICA[i+1],t=entre((v-a)/(b-a));return p.map((x,k)=>Math.round(mezcla(x,q[k],t)))}
// Tintas parejas entre dos colores, para las figuras: suaves de día y profundas de noche.
const hex=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));
export const tinte=(a,b,t)=>{const p=hex(a),q=hex(b);return '#'+p.map((x,i)=>Math.round(mezcla(x,q[i],entre(t))).toString(16).padStart(2,'0')).join('')};
// Terreno de fondo en n tintas, de lo bajo a lo alto.
export const terreno=(c,niveles,{bajo=C.Ss,alto=C.Ps,color=C.cota,g=1.1,o=.75}={})=>c.tintas(niveles,niveles.map((_,i)=>tinte(bajo,alto,(i+1)/niveles.length)),bajo)+op(o,c.niveles(niveles,color,i=>i%4===3?g*1.7:g));

// ---------- Matrices ----------
// Cada casilla lleva el color de su signo y la fuerza de su tamaño.
export const casilla=(x,y,w,h,v,{mas='R',menos='T',tope=1,g=1.4,r=3,num=null,t=15,o=1,borde}={})=>{
 const f=entre(Math.abs(v)/tope),T=v>=0?mas:menos;
 return op(o,rect(x,y,w,h,C.caja,'none',0,r)+op(.1+.8*f,rect(x,y,w,h,Math.abs(v)<1e-9?C.niebla:C[T],'none',0,r))+rect(x,y,w,h,'none',borde||C.lamina,g,r)+(num===null?'':fuerte(x+w/2,y+h/2+t*.35,num,f>.52?C.sobre:C.tinta,t)));
};
export const matriz=(x,y,M,{lado=26,ancho:w=lado,num=null,...o}={})=>M.map((f,i)=>f.map((v,j)=>casilla(x+j*w,y+i*lado,w,lado,v,{...o,num:num?num(v,i,j):null})).join('')).join('');
export const corchetes=(x,y,w,h,color=C.tinta,g=1.8)=>linea([[x-1,y-4],[x-7,y-4],[x-7,y+h+4],[x-1,y+h+4]],color,g)+linea([[x+w+1,y-4],[x+w+7,y-4],[x+w+7,y+h+4],[x+w+1,y+h+4]],color,g);

// ---------- Barras ----------
// Una barra por valor, con su nombre abajo y su número arriba. Acepta negativos.
export function barras(x,y,w,h,vs,{T='Z',tope=1,piso=0,nombres=[],num=v=>cifra(v),hueco=.26,t=15,color,arriba=true}={}){
 const n=vs.length,a=w/n,d=a*(1-hueco),Y=v=>y+h-(v-piso)/(tope-piso)*h,cero=Y(entre(0,piso,tope));
 return linea([[x,cero],[x+w,cero]],C.raya,1.4)+vs.map((v,i)=>{const X=x+a*i+(a-d)/2,alto=Y(entre(v,piso,tope)),c=color?color(i,v):C[T];return rect(X,Math.min(alto,cero),d,Math.max(Math.abs(cero-alto),.8),c,'none',0,3)+(arriba&&num?fuerte(X+d/2,Math.min(alto,cero)-7,num(v,i),C.tinta,t):'')+(nombres[i]!==undefined?texto(X+d/2,y+h+t+5,nombres[i],C.grafito,t):'')}).join('');
}

// ---------- Gráficas de cómputo ----------
// nodos: {id:{x,y,s,T,r}}. aristas: [[de,a],…]. Cada arista llega a la orilla del círculo.
export const entreNodos=(a,b,ra=22,rb=24)=>{const L=Math.hypot(b.x-a.x,b.y-a.y)||1,p=[(b.x-a.x)/L,(b.y-a.y)/L];return [[a.x+p[0]*(a.r??ra),a.y+p[1]*(a.r??ra)],[b.x-p[0]*((b.r??ra)+rb-ra),b.y-p[1]*((b.r??ra)+rb-ra)]]};
export function grafica(nodos,aristas,{color=C.raya,g=2,o=1}={}){
 return op(o,aristas.map(([a,b])=>{const [p,q]=entreNodos(nodos[a],nodos[b]);return flecha(...p,...q,color,g)}).join(''));
}
// Valores que recorren la gráfica. pulsos: [{de,a,ini,fin,T,v}]. Van por encima de la arista, corridos d puntos hacia un lado.
export function pulsos(nodos,lista,t,{d=0,g=3,flechas=true}={}){
 return corriente(t,lista.map(({de,a,ini,fin,T,v,g:G})=>{let [p,q]=entreNodos(nodos[de],nodos[a]);const L=Math.hypot(q[0]-p[0],q[1]-p[1])||1,n=[-(q[1]-p[1])/L*d,(q[0]-p[0])/L*d];return {T,ps:[[p[0]+n[0],p[1]+n[1]],[q[0]+n[0],q[1]+n[1]]],a:ini,b:fin,v,tenue:0,g:G??g,flecha:flechas,r:0}}));
}
// Un renglón de programa: las líneas se encienden al ejecutarse.
export const programa=(x,y,lineas,{activa=-1,t=16,alto=25,w=260,T='X',nums=true}={})=>rect(x,y,w,lineas.length*alto+18,'#17282c','none',0,9)+lineas.map((s,i)=>{const Y=y+9+alto*i,on=typeof activa==='function'?activa(i):i===activa?1:0;return op(on,rect(x+4,Y,w-8,alto,'#2c474d','none',0,5)+rect(x+4,Y+3,3.5,alto-6,C[T],'none',0,2))+(nums?`<text class="mt" x="${n2(x+26)}" y="${n2(Y+alto*.7)}" fill="#7d9498" text-anchor="end" font-size="${t-2}">${i+1}</text>`:'')+`<text class="mt" xml:space="preserve" x="${n2(x+(nums?38:16))}" y="${n2(Y+alto*.7)}" fill="#e8f0ee" font-size="${t}">${xml(s)}</text>`}).join('');
export {junta};
