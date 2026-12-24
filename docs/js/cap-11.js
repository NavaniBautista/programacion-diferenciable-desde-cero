'use strict';
(()=>{
const m_escenas_11_implicita_js=(()=>{
// Capítulo 11. Derivar la solución de un problema, sin mirar cómo se encontró.
const {C,n2,lamina,texto,fuerte,mat,rotulo,rect,punto,linea,raya,trazo,op,fase,entre,mezcla,cifra,fija,miles,barra,elige,veces,uno,cual,valor,flecha,cable,caja,mover,suave,normales,llave,si,no,arco}=CURSO.m_dibujo_js;
const {plano}=CURSO.m_planos_js;
const {escena}=CURSO.m_guion_js;
const suma=v=>v.reduce((a,b)=>a+b,0),pto=(a,b)=>suma(a.map((x,i)=>x*b[i]));

// Resuelve un sistema chico por eliminación.
function resuelve(A,b){const n=b.length,M=A.map((r,i)=>[...r,b[i]]);for(let i=0;i<n;i++){let p=i;for(let k=i+1;k<n;k++)if(Math.abs(M[k][i])>Math.abs(M[p][i]))p=k;[M[i],M[p]]=[M[p],M[i]];for(let k=i+1;k<n;k++){const f=M[k][i]/M[i][i];for(let j=i;j<=n;j++)M[k][j]-=f*M[i][j]}}const x=[];for(let i=n-1;i>=0;i--)x[i]=(M[i][n]-suma(veces(n-1-i,k=>M[i][i+1+k]*x[i+1+k])))/M[i][i];return x}

// ---------- 11.1 Un problema dentro de otro ----------
const RB=11,phi=x=>veces(RB,j=>Math.exp(-(((x-j/(RB-1))*7.5)**2))),verdad=x=>1.05*Math.sin(6.1*x-.35),ZE=normales(40,230);
const XE=[.02,.09,.17,.26,.33,.41,.5,.58,.67,.74,.83,.9,.98],YE=XE.map((x,i)=>verdad(x)+.34*ZE[i]),XVV=[.05,.13,.22,.3,.38,.46,.54,.63,.71,.79,.87,.94],YVV=XVV.map((x,i)=>verdad(x)+.14*ZE[i+20]),FE=XE.map(phi),FVV=XVV.map(phi);
const memoL=new Map();
// El ajuste que gana para cada lambda, y cómo se mueve al mover lambda.
function ajusta(l){const k=l.toFixed(3);if(memoL.has(k))return memoL.get(k);const L=10**l,A=veces(RB,i=>veces(RB,j=>suma(FE.map(f=>f[i]*f[j]))+(i===j?L:0))),w=resuelve(A,veces(RB,i=>suma(FE.map((f,n)=>f[i]*YE[n])))),d=resuelve(A,w.map(x=>-x*L*Math.LN10)),r=FVV.map((f,n)=>pto(f,w)-YVV[n]);
 const q={w,d,h:suma(r.map(x=>x*x))/r.length,e:suma(FE.map((f,n)=>(pto(f,w)-YE[n])**2))/XE.length,g:2*suma(FVV.map((f,n)=>r[n]*pto(f,d)))/r.length};if(memoL.size>900)memoL.clear();memoL.set(k,q);return q}
const LM=(()=>{let b=[0,9];for(let i=0;i<=80;i++){const l=-5+i*.075,h=ajusta(l).h;if(h<b[1])b=[l,h]}return b})();
const dosniveles=escena({
 tam:[720,396],
 controles:[barra('l','Regularización λ',-5,1,.1,'P',v=>(10**v).toPrecision(2))],
 inicio:{l:.9,v:0,h:0,g:0},libre:{v:1,h:1,g:1},ajuste:{l:-4},
 pasos:[{ms:2800,a:{l:-4.6}},{ms:1500,a:{v:1}},{ms:2800,a:{h:1,l:.8},ventana:{h:[0,.25],l:[.2,1]}},{ms:1800,a:{g:1,l:.4}},{ms:2600,a:{l:LM[0]}}],
 dibuja({l,v,h,g}){
  const q=ajusta(l),p=plano({x:[0,1],y:[-1.55,1.45],en:[30,46,350,270]}),b=plano({x:[-5,1],y:[0,.3],en:[446,46,250,250],xs:[-5,-3,-1,1],fx:x=>''});let s='';
  s+=texto(205,28,'el mejor ajuste para esta λ',C.Pt,16)+rect(30,46,350,270,C.lamina,C.raya,1.3,6);
  // Hacia dónde se mueve la curva si λ crece.
  s+=op(g,veces(18,i=>{const x=(i+.5)/18,f=phi(x),y=pto(f,q.w),d=entre(-pto(f,q.d)*.55,-.6,.6);return flecha(p.X(x),p.Y(y),p.X(x),p.Y(y+d),C.T,2.4)}).join(''));
  s+=p.curva(x=>pto(phi(x),q.w),C.P,4)+XE.map((x,i)=>p.punto(x,YE[i],C.X,6.4)).join('')+XVV.map((x,i)=>op(v,raya([p.X(x),p.Y(YVV[i])],[p.X(x),p.Y(pto(FVV[i],q.w))],C.S,2,'3 3')+`<g transform="translate(${n2(p.X(x))} ${n2(p.Y(YVV[i]))}) rotate(45)">${rect(-6,-6,12,12,C.S,C.lamina,2.2,2)}</g>`)).join('');
  s+=punto(42,346,6.4,C.X)+texto(56,352,'para ajustar',C.Xt,16,'start')+op(v,`<g transform="translate(196 346) rotate(45)">${rect(-6,-6,12,12,C.S,C.lamina,1,2)}</g>`+texto(212,352,'para calificar',C.St,16,'start'))+op(g,flecha(42,382,64,370,C.T,2.6)+texto(74,384,'hacia dónde va la curva si λ baja',C.Tt,16,'start'));
  const cu=[];for(let i=0;i<=80;i++){const x=-5+i*.075;cu.push([x,ajusta(x).h])}const ce=cu.map(([x])=>[x,ajusta(x).e]);
  s+=op(.12+.88*h,b.arte+mat(571,348,'λ',{t:21,color:C.Pt})+[-5,-3,-1,1].map(e=>mat(b.X(e),318,`10^{${e}}`,{t:15.5,color:C.suave})).join('')+b.quebrada(ce,C.X,2.6)+b.quebrada(cu,C.S,3.6)+rotulo(b.X(-4.9),b.Y(ce[0][1])-12,'error al ajustar',C.Xt,15,'start')+rotulo(b.X(-4.9),b.Y(cu[0][1])-12,'error al calificar',C.St,15,'start'));
  s+=op(h,op(g,(()=>{const a=.9,m=q.g;return b.quebrada([[l-a,q.h-a*m],[l,q.h],[l+a,q.h+a*m]],C.T,3)})())+b.punto(l,q.h,C.P,8)+fuerte(571,28,'h(λ) = '+fija(q.h,3),C.St,17));
  return [lamina(s,720,396,'Un ajuste de curvas que depende de un parámetro de regularización y su error con datos nuevos')];
 },
 lee({l}){const q=ajusta(l);return `Con λ = 10<sup>${cifra(l,1)}</sup> el error con los datos nuevos es <b class="tS">${fija(q.h,3)}</b>. ${Math.abs(q.g)<.004?'La derivada es casi cero.':q.g>0?'La derivada es positiva: conviene bajar λ.':'La derivada es negativa: conviene subir λ.'}`},
 meta:({l})=>ajusta(l).h<LM[1]*1.02
});

// ---------- 11.2 El que gana no importa ----------
const ge=w=>.92*Math.exp(-((w+1.05)**2)/.62)+.74*Math.exp(-((w-1.05)**2)/.4)-.04*w*w,fe=(w,L)=>ge(w)-.62*(L-w)**2,WS=veces(141,i=>-2.1+i*.03);
const gana=L=>{let b=[0,-9];for(const w of WS){const v=fe(w,L);if(v>b[1])b=[w,v]}return b};
const PICO=(()=>{for(let L=-.5;L<1;L+=.002)if(Math.abs(gana(L+.002)[0]-gana(L)[0])>.5)return L+.001})();
const envolvente=escena({
 tam:[720,384],
 controles:[barra('L','Parámetro λ',-1.9,1.9,.02,'P'),barra('w','Otra <i>w</i>',-2,2,.05,'N')],
 inicio:{w:-2,L:-.5,f:0,e:0,t:0,c:0},libre:{f:1,e:1,t:1,c:1},ajuste:{L:-1.3,w:.4},
 pasos:[{ms:3000,a:{w:.6}},{ms:1900,a:{f:1,e:1},ventana:{e:[.35,1]}},{ms:1600,a:{t:1}},{ms:2600,a:{L:-1.5}},{ms:3200,a:{L:PICO,c:1},ventana:{c:[.8,1]}}],
 dibuja({w,L,f,e,t,c}){
  const p=plano({x:[-2,2],y:[-1.05,1.15],en:[40,24,440,310],xs:[-2,-1,0,1,2]}),[wg,h]=gana(L);let s=p.arte+mat(260,377,'λ',{t:21,color:C.Pt});
  for(let i=0;i<33;i++){const v=-2.08+i*.13;s+=op(entre(f*34-i)*.6,p.curva(x=>fe(v,x),C.N,1.2,{n:60}))}
  s+=op(1-.55*t,p.curva(x=>fe(w,x),C.X,2.6))+op(e,p.curva(x=>gana(x)[1],C.S,5,{n:150}));
  s+=raya([p.X(L),p.u],[p.X(L),p.b],C.P,2,'5 5')+op(1-.7*t,p.punto(L,fe(w,L),C.X,7));
  const m=-1.24*(L-wg),A=.62,dos=Math.abs(L-PICO)<.012;
  s+=op(t,p.curva(x=>fe(wg,x),C.X,3)+op(1-c*(dos?1:0),linea([[p.X(L-A),p.Y(h-A*m)],[p.X(L+A),p.Y(h+A*m)]],C.T,3.6)));
  if(dos){const a=gana(L-.02)[0],b=gana(L+.02)[0],ma=-1.24*(L-a),mb=-1.24*(L-b);s+=op(c,p.curva(x=>fe(a,x),C.X,3)+p.curva(x=>fe(b,x),C.X,3)+linea([[p.X(L-A),p.Y(h-A*ma)],[p.X(L),p.Y(h)]],C.T,4)+linea([[p.X(L),p.Y(h)],[p.X(L+A),p.Y(h+A*mb)]],C.T,4))}
  s+=op(e,p.punto(L,h,C.S,8));
  // A la derecha, los números.
  const x0=512;s+=op(1-entre(e*3),texto(x0,60,'una curva por cada w',C.Xt,16,'start')+texto(x0,84,'el valor en esta λ:',C.grafito,16,'start')+fuerte(x0,112,fija(fe(w,L)),C.Xt,20,'start'));
  s+=op(e,mat(x0,56,'h(λ) = {máx} f(w, λ)',{t:20,color:C.St,ancla:'start'})+fuerte(x0,86,fija(h),C.St,20,'start')+texto(x0,120,'gana '+(dos&&c>.5?'un empate':'w = '+fija(wg)),C.Xt,16.5,'start'));
  s+=op(t,rect(x0-8,146,200,92,dos&&c>.5?C.Qs:C.Ts,'none',0,10)+texto(x0+4,172,dos&&c>.5?'dos pendientes:':'pendiente de h',dos&&c>.5?C.Qt:C.Tt,16.5,'start')+fuerte(x0+4,202,dos&&c>.5?fija(-1.24*(L-gana(L-.02)[0]))+' y '+fija(-1.24*(L-gana(L+.02)[0])):fija(m),dos&&c>.5?C.Qt:C.Tt,21,'start')+texto(x0+4,226,dos&&c>.5?'aquí h no se deriva':'la de la curva que gana',C.grafito,15,'start'));
  return [lamina(s,720,384,'Una familia de curvas y su envolvente superior')];
 },
 lee({L}){const [w,h]=gana(L),dos=Math.abs(L-PICO)<.012;return dos?'Dos curvas empatan. La envolvente tiene una esquina y no hay una sola pendiente.':`En esta λ gana <b class="tX">w = ${fija(w)}</b>. La envolvente y su curva tienen la misma pendiente: <b class="tT">${fija(-1.24*(L-w))}</b>.`},
 meta:({L})=>Math.abs(L-PICO)<.012
});

// ---------- 11.3 Una curva escondida en una ecuación ----------
const nivelcero=escena({
 tam:[720,396],
 controles:[barra('s','Solución <i>w</i>',-1.4,1.4,.01,'S')],
 asas:[{nombre:'Un punto de la curva',mueve:'s',donde:({s})=>[250+130*(s**3-s),190-96*s],suelta:([,y])=>({s:entre((190-y)/96,-1.4,1.4)})}],
 inicio:{s:1.4,g:0,t:0,v:0},libre:{g:1,t:1,v:1},ajuste:{s:1.15},
 pasos:[{ms:2400,a:{s:1.12}},{ms:1500,a:{g:1}},{ms:1500,a:{t:1}},{ms:1500,a:{v:1}},{ms:3000,a:{s:.58}}],
 dibuja({s:w,g,t,v}){
  const X=l=>250+130*l,Y=y=>190-96*y,xl=30,xr=470,yt=14,yb=366,l=w**3-w,F1=3*w*w-1,cur=veces(121,i=>{const y=-1.56+3.12*i/120;return [X(y**3-y),Y(y)]}).filter(p=>p[1]>=yt&&p[1]<=yb&&p[0]>=xl&&p[0]<=xr);let q='';
  // De un lado F es positiva y del otro negativa.
  q+=rect(xl,yt,xr-xl,yb-yt,C.Rs,'none',0,8)+linea([...cur,[xr,cur.at(-1)[1]],[xr,yb],[xl,yb],[xl,cur[0][1]]],'none',0,C.Xs)+rect(xl,yt,xr-xl,yb-yt,'none',C.raya,1.4,8);
  q+=linea([[X(0),yt],[X(0),yb]],C.linea,1.4)+linea([[xl,Y(0)],[xr,Y(0)]],C.linea,1.4)+mat(xr-14,Y(0)-10,'λ',{t:21,color:C.Pt})+mat(X(0)-18,yt+22,'w',{t:21,color:C.St})+mat(xl+58,yt+34,'F > 0',{t:19,color:C.Rt})+mat(xr-60,yb-18,'F < 0',{t:19,color:C.Xt});
  q+=linea(cur,C.S,4.6);
  const x=X(l),y=Y(w);
  q+=raya([x,y],[x,Y(0)],C.P,2,'5 5')+punto(x,Y(0),5,C.P,C.lamina,2);
  // Las otras soluciones de la misma λ.
  const D=1-.75*w*w;if(D>0){const r=Math.sqrt(D);for(const z of [-w/2+r,-w/2-r])if(Math.abs(z)<1.48&&Math.abs(z-w)>.06)q+=op(v,punto(x,Y(z),6,C.lamina,C.S,2.6))}
  // Una ventana en la que la curva sí es una función de λ.
  const an=entre((Math.abs(w)-.577)*150*Math.abs(F1)*.5,0,70),al=entre((Math.abs(w)-.577)*96*.8,0,60);if(an>3)q+=op(v,rect(x-Math.min(an,58),y-Math.min(al+8,46),2*Math.min(an,58),2*Math.min(al+8,46),'none',C.tinta,2,6,'stroke-dasharray="6 5"'));
  // El gradiente de F es perpendicular a la curva: (∂₂F, ∂₁F) = (−1, 3w²−1), en las unidades del dibujo.
  const gx=-1/130,gy=F1/96,G=Math.hypot(gx,gy),u=[gx/G,-gy/G],T=[-u[1],u[0]];
  q+=op(g,flecha(x,y,x+u[0]*62,y+u[1]*62,C.R,4)+mat(x+u[0]*62+(u[0]<-.6?-24:24),y+u[1]*62+(u[0]<-.6?7:14),'∇F',{t:19,color:C.Rt,halo:true}));
  q+=op(t,linea([[x-T[0]*96,y-T[1]*96],[x+T[0]*96,y+T[1]*96]],C.T,3.6))+punto(x,y,8.5,C.S,C.lamina,2.6);
  const x0=500,mal=Math.abs(F1)<.05;
  q+=mat(x0,46,'F(w, λ) = w^3 − w − λ',{t:20,ancla:'start'})+texto(x0,76,'λ = '+fija(l),C.Pt,17,'start')+texto(x0+96,76,'w = '+fija(w),C.St,17,'start');
  q+=op(g,mat(x0,122,'∂_1F = 3w^2 − 1 =',{t:19,color:C.Rt,ancla:'start'})+fuerte(700,122,fija(F1),mal?C.Qt:C.Rt,18,'end')+mat(x0,152,'∂_2F =',{t:19,color:C.Rt,ancla:'start'})+fuerte(700,152,'−1',C.Rt,18,'end'));
  q+=op(t,rect(x0-10,184,212,mal?96:86,mal?C.Qs:C.Ts,'none',0,10)+mat(x0+2,214,'∂w = −∂_2F / ∂_1F',{t:20,color:mal?C.Qt:C.Tt,ancla:'start'})+fuerte(x0+2,248,mal?'no existe':fija(1/F1),mal?C.Qt:C.Tt,23,'start'));
  q+=op(v,texto(x0,320,mal?'aquí dos soluciones':D>0&&Math.abs(w)<1.155?'hay otras soluciones,':'',C.grafito,15.5,'start')+texto(x0,342,mal?'se juntan y desaparecen':D>0&&Math.abs(w)<1.155?'pero cerca de esta solo hay una':'',C.grafito,15.5,'start'));
  return [lamina(q,720,396,'La curva en la que una función de dos variables vale cero, con su gradiente y su tangente')];
 },
 lee({s:w}){const F1=3*w*w-1;return Math.abs(F1)<.05?'La curva se dobla: ∂<sub>1</sub>F es casi cero y w deja de ser una función de λ.':`Si λ sube un poco, la solución se mueve <b class="tT">${fija(1/F1)}</b> por unidad. Arrastra el punto por la curva.`},
 meta:({s:w})=>Math.abs(3*w*w-1)<.05
});

// ---------- 11.4 Solo el último punto ----------
const ETA=.1,LA=2,ITER=(()=>{let w=0,d=0;const v=[[w,d]];for(let k=0;k<30;k++){d=(1-ETA*(3*w*w+1))*d+ETA;w=w-ETA*(w**3+w-LA);v.push([w,d])}return v})(),impl=k=>1/(3*ITER[k][0]**2+1),MET=['Desenrollar','Implícita'];
const soloelfinal=escena({
 tam:[720,392],
 controles:[barra('T','Vueltas',1,24,1,'X',v=>cifra(v,0)),elige('m','Cómo se deriva',MET,'Y')],
 inicio:{T:1,m:[1,0],b:0,e:0},libre:{b:1,e:1},ajuste:{T:8,m:[1,0]},
 pasos:[{ms:2200,parejo:true,a:{T:7}},{ms:2600,parejo:true,a:{T:12}},{ms:2800,parejo:true,a:{b:1}},{ms:1500,a:{m:()=>[0,1]}},{ms:1700,a:{e:1}}],
 dibuja({T,m,b,e}){
  const N=Math.floor(T+1e-6),z=T-N,M=cual(m),w=k=>ITER[k][0];let s='';
  // Las vueltas del método, como barras que se acercan a la solución.
  const X=k=>36+k*(N>13?Math.max(14,360/(N+1)):27.6),an=N>13?Math.max(10,360/(N+1)-4):22,p=plano({x:[0,1],y:[0,1.15],en:[30,52,370,150]});
  s+=texto(215,28,'el método se acerca a la solución',C.Xt,16)+linea([[30,p.Y(0)],[400,p.Y(0)]],C.raya,1.4)+raya([30,p.Y(1)],[400,p.Y(1)],C.S,2.4,'7 6')+mat(404,p.Y(1)+6,'w^⋆',{t:19,color:C.St,ancla:'start'});
  const pasa=b*(N+1);for(let k=0;k<=Math.min(24,N+(z>.01?1:0));k++){const o=k<=N?1:z,vive=M===0?k:N,luz=M===0?entre(pasa-(N-k)):k===N?1:0,h=Math.max(1.5,p.Y(0)-p.Y(w(k)));
   s+=op(o,rect(X(k),p.Y(0)-h,an,h,C.X,'none',0,3)+op(b*(M===0?1:k===N?1:0),rect(X(k)-2,p.Y(0)+8,an+4,16,C.Ps,C.P,1.6,3)))}
  s+=op(b,texto(30,p.Y(0)+44,'en la memoria: '+(M===0?N+1:1)+(M===0&&N?' valores':' valor'),C.Pt,16,'start'));
  // De regreso por todas las vueltas, o una sola ecuación.
  if(M===0){const u=entre(pasa/(N+1));s+=op(fase(b,0,.1),cable('Y',[[X(N)+an/2,262],[X(0)+an/2,262]],{u,tenue:.16,g:4.5})+texto(215,290,'la derivada regresa por todas las vueltas',C.Yt,16))}
  else s+=op(m[1],rect(30,258,370,46,C.Ss,C.S,2.2,10)+mat(215,288,'𝑨^*𝒓 = 𝒖,   {VJP} = 𝑩^*𝒓',{t:21,color:C.St}));
  const dv=M===0?ITER[N][1]:impl(N);
  s+=op(b,texto(30,332,'derivada: ',C.grafito,17,'start')+fuerte(112,332,fija(dv,5),M===0?C.Yt:C.St,20,'start')+texto(212,332,'exacta: 0.25000',C.grafito,16,'start')+texto(30,362,'error '+fija(Math.abs(dv-.25),5),Math.abs(dv-.25)<1e-3?C.St:C.Qt,16.5,'start'));
  // El error de cada manera, por vuelta.
  const q=plano({x:[0,24],y:[-6,.2],en:[476,52,220,262],xs:[0,8,16,24],nx:'vueltas'});let h=q.arte;for(let y=-6;y<=0;y+=2)h+=linea([[q.l,q.Y(y)],[q.r,q.Y(y)]],C.linea,1)+mat(q.l-8,q.Y(y)+6,y?`10^{${y}}`:'1',{t:15,color:C.suave,ancla:'end'});
  const lg=x=>Math.log10(Math.max(1e-7,Math.abs(x)));
  h+=texto(586,28,'error de la derivada',C.grafito,16)+q.quebrada(veces(25,k=>[k,lg(ITER[k][1]-.25)]),C.Y,3.4)+q.quebrada(veces(25,k=>[k,lg(impl(k)-.25)]),C.S,3.4)+rotulo(q.X(23),q.Y(lg(ITER[15][1]-.25))-8,'desenrollar',C.Yt,15.5,'end')+rotulo(q.X(1),q.Y(-5.2),'implícita',C.St,15.5,'start')+q.punto(N,lg((M===0?ITER[N][1]:impl(N))-.25),M===0?C.Y:C.S,7);
  s+=op(.1+.9*e,h);
  return [lamina(s,720,392,'Un método iterativo y dos maneras de derivar su resultado')];
 },
 lee({T,m}){const N=Math.round(T),M=cual(m),d=M===0?ITER[N][1]:impl(N);return `Con ${N} ${N===1?'vuelta':'vueltas'} la derivada sale ${fija(d,5)}. Guarda <b class="tP">${M===0?N+1:1}</b> ${M===0?'valores':'valor'} en la memoria.`},
 meta:({T,m})=>{const N=Math.round(T),M=cual(m);return N<=15&&Math.abs((M===0?ITER[N][1]:impl(N))-.25)<1e-3}
});

// ---------- 11.5 De abajo hacia arriba ----------
const KA=5;
const triangular=escena({
 tam:[720,408],
 controles:[barra('m','El error mira la capa',1,KA,1,'S',v=>cifra(v,0))],
 inicio:{c:.15,j:0,t:0,r:0,w:0,m:5},libre:{c:1,j:1,t:1,r:5.2,w:1},ajuste:{m:5},
 pasos:[{ms:2000,parejo:true,a:{c:1}},{ms:2200,parejo:true,a:{j:1}},{ms:1900,a:{t:1}},{ms:3600,parejo:true,a:{r:5.2}},{ms:1600,a:{w:1}}],
 dibuja({c,j,t,r,w,m}){
  const M=Math.round(m),X=k=>52+k*106,l=43,x0=40,y0=126;let s='';
  // La cadena, vista como ecuaciones que se tienen que cumplir.
  for(let k=1;k<=KA;k++){const o=entre(c*(KA+.6)-k+1);s+=op(o,cable('X',[[X(k-1)+24,44],[X(k)-26,44]],{g:3})+mat((X(k-1)+X(k))/2,34,'f_'+k,{t:18}))}
  s+=veces(KA+1,k=>op(k?entre(c*(KA+.6)-k+.6):1,caja(X(k)-24,24,48,40,k?'s_'+k:'x',{T:'X',mates:true,t:20}))).join('');
  const xe=X(M);s+=op(entre(c*6-5),cable('S',[[xe,66],[xe,86],[652,86],[652,68]],{g:3,r:10})+caja(626,24,52,42,'L',{T:'S',mates:true,t:21}));
  // La jacobiana de las ecuaciones: triangular. Al trasponerla, los bloques cruzan la diagonal.
  s+=op(entre(j*3),rect(x0-6,y0-6,KA*l+12,KA*l+12,C.lamina,C.raya,1.4,8)+veces(KA*KA,k=>rect(x0+(k%KA)*l+1.5,y0+Math.floor(k/KA)*l+1.5,l-3,l-3,C.niebla,'none',0,5)).join(''));
  for(let k=0;k<KA;k++){const o=entre(j*(KA+1)-k);s+=op(o,rect(x0+k*l+1.5,y0+k*l+1.5,l-3,l-3,C.Ns,C.N,1.6,5)+mat(x0+(k+.5)*l,y0+(k+.5)*l+7,'𝑰',{t:20}));
   if(k){const cx=mezcla(k-1,k,t),cy=mezcla(k,k-1,t);s+=op(o,rect(x0+cx*l+1.5,y0+cy*l+1.5,l-3,l-3,C.Rs,C.R,1.8,5)+mat(x0+(cx+.5)*l,y0+(cy+.5)*l+7,t>.5?`−𝑨_${k+1}^*`:`−𝑨_${k+1}`,{t:15.5,color:C.Rt}))}}
  s+=op(entre(j*3-1.5),mat(x0+KA*l/2,y0+KA*l+34,t>.5?'∂_1c^*':'∂_1c',{t:21,color:C.Rt})+texto(x0+KA*l/2+44,y0+KA*l+34,t>.5?'arriba':'abajo',C.grafito,15.5,'start'));
  // Se resuelve de abajo hacia arriba.
  const xr=x0+KA*l+22,xu=xr+92;s+=op(t,mat(xr+22,y0-14,'𝒓',{t:21,color:C.Yt})+mat(xr+68,y0+KA*l/2+7,'=',{t:24})+mat(xu+22,y0-14,'𝒖',{t:21,color:C.St}));
  for(let k=1;k<=KA;k++){const y=y0+(k-1)*l,cero=k>M,o=entre(r-(KA-k));
   s+=op(t,rect(xr+1.5,y+1.5,l-3,l-3,C.caja,C.raya,1.6,5)+rect(xu+1.5,y+1.5,l-3,l-3,k===M?C.Ss:C.caja,k===M?C.S:C.raya,k===M?2.4:1.6,5)+(k===M?mat(xu+l/2,y+28,'∇L',{t:16,color:C.St}):texto(xu+l/2,y+27,'0',C.suave,16)));
   s+=op(o,rect(xr+1.5,y+1.5,l-3,l-3,cero?C.niebla:C.Ys,cero?C.raya:C.Y,2.4,5)+(cero?texto(xr+l/2,y+27,'0',C.suave,16):mat(xr+l/2,y+28,'𝒓_'+k,{t:19,color:C.Yt})));
   s+=op(o,cero?mat(432,y+28,`𝒓_${k} = 𝟎`,{t:18,color:C.suave,ancla:'start'}):k===M?mat(432,y+28,`𝒓_${k} = ∇L`,{t:18,color:C.Yt,ancla:'start'}):mat(432,y+28,`𝒓_${k} = 𝑨_${k+1}^*𝒓_${k+1}`,{t:18,color:C.Yt,ancla:'start'}))
    +op(w*(cero?.35:1),rect(566,y+3,140,l-6,cero?C.niebla:C.Ps,cero?C.raya:C.P,1.6,7)+mat(636,y+28,cero?'𝟎':`∂_2f_${k}^*𝒓_${k}`,{t:17.5,color:cero?C.suave:C.Pt}))}
  s+=op(entre(r-.1)*.9,flecha(416,y0+KA*l-6,416,y0+6,C.Y,3))+op(w,texto(636,y0-12,'gradiente de cada capa',C.Pt,15));
  s+=op(entre(r-4.2),texto(566,y0+KA*l+34,'es retropropagación',C.Yt,17));
  return [lamina(s,720,408,'Una cadena de capas escrita como sistema de ecuaciones, su matriz triangular y la solución de abajo hacia arriba')];
 },
 lee({m}){const M=Math.round(m);return M===KA?'El error mira la última capa. Los cinco adjuntos se calculan, uno a partir del siguiente.':`El error mira la capa ${M}. Lo que viene después no influye en él: <b class="tY">${KA-M}</b> ${KA-M===1?'adjunto vale':'adjuntos valen'} cero.`},
 meta:({m})=>Math.round(m)===3
});

return {dosniveles,envolvente,nivelcero,soloelfinal,triangular};
})();
CURSO.m_curso_js.enciende(m_escenas_11_implicita_js);
})();
