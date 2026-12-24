'use strict';
(()=>{
const m_escenas_09_segundo_js=(()=>{
// Capítulo 9. Segundas derivadas sin construir matrices.
const {C,n2,lamina,texto,fuerte,mat,rotulo,rect,punto,linea,raya,trazo,op,fase,entre,mezcla,cifra,fija,miles,barra,elige,veces,uno,cual,valor,flecha,normales,ovalo,mover,caja,cable}=CURSO.m_dibujo_js;
const {plano,barras,casilla,relieve,terreno,tinte}=CURSO.m_planos_js;
const {escena}=CURSO.m_guion_js;
const suma=v=>v.reduce((a,b)=>a+b,0),G=Math.PI/180,pto=(a,b)=>suma(a.map((x,i)=>x*b[i]));

// ---------- 9.1 Cómo cambia el gradiente ----------
const valle=(x,y)=>.9*x*x+.16*y*y+.3*x*y+.06*x**3,gv=(x,y)=>[1.8*x+.3*y+.18*x*x,.32*y+.3*x],Hv=(x,y,v)=>[(1.8+.36*x)*v[0]+.3*v[1],.3*v[0]+.32*v[1]];
const CV=()=>relieve('valle9',valle,{x:[-1.6,2.1],y:[-1.5,1.9],en:[14,16,338,311],n:58}),NV=veces(11,i=>.03+i*i*.045),W9=[-.5,-.9];
const FORMAS=[['atrás','atrás',3,2],['adelante','atrás',2.5,1],['atrás','adelante',3,1.6],['adelante','adelante',0,.3]];
const cambia=escena({
 tam:[720,392],
 controles:[barra('q','Dirección <i>v</i>',-20,90,5,'T',v=>cifra(v,0)+'°'),barra('p','Parámetros P',1,6,.5,'P',v=>miles(10**v))],sueltos:['e'],
 zonas:S=>FORMAS.map((f,i)=>({x:462+(i%2)*122,y:96+Math.floor(i/2)*100,w:114,h:92,nombre:`Hacia ${f[0]} sobre hacia ${f[1]}`,puesta:S.e[i]>.5,parche:{e:uno(i,4)}})),
 inicio:{q:60,d:.02,m:0,t:0,p:1,e:[0,1,0,0]},libre:{d:1.4,m:1,t:1},ajuste:{q:60,p:3,e:[0,1,0,0]},
 pasos:[{ms:1900,a:{d:1.6}},{ms:1500,a:{m:1}},{ms:2400,a:{d:.3}},{ms:1500,a:{t:1,d:1.4}},{ms:2600,a:{p:6}}],
 dibuja({q,d,m,t,p,e}){
  const c=CV(),v=[Math.cos(q*G),Math.sin(q*G)],a=W9,b=[a[0]+d*v[0],a[1]+d*v[1]],ga=gv(...a),gb=gv(...b),h=Hv(...a,v),E=72,X=x=>c.X(x),Y=y=>c.Y(y);let s=terreno(c,NV)+c.marco();
  const vec=(o,g,col,w=4)=>flecha(X(o[0]),Y(o[1]),X(o[0])+g[0]*E,Y(o[1])-g[1]*E,C.lamina,w+4)+flecha(X(o[0]),Y(o[1]),X(o[0])+g[0]*E,Y(o[1])-g[1]*E,col,w);
  s+=linea([[X(a[0]),Y(a[1])],[X(b[0]),Y(b[1])]],C.T,4)+(d>.15?flecha(X(a[0]),Y(a[1]),X(b[0]),Y(b[1]),C.T,4):'');
  s+=vec(a,ga,C.Y)+vec(b,gb,C.Y)+c.punto(...a,C.X,7)+c.punto(...b,C.T,6.5);
  // La diferencia de los dos gradientes, dividida entre la separación.
  const D=[(gb[0]-ga[0])/Math.max(d,.02),(gb[1]-ga[1])/Math.max(d,.02)];
  s+=op(m,raya([X(b[0])+ga[0]*E,Y(b[1])-ga[1]*E],[X(b[0]),Y(b[1])],C.Y,2,'5 4')+vec(a,D,C.R,5)+mat(X(a[0])+D[0]*E+(D[0]>0?12:-12),Y(a[1])-D[1]*E+4,'𝑯𝒗',{t:21,color:C.Rt,halo:true,ancla:D[0]>0?'start':'end'}));
  const px=X(b[0])+gb[0]*E,orilla=px>330;s+=mat(px+(orilla?-4:gb[0]>0?10:-10),Y(b[1])-gb[1]*E-(orilla?13:6),'∇f',{t:19,color:C.Yt,halo:true,ancla:gb[0]>0&&!orilla?'start':'end'});
  s+=op(m,rotulo(184,350,'(cambio del gradiente) / δ',C.Rt,16)+rotulo(184,374,'le falta '+fija(Math.hypot(D[0]-h[0],D[1]-h[1]))+' para ser 𝐇𝐯',C.grafito,15.5));
  // Las cuatro maneras de combinar los modos.
  const N=10**p,X0=462,Y0=96;let k='';
  k+=texto(X0+118,28,'se deriva hacia…',C.grafito,16)+texto(X0+57,56,'atrás',C.Yt,17)+texto(X0+179,56,'adelante',C.Tt,17)+texto(X0+118,80,'(primera vez)',C.suave,14)+texto(X0-10,Y0+42,'y luego',C.suave,14,'end')+texto(X0-10,Y0+60,'atrás',C.Yt,16.5,'end')+texto(X0-10,Y0+142,'y luego',C.suave,14,'end')+texto(X0-10,Y0+160,'adelante',C.Tt,16.5,'end');
  const orden=[0,2,1,3]; // por renglones: segundo modo; por columnas: primer modo
  orden.forEach((f,i)=>{const x=X0+(i%2)*122,y=Y0+Math.floor(i/2)*100,malo=f===3,cor=malo?2*N:FORMAS[f][2]*2,on=e[f];
   k+=rect(x,y,114,92,malo?C.Qs:f===1?C.Ss:C.caja,on>.5?(malo?C.Q:C.S):C.raya,on>.5?3:1.6,9)+fuerte(x+57,y+38,malo?miles(cor):'unas '+cifra(cor,0),malo?C.Qt:C.tinta,malo&&p>4.6?15.5:19)+texto(x+57,y+58,'corridas',C.grafito,14.5)+texto(x+57,y+80,['más memoria','la mejor','más memoria','crece con P'][f],malo?C.Qt:f===1?C.St:C.suave,14.5)});
  k+=fuerte(X0+118,Y0+226,'con '+miles(N)+' parámetros',C.Pt,16.5);
  s+=op(.1+.9*t,k);
  return [lamina(s,720,392,'El gradiente en dos puntos cercanos y las cuatro maneras de calcular su cambio')];
 },
 lee({q,p,e}){const k=cual(e);return k===3?`Hacia adelante dos veces da una entrada a la vez: ${miles(2*10**p)} corridas con ${miles(10**p)} parámetros.`:'Las tres combinaciones que usan el modo hacia atrás cuestan unas cuantas corridas, sin importar cuántos parámetros haya.'},
 solucion:{e:[0,0,0,1]},
 meta:({e})=>e[3]>.5
});

// ---------- 9.2 Una curvatura que nunca es negativa ----------
const f9=w=>1.25*Math.sin(1.15*w)+.25*w,d9=w=>1.4375*Math.cos(1.15*w)+.25,dd9=w=>-1.653125*Math.sin(1.15*w),Y9=.45;
const aproxima=escena({
 tam:[720,400],
 controles:[barra('w','Parámetro <i>w</i>',-2.6,3.2,.05,'P')],
 inicio:{w:-2.1,h:0,g:0,l:0},libre:{h:1,g:1,l:1},ajuste:{w:1.6},
 pasos:[{ms:2400,a:{w:1.9}},{ms:1500,a:{h:1}},{ms:1500,a:{l:1}},{ms:1500,a:{g:1}},{ms:2800,a:{w:.62}}],
 dibuja({w,h,g,l}){
  const p=plano({x:[-2.8,3.4],y:[-1.9,2.1],en:[36,40,306,270],xs:[-2,-1,0,1,2,3],ys:[-1,0,1],cruz:true}),q=plano({x:[-2.8,3.4],y:[-.35,2.4],en:[394,40,306,270],xs:[-2,-1,0,1,2,3],ys:[0,1,2],cruz:true}),F=f9(w),d=d9(w),r=F-Y9,L=.5*r*r,gr=r*d,H=d*d+r*dd9(w),N=d*d;let s='';
  s+=mat(189,24,'f(w)',{t:20,color:C.Xt})+p.arte+raya([p.l,p.Y(Y9)],[p.r,p.Y(Y9)],C.S,2.4,'8 6')+rotulo(p.l+4,p.Y(Y9)-8,'la meta',C.St,15.5,'start')+op(l,p.recta(d,F-d*w,C.T,3))+p.curva(f9,C.X,3.4)+linea([[p.X(w),p.Y(F)],[p.X(w),p.Y(Y9)]],C.Q,3)+p.punto(w,F,C.X,8);
  s+=mat(547,24,'L(w) = ½(f(w) − y)^2',{t:20,color:C.Qt})+q.arte+q.curva(v=>.5*(f9(v)-Y9)**2,C.Q,3.4)+op(h,q.curva(v=>L+gr*(v-w)+.5*H*(v-w)**2,C.R,2.8,{guion:'8 6'}))+op(g,q.curva(v=>L+gr*(v-w)+.5*N*(v-w)**2,C.S,3))+q.punto(w,L,C.P,8);
  s+=op(h,linea([[394,352],[422,352]],C.R,3.4,'none','stroke-dasharray="8 6"')+texto(432,358,'curvatura verdadera',C.Rt,16.5,'start')+fuerte(700,358,fija(H),H<0?C.Qt:C.Rt,19,'end'))+op(g,linea([[394,382],[422,382]],C.S,3.4)+texto(432,388,'Gauss–Newton',C.St,16.5,'start')+fuerte(700,388,fija(N),C.St,19,'end'));
  s+=op(l,texto(36,358,'se cambia f por su recta tangente',C.Tt,16.5,'start')+texto(36,384,'y se deja el cuadrado como está',C.grafito,16.5,'start'));
  return [lamina(s,720,400,'Una función no lineal, su pérdida y dos parábolas que la aproximan')];
 },
 lee({w}){const d=d9(w),r=f9(w)-Y9,H=d*d+r*dd9(w);return `La curvatura verdadera es <b class="t${H<0?'Q':'R'}">${fija(H)}</b> y la de Gauss–Newton, <b class="tS">${fija(d*d)}</b>.${H<0?' La parábola verdadera se abre hacia abajo: no tiene un mínimo al cual ir.':''}`},
 meta:({w})=>Math.abs((f9(w)-Y9)*dd9(w))<.03
});

// ---------- 9.3 Cuánto dice un dato ----------
const NF=260,F1=normales(NF,611),F2=normales(NF,612);
const informa=escena({
 tam:[720,398],
 controles:[barra('a','Ancho en σ<sub>1</sub>',.35,1.5,.05,'Z'),barra('q','Giro',0,90,5,'N',v=>cifra(v,0)+'°'),elige('o','Los datos salen',['Del modelo','De otro lado'],'Z')],
 inicio:{a:1.2,q:30,o:[1,0],n:1,s:0,e:0},libre:{n:NF,s:1,e:1},ajuste:{a:1.2,q:0,o:[1,0]},
 pasos:[{ms:2400,parejo:true,a:{n:60}},{ms:1600,a:{s:1}},{ms:2400,parejo:true,a:{n:NF,e:1},ventana:{n:[0,.6],e:[.5,1]}},{ms:2600,a:{a:.4}},{ms:1500,a:{o:()=>[0,1]}}],
 dibuja({a,q,o,n,s:z,e}){
  const b=.62,c=Math.cos(q*G),d=Math.sin(q*G),M=Math.round(n),otro=o[1]>.5,E=88,xA=176,xB=540,yc=179;let s='';
  const gira=([x,y])=>[c*x-d*y,d*x+c*y];
  s+=rect(20,32,312,294,C.lamina,C.raya,1.4,8)+rect(384,32,312,294,C.lamina,C.raya,1.4,8)+fuerte(176,22,'datos posibles',C.Zt,17)+fuerte(540,22,'gradiente que produce cada uno',C.Yt,17);
  for(const x of [xA,xB])s+=linea([[x-146,yc],[x+146,yc]],C.linea,1.3)+linea([[x,40],[x,318]],C.linea,1.3);
  const elipse=(x,u,w,col,o2,gu)=>ovalo(0,0,u*E,w*E,'none',col,3,gu?`stroke-dasharray="${gu}"`:''),pon=(x,k)=>`<g transform="translate(${x} ${yc}) rotate(${n2(-q)})">${k}</g>`;
  let mx=0,my=0;
  for(let i=0;i<M;i++){
   // Del modelo: normal con desviaciones a y b. De otro lado: más angosta y corrida.
   const y=otro?[.45*F1[i]+.55,.4*F2[i]-.35]:[a*F1[i],b*F2[i]],g=[y[0]/a/a*-1,y[1]/b/b*-1],Yg=gira(y),Gg=gira(g);mx+=Gg[0]/M;my+=Gg[1]/M;
   const cabe=(x,y)=>Math.abs(x)<1.7&&Math.abs(y)<1.58;
   if(cabe(...Yg))s+=punto(xA+Yg[0]*E,yc-Yg[1]*E,3.4,C.Z,'none',0,'opacity=".6"');
   if(cabe(Gg[0]*.42,Gg[1]*.42))s+=op(z,punto(xB+Gg[0]*.42*E,yc-Gg[1]*.42*E,3.4,C.Y,'none',0,'opacity=".55"'))}
  s+=pon(xA,elipse(xA,a,b,C.Zt))+op(e,pon(xB,elipse(xB,.42/a,.42/b,C.R,1,'9 6')));
  s+=op(z,punto(xB+entre(mx*.42,-1.5,1.5)*E,yc-entre(my*.42,-1.4,1.4)*E,7,C.Yt,C.lamina,2.4));
  s+=punto(xA,yc,5,C.P,C.lamina,2)+op(e,texto(176,356,'ancho '+fija(a)+' y '+fija(b),C.Zt,17)+fuerte(540,356,'información '+fija(1/a/a)+' y '+fija(1/b/b),C.Rt,17)+texto(540,384,otro?'la nube no está centrada ni tiene esa forma':'la elipse es la hessiana del error',otro?C.Qt:C.grafito,16));
  return [lamina(s,720,398,'Muestras de una distribución y los gradientes que producen')];
 },
 lee({a,o}){return o[1]>.5?'Si los datos no salen del modelo, la dispersión de los gradientes ya no es la matriz de Fisher.':`En la dirección de σ<sub>1</sub> la información es 1/σ<sub>1</sub>² = <b class="tR">${fija(1/a/a)}</b>. Mientras más angosta la distribución, más dice cada dato.`},
 meta:({a,o})=>o[0]>.5&&Math.abs(1/a/a-4)<.05
});

// ---------- 9.4 Resolver sin tener la matriz ----------
const U9=[1.5,1.1],matK=k=>{const a=.45,c=Math.cos(a),s=Math.sin(a),l=[1,k];return [[l[0]*c*c+l[1]*s*s,(l[0]-l[1])*c*s],[(l[0]-l[1])*c*s,l[0]*s*s+l[1]*c*c]]};
function camina(k,cg,T){const H=matK(k),sol=U9,u=[pto(H[0],sol),pto(H[1],sol)];let v=[-1.3,-.9],r=u.map((x,i)=>x-pto(H[i],v)),p=[...r];const ps=[v];for(let t=0;t<T;t++){const q=H.map(f=>pto(f,p)),rr=pto(r,r);if(rr<1e-20){ps.push(v);continue}const a=pto(r,cg?r:p)/pto(p,q);v=v.map((x,i)=>x+a*p[i]);const r2=r.map((x,i)=>x-a*q[i]);if(cg){const b=pto(r2,r2)/rr;p=r2.map((x,i)=>x+b*p[i])}else p=[...r2];r=r2;ps.push(v)}return ps}
const memoG=new Map();
function grande(k,cg){const key=k.toFixed(2)+cg;if(memoG.has(key))return memoG.get(key);const n=60,l=veces(n,i=>k**(i/(n-1))),u=veces(n,()=>1);let v=l.map(()=>0),r=[...u],p=[...r];const e=[0];const n0=Math.sqrt(n);for(let t=0;t<60;t++){const q=p.map((x,i)=>x*l[i]),rr=pto(r,r);if(rr<1e-26){e.push(-13);continue}const a=rr/pto(p,q);v=v.map((x,i)=>x+a*p[i]);const r2=r.map((x,i)=>x-a*q[i]);p=cg?r2.map((x,i)=>x+pto(r2,r2)/rr*p[i]):[...r2];r=r2;e.push(Math.log10(Math.sqrt(pto(r,r))/n0+1e-13))}if(memoG.size>200)memoG.clear();memoG.set(key,e);return e}
const conjugado=escena({
 tam:[720,396],
 controles:[barra('t','Pasos',0,12,1,'S',v=>cifra(v,0)),barra('k','Condición κ',1,100,1,'R',v=>cifra(v,0)),elige('m','Método',['Bajar derecho','Gradiente conjugado'],'S')],
 inicio:{t:0,k:12,m:[1,0],b:0},libre:{b:1},ajuste:{t:2,k:12,m:[1,0]},
 pasos:[{ms:1500,parejo:true,a:{t:1}},{ms:3200,parejo:true,a:{t:8}},{ms:2600,parejo:true,a:{m:()=>[0,1],t:u=>2*u}},{ms:1500,a:{b:1}},{ms:2600,a:{k:100}}],
 dibuja({t,k,m,b}){
  const cg=m[1]>.5,H=matK(Math.round(k*2)/2),fn=(x,y)=>{const d=[x-U9[0],y-U9[1]];return .5*(d[0]*pto(H[0],d)+d[1]*pto(H[1],d))},c=relieve('cg'+Math.round(k*2),fn,{x:[-2,2.4],y:[-1.7,2],en:[16,18,360,303],n:62}),nv=veces(11,i=>.02*(k+3)*(i+.6)**2*.35);
  let s=terreno(c,nv)+c.marco();const T=Math.floor(t+1e-6),z=t-T,ps=camina(k,cg,T+1),va=ps.slice(0,T+1);if(z>1e-4)va.push([mezcla(ps[T][0],ps[T+1][0],z),mezcla(ps[T][1],ps[T+1][1],z)]);
  s+=c.curva(va,C.lamina,6)+c.curva(va,cg?C.S:C.Y,3.6)+va.slice(0,-1).map(p=>c.punto(...p,cg?C.S:C.Y,4.6)).join('')+c.punto(...U9,C.R,8)+c.punto(...va.at(-1),cg?C.S:C.Y,7.5)+mat(c.X(U9[0])+14,c.Y(U9[1])-8,'𝑯^{−1}𝒖',{t:20,color:C.Rt,halo:true,ancla:'start'});
  const e=Math.hypot(va.at(-1)[0]-U9[0],va.at(-1)[1]-U9[1]);s+=fuerte(196,352,T+(T===1?' producto':' productos')+' con 𝐇',cg?C.St:C.Yt,18)+texto(196,378,'distancia a la solución '+fija(e,3),C.grafito,16);
  // Con sesenta incógnitas.
  const q=plano({x:[0,60],y:[-12,1],en:[452,50,244,232],xs:[0,20,40,60],nx:'productos con 𝐇'});let h='';
  for(let y=-12;y<=0;y+=4)h+=linea([[q.l,q.Y(y)],[q.r,q.Y(y)]],C.linea,1)+mat(q.l-8,q.Y(y)+6,y?`10^{${y}}`:'1',{t:15,color:C.suave,ancla:'end'});
  h+=q.arte+fuerte(574,32,'error, con 60 incógnitas',C.grafito,16)+q.quebrada(grande(k,false).map((y,x)=>[x,y]),C.Y,3)+q.quebrada(grande(k,true).map((y,x)=>[x,Math.max(y,-12)]),C.S,3)+rotulo(q.X(58),q.Y(grande(k,false)[44])-12,'bajar derecho',C.Yt,15,'end');
  s+=op(.12+.88*b,h)+op(b,linea([[452,366],[480,366]],C.S,4)+texto(490,372,'gradiente conjugado',C.St,16,'start'));
  return [lamina(s,720,396,'Dos maneras de llegar a la solución de un sistema usando solo productos')];
 },
 lee({k,m}){const e=grande(k,true),n=e.findIndex(x=>x<-6),g=grande(k,false),l=g.findIndex(x=>x<-6);return `Con κ = ${Math.round(k)} y 60 incógnitas, el gradiente conjugado baja de 10<sup>−6</sup> en <b class="tS">${n<0?'más de 60':n}</b> productos. Bajando derecho hacen falta ${l<0?'más de 60':l}.`},
 meta:({t,m,k})=>m[1]>.5&&k>=50&&Math.round(t)===2
});

// ---------- 9.5 Quedarse con una parte ----------
const TAM=[2,3,3,1],P9=TAM.slice(1).map((m,i)=>m*TAM[i]),PT=suma(P9),INI=P9.map((_,i)=>suma(P9.slice(0,i))),W5=normales(PT,77).map(x=>x*.9),XS=veces(14,i=>[normales(14,31)[i],normales(14,32)[i]]),YS=XS.map(([a,b])=>Math.sin(a)+.5*b);
const grad9=w=>{const g=veces(PT,()=>0);XS.forEach((x,n)=>{const s=[x],a=[];for(let k=0;k<3;k++){a[k]=veces(TAM[k+1],i=>suma(veces(TAM[k],j=>w[INI[k]+i*TAM[k]+j]*s[k][j])));s[k+1]=k<2?a[k].map(Math.tanh):a[k]}let r=[s[3][0]-YS[n]];for(let k=2;k>=0;k--){const q=r.map((v,i)=>k<2?v*(1-s[k+1][i]**2):v);for(let i=0;i<TAM[k+1];i++)for(let j=0;j<TAM[k];j++)g[INI[k]+i*TAM[k]+j]+=q[i]*s[k][j]/XS.length;r=veces(TAM[k],j=>suma(q.map((v,i)=>v*w[INI[k]+i*TAM[k]+j])))}});return g};
const H9=(()=>{const h=1e-4;return veces(PT,j=>{const a=[...W5],b=[...W5];a[j]+=h;b[j]-=h;const p=grad9(a),q=grad9(b);return p.map((x,i)=>(x-q[i])/2/h)})})(),TOPE=Math.max(...H9.flat().map(Math.abs)),capaDe=i=>INI.findLastIndex(x=>x<=i);
const PARTES=['Completa','Por bloques','Diagonal'],bytes=v=>{const u=['B','KB','MB','GB','TB','PB','EB'];let k=0;while(v>=1000&&k<6){v/=1000;k++}return cifra(v,v<10?1:0)+' '+u[k]};
const bloques=escena({
 tam:[720,396],
 controles:[elige('m','Qué se guarda',PARTES,'R'),barra('n','Parámetros por capa',1,6,.05,'P',v=>miles(10**v))],
 inicio:{m:[1,0,0],n:1,a:0,c:0},libre:{a:1,c:1},ajuste:{m:[1,0,0],n:4},
 pasos:[{ms:2400,parejo:true,a:{a:1}},{ms:1500,a:{m:()=>[0,1,0]}},{ms:1500,a:{m:()=>[0,0,1]}},{ms:1300,a:{c:1,m:()=>[0,1,0]}},{ms:3000,a:{n:5}}],
 dibuja({m,n,a,c}){
  const M=cual(m),l=17.6,X=40,Y=42;let s='';
  s+=fuerte(X+PT*l/2,24,'hessiana de una red de '+PT+' parámetros',C.Rt,16);
  for(let i=0;i<PT;i++)for(let j=0;j<PT;j++){const vive=M===0||M===1&&capaDe(i)===capaDe(j)||M===2&&i===j,o=entre(a*1.6-(i+j)/PT*.3);s+=vive?op(o,casilla(X+j*l,Y+i*l,l,l,H9[i][j],{tope:TOPE*.55,r:1,g:.8})):op(.5,rect(X+j*l+.5,Y+i*l+.5,l-1,l-1,C.niebla,'none',0,1))}
  s+=P9.map((p,k)=>rect(X+INI[k]*l,Y+INI[k]*l,p*l,p*l,'none',C.P,M===1?3.4:1.8,2)+mat(X-10,Y+(INI[k]+p/2)*l+6,'𝒘_'+(k+1),{t:18,color:C.Pt,ancla:'end'})).join('');
  s+=texto(X+PT*l/2,Y+PT*l+24,['las 324 entradas','una caja por capa','solo la diagonal'][M],C.grafito,16.5);
  // Cuánto ocupa en una red de verdad: 50 capas y 4 bytes por número.
  const K=50,N=10**n,t=[(K*N)**2,K*N*N,K*N].map(x=>4*x),lg=x=>entre(Math.log10(x)/16.2);let q=fuerte(560,60,'con 50 capas de '+miles(N),C.Pt,17)+texto(560,82,'parámetros cada una',C.grafito,15.5);
  t.forEach((v,i)=>{const y=112+i*74;q+=texto(426,y,PARTES[i].toLowerCase(),i===M?C.Rt:C.grafito,16.5,'start')+fuerte(694,y,bytes(v),v>1.6e10?C.Qt:C.St,18,'end')+rect(426,y+9,268,20,C.niebla,'none',0,4)+rect(426,y+9,Math.max(4,268*lg(v)),20,v>1.6e10?C.Q:C.S,'none',0,4)});
  const x16=426+268*lg(1.6e10);q+=raya([x16,96],[x16,300],C.tinta,1.6,'5 4')+texto(x16,320,'16 GB',C.tinta,15);
  s+=op(.12+.88*c,q);
  return [lamina(s,720,396,'La hessiana de una red pequeña y las partes que se pueden guardar')];
 },
 lee({m,n}){const N=10**n,v=[4*(50*N)**2,200*N*N,200*N][cual(m)];return `${PARTES[cual(m)]}: ocupa <b class="t${v>1.6e10?'Q':'S'}">${bytes(v)}</b> en una red de 50 capas con ${miles(N)} parámetros cada una.`},
 meta:({m,n})=>cual(m)===1&&n>=3.89&&n<=3.951
});

// ---------- 9.6 Sondear una matriz ----------
const PS=8,DI=[2.4,1.2,3.1,.8,1.9,2.7,.5,1.5],FU=(()=>{const z=normales(64,91);return veces(PS,i=>veces(PS,j=>i<j?z[i*8+j]*.55:0))})(),AS=f=>veces(PS,i=>veces(PS,j=>i===j?DI[i]:f*(i<j?FU[i][j]:FU[j][i]))),SIG=(()=>{const z=normales(400*PS,1234);return veces(400,k=>veces(PS,i=>z[k*PS+i]>0?1:-1))})();
const estD=(f,S)=>{const A=AS(f),d=veces(PS,()=>0);for(let k=0;k<S;k++){const w=SIG[k];for(let i=0;i<PS;i++)d[i]+=w[i]*pto(A[i],w)/S}return d};
const sondea=escena({
 tam:[720,404],
 controles:[barra('S','Sondas',1,400,1,'Z',v=>cifra(v,0)),barra('f','Fuera de la diagonal',0,1,.05,'R')],
 inicio:{S:1,f:1,w:0,p:0,e:0},libre:{w:1,p:1,e:1},ajuste:{S:5,f:1},
 pasos:[{ms:1500,a:{w:1}},{ms:1600,a:{p:1}},{ms:1300,a:{e:1}},{ms:4000,a:{S:u=>Math.round(1+299*u*u)}},{ms:2200,a:{S:()=>1,f:.05}}],
 dibuja({S,f,w,p,e}){
  const A=AS(f),k=Math.max(1,Math.round(S)),o=SIG[k-1],Ao=A.map(r=>pto(r,o)),d=estD(f,k),l=27,X=34,Y=62;let s='';
  const col=(x,v,T,sg,ap)=>op(ap,v.map((q,i)=>rect(x,Y+i*l,sg?26:44,l-3,C[T+'s'],C[T],1.5,4)+fuerte(x+(sg?13:22),Y+i*l+18,sg?(q>0?'+1':'−1'):fija(q,1),C[T+'t'],sg?13.5:14.5)).join(''));
  s+=mat(X+4*l,44,'𝑨',{t:21,color:C.Rt})+A.map((r,i)=>r.map((v,j)=>casilla(X+j*l,Y+i*l,l-2,l-2,v,{tope:3.2,r:3,mas:'R',menos:'T'})).join('')).join('');
  s+=mat(X+8*l+30,44,'𝝎',{t:21,color:C.Zt})+col(X+8*l+17,o,'Z',true,w)+op(p,texto(X+8*l+56,Y+4*l+4,'→',C.grafito,20)+mat(X+8*l+92,44,'𝑨𝝎',{t:21,color:C.Rt})+col(X+8*l+70,Ao,'R',false,1)+mat(X+8*l+152,44,'𝝎⊙𝑨𝝎',{t:19,color:C.Zt})+col(X+8*l+130,Ao.map((v,i)=>v*o[i]),'Z',false,1));
  // El promedio contra la diagonal verdadera.
  const Q=plano({x:[0,8],y:[-1.2,4.6],en:[468,62,232,213],ys:[0,2,4]}),h=Q.arte+DI.map((v,i)=>rect(Q.X(i)+3,Math.min(Q.Y(d[i]),Q.Y(0)),23,Math.abs(Q.Y(d[i])-Q.Y(0)),C.Z,'none',0,3)+linea([[Q.X(i)+1,Q.Y(v)],[Q.X(i)+28,Q.Y(v)]],C.R,3.4)).join('')+linea([[Q.l,Q.Y(0)],[Q.r,Q.Y(0)]],C.raya,1.6)+fuerte(584,32,'diagonal con '+k+(k===1?' sonda':' sondas'),C.Zt,15.5);
  s+=op(.12+.88*e,h)+op(e,linea([[468,300],[494,300]],C.R,4)+texto(502,306,'la verdadera',C.Rt,15.5,'start'));
  const tr=suma(d),T=suma(DI);s+=op(e,fuerte(360,358,'traza estimada '+fija(tr)+', verdadera '+fija(T),C.Zt,19)+texto(360,386,'mayor error en la diagonal: '+fija(Math.max(...d.map((v,i)=>Math.abs(v-DI[i])))),C.grafito,16.5));
  return [lamina(s,720,404,'Una matriz, un vector de signos al azar y la estimación de su diagonal')];
 },
 lee({S,f}){const d=estD(f,Math.max(1,Math.round(S)));return `Con ${Math.round(S)} ${Math.round(S)===1?'sonda':'sondas'} el mayor error en la diagonal es <b class="tZ">${fija(Math.max(...d.map((v,i)=>Math.abs(v-DI[i]))))}</b>. Sin entradas fuera de la diagonal, una sola basta.`},
 meta:({S,f})=>f>.95&&Math.max(...estD(f,Math.max(1,Math.round(S))).map((v,i)=>Math.abs(v-DI[i])))<.15
});

return {cambia,aproxima,informa,conjugado,bloques,sondea};
})();
CURSO.m_curso_js.enciende(m_escenas_09_segundo_js);
})();
