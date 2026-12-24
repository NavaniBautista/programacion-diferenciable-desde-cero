'use strict';
(()=>{
const m_escenas_16_primer_orden_js=(()=>{
// Capítulo 16. Bajar con el gradiente: pasos, inercia, muestras, orillas y ceros exactos.
const {C,n2,lamina,texto,fuerte,mat,rotulo,rect,punto,linea,raya,trazo,op,fase,entre,mezcla,cifra,fija,miles,barra,elige,veces,uno,cual,valor,flecha,cable,mover,suave,normales,dado,si,no}=CURSO.m_dibujo_js;
const {plano,relieve,terreno,tinte}=CURSO.m_planos_js;
const {escena}=CURSO.m_guion_js;
const suma=v=>v.reduce((a,b)=>a+b,0),media=v=>suma(v)/v.length,pto=(a,b)=>suma(a.map((x,i)=>x*b[i]));
const memo=(tope=300)=>{const m=new Map();return (k,f)=>{if(m.has(k))return m.get(k);const v=f();if(m.size>tope)m.clear();m.set(k,v);return v}};
// Un camino que se corta al salir del cuadro.
const dentroDe=(c,p)=>p[0]>c.l&&p[0]<c.r&&p[1]>c.u&&p[1]<c.b,recorre=(c,ps)=>{const q=[];for(const p of ps){const a=[c.X(p[0]),c.Y(p[1])];if(!dentroDe(c,a)){const u=q.at(-1);if(u){let k=1;for(const [v,lo,hi,i] of [[a[0],c.l+2,c.r-2,0],[a[1],c.u+2,c.b-2,1]])if(v<lo||v>hi)k=Math.min(k,((v<lo?lo:hi)-u[i])/(v-u[i]));q.push([mezcla(u[0],a[0],k),mezcla(u[1],a[1],k)])}break}q.push(a)}return q};
const camina=(c,ps,t,T,g=3.2)=>{const f=Math.min(ps.length-1,Math.floor(t+1e-6)),z=t-f,v=ps.slice(0,f+1);if(z>1e-3&&f<ps.length-1)v.push(ps[f].map((x,i)=>mezcla(x,ps[f+1][i],z)));const q=recorre(c,v);return linea(q,C.lamina,g+2.4)+linea(q,C[T],g)+v.slice(0,f+1).filter(p=>dentroDe(c,[c.X(p[0]),c.Y(p[1])])).map(p=>c.punto(...p,C[T],3.8)).join('')+(dentroDe(c,[c.X(v.at(-1)[0]),c.Y(v.at(-1)[1])])?c.punto(...v.at(-1),C[T],7.5):'')};
// Una gráfica del error en potencias de diez.
const errores=(en,n,min,curvas,t,nx='vueltas')=>{const p=plano({x:[0,n],y:[min,1.2],en,xs:[0,n/2,n],nx});let a=p.arte;for(let y=min;y<=0;y+=2)a+=linea([[p.l,p.Y(y)],[p.r,p.Y(y)]],C.linea,1)+mat(p.l-7,p.Y(y)+6,y?`10^{${y}}`:'1',{t:14.5,color:C.suave,ancla:'end'});return a+curvas.map(([v,T,g=3.2,o=1])=>op(o,p.quebrada(v.map((z,i)=>[i,entre(Math.log10(Math.max(z,1e-30)),min-.5,3)]).slice(0,Math.floor(t)+1),C[T],g)+(t<v.length&&Math.log10(Math.max(v[Math.floor(t)],1e-30))>min&&Math.log10(v[Math.floor(t)])<1.2?p.punto(Math.floor(t),Math.log10(v[Math.floor(t)]),C[T],6):''))).join('')};

// ---------- 16.1 El tamaño del paso ----------
const MU1=.1,L1=(x,y)=>.5*(MU1*x*x+y*y),W1=[-1.85,.95],gd=(g,n=40)=>{const v=[W1];for(let i=0;i<n;i++){const [x,y]=v[i];v.push([x*(1-g*MU1),y*(1-g)])}return v},CB=()=>relieve('valle16',L1,{x:[-2.2,2.2],y:[-1.45,1.45],en:[16,16,430,283],n:64}),NB=veces(12,i=>.012+.0135*i*i);
const bajada=escena({
 tam:[720,388],
 controles:[barra('g','Paso γ',.05,2.2,.05,'P'),barra('t','Vueltas',0,40,1,'N',v=>cifra(v,0))],
 inicio:{g:.4,t:0,f:0},libre:{f:0},ajuste:{g:.4,t:12},
 pasos:[{ms:1800,a:{f:1}},{ms:3000,parejo:true,a:{t:12}},{ms:3000,parejo:true,a:{g:()=>1,t:u=>20*u,f:0}},{ms:3000,parejo:true,a:{g:()=>1.8,t:u=>20*u}},{ms:2600,parejo:true,a:{g:()=>2.1,t:u=>20*u}}],
 dibuja({g,t,f}){
  const c=CB(),v=gd(g),e=v.map(p=>L1(...p)/L1(...W1));let s=terreno(c,NB)+c.marco();
  const a=[c.X(W1[0]),c.Y(W1[1])];s+=op(f*(1-entre(t)),flecha(a[0],a[1],a[0]-MU1*W1[0]*95*f,a[1]+W1[1]*95*f,C.Y,4.4)+rotulo(a[0]+34,a[1]+70,'−∇L',C.Yt,17,'start'));
  s+=camina(c,v,t,'X')+c.punto(0,0,C.S,8);
  const z=g>2?'se aleja':g>1.95?'no avanza':g>1.05?'rebota de lado a lado':g<.3?'va muy lento':'baja derecho';
  s+=texto(231,328,'γ = '+fija(g),C.Pt,17)+fuerte(231,354,z,g>1.95?C.Qt:g<.3||g>1.05?C.Pt:C.St,17);
  s+=texto(588,28,'error respecto al inicio',C.grafito,16)+errores([500,46,200,230],40,-8,[[e,g>2?'Q':'X']],t)+texto(588,354,'después de '+Math.floor(t)+(Math.floor(t)===1?' vuelta: ':' vueltas: ')+(e[Math.floor(t)]<1e-3?e[Math.floor(t)].toExponential(0).replace('e-','×10^−'):e[Math.floor(t)]>99?cifra(e[Math.floor(t)],0):fija(e[Math.floor(t)],3)).replace(/×10\^−(\d+)/,(_,n)=>' × 10⁻'+[...n].map(d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d]).join('')),C.Xt,16);
  return [lamina(s,720,388,'Curvas de nivel de un valle alargado y el camino del descenso de gradiente')];
 },
 lee({g}){const r=Math.max(Math.abs(1-g*MU1),Math.abs(1-g));return `En cada vuelta la distancia al fondo se multiplica, a la larga, por <b class="t${r<1?'X':'Q'}">${fija(r)}</b>.${r>=1?' Como no es menor que 1, no converge.':''}`},
 meta:({g})=>Math.max(Math.abs(1-g*MU1),Math.abs(1-g))<.823
});

// ---------- 16.2 Una bola con inercia ----------
const MU2=1/30,L2=(x,y)=>.5*(MU2*x*x+y*y),W2=[-2.6,.6],bola=(g,nu,n=60)=>{const v=[W2];let u=[0,0];for(let i=0;i<n;i++){const [x,y]=v[i];u=[nu*u[0]-g*MU2*x,nu*u[1]-g*y];v.push([entre(x+u[0],-90,90),entre(y+u[1],-90,90)])}return v},CI=()=>relieve('valle17',L2,{x:[-3,3],y:[-1.55,1.55],en:[16,16,430,222],n:64}),NI=veces(12,i=>.008+.0105*i*i);
const inercia=escena({
 tam:[720,388],
 controles:[barra('g','Paso γ',.2,3.4,.1,'P'),barra('v','Inercia ν',0,.95,.05,'T'),barra('t','Vueltas',0,60,1,'N',v=>cifra(v,0))],
 inicio:{g:1.6,v:0,t:0,e:0},libre:{e:1},ajuste:{g:1.6,v:0,t:30},
 pasos:[{ms:3400,parejo:true,a:{t:30}},{ms:3600,parejo:true,a:{v:()=>.6,t:u=>30*u}},{ms:3600,parejo:true,a:{v:()=>.9,t:u=>30*u}},{ms:3600,parejo:true,a:{g:()=>2.8,v:()=>.5,t:u=>30*u}},{ms:1500,a:{e:1}}],
 dibuja({g,v,t,e}){
  const c=CI(),w=bola(g,v),r0=bola(1.9,0),E=q=>q.map(p=>L2(...p)/L2(...W2));let s=terreno(c,NI)+c.marco()+camina(c,w,t,'T')+c.punto(0,0,C.S,8);
  // La flecha de la velocidad acumulada.
  const i=Math.floor(t+1e-6),p=w[i],q=w[Math.max(0,i-1)],d=[p[0]-q[0],p[1]-q[1]],a=[c.X(p[0]),c.Y(p[1])];
  if(i&&dentroDe(c,a)&&v>0)s+=flecha(a[0],a[1],entre(a[0]+(c.X(p[0]+d[0]*v)-a[0])*1.4,20,442),entre(a[1]+(c.Y(p[1]+d[1]*v)-a[1])*1.4,20,234),C.P,3.4);
  const x0=24;s+=mat(x0,276,'𝒗^{t+1} = ν 𝒗^t − γ∇L(𝒘^t)',{t:20,color:C.Tt,ancla:'start'})+mat(x0,308,'𝒘^{t+1} = 𝒘^t + 𝒗^{t+1}',{t:20,color:C.Tt,ancla:'start'})+texto(x0,344,v<.01?'sin inercia es descenso de gradiente':v>.84?'con demasiada inercia se pasa y regresa':'la inercia cancela los rebotes',v>.84?C.Qt:C.grafito,16,'start');
  s+=texto(588,28,'error respecto al inicio',C.grafito,16)+errores([500,46,200,230],60,-8,[[E(r0),'X',2.6,e],[E(w),'T']],t)+op(e,linea([[474,344],[502,344]],C.X,3)+texto(510,350,'sin inercia, su mejor paso',C.Xt,15.5,'start'))+linea([[474,370],[502,370]],C.T,3.6)+texto(510,376,'con ν = '+fija(v),C.Tt,15.5,'start');
  return [lamina(s,720,388,'Un valle muy alargado y el camino de una bola que conserva parte de su velocidad')];
 },
 lee({g,v}){const w=bola(g,v),k=w.findIndex((_,i)=>w.slice(i).every(p=>L2(...p)<1e-4*L2(...W2)));return k<0?'En 60 vueltas todavía no se estabiliza abajo de una diezmilésima del error inicial.':`Baja de una diezmilésima del error inicial en <b class="tT">${k}</b> vueltas. El mejor descenso sin inercia necesita más de 60.`},
 meta:({g,v})=>{const w=bola(g,v),k=w.findIndex((_,i)=>w.slice(i).every(p=>L2(...p)<1e-4*L2(...W2)));return k>0&&k<=16}
});

// ---------- 16.3 Preguntarle a unos cuantos ----------
const NQ=48,WV=[.75,-.35],XQ=(()=>{const z=normales(3*NQ,72);return veces(NQ,i=>[1.35*z[3*i],.55*z[3*i+1]+.35*z[3*i],z[3*i+2]])})(),YQ=XQ.map(([a,b,e])=>a*WV[0]+b*WV[1]+.85*e),LQ=(x,y)=>media(XQ.map(([a,b],i)=>.5*(a*x+b*y-YQ[i])**2)),gQ=(w,i)=>{const [a,b]=XQ[i],r=a*w[0]+b*w[1]-YQ[i];return [r*a,r*b]};
const WQ=(()=>{let A=0,B=0,D=0,p=0,q=0;XQ.forEach(([a,b],i)=>{A+=a*a;B+=a*b;D+=b*b;p+=a*YQ[i];q+=b*YQ[i]});const d=A*D-B*B;return [(D*p-B*q)/d,(A*q-B*p)/d]})(),LMQ=LQ(...WQ),WI=[-1.35,1.25],SQ=(()=>{const r=dado(5);return veces(6000,()=>Math.floor(r()*NQ))})(),METQ=['Paso fijo','Paso que baja','Adam'],TOTQ=480;
const memoQ=memo();
function anda(m,g,k){return memoQ(m+'|'+g.toFixed(2)+'|'+k,()=>{const n=Math.floor(TOTQ/m),v=[WI];let c=0,M=[0,0],V=[0,0];for(let t=0;t<n;t++){const w=v[t],s=[0,0];for(let j=0;j<m;j++){const q=gQ(w,SQ[c++%6000]);s[0]+=q[0]/m;s[1]+=q[1]/m}
 if(k<2){const p=k?g/Math.sqrt(1+t*m/24):g;v.push([w[0]-p*s[0],w[1]-p*s[1]])}else{M=M.map((x,i)=>.9*x+.1*s[i]);V=V.map((x,i)=>.99*x+.01*s[i]**2);const a=1-.9**(t+1),b=1-.99**(t+1);v.push(w.map((x,i)=>x-g*M[i]/a/(Math.sqrt(V[i]/b)+1e-8)))}}return v})}
const final=(m,g,k)=>{const v=anda(m,g,k),u=v.slice(-Math.max(1,Math.floor(v.length/6)));return media(u.map(p=>LQ(...p)-LMQ))};
const muestras=escena({
 tam:[720,404],
 controles:[barra('m','Ejemplos por paso',1,48,1,'Z',v=>cifra(v,0)),barra('g','Paso γ',.02,.6,.02,'P'),elige('k','Método',METQ,'Y')],
 inicio:{m:1,g:.12,k:[1,0,0],t:0,c:.05,a:0,e:0},libre:{t:1,c:0,a:0,e:1},ajuste:{m:1,g:.12,k:[1,0,0]},
 pasos:[{ms:2000,parejo:true,a:{c:1}},{ms:1400,a:{a:1}},{ms:4400,parejo:true,a:{t:1,c:0,a:0,e:1},ventana:{c:[0,.1],a:[0,.1],e:[0,.1]}},{ms:3000,parejo:true,a:{m:()=>12,g:()=>.4,t:u=>u}},{ms:3600,parejo:true,a:{m:()=>1,g:()=>.12,k:()=>[0,1,0],t:u=>u}}],
 dibuja({m,g,k,t,c,a,e}){
  const R=relieve('muestras16',LQ,{x:[-1.9,2.1],y:[-1.75,1.75],en:[16,16,400,350],n:60}),nv=veces(11,i=>LMQ+.03+.034*i*i),n=Math.round(m),K=cual(k),v=anda(n,g,K);let s=terreno(R,nv)+R.marco();
  const p0=[R.X(WI[0]),R.Y(WI[1])],lim=(x,y)=>[entre(x,20,412),entre(y,20,362)],E=16;
  // En el punto inicial, lo que pide cada ejemplo.
  s+=op(c>0?1:0,veces(NQ,i=>{const q=gQ(WI,i),o=entre(c*(NQ+6)-i,0,1),z=lim(p0[0]-q[0]*E,p0[1]+q[1]*E);return op(o*.8,flecha(p0[0],p0[1],...z,C.Z,1.5))}).join(''));
  const gm=[0,1].map(j=>media(veces(NQ,i=>gQ(WI,i)[j])));s+=op(a,flecha(p0[0],p0[1],p0[0]-gm[0]*E*1.6,p0[1]+gm[1]*E*1.6,C.Y,6)+rotulo(p0[0]-gm[0]*E*1.6+10,p0[1]+gm[1]*E*1.6+20,'el promedio',C.Yt,15.5,'start'));
  const j=Math.max(1,Math.floor(t*(v.length-1)));if(t>.002){const q=recorre(R,v.slice(0,j+1));s+=linea(q,C.lamina,4.4,'none','opacity=".7"')+linea(q,C.Y,2.1)+(dentroDe(R,[R.X(v[j][0]),R.Y(v[j][1])])?R.punto(...v[j],C.Y,7):'')}
  s+=R.punto(...WQ,C.S,8)+(t<.01?R.punto(...WI,C.P,7):R.punto(...WI,C.P,5.5));
  const x0=452,q=plano({x:[0,TOTQ],y:[-3.4,.8],en:[492,52,206,196],xs:[0,240,480],nx:'gradientes de un ejemplo'});let h=texto(588,28,'error que falta bajar',C.grafito,16)+q.arte;for(let y=-3;y<=0;y++)h+=linea([[q.l,q.Y(y)],[q.r,q.Y(y)]],C.linea,1)+mat(q.l-7,q.Y(y)+6,y?`10^{${y}}`:'1',{t:14.5,color:C.suave,ancla:'end'});
  h+=q.quebrada(v.slice(0,j+1).filter((_,i)=>i%Math.max(1,Math.floor(3/n))===0).map((p,i)=>[i*Math.max(1,Math.floor(3/n))*n,entre(Math.log10(Math.max(1e-4,LQ(...p)-LMQ)),-3.4,.8)]),C.Y,2);
  s+=op(.1+.9*e,h)+op(e,texto(x0,330,Math.floor(TOTQ/n)+' pasos de '+n+(n===1?' ejemplo':' ejemplos'),C.Zt,16,'start')+texto(x0,356,'error final medio',C.grafito,16,'start')+fuerte(700,356,fija(final(n,g,K),3),final(n,g,K)<.01?C.St:C.Yt,18,'end'));
  s+=texto(216,390,c>.5?'cada ejemplo pide moverse a un lado distinto':'el camino, con 480 gradientes en total',C.grafito,16);
  return [lamina(s,720,404,'Curvas de nivel de un error promedio y el camino que se sigue preguntando a unos cuantos ejemplos')];
 },
 lee({m,g,k}){const n=Math.round(m);return `Con ${n} ${n===1?'ejemplo':'ejemplos'} por paso alcanzan ${Math.floor(TOTQ/n)} pasos. Al final el error queda en <b class="tY">${fija(final(n,g,cual(k)),3)}</b>.`},
 meta:({m,g,k})=>final(Math.round(m),g,cual(k))<.01
});

// ---------- 16.4 No salirse de la orilla ----------
const FORM=['Caja','Disco','Triángulo'],TRI=[[-1.15,-.85],[1.35,-.75],[-.2,1.2]],proyK=[([x,y])=>[entre(x,-1.05,1.05),entre(y,-.8,.8)],([x,y])=>{const r=Math.hypot(x,y);return r<=1.05?[x,y]:[x/r*1.05,y/r*1.05]},p=>{const den=(a,b)=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]);if(TRI.every((a,i)=>den(a,TRI[(i+1)%3])>=0))return p;let m=[p,1e9];TRI.forEach((a,i)=>{const b=TRI[(i+1)%3],d=[b[0]-a[0],b[1]-a[1]],t=entre(((p[0]-a[0])*d[0]+(p[1]-a[1])*d[1])/(d[0]**2+d[1]**2)),q=[a[0]+t*d[0],a[1]+t*d[1]],D=Math.hypot(p[0]-q[0],p[1]-q[1]);if(D<m[1])m=[q,D]});return m[0]}];
const HB=[[1,.35],[.35,.6]],GB=.6,WB=[.4,-.68],gradB=(w,c)=>{const d=[w[0]-c[0],w[1]-c[1]];return [pto(HB[0],d),pto(HB[1],d)]};
const borde=escena({
 tam:[720,392],
 controles:[elige('k','Lugar permitido',FORM,'S'),barra('t','Vueltas',0,16,1,'N',v=>cifra(v,0))],sueltos:['c'],
 asas:[{nombre:'Mínimo libre',mueve:'c',donde:({c})=>[238+c[0]*100,196-c[1]*100],suelta:([x,y])=>({c:[entre((x-238)/100,-2,2),entre((196-y)/100,-1.6,1.6)]})}],
 inicio:{k:[1,0,0],t:0,c:[1.7,.15],o:0,n:0},libre:{o:0,n:1},ajuste:{k:[0,1,0],t:16,c:[1.7,.15]},
 pasos:[{ms:2000,a:{t:1}},{ms:1600,a:{o:1}},{ms:3000,parejo:true,a:{t:16,o:0},ventana:{o:[0,.1]}},{ms:1600,a:{n:1}},{ms:2600,a:{k:()=>[0,1,0]}}],
 dibuja({k,t,c,o,n}){
  const K=cual(k),P=proyK[K],X=x=>238+x*100,Y=y=>196-y*100,g=GB,v=[P(WB)];const libre=[];for(let i=0;i<16;i++){const d=gradB(v[i],c),q=[v[i][0]-g*d[0],v[i][1]-g*d[1]];libre.push(q);v.push(P(q))}
  let s=rect(16,16,444,360,C.lamina,C.raya,1.3,8);
  const forma=(f,st,w)=>K===0?rect(X(-1.05),Y(.8),210,160,f,st,w,3):K===1?punto(X(0),Y(0),105,f,st,w):linea([...TRI,TRI[0]].map(p=>[X(p[0]),Y(p[1])]),st,w,f);
  s+=forma(C.Ss,'none',0);
  // Las curvas de nivel son elipses alrededor del mínimo libre.
  const tr=HB[0][0]+HB[1][1],de=HB[0][0]*HB[1][1]-HB[0][1]**2,l1=(tr+Math.sqrt(tr*tr-4*de))/2,l2=tr-l1,an=Math.atan2(l1-HB[0][0],HB[0][1]);s+=`<clipPath id="orilla16"><rect x="17" y="17" width="442" height="358" rx="8"/></clipPath><g clip-path="url(#orilla16)">`+veces(9,i=>{const r=.22+i*.36;return `<ellipse cx="${n2(X(c[0]))}" cy="${n2(Y(c[1]))}" rx="${n2(100*r/Math.sqrt(l1))}" ry="${n2(100*r/Math.sqrt(l2))}" transform="rotate(${n2(-an*180/Math.PI)} ${n2(X(c[0]))} ${n2(Y(c[1]))})" fill="none" stroke="${C.cota}" stroke-width="1.2" opacity=".7"/>`}).join('')+'</g>';
  s+=forma('none',C.S,3);
  const f=Math.floor(t+1e-6),z=t-f,A=([x,y])=>[entre(X(x),20,456),entre(Y(y),20,372)];
  // Primero el paso libre y luego el regreso a la orilla.
  const cam=v.slice(0,f+1).map(A);s+=linea(cam,C.X,3.2);
  const i=f<16?f:15,u=z>0?z:o>.01?1:0,base=z>0?f:Math.max(0,f-1);if((u>0||o>.01)&&base<16){const a=A(v[base]),b=A(libre[base]),d=A(v[base+1]),k1=entre(u*2),k2=entre(u*2-1),oo=z>0?1:o;s+=op(oo,linea([a,[mezcla(a[0],b[0],k1),mezcla(a[1],b[1],k1)]],C.Y,3)+op(k2,raya(b,[mezcla(b[0],d[0],k2),mezcla(b[1],d[1],k2)],C.S,3,'6 5'))+punto(...b.map((x,j)=>mezcla(a[j],x,k1)),5.5,C.Y,C.lamina,2))}
  s+=cam.map(q=>punto(...q,4,C.X)).join('');const fin=z>0?A(v[f]):A(v[f]);s+=punto(...fin,8,C.X,C.lamina,2.4);
  // En la solución, la pendiente empuja contra la orilla.
  const w=v[f],G=gradB(w,c),L=Math.hypot(...G);s+=op(n*(L>.05?1:0),flecha(...A(w),entre(A(w)[0]-G[0]/L*74,20,456),entre(A(w)[1]+G[1]/L*74,20,372),C.Y,4.4));
  s+=punto(X(c[0]),Y(c[1]),8,C.P,C.lamina,2.4)+rotulo(entre(X(c[0]),72,404),Y(c[1])+(c[1]<-1.35?-16:28),'mínimo libre',C.Pt,15.5);
  const x0=486,des=Math.hypot(w[0]-P([w[0]-g*G[0],w[1]-g*G[1]])[0],w[1]-P([w[0]-g*G[0],w[1]-g*G[1]])[1]);
  s+=texto(x0,52,'1. un paso de gradiente',C.Yt,16.5,'start')+texto(x0,80,'2. regresar al punto',C.St,16.5,'start')+texto(x0,102,'permitido más cercano',C.St,16.5,'start');
  s+=op(n,rect(x0-8,150,222,96,C.Ys,'none',0,10)+texto(x0+4,178,'pendiente en este punto',C.Yt,16,'start')+fuerte(x0+4,206,fija(L),C.Yt,20,'start')+texto(x0+4,232,L<.02?'es el mínimo libre':'no es cero',C.grafito,15.5,'start')+texto(x0,284,'un paso más lo mueve',C.grafito,16,'start')+fuerte(x0,312,fija(des,3),des<.004?C.St:C.Xt,20,'start'));
  return [lamina(s,720,392,'Un conjunto permitido, las curvas de nivel de una función y los pasos que se proyectan a la orilla')];
 },
 lee({k,c}){const P=proyK[cual(k)];let w=P(WB);for(let i=0;i<60;i++){const d=gradB(w,c);w=P([w[0]-GB*d[0],w[1]-GB*d[1]])}const L=Math.hypot(...gradB(w,c));return L<.01?'El mínimo libre está permitido: la orilla no estorba y la pendiente termina en cero.':`En la solución la pendiente vale ${fija(L)} y empuja de frente contra la orilla. Arrastra el mínimo libre.`},
 solucion:{k:[1,0,0],c:[1.9,1.5]},
 meta:({k,c})=>{if(k[0]<.5)return false;let w=proyK[0]([0,0]);for(let i=0;i<80;i++){const d=gradB(w,c);w=proyK[0]([w[0]-GB*d[0],w[1]-GB*d[1]])}return Math.abs(Math.abs(w[0])-1.05)<1e-3&&Math.abs(Math.abs(w[1])-.8)<1e-3}
});

// ---------- 16.5 Ceros exactos ----------
const PL=7,BL=[2.1,-1.5,.95,0,0,.35,0],HL=['X','Y','P','N','Z','T','R'],DLa=(()=>{const z=normales(30*(PL+1),246),A=veces(30,i=>{const b=z.slice(i*(PL+1),(i+1)*(PL+1));return veces(PL,j=>b[j]+.35*b[(j+1)%PL])}),y=A.map((a,i)=>pto(a,BL)+.7*z[i*(PL+1)+PL]);return {A,y}})();
const GL=veces(PL,i=>veces(PL,j=>media(DLa.A.map(a=>a[i]*a[j])))),CL=veces(PL,i=>media(DLa.A.map((a,k)=>a[i]*DLa.y[k]))),blando=(x,l)=>Math.sign(x)*Math.max(Math.abs(x)-l,0),memoLa=memo(600);
const lasso=l=>memoLa(l.toFixed(3),()=>{let w=veces(PL,()=>0);for(let k=0;k<160;k++)for(let j=0;j<PL;j++)w[j]=blando(CL[j]-suma(GL[j].map((g,i)=>i===j?0:g*w[i])),l)/GL[j][j];return w});
const cresta=l=>memoLa('c'+l.toFixed(3),()=>{let w=veces(PL,()=>0);for(let k=0;k<200;k++)for(let j=0;j<PL;j++)w[j]=(CL[j]-suma(GL[j].map((g,i)=>i===j?0:g*w[i])))/(GL[j][j]+l);return w});
const esparsa=escena({
 tam:[720,400],
 controles:[barra('l','Fuerza λ',0,2.4,.02,'P'),elige('k','Se castiga',['Valor absoluto','Cuadrado'],'R')],
 inicio:{l:.02,k:[1,0],s:0,p:0},libre:{s:1,p:1},ajuste:{l:.2,k:[1,0]},
 pasos:[{ms:2600,a:{l:.8}},{ms:2200,a:{p:1,l:.3}},{ms:3000,a:{l:1.5}},{ms:1500,a:{s:1}},{ms:2400,a:{k:()=>[0,1]}}],
 dibuja({l,k,s:z,p}){
  const K=cual(k),f=K?cresta:lasso,w=f(l),q=plano({x:[0,2.4],y:[-1.75,2.35],en:[356,36,340,284],xs:[0,.6,1.2,1.8,2.4]}),cu=memoLa('todo'+K,()=>veces(49,i=>f(i*.05)));let s='';
  // La función que encoge.
  const g=plano({x:[-2.6,2.6],y:[-2.6,2.6],en:[24,36,276,276],xs:[],cruz:true}),en=x=>K?x/(1+l):blando(x,l);
  s+=texto(162,24,'lo que hace el proximal con cada número',C.Rt,16)+rect(24,36,276,276,C.lamina,C.raya,1.2,6)+g.arte+g.recta(1,0,C.raya,1.8,{guion:'5 5'})+(K?'':rect(g.X(-l),36,g.X(l)-g.X(-l),276,C.Ss,'none',0,0,'fill-opacity=".8"'))+g.curva(en,C.R,4.4,{n:240});
  s+=op(z*(K?0:1),texto(162,338,`lo que mide menos de ${fija(l)} se vuelve 0`,C.St,16))+op(K,texto(162,338,'todo se encoge, nada llega a 0',C.Qt,16));
  // Los siete coeficientes al cambiar la fuerza.
  s+=op(.12+.88*p,q.arte+linea([[q.l,q.Y(0)],[q.r,q.Y(0)]],C.raya,1.6)+veces(PL,j=>q.quebrada(cu.map((v,i)=>[i*.05,v[j]]),C[HL[j]],3)).join('')+raya([q.X(l),q.u],[q.X(l),q.b],C.P,2,'5 5')+w.map((v,j)=>q.punto(l,v,C[HL[j]],5.4)).join('')+texto(526,24,'los siete parámetros del modelo',C.grafito,16)+mat(526,362,'λ',{t:20,color:C.Pt}));
  const n=w.filter(v=>Math.abs(v)>1e-9).length;s+=op(p,fuerte(526,390,n===PL?'los siete siguen vivos':n===0?'todos valen cero':n===1?'queda uno distinto de cero':`quedan ${n} distintos de cero`,n<PL?C.St:C.grafito,16.5));
  return [lamina(s,720,400,'La función que encoge números hacia el cero y siete parámetros que desaparecen uno por uno')];
 },
 lee({l,k}){const K=cual(k),w=(K?cresta:lasso)(l),n=w.filter(v=>Math.abs(v)>1e-9).length;return K?'Con el cuadrado, todos los parámetros se hacen chicos, pero ninguno desaparece.':`Con λ = ${fija(l)} quedan <b class="tS">${n}</b> de ${PL} parámetros. Los otros valen cero exacto.`},
 meta:({l,k})=>k[0]>.5&&lasso(l).filter(v=>Math.abs(v)>1e-9).length===3
});

return {bajada,inercia,muestras,borde,esparsa};
})();
CURSO.m_curso_js.enciende(m_escenas_16_primer_orden_js);
})();
