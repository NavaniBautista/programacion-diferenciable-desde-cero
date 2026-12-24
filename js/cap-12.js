'use strict';
(()=>{
const m_escenas_12_integrales_js=(()=>{
// Capítulo 12. Derivar un promedio, derivar una muestra y derivar una trayectoria.
const {C,n2,lamina,texto,fuerte,mat,rotulo,rect,punto,linea,raya,trazo,op,fase,entre,mezcla,cifra,fija,miles,barra,elige,veces,uno,cual,valor,flecha,cable,caja,mover,suave,normales,dado,llave,si,no,arco,nodo}=CURSO.m_dibujo_js;
const {plano}=CURSO.m_planos_js;
const {escena}=CURSO.m_guion_js;
const suma=v=>v.reduce((a,b)=>a+b,0),media=v=>suma(v)/v.length,fiN=x=>Math.exp(-x*x/2)/Math.sqrt(2*Math.PI);
const memo=(tope=400)=>{const m=new Map();return (k,f)=>{if(m.has(k))return m.get(k);const v=f();if(m.size>tope)m.clear();m.set(k,v);return v}};

// ---------- 12.1 El promedio de muchas esquinas ----------
const YM=(()=>{const r=dado(97);return veces(400,()=>-Math.log(1-r())*1.15+.12)})(),promV=(t,N)=>{let s=0;for(let i=0;i<N;i++)s+=Math.abs(t-YM[i]);return s/N},pendV=(t,N)=>{let s=0;for(let i=0;i<N;i++)s+=t>YM[i]?1:-1;return s/N},memoPV=memo();
const DONDE=['La función','La distribución'],esc=y=>.55+.95/(1+Math.exp(-7*(y-2.1)))-.5/(1+Math.exp(-7*(y-3.1))),dens=(y,t)=>fiN((y-t)/.55)/.55;
const promediar=escena({
 tam:[720,388],
 controles:[barra('t','Parámetro θ',.2,3.8,.02,'P'),barra('n','Muestras',1,400,1,'Z',v=>cifra(v,0)),elige('c','θ está en',DONDE,'T')],
 inicio:{t:2.6,n:1,m:0,d:0,c:[1,0]},libre:{m:1,d:1},ajuste:{t:2.6,n:400,c:[1,0]},
 pasos:[{ms:2600,parejo:true,a:{n:u=>1+24*u**1.2}},{ms:1500,a:{m:1}},{ms:1600,a:{d:1}},{ms:2600,a:{n:u=>Math.round(25+375*u*u)}},{ms:1800,a:{c:()=>[0,1],t:1.7}}],
 dibuja({t,n,m,d,c}){
  const N=Math.max(1,Math.floor(n)),p=plano({x:[0,4],y:[0,3.3],en:[36,26,410,300],xs:[0,1,2,3,4]});let A=mat(241,372,'θ',{t:20,color:C.Pt})+p.arte,B='';
  const M=Math.min(N,70);for(let i=0;i<M;i++){const y=YM[i];A+=op((M>25?.3:.55)*(i===N-1?1:1),p.quebrada(y<4?[[0,y],[y,0],[4,4-y]]:[[0,y],[4,y-4]],C.X,1.3))}
  const cu=memoPV('c'+N,()=>veces(81,i=>[i/20,promV(i/20,N)])),a=promV(t,N),b=pendV(t,N);
  A+=op(m,p.quebrada(cu,C.S,5))+raya([p.X(t),p.u],[p.X(t),p.b],C.P,1.8,'5 5');
  A+=op(d,veces(Math.min(N,24),i=>{const y=YM[i],v=Math.abs(t-y),s=t>y?1:-1;return v>3.2||v<.12?'':linea([[p.X(t-.1),p.Y(v-.1*s)],[p.X(t+.1),p.Y(v+.1*s)]],C.T,2.6)}).join('')+p.quebrada([[t-.7,a-.7*b],[t,a],[t+.7,a+.7*b]],C.T,4))+op(m,p.punto(t,a,C.S,8));
  const x0=478,su=(1+b)/2;
  A+=op(m,texto(x0,62,'promedio en θ = '+fija(t),C.St,16.5,'start')+fuerte(x0,92,fija(a),C.St,23,'start'));
  A+=op(d,texto(x0,142,'pendiente de cada una',C.Tt,16.5,'start')+rect(x0,154,216,24,C.Ts,C.T,1.4,5)+rect(x0,154,216*su,24,C.T,'none',0,5)+texto(x0+2,200,`+1: ${cifra(100*su,0)}%`,C.Tt,15.5,'start')+texto(x0+214,200,`−1: ${100-Math.round(100*su)}%`,C.Tt,15.5,'end')+texto(x0,246,'promedio de pendientes',C.Tt,16.5,'start')+fuerte(x0,276,fija(b),C.Tt,23,'start')+texto(x0,306,'es la pendiente del promedio',C.grafito,15,'start'));
  // Segundo caso: el parámetro mueve la distribución y la función se queda quieta.
  const q=plano({x:[0,4],y:[-1,1.75],en:[36,26,410,300],xs:[0,1,2,3,4]}),gd=y=>dens(y,t)*(y-t)/.3025,E=media(veces(400,i=>4*esc((i+.5)/100)*dens((i+.5)/100,t))),D=media(veces(400,i=>4*esc((i+.5)/100)*gd((i+.5)/100)));
  B+=mat(241,372,'y',{t:20,color:C.Zt})+q.arte+linea([[q.l,q.Y(0)],[q.r,q.Y(0)]],C.raya,1.5)+q.sombra(y=>Math.max(0,gd(y)),C.Ts)+q.sombra(y=>Math.min(0,gd(y)),C.Qs)+q.curva(esc,C.X,3.4)+q.curva(y=>dens(y,t),C.Z,3.6)+q.curva(gd,C.T,3)+raya([q.X(t),q.u],[q.X(t),q.b],C.P,1.8,'5 5')+rotulo(q.X(3.95),q.Y(esc(3.95))-10,'g(y)',C.Xt,16,'end')+rotulo(q.X(t)+6,q.Y(1.52),'θ',C.Pt,17,'start');
  B+=texto(x0,62,'densidad de Y',C.Zt,16.5,'start')+texto(x0,92,'cómo cambia si θ crece',C.Tt,16.5,'start')+rect(x0-6,120,230,96,C.Qs,'none',0,10)+texto(x0+6,146,'una parte es negativa:',C.Qt,16,'start')+texto(x0+6,170,'no es una densidad y',C.Qt,16,'start')+texto(x0+6,194,'no se pueden sacar muestras',C.Qt,16,'start')+texto(x0,250,'derivada exacta',C.Tt,16.5,'start')+fuerte(x0,280,fija(D),C.Tt,23,'start');
  return [lamina(op(c[0],A)+op(c[1],B),720,388,'Muchas funciones con una esquina y su promedio, que es suave')];
 },
 lee({t,n,c}){if(c[1]>.5)return 'Al mover θ, la densidad sube de un lado y baja del otro. El promedio de g cambia, pero su derivada ya no es el promedio de nada que se pueda muestrear.';const N=Math.round(n);return `El promedio de ${N} ${N===1?'función tiene':'funciones tiene'} pendiente <b class="tT">${fija(pendV(t,N))}</b> en este punto.`},
 solucion:{c:[1,0],n:400,t:(()=>{const v=[...YM].sort((a,b)=>a-b);return Math.round((v[199]+v[200])/2/.02)*.02})()},
 meta:({t,n,c})=>c[0]>.5&&n>=100&&Math.abs(pendV(t,Math.round(n)))<.03
});

// ---------- 12.2 Premiar lo que salió bien ----------
const CORTE=[-1,.2,1.3,2.5],NIVEL=[2,2.7,4.1,5.2,3.6],premio=y=>NIVEL[CORTE.filter(c=>y>c).length],ZP=normales(12000,2024),SGP=.9,BASE=['Sin línea base','Con línea base'];
const verdadP=t=>suma(CORTE.map((c,j)=>(NIVEL[j+1]-NIVEL[j])*fiN((c-t)/SGP)/SGP)),memoP=memo();
// Un estimado con N muestras a partir del lugar ini de la lista de ruido.
function estimaP(t,N,b,ini){const y=veces(N,i=>t+SGP*ZP[(ini+i)%12000]),g=y.map(premio),s=suma(g);return media(y.map((v,i)=>(g[i]-(b?(s-g[i])/Math.max(1,N-1):0))*(v-t)/SGP/SGP))}
const nubeP=(t,N,b)=>memoP(t.toFixed(2)+'|'+N+'|'+b,()=>veces(180,k=>estimaP(t,N,b,k*61+500)));
const recompensa=escena({
 tam:[720,408],
 controles:[barra('t','Centro θ',-2,3.4,.1,'P'),barra('N','Muestras',2,40,1,'Z',v=>cifra(v,0)),elige('b','Se compara con',['Nada','El promedio'],'S')],
 inicio:{t:0,N:10,b:[1,0],m:0,j:0,p:0,e:0},libre:{m:1,j:1,p:1,e:1},ajuste:{t:0,N:10,b:[1,0]},
 pasos:[{ms:2200,parejo:true,a:{m:1}},{ms:1800,parejo:true,a:{j:1}},{ms:1400,a:{p:1}},{ms:1600,a:{e:1}},{ms:1700,a:{b:()=>[0,1]}}],
 dibuja({t,N,b,m,j,p,e}){
  const n=Math.round(N),con=b[1],q=plano({x:[-3.4,4.6],y:[0,5.8],en:[30,24,390,176],xs:[]}),X=q.X;let s='';
  s+=linea([[q.l,q.b],[q.r,q.b]],C.raya,1.5);
  // La recompensa: una caja negra con escalones.
  const es=[-3.4,...CORTE,4.6];s+=veces(5,k=>linea([[X(es[k]),q.Y(NIVEL[k])],[X(es[k+1]),q.Y(NIVEL[k])]],C.X,4)).join('')+CORTE.map((c,k)=>raya([X(c),q.Y(NIVEL[k])],[X(c),q.Y(NIVEL[k+1])],C.X,1.6,'3 4')).join('')+texto(q.l+4,18,'recompensa g(y): solo se puede consultar',C.Xt,15.5,'start');
  // La distribución de la que salen las muestras.
  const camp=x=>q.b-88*fiN((x-t)/SGP)/fiN(0);s+=linea([...veces(61,i=>{const x=t-2.7+5.4*i/60;return [X(x),camp(x)]})].filter(z=>z[0]>=q.l&&z[0]<=q.r),C.Z,2.4,'none')+raya([X(t),q.b],[X(t),q.b+26],C.P,2,'4 4')+punto(X(t),q.b,6.5,C.P,C.lamina,2.4)+mat(X(t)-16,q.b+20,'θ',{t:19,color:C.Pt});
  const ys=veces(n,i=>t+SGP*ZP[i+500]),g=ys.map(premio),S=suma(g),v=ys.map((y,i)=>(g[i]-con*(S-g[i])/Math.max(1,n-1))*(y-t)/SGP/SGP);
  ys.forEach((y,i)=>{const o=entre(m*(n+2)-i);if(X(y)>q.l&&X(y)<q.r)s+=op(o,linea([[X(y),q.b],[X(y),mezcla(q.b,q.Y(g[i]),o)]],C.S,1.6)+punto(X(y),q.b,4.6,C.Z)+punto(X(y),q.Y(g[i]),5,C.S,C.lamina,1.6))});
  if(con>.02)s+=op(con,raya([q.l,q.Y(S/n)],[q.r,q.Y(S/n)],C.S,2,'8 6')+rotulo(q.r,q.Y(S/n)-6,'promedio',C.St,15,'end'));
  // Cada muestra jala a θ hacia su lado, con la fuerza de su recompensa.
  const y0=q.b+36,ren=Math.min(9,112/n),k=11.5;s+=op(j,linea([[X(t),y0-4],[X(t),y0+n*ren+4]],C.raya,1.4)+v.map((z,i)=>{const o=entre(j*(n+2)-i),y=y0+(i+.5)*ren,x=entre(X(t)+z*k,34,418);return op(o,flecha(X(t),y,x,y,z>0===(ys[i]>t)?C.Y:C.Q,2.2))}).join(''));
  const G=media(v),yg=y0+126;s+=op(p,flecha(X(t),yg,entre(X(t)+G*k*2.2,34,418),yg,C.Yt,7)+texto(X(t)+(G>0?-12:12),yg+6,'promedio',C.Yt,15.5,G>0?'end':'start'));
  // Si se repite el experimento, ¿cuánto varía?
  const T=verdadP(t),nu=nubeP(t,n,0),nc=nubeP(t,n,1),r=plano({x:[-7,10],y:[0,1],en:[462,60,236,220],xs:[-5,0,5,10],nx:'derivada estimada'}),cab=x=>entre(x,-7,10),sd=w=>Math.sqrt(media(w.map(x=>(x-T)**2)));
  let h=texto(580,28,'180 repeticiones',C.grafito,16)+r.arte+nu.map((x,i)=>{const z=mezcla(x,nc[i],con);return Math.abs(z)>40?'':punto(r.X(cab(z)),66+((i*61)%180)/180*208,3.4,C.Y,'none',0,'opacity=".6"')}).join('')+linea([[r.X(T),54],[r.X(T),284]],C.S,3)+texto(entre(r.X(T),500,660),48,'la verdadera',C.St,15);
  h+=fuerte(580,346,'error típico '+fija(mezcla(sd(nu),sd(nc),con)),mezcla(sd(nu),sd(nc),con)<1?C.St:C.Qt,18);
  s+=op(.08+.92*e,h);
  return [lamina(s,720,408,'Muestras de una distribución, su recompensa y el jalón que cada una da al centro')];
 },
 lee({t,N,b}){const n=Math.round(N),T=verdadP(t),w=nubeP(t,n,cual(b));return `La derivada verdadera es <b class="tS">${fija(T)}</b>. Con ${n} muestras, un estimado se equivoca más o menos por <b class="tY">${fija(Math.sqrt(media(w.map(x=>(x-T)**2))))}</b>.`},
 meta:({t,N,b})=>{const n=Math.round(N),T=verdadP(t);return n<=10&&Math.sqrt(media(nubeP(t,n,cual(b)).map(x=>(x-T)**2)))<1}
});

// ---------- 12.3 El ruido entra por otro lado ----------
const gR=u=>.32*(u-1.1)**2+.38*Math.sin(2.1*u)+.75,dR=u=>.64*(u-1.1)+.798*Math.cos(2.1*u),NR=11,ZR=[-1.86,-1.28,-.93,-.61,-.3,.02,.33,.58,.97,1.36,1.92],ZG=veces(400,i=>{let a=-6,b=6;const p=(i+.5)/400;for(let k=0;k<44;k++){const m=(a+b)/2,q=.5*(1+erf(m/Math.SQRT2));if(q<p)a=m;else b=m}return (a+b)/2});
function erf(x){const t=1/(1+.3275911*Math.abs(x)),y=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-x*x);return x>=0?y:-y}
const exMu=(m,s)=>media(ZG.map(z=>dR(m+s*z))),exSi=(m,s)=>media(ZG.map(z=>z*dR(m+s*z))),memoR=memo();
const nubeR=(m,s)=>memoR(m.toFixed(2)+'|'+s.toFixed(2),()=>veces(150,k=>{const z=veces(NR,i=>ZP[k*NR+i+3000]),u=z.map(v=>m+s*v);return [media(u.map(dR)),media(u.map((v,i)=>gR(v)*z[i]/s))]}));
const ruido=escena({
 tam:[720,408],
 controles:[barra('m','Centro μ',-1.6,3,.05,'P'),barra('s','Ancho σ',.1,1.3,.05,'P')],
 inicio:{m:0,s:.05,a:0,d:0,e:0},libre:{a:1,d:1,e:1},ajuste:{m:-.6,s:.9},
 pasos:[{ms:2400,a:{s:.8,a:1},ventana:{a:[0,.3]}},{ms:2400,a:{m:-.9}},{ms:1700,a:{d:1}},{ms:1500,a:{e:1}},{ms:3400,a:{m:1.9,s:.1}}],
 dibuja({m,s:g,a,d,e}){
  const q=plano({x:[-3.6,4.4],y:[0,5.2],en:[30,196,400,170]}),X=q.X,xz=z=>230+z*62,yz=62,yu=176;let s='';
  s+=texto(30,24,'ruido fijo Z, sin parámetros',C.Zt,16,'start')+linea([[40,yz],[420,yz]],C.raya,1.4)+linea(veces(61,i=>{const z=-3+6*i/60;return [xz(z),yz-26*fiN(z)/fiN(0)]}),C.Z,2.2);
  s+=ZR.map(z=>{const u=m+g*z;return op(.25+.6*a,linea([[xz(z),yz],[xz(z),yz+18],[X(u),yu-22],[X(u),q.Y(gR(u))]],C.Z,1.6))+punto(xz(z),yz,5,C.Z,C.lamina,1.6)}).join('');
  s+=rect(330,96,116,32,C.lamina,'none',0,6)+mat(388,119,'U = μ + σZ',{t:20,color:C.Pt});
  s+=linea([[30,q.b],[430,q.b]],C.raya,1.4)+q.curva(gR,C.X,3.4)+mat(q.X(3.75)+6,q.Y(gR(3.75))+24,'g',{t:20,color:C.Xt,ancla:'start'});
  s+=ZR.map(z=>{const u=m+g*z,k=dR(u),L=.34/Math.hypot(1,k*.65);return op(d,linea([[X(u-L),q.Y(gR(u)-L*k)],[X(u+L),q.Y(gR(u)+L*k)]],C.T,4))+(Math.abs(u)<4.4?punto(X(u),q.Y(gR(u)),5.4,C.Z,C.lamina,1.8):'')}).join('');
  s+=punto(X(m),q.b,6.5,C.P,C.lamina,2.2)+linea([[X(m-g),q.b],[X(m+g),q.b]],C.P,4)+mat(X(m),q.b+26,'μ',{t:19,color:C.Pt});
  const gm=media(ZR.map(z=>dR(m+g*z))),gs=media(ZR.map(z=>z*dR(m+g*z))),x0=474;
  s+=op(d,mat(x0,40,'∂E/∂μ ≈ {promedio de} g^′(U)',{t:18,color:C.Tt,ancla:'start'})+fuerte(x0,68,fija(gm),C.Tt,21,'start')+mat(x0,104,'∂E/∂σ ≈ {promedio de} Z g^′(U)',{t:18,color:C.Tt,ancla:'start'})+fuerte(x0,132,fija(gs),C.Tt,21,'start'));
  // La misma derivada, estimada de las dos maneras.
  const r=plano({x:[-4,4],y:[0,1],en:[474,176,222,150],xs:[-4,-2,0,2,4],nx:'∂E/∂μ, 150 repeticiones'}),nb=nubeR(m,Math.max(g,.05)),T=exMu(m,g);
  s+=op(.08+.92*e,r.arte+nb.map((v,i)=>punto(r.X(v[0]),184+((i*37)%150)/150*56,3,C.T,'none',0,'opacity=".6"')+(Math.abs(v[1])<4?punto(r.X(v[1]),262+((i*37)%150)/150*56,3,C.Y,'none',0,'opacity=".6"'):'')).join('')+linea([[r.X(T),172],[r.X(T),326]],C.S,2.6)+rotulo(478,198,'trayectoria',C.Tt,15,'start')+rotulo(478,276,'puntaje',C.Yt,15,'start'));
  return [lamina(s,720,408,'Ruido fijo que se transforma con dos parámetros y las pendientes de una función en los puntos que resultan')];
 },
 lee({m,s:g}){const n=nubeR(m,g),T=exMu(m,g),sd=j=>Math.sqrt(media(n.map(v=>(v[j]-T)**2)));return `Error típico al estimar la derivada respecto a μ: <b class="tT">${fija(sd(0))}</b> con la trayectoria y <b class="tY">${fija(sd(1))}</b> con el puntaje.`},
 meta:({m,s:g})=>Math.abs(media(ZR.map(z=>dR(m+g*z))))<.06&&Math.abs(media(ZR.map(z=>z*dR(m+g*z))))<.12
});

// ---------- 12.4 Empujar una distribución ----------
const NUBE=(()=>{const z=normales(520,404);return veces(260,i=>[z[2*i],z[2*i+1]])})();
// Dos capas invertibles. Cada una estira y mueve una coordenada según la otra.
function capaT([x,y],t){const a=entre(t),b=entre(t-1),y1=y*Math.exp(.62*a*Math.tanh(1.3*x))+a*(.5*x*x-.75),x1=x*Math.exp(.5*b*Math.sin(1.5*y1))+b*.9*Math.tanh(y1);return [x1,y1]}
const detT=([x,y],t)=>{const a=entre(t),b=entre(t-1),y1=y*Math.exp(.62*a*Math.tanh(1.3*x))+a*(.5*x*x-.75);return Math.exp(.62*a*Math.tanh(1.3*x)+.5*b*Math.sin(1.5*y1))};
const deforma=escena({
 tam:[720,396],
 controles:[barra('t','Capas',0,2,.1,'R'),barra('x','<i>z</i><sub>1</sub>',-2,2,.1,'Z'),barra('y','<i>z</i><sub>2</sub>',-2,2,.1,'Z')],
 asas:[{nombre:'Cuadrito',mueve:['x','y'],donde:({x,y})=>[176+x*56,172-y*56],suelta:([a,b])=>({x:entre((a-176)/56,-2,2),y:entre((172-b)/56,-2,2)})}],
 inicio:{t:0,x:.8,y:-.4,c:0,d:0},libre:{c:1,d:1},ajuste:{t:2,x:.8,y:-.4},
 pasos:[{ms:3000,parejo:true,a:{t:1}},{ms:3000,parejo:true,a:{t:2}},{ms:1500,a:{c:1}},{ms:1500,a:{d:1}},{ms:2800,a:{x:-1.2,y:.1}}],
 dibuja({t,x,y,c,d}){
  const E=56,A=([a,b])=>[176+a*E,172-b*E],B=([a,b])=>[540+a*E*.92,186-b*E*.92],dentro=(p,x0)=>p[0]>x0&&p[0]<x0+312&&p[1]>16&&p[1]<328;let s='';
  s+=rect(20,16,312,312,C.lamina,C.raya,1.4,8)+rect(384,16,312,312,C.lamina,C.raya,1.4,8);
  const malla=(F,x0,col)=>veces(11,i=>{const k=-2.5+i*.5,h=veces(33,j=>F([-2.5+5*j/32,k])),v=veces(33,j=>F([k,-2.5+5*j/32]));return [h,v].map(l=>{const tr=[];let a=[];for(const p of l){if(dentro(p,x0))a.push(p);else{if(a.length>1)tr.push(a);a=[]}}if(a.length>1)tr.push(a);return tr.map(q=>linea(q,col,1.1)).join('')}).join('')}).join('');
  s+=malla(A,20,C.linea)+malla(p=>B(capaT(p,t)),384,C.raya);
  s+=NUBE.map(p=>{const a=A(p),b=B(capaT(p,t));return (dentro(a,20)?punto(a[0],a[1],2.8,C.Z,'none',0,'opacity=".6"'):'')+(dentro(b,384)?punto(b[0],b[1],2.8,C.Z,'none',0,'opacity=".6"'):'')}).join('');
  const l=.22,bor=veces(33,i=>{const k=i/8,f=Math.floor(k)%4,u=k%1;return [[-1+2*u,-1],[1,-1+2*u],[1-2*u,1],[-1,1-2*u]][f]}).map(([a,b])=>[x+l*a,y+l*b]);
  s+=op(.25+.75*c,linea(bor.map(A),C.T,2.8,C.Ts,'fill-opacity=".75"')+linea(bor.map(p=>B(capaT(p,t))),C.T,2.8,C.Ts,'fill-opacity=".75"'));
  s+=texto(176,350,'ruido Z',C.Zt,17)+texto(540,350,'U = T(Z)',C.Zt,17)+flecha(338,172,378,172,C.R,4)+mat(358,160,'T',{t:20,color:C.Rt});
  const D=detT([x,y],t),pz=Math.exp(-(x*x+y*y)/2)/2/Math.PI;
  s+=op(c,fuerte(360,350,'área × '+fija(D),C.Tt,16.5))+op(d,texto(360,382,`densidad: ${fija(pz,3)} / ${fija(D)} = ${fija(pz/D,3)}`,D<.6?C.Qt:C.grafito,17));
  return [lamina(s,720,396,'Una nube de ruido y su cuadrícula antes y después de una transformación')];
 },
 lee({x,y,t}){const D=detT([x,y],t);return `El cuadrito cambia su área por un factor de <b class="tT">${fija(D)}</b>. Lleva la misma probabilidad, así que ahí la densidad se ${D<1?'multiplica por '+fija(1/D):'divide entre '+fija(D)}. Arrástralo.`},
 meta:({x,y,t})=>detT([x,y],t)<.45
});

// ---------- 12.5 Una gráfica con volados adentro ----------
const RUTA=['Retropropagar','Puntaje','Trayectoria'],F3=['Suave','Escalón'],THE=.6,S1E=1.4*THE,ZE2=normales(400,515),f3e=(x,k)=>k?(x>1?1:0):x*x/2;
const exE=k=>k?fiN(S1E-1)*1.4:1.4*S1E,estE=(()=>{const m=memo();return (r,k)=>m(r+'|'+k,()=>r===1?media(ZP.map(z=>f3e(S1E+z,k)*z*1.4)):r===2?media(ZP.map(z=>k?0:(S1E+z)*1.4)):null)})();
const dadito=(x,y,l,o=1)=>op(o,rect(x-l,y-l,2*l,2*l,C.Zs,C.Z,2.6,7)+[[-.45,-.45],[.45,.45],[-.45,.45],[.45,-.45],[0,0]].map(([a,b])=>punto(x+a*l,y+b*l,l*.15,C.Zt)).join(''));
const mezclada=escena({
 tam:[720,408],
 controles:[elige('r','Camino de regreso',RUTA,'Y'),elige('f','<i>f</i><sub>3</sub>',F3,'X')],
 inicio:{t:.2,n:0,b:0,r:[1,0,0],f:[1,0]},libre:{t:6.7,n:1,b:1},ajuste:{r:[1,0,0],f:[1,0]},
 pasos:[{ms:3200,parejo:true,a:{t:6.7}},{ms:2200,parejo:true,a:{n:1}},{ms:2000,parejo:true,a:{b:1}},{ms:1500,a:{r:()=>[0,1,0]}},{ms:1500,a:{r:()=>[0,0,1]}}],
 dibuja({t,n,b,r,f}){
  const R=cual(r),k=cual(f),y=128,X=[48,148,248,352,456,562,668],corre=Math.floor(n*60),z=ZE2[corre%400],S2=S1E+z,S3=f3e(S2,k),on=i=>entre(t-i+.35);let s='';
  // De ida.
  for(let i=0;i<6;i++)s+=cable(i<3?'X':'Z',[[X[i]+(i===3?25:24),y],[X[i+1]-(i===2?28:27),y]],{u:entre(t-i),tenue:.22,g:3});
  const val=(x,v,T,o,e)=>op(.25+.75*o,rect(x-27,y-20,54,40,C[T+'s'],C[T],2,8)+(o>.4?fuerte(x,y+6,v,C[T+'t'],16):''))+mat(x,y-32,e,{t:18,color:C[T+'t']});
  s+=val(X[0],fija(THE),'P',1,'θ')+nodo(X[1],y,23,'f_1',{T:'X',t:19})+val(X[2],fija(S1E),'X',on(2),'s_1');
  // El nodo que sortea se puede cambiar por ruido que entra de fuera y una función.
  const w=r[2];s+=op(1-w,dadito(X[3],y,23)+mat(X[3],y-34,'p_2(· | s_1)',{t:18,color:C.Zt}))+op(w,nodo(X[3],y,23,'+',{T:'X',t:24})+cable('Z',[[X[3],56],[X[3],y-26]],{g:3})+dadito(X[3],36,17)+mat(X[3]+28,42,'Z ∼ p',{t:18,color:C.Zt,ancla:'start'}));
  s+=val(X[4],fija(S2),'Z',on(4),'S_2')+nodo(X[5],y,23,'f_3',{T:'X',t:19})+val(X[6],fija(S3),'Z',on(6),'S_3');
  // De regreso.
  const yb=y+62,u=b*5.4;
  const reg=(a,c,p,o=1)=>op(o,cable('Y',[[a,yb],[c,yb]],{u:entre(p),tenue:.12,g:4}));
  if(R===0||R===2){const m=R===2?1:r[0];s+=op(R===2?w:1,(k?reg(X[6],X[5]+12,u)+op(entre(u-.8),no(X[5],yb,13)+texto(X[5]-20,yb+6,'derivada 0',C.Qt,15.5,'end')):reg(X[6],X[5]-6,u)+reg(X[5]-14,X[4]+8,u-1)+(R===2?reg(X[4],X[2]+6,u-2)+reg(X[2],X[0]+4,u-3.4):reg(X[4],X[3]+30,u-2)+op(entre(u-2.8),no(X[3],yb,14)+texto(X[3]-22,yb+6,'¿derivada de un volado?',C.Qt,16,'end')))))}
  if(R===1){s+=op(r[1],cable('Y',[[X[6],y+24],[X[6],yb+16],[X[3],yb+16],[X[3],y+28]],{u:entre(u/2.6),tenue:.12,g:4,r:14})+rect(462,yb,116,32,C.lamina,'none',0,6)+mat(520,yb+22,'S_3 · ∇ {log} p_2',{t:19,color:C.Yt})+cable('Y',[[X[3]-30,yb-14],[X[2],yb-14],[X[2],yb-13]],{u:0,tenue:0})+reg(X[3]-34,X[0]+4,u-2.8))}
  // Lo que sale al repetir, y la derivada del promedio.
  const N=Math.round(n*400),h=veces(16,()=>0);for(let i=0;i<N;i++){const v=f3e(S1E+ZE2[i],k),j=Math.min(15,Math.floor(v/(k?1.07:4.6)*16));h[j]++}
  const M=Math.max(1,...h),x0=40,yh=372;s+=op(.15+.85*entre(n*6),texto(x0,256,'S₃ en '+N+' corridas',C.Zt,16,'start')+linea([[x0,yh],[x0+250,yh]],C.raya,1.4)+h.map((v,j)=>rect(x0+j*15.6+1,yh-92*v/M,13.6,92*v/M,C.Z,'none',0,2)).join('')+texto(x0,yh+20,'0',C.suave,14.5)+texto(x0+250*(k?.97:.87),yh+20,k?'1':'4',C.suave,14.5));
  const v=estE(R,k),e=exE(k),bien=v!==null&&Math.abs(v-e)<.15;
  s+=op(entre(b*3-1),rect(344,250,346,124,v===null?C.niebla:bien?C.Ss:C.Qs,'none',0,10)+texto(362,280,'derivada del promedio de S₃',C.grafito,16,'start')+texto(362,314,'exacta',C.St,16.5,'start')+fuerte(612,314,fija(e),C.St,19,'end')+texto(362,346,'por este camino',C.Yt,16.5,'start')+(v===null?texto(612,346,'no sale',C.Qt,16.5,'end'):fuerte(612,346,fija(v),bien?C.Yt:C.Qt,19,'end')+(bien?si(646,340,13):no(646,340,13))));
  return [lamina(s,720,408,'Un programa con un paso al azar en medio y los caminos por los que puede regresar la derivada')];
 },
 lee({r,f}){const R=cual(r),k=cual(f);return R===0?'La derivada llega hasta el nodo que sortea y ahí se detiene: escoger al azar no es una función que se pueda derivar.':R===1?'El puntaje no pasa por <i>f</i><sub>3</sub>. Solo usa el valor que salió, así que funciona aunque sea un escalón.':k?'La trayectoria pasa por <i>f</i><sub>3</sub>, y un escalón tiene derivada cero. El resultado está mal.':'Con el ruido por fuera, todo lo demás son funciones y la retropropagación pasa sin problema.'},
 meta:({r,f})=>r[1]>.5&&f[1]>.5
});

// ---------- 12.6 Infinitas capas ----------
const hC=([x,y])=>[x*(1.15-y),.9*y*(x-1)],JC=([x,y])=>[[1.15-y,-x],[.9*y,.9*(x-1)]],X0C=[1.7,.8],TC=5.2;
const fina=(()=>{const n=1200,d=TC/n,v=[X0C];let s=X0C;const mu=(a,b,k)=>[a[0]+k*b[0],a[1]+k*b[1]];for(let i=0;i<n;i++){const a=hC(s),b=hC(mu(s,a,d/2)),c=hC(mu(s,b,d/2)),e=hC(mu(s,c,d));s=[s[0]+d/6*(a[0]+2*b[0]+2*c[0]+e[0]),s[1]+d/6*(a[1]+2*b[1]+2*c[1]+e[1])];v.push(s)}return v})();
const eulerC=(()=>{const m=memo();return K=>m(K,()=>{const d=TC/K,v=[X0C];for(let k=0;k<K;k++){const s=v[k],a=hC(s);v.push([s[0]+d*a[0],s[1]+d*a[1]])}return v})})(),FIN=fina.at(-1),dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const planoC=(en=[18,18,360,322])=>plano({x:[0,3.2],y:[0,2.86],en,xs:[],rejilla:false});
const flechasC=p=>veces(12,i=>veces(11,j=>{const s=[.14+i*.266,.13+j*.26],a=hC(s),L=Math.hypot(...a)||1,k=.115*Math.min(1,.45+L*.4);return flecha(p.X(s[0]-a[0]/L*k),p.Y(s[1]-a[1]/L*k),p.X(s[0]+a[0]/L*k),p.Y(s[1]+a[1]/L*k),C.raya,1.5)}).join('')).join('');
const campo=escena({
 tam:[720,392],
 controles:[barra('K','Pasos',12,96,1,'R',v=>cifra(v,0))],
 inicio:{a:.02,k:0,K:12,c:0,e:0},libre:{a:1,k:1,c:1,e:1},ajuste:{K:14},
 pasos:[{ms:3600,parejo:true,a:{a:1}},{ms:3400,parejo:true,a:{k:1}},{ms:1600,a:{c:1}},{ms:3000,a:{K:u=>Math.round(12*(72/12)**u)}},{ms:1500,a:{e:1}}],
 dibuja({a,k,K,c,e}){
  const p=planoC(),n=Math.max(1,Math.round(K)),v=eulerC(n);let s=rect(18,18,360,322,C.lamina,C.raya,1.4,8)+flechasC(p);
  const L=q=>linea(q.map(z=>[p.X(z[0]),p.Y(z[1])]),C.S,4.4),m=Math.max(2,Math.round(a*1200));s+=L(fina.slice(0,m).filter((_,i)=>i%6===0||i===m-1))+p.punto(...fina[m-1],C.S,7);
  const u=k*n,f=Math.floor(u+1e-6),q=v.slice(0,f+1);if(u>f+.001)q.push([mezcla(v[f][0],v[f+1][0],u-f),mezcla(v[f][1],v[f+1][1],u-f)]);
  s+=op(entre(k*30),`<g clip-path="inset(0)">${p.quebrada(q,C.X,2.8)}</g>`+(n<=40?q.slice(0,f+1).filter(z=>z[0]<3.18&&z[1]<2.84&&z[1]>0).map(z=>p.punto(...z,C.X,n>24?3.6:4.8)).join(''):''))+p.punto(...X0C,C.P,7.5)+mat(p.X(X0C[0])+14,p.Y(X0C[1])+20,'𝒙',{t:20,color:C.Pt,halo:true,ancla:'start'});
  s+=texto(198,368,'el campo dice hacia dónde ir en cada punto',C.grafito,16);
  // Cada paso es una capa residual.
  const x0=412;let w=mat(x0+140,40,'𝒔_k = 𝒔_{k−1} + δ 𝒉(𝒔_{k−1})',{t:20,color:C.Xt})+cable('X',[[x0+6,86],[x0+284,86]],{g:3});
  const nn=Math.min(n,14);for(let i=0;i<nn;i++){const x=x0+26+i*(238/nn);w+=trazo(`M${n2(x)} 86C${n2(x)} 124 ${n2(x+170/nn)} 124 ${n2(x+170/nn)} 90`,C.R,2)+punto(x+170/nn,86,4,C.caja,C.X,2)+punto(x+85/nn,114,Math.min(9,120/nn),C.Rs,C.R,1.8)}
  w+=fuerte(x0+140,152,n+' capas residuales con el mismo 𝐡',C.Rt,16.5);s+=op(.08+.92*c,w);
  const g=plano({x:[Math.log10(12),2],y:[-2,.2],en:[x0+48,200,230,120],xs:[Math.log10(12),Math.log10(24),Math.log10(48),Math.log10(96)],fx:z=>cifra(10**z,0),nx:'pasos'});let h=texto(x0+160,186,'distancia al final correcto',C.grafito,15.5)+g.arte;for(let y=-2;y<=0;y++)h+=linea([[g.l,g.Y(y)],[g.r,g.Y(y)]],C.linea,1)+mat(g.l-8,g.Y(y)+6,['0.01','0.1','1'][y+2],{t:14.5,color:C.suave,ancla:'end'});
  h+=g.quebrada(veces(85,i=>{const z=i+12;return [Math.log10(z),Math.log10(Math.max(1e-3,dist(eulerC(z).at(-1),FIN)))]}),C.X,3.2)+g.punto(Math.log10(Math.max(12,n)),entre(Math.log10(dist(v.at(-1),FIN)),-2,.2),C.X,7);
  s+=op(.08+.92*e,h);
  return [lamina(s,720,392,'Un campo de direcciones, la trayectoria que lo sigue y la que se obtiene con pasos rectos')];
 },
 lee({K}){const n=Math.round(K);return `Con ${n} pasos se llega a una distancia de <b class="tX">${fija(dist(eulerC(n).at(-1),FIN))}</b> del final correcto.`},
 meta:({K})=>dist(eulerC(Math.round(K)).at(-1),FIN)<.1
});

// ---------- 12.7 El adjunto regresa por la trayectoria ----------
const META=[1.25,1.3],GUARDA=['Guardar los pasos','Recalcular con Euler','Método reversible'],TA=4.2,tj=(J,r)=>[J[0][0]*r[0]+J[1][0]*r[1],J[0][1]*r[0]+J[1][1]*r[1]],su=(a,b,k)=>[a[0]+k*b[0],a[1]+k*b[1]];
const memoA=memo();
// Parte una trayectoria en los tramos que caben a lo ancho del cuadro.
const trozos=q=>{const t=[];let a=[];for(const z of q){if(z[0]>0&&z[0]<3.2)a.push(z);else{if(a.length>1)t.push(a);a=[]}}if(a.length>1)t.push(a);return t};
// Regresa la trayectoria de ida, la recalculada, los adjuntos y el gradiente respecto al punto inicial.
function adj(K,m){return memoA(K+'|'+m,()=>{const d=TA/K,v=[X0C];
 if(m<2){for(let k=0;k<K;k++)v.push(su(v[k],hC(v[k]),d));const r=[];r[K]=su(v[K],META,-1);const w=[];w[K]=v[K];for(let k=K;k>0;k--){if(m===0){w[k-1]=v[k-1];r[k-1]=su(r[k],tj(JC(v[k-1]),r[k]),d)}else{w[k-1]=su(w[k],hC(w[k]),-d);r[k-1]=su(r[k],tj(JC(w[k]),r[k]),d)}}return {v,w,r}}
 const c=[hC(X0C)],b=[];for(let k=0;k<K;k++){const q=su(v[k],c[k],d/2),h=hC(q);b[k+1]=q;c[k+1]=su([2*h[0],2*h[1]],c[k],-1);v.push(su(q,c[k+1],d/2))}
 const w=[],e=[],r=[],y=[];w[K]=v[K];e[K]=c[K];r[K]=su(v[K],META,-1);y[K]=[0,0];for(let k=K;k>0;k--){const q=su(w[k],e[k],-d/2),h=hC(q);e[k-1]=su([2*h[0],2*h[1]],e[k],-1);w[k-1]=su(q,e[k-1],-d/2);const g=su(y[k],r[k],d/2),t=su(r[k],tj(JC(q),g),2);r[k-1]=t;y[k-1]=su([-g[0],-g[1]],t,d/2)}
 const g0=su(r[0],tj(JC(X0C),y[0]),1);return {v,w,r:[g0,...r.slice(1)]}})}
const adjuntocont=escena({
 tam:[720,392],
 controles:[barra('K','Pasos',12,80,2,'X',v=>cifra(v,0)),elige('m','Al regresar',GUARDA,'Y')],
 inicio:{K:24,a:.02,l:0,b:0,m:[1,0,0]},libre:{a:1,l:1,b:1},ajuste:{K:24,m:[1,0,0]},
 pasos:[{ms:2800,parejo:true,a:{a:1}},{ms:1500,a:{l:1}},{ms:3600,parejo:true,a:{b:1}},{ms:3400,parejo:true,a:{m:()=>[0,1,0],b:u=>u}},{ms:3400,parejo:true,a:{m:()=>[0,0,1],b:u=>u}}],
 dibuja({K,a,l,b,m}){
  const n=Math.round(K/2)*2,M=cual(m),{v,w,r}=adj(n,M),p=planoC();let s=rect(18,18,360,322,C.lamina,C.raya,1.4,8)+op(.6,flechasC(p));
  const vis=q=>q.filter(z=>z&&z[0]<3.18&&z[1]<2.84&&z[0]>0&&z[1]>0),f=a*n,i0=Math.floor(f),q=v.slice(0,i0+1);if(f>i0+.001)q.push([mezcla(v[i0][0],v[i0+1][0],f-i0),mezcla(v[i0][1],v[i0+1][1],f-i0)]);
  s+=p.quebrada(q,C.X,3.4)+vis(q.slice(0,i0+1)).map(z=>p.punto(...z,C.X,n>40?2.6:3.8)).join('');
  // El adjunto camina hacia atrás. Si no se guardó nada, por una trayectoria recalculada.
  const g=b*n,h0=Math.floor(g),R=Math.max(...r.map(z=>Math.hypot(...z))),esc=44/Math.max(1,R),cada=Math.max(1,Math.round(n/9));
  if(M)s+=op(entre(b*12),trozos(veces(h0+1,j=>w[n-j])).map(q=>p.quebrada(q,M===1?C.Q:C.S,2.6,'stroke-dasharray="7 5"')).join(''));
  for(let j=0;j<=h0;j++){const k=n-j;if((j%cada&&k)||(!l&&!j))continue;const z=w[k];if(z[0]>3.15||z[1]>2.8||z[1]<0)continue;const e=[p.X(z[0]),p.Y(z[1])];s+=op(j?1:l,flecha(e[0],e[1],entre(e[0]+r[k][0]*esc,20,376),entre(e[1]-r[k][1]*esc,20,338),C.Y,k===0||j===0?4.6:3))}
  s+=p.punto(...X0C,C.P,7.5)+mat(p.X(X0C[0])+15,p.Y(X0C[1])+22,'𝒙',{t:20,color:C.Pt,halo:true,ancla:'start'})+op(l,`<g transform="translate(${n2(p.X(META[0]))} ${n2(p.Y(META[1]))}) rotate(45)">${rect(-7,-7,14,14,C.S,C.lamina,2.4,2)}</g>`+rotulo(p.X(META[0])-14,p.Y(META[1])-12,'meta',C.St,15.5,'end'));
  s+=texto(198,368,'en azul el estado, en rosa el adjunto',C.grafito,16);
  // La memoria y qué tan bien se regresa.
  const x0=404,gu=M===0?n:M===1?1:2,lle=op(1,texto(x0,46,'en la memoria',C.Pt,16.5,'start')+fuerte(x0+292,46,gu+(gu===1?' estado':' estados'),C.Pt,17,'end')+rect(x0,56,292,18,C.niebla,'none',0,4)+rect(x0,56,Math.max(5,292*gu/80),18,C.P,'none',0,4));
  const er=dist(w[0],X0C),bueno=M===2?r[0]:adj(n,0).r[0],eg=dist(r[0],bueno)/Math.hypot(...bueno);
  s+=lle+op(entre(b*8-7),texto(x0,122,'regresa a una distancia de x',C.grafito,16.5,'start')+fuerte(x0+292,122,er<1e-9?'0':fija(er),er>.02?C.Qt:C.St,19,'end')+texto(x0,160,'error al derivar este programa',C.Yt,16.5,'start')+fuerte(x0+292,160,cifra(100*eg,0)+'%',eg>.02?C.Qt:C.St,19,'end'));
  s+=op(l,rect(x0-8,196,308,142,C.niebla,'none',0,10)+mat(x0+6,226,"𝒔^′(t) = 𝒉(𝒔(t), 𝒘)",{t:19,color:C.Xt,ancla:'start'})+texto(x0+286,226,'de ida',C.grafito,15.5,'end')+mat(x0+6,262,"𝒓^′(t) = −∂_2𝒉^* 𝒓(t)",{t:19,color:C.Yt,ancla:'start'})+texto(x0+286,262,'de vuelta',C.grafito,15.5,'end')+mat(x0+6,298,'𝒓(T) = ∇L(𝒔(T))',{t:19,color:C.Yt,ancla:'start'})+texto(x0+286,298,'aquí empieza',C.grafito,15.5,'end')+op(b,mat(x0+6,328,'𝒓(0) = ∇_𝒙 L',{t:19,color:C.Yt,ancla:'start'})+texto(x0+286,328,'lo que se buscaba',C.grafito,15.5,'end')));
  return [lamina(s,720,392,'Una trayectoria que avanza y su adjunto que regresa por ella')];
 },
 lee({K,m}){const n=Math.round(K/2)*2,M=cual(m),{w}=adj(n,M),e=dist(w[0],X0C);return M===0?`Se guardan ${n} estados y el gradiente es el de este programa, exacto.`:M===1?`No se guarda nada, pero al recalcular con pasos de Euler se regresa a una distancia de <b class="tQ">${fija(e)}</b> del inicio.`:'Cada paso tiene una inversa exacta. Se regresa al inicio sin haber guardado la trayectoria.'},
 meta:({K,m})=>{const n=Math.round(K/2)*2;return m[0]<.5&&dist(adj(n,cual(m)).w[0],X0C)<.02}
});

return {promediar,recompensa,ruido,deforma,mezclada,campo,adjuntocont};
})();
CURSO.m_curso_js.enciende(m_escenas_12_integrales_js);
})();
