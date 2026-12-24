'use strict';
(()=>{
const m_escenas_13_suavizar_optimizando_js=(()=>{
// Capítulo 13. Suavizar resolviendo un problema de optimización: envolventes, conjugadas y entropías.
const {C,n2,lamina,texto,fuerte,mat,rotulo,rect,punto,linea,raya,trazo,op,fase,entre,mezcla,cifra,fija,miles,barra,elige,veces,uno,cual,valor,flecha,cable,caja,mover,suave,llave,si,no}=CURSO.m_dibujo_js;
const {plano}=CURSO.m_planos_js;
const {escena}=CURSO.m_guion_js;
const suma=v=>v.reduce((a,b)=>a+b,0),pto=(a,b)=>suma(a.map((x,i)=>x*b[i]));
const memo=(tope=300)=>{const m=new Map();return (k,f)=>{if(m.has(k))return m.get(k);const v=f();if(m.size>tope)m.clear();m.set(k,v);return v}};

// ---------- 13.1 Una parábola que empuja desde abajo ----------
const FM=[['Valor absoluto',Math.abs],['ReLU',u=>Math.max(u,0)],['Rampa',u=>entre(u)],['Escalón',u=>u>=0?1:0]],UG=veces(901,i=>-4.5+i*.01),memoM=memo(900);
function toca(k,m,e){let b=[0,1e9];for(const u of UG){const v=FM[k][1](u)+(m-u)**2/2/e;if(v<b[1]-1e-12)b=[u,v]}return b}
const envo=(k,e)=>memoM(k+'|'+e.toFixed(3),()=>veces(121,i=>{const m=-3+i*.05;return [m,toca(k,m,e)[1]]}));
const rueda=escena({
 tam:[720,392],
 controles:[barra('m','Punto μ',-2.8,2.8,.05,'P'),barra('e','Suavidad ε',.1,2,.05,'R'),elige('f','Función',FM.map(f=>f[0]),'X')],
 inicio:{m:1.5,e:1,f:[1,0,0,0],h:0,w:-3,t:0},libre:{h:1,w:3,t:1},ajuste:{m:.4,e:1,f:[1,0,0,0]},
 pasos:[{ms:2400,a:{h:1}},{ms:4200,parejo:true,a:{m:u=>-2.8+5.6*u,w:u=>-2.8+5.8*u}},{ms:1800,a:{t:1,m:1.8}},{ms:2400,a:{e:1.8}},{ms:2000,a:{f:()=>[0,0,0,1],m:-.9,e:1}}],
 dibuja({m,e,f,h,w,t}){
  const k=cual(f),[u,v]=toca(k,m,e),p=plano({x:[-3,3],y:[-1.1,2.9],en:[30,18,450,330],xs:[-3,-2,-1,0,1,2,3],ys:[0,1,2]}),c=mezcla(v-1.25,v,h);let s=p.arte;
  s+=(k===3?linea([[p.l,p.Y(0)],[p.X(0),p.Y(0)]],C.X,4)+linea([[p.X(0),p.Y(1)],[p.r,p.Y(1)]],C.X,4)+punto(p.X(0),p.Y(0),4.5,C.lamina,C.X,2.4):p.curva(FM[k][1],C.X,4,{n:240}));
  if(w>-2.95)s+=p.quebrada(envo(k,e).filter(q=>q[0]<=w+1e-6),C.S,4.4);
  s+=p.curva(x=>c-(x-m)**2/2/e,C.P,3.2,{n:160})+p.sombra(x=>Math.max(-1.1,c-(x-m)**2/2/e),C.Ps,{hasta:()=>-1.1,extra:'fill-opacity=".45"'});
  s+=raya([p.X(m),p.Y(c)],[p.X(m),p.b],C.P,2,'5 5')+op(entre(h*4-3),p.punto(u,FM[k][1](u),C.T,7.5)+p.punto(m,c,C.S,8))+mat(p.X(m),p.b+40,'μ',{t:20,color:C.Pt});
  s+=op(t,raya([p.X(u),p.Y(FM[k][1](u))],[p.X(u),p.b],C.T,2,'5 5')+rotulo(entre(p.X(u),60,450),p.b-8,'prox',C.Tt,15));
  const x0=508,g=(m-u)/e;
  s+=op(entre(h*4-3),mat(x0,56,'{env} f(μ)',{t:20,color:C.St,ancla:'start'})+fuerte(700,56,fija(v),C.St,20,'end'))+op(t,mat(x0,96,'{prox}(μ)',{t:20,color:C.Tt,ancla:'start'})+fuerte(700,96,fija(u),C.Tt,20,'end')+rect(x0-8,124,208,92,C.Ss,'none',0,10)+texto(x0+4,150,'pendiente de la verde',C.St,15.5,'start')+mat(x0+4,180,'(μ − {prox}(μ)) / ε',{t:18,color:C.St,ancla:'start'})+fuerte(x0+4,206,fija(g),C.St,18,'start'));
  s+=texto(x0,258,['tiene una esquina','tiene una esquina','no es convexa','tiene un salto'][k],C.Xt,16,'start')+texto(x0,282,'y su envolvente',C.grafito,16,'start')+texto(x0,306,k<2?'no tiene ninguna':k===2?'es continua':'ya es continua',C.St,16,'start');
  return [lamina(s,720,392,'La gráfica de una función y una parábola invertida que la toca desde abajo')];
 },
 lee({m,e,f}){const k=cual(f),[u,v]=toca(k,m,e);return `La parábola toca en <b class="tT">${fija(u)}</b>. Su punta está a una altura de <b class="tS">${fija(v)}</b>, y la función vale ${fija(FM[k][1](m))} en μ.`},
 meta:({m,e,f})=>f[0]>.5&&e>.95&&Math.abs(Math.abs(m)-e)<.03
});

// ---------- 13.2 Una función contada por sus tangentes ----------
const FL=[['Convexa',u=>.42*u*u+.09*u**4-.1*u],['Con dos valles',u=>.62*(u*u-1.05)**2+.12*u+.08]],UL=veces(561,i=>-2.8+i*.01),VL=veces(101,i=>-2.5+i*.05),memoL=memo();
const conj=(k,v)=>{let b=[0,-1e9];for(const u of UL){const q=u*v-FL[k][1](u);if(q>b[1])b=[u,q]}return b};
const curvaL=k=>memoL('c'+k,()=>VL.map(v=>[v,conj(k,v)[1]])),bicon=k=>memoL('b'+k,()=>veces(121,i=>{const u=-2+i/30;return [u,Math.max(...veces(241,j=>{const v=-6+j*.05;return u*v-conj(k,v)[1]}))]}));
const tangentes=escena({
 tam:[720,392],
 controles:[barra('v','Pendiente <i>v</i>',-1.9,2,.05,'T'),elige('f','Función',FL.map(f=>f[0]),'X')],
 inicio:{v:.9,f:[1,0],h:0,w:-2.6,n:0,b:0},libre:{h:1,w:2.6,n:0,b:1},ajuste:{v:.9,f:[1,0]},
 pasos:[{ms:2400,a:{h:1}},{ms:4200,parejo:true,a:{v:u=>-1.9+3.9*u,w:u=>-1.9+4.5*u}},{ms:2600,parejo:true,a:{n:1}},{ms:2200,a:{f:()=>[0,1],v:.7,n:0}},{ms:2600,a:{b:1,v:.12},ventana:{b:[.4,1]}}],
 dibuja({v,f,h,w,n,b}){
  const k=cual(f),F=FL[k][1],[u,c]=conj(k,v),p=plano({x:[-2,2],y:[-2,2.3],en:[30,40,330,290],xs:[-2,-1,0,1,2],cruz:true}),q=plano({x:[-2.2,2.2],y:[-2,2.3],en:[420,40,276,290],xs:[-2,-1,0,1,2],cruz:true}),d=mezcla(-c-1.1,-c,h);let s='';
  s+=texto(195,24,'la función f',C.Xt,16)+p.arte;
  // Muchas tangentes dibujan la función sin que haga falta la curva.
  const N=33;for(let i=0;i<N;i++){const x=-3.2+6.4*i/(N-1),cc=conj(k,x)[1];s+=op(entre(n*(N+3)-i)*.75,p.recta(x,-cc,C.T,1.3))}
  s+=op(1-.55*entre(n*2)*(k?0:1),p.curva(F,C.X,4));
  if(k)s+=op(b,p.quebrada(bicon(k),C.S,3.6,'stroke-dasharray="9 6"'));
  s+=op(1-entre(n*3),p.recta(v,d,C.T,3.4)+op(entre(h*4-3),p.punto(u,F(u),C.X,7.5)+linea([[p.X(0),p.Y(0)],[p.X(0),p.Y(d)]],C.P,5)+punto(p.X(0),p.Y(d),6,C.P,C.lamina,2)+(Math.abs(d)>.3?rotulo(p.X(0)+(u>0?-10:10),p.Y(d/2)+6,'−f*(v)',C.Pt,15.5,u>0?'end':'start'):'')));
  const Q=q.arte+texto(558,24,'su conjugada f*',C.Pt,16)+mat(558,374,'v',{t:20,color:C.Tt})+q.quebrada(curvaL(k).filter(z=>z[0]<=w+1e-6),C.P,4.2)+op(1-entre(n*3),raya([q.X(v),q.Y(0)],[q.X(v),q.Y(c)],C.P,2.4,'5 4')+q.punto(v,c,C.P,8));
  s+=op(w>-2.5?1:.12,Q)+mat(195,374,'u',{t:20,color:C.Xt});
  if(k)s+=op(b,linea([[258,372],[286,372]],C.S,3.4,'none','stroke-dasharray="8 5"')+texto(292,378,'f**',C.St,16,'start'));
  return [lamina(s,720,392,'Una función con una recta que la toca desde abajo y la función que guarda las alturas de esas rectas')];
 },
 lee({v,f}){const k=cual(f),[u,c]=conj(k,v);return `La recta de pendiente ${fija(v)} toca a f en <b class="tX">u = ${fija(u)}</b> y cruza el eje en ${fija(-c)}. Por eso f*(${fija(v)}) = <b class="tP">${fija(c)}</b>.`},
 meta:({v,f})=>f[1]>.5&&Math.abs(conj(1,v-.03)[0]-conj(1,v+.03)[0])>.8
});

// ---------- 13.3 Ida y vuelta por el otro lado ----------
const OM=[['Cuadrado',v=>v*v/2,(u,e)=>Math.abs(u)<=e?u*u/2/e:Math.abs(u)-e/2,(u,e)=>entre(u/e,-1,1),.5],['Entropía',v=>{const x=x=>x<1e-12?0:x*Math.log(x);return (x(1+v)+x(1-v))/2},(u,e)=>{const a=Math.abs(u/e);return e*(a+Math.log((1+Math.exp(-2*a))/2))},(u,e)=>Math.tanh(u/e),Math.LN2]];
const dosrutas=escena({
 tam:[720,384],
 controles:[barra('e','Suavidad ε',.02,1.4,.02,'R'),elige('m','Se suma',OM.map(o=>o[0]),'R'),barra('u','Punto <i>u</i>',-1.9,1.9,.05,'X')],
 inicio:{e:.02,m:[1,0],u:1.2,a:0,b:0,c:0,d:0},libre:{a:1,b:1,c:1,d:1},ajuste:{e:.8,m:[1,0],u:.5},
 pasos:[{ms:2000,a:{a:1}},{ms:2400,a:{b:1,e:.9}},{ms:1900,a:{c:1}},{ms:1500,a:{m:()=>[0,1]}},{ms:2600,a:{d:1,e:.4},ventana:{d:[0,.3]}}],
 dibuja({e,m,u,a,b,c,d}){
  const [,om,fe,gr,U]=OM[cual(m)],E=Math.max(e,.02),P=(x,o)=>plano({x:[-2,2],y:[-.35,2.1],en:[x,70,184,214],cruz:true,...o}),p=P(18),q=P(268,{x:[-1.5,1.5]}),r=P(518);let s='';
  const tit=(x,t,T)=>mat(x+92,50,t,{t:20,color:C[T+'t']});
  s+=tit(18,'f(u) = |u|','X')+p.arte+p.curva(Math.abs,C.X,4)+p.punto(u,Math.abs(u),C.X,7);
  s+=op(.1+.9*a,cable('N',[[214,120],[256,120]],{g:3})+tit(268,b>.5?'f^* + εΩ':'f^*','P')+q.arte+rect(q.l,q.u,q.X(-1)-q.l,q.b-q.u,C.Qs,'none',0,0,'fill-opacity=".6"')+rect(q.X(1),q.u,q.r-q.X(1),q.b-q.u,C.Qs,'none',0,0,'fill-opacity=".6"')+texto((q.l+q.X(-1))/2,q.u+24,'∞',C.Qt,22)+texto((q.r+q.X(1))/2,q.u+24,'∞',C.Qt,22)
   +linea([[q.X(-1),q.u],[q.X(-1),q.Y(0)]],C.P,3)+linea([[q.X(1),q.u],[q.X(1),q.Y(0)]],C.P,3)+(b>.01?q.sombra(v=>E*b*om(entre(v,-1,1)),C.Rs,{de:-1,a:1}):'')+q.curva(v=>E*b*om(v),C.P,4,{de:-1,a:1})+op(c,q.punto(gr(u,E),E*b*om(gr(u,E)),C.T,7)));
  s+=op(.1+.9*c,cable('N',[[464,120],[506,120]],{g:3})+tit(518,'f_ε(u)','S')+r.arte+r.curva(Math.abs,C.X,1.8,{guion:'5 5'})+r.curva(x=>fe(x,E),C.S,4.4)+r.punto(u,fe(u,E),C.S,7));
  s+=op(a,texto(235,144,'conjugar',C.grafito,14))+op(c,texto(485,144,'conjugar',C.grafito,14));
  s+=texto(110,312,'tiene una esquina',C.Xt,15.5)+op(a,texto(360,312,b>.5?'ahora es curva':'plana, con paredes',b>.5?C.Rt:C.Pt,15.5))+op(c,texto(610,312,'ya no tiene esquina',C.St,15.5));
  s+=op(d,rect(150,332,420,42,C.Ss,'none',0,10)+texto(360,359,`se separan a lo más ε × ${fija(U)} = ${fija(e*U)}`,C.St,17));
  return [lamina(s,720,384,'El valor absoluto, su conjugada con una curva agregada y la función suave que resulta')];
 },
 lee({e,m,u}){const o=OM[cual(m)];return `En u = ${fija(u)} la función suave vale <b class="tS">${fija(o[2](u,e))}</b> y su pendiente es <b class="tT">${fija(o[3](u,e))}</b>. La separación máxima es ${fija(e*o[4])}.`},
 meta:({e,m})=>{const g=e*OM[cual(m)][4];return g<=.2005&&g>.186}
});

// ---------- 13.4 Medir la sorpresa ----------
const inf=(p,a)=>p<=0?(Math.abs(a-1)<.02?1e9:1/a/(a-1)):Math.abs(a-1)<.02?-Math.log(p):(1-p**(a-1))/a/(a-1),ent=(v,a)=>suma(v.map(p=>p<=1e-12?0:p*inf(p,a)));
const TX=548,TY=212,TL=150,VT=[[TX,TY-TL],[TX-TL*Math.sqrt(3)/2,TY+TL/2],[TX+TL*Math.sqrt(3)/2,TY+TL/2]],lugar=v=>[suma(v.map((p,i)=>p*VT[i][0])),suma(v.map((p,i)=>p*VT[i][1]))];
const baric=([x,y])=>{const a=(TY-y)/TL,b=(x-TX)/TL;const p0=1/3+2*a/3,d=2*b/Math.sqrt(3);return [p0,(1-p0-d)/2,(1-p0+d)/2]};
const meteT=v=>{const c=v.map(x=>Math.max(0,x)),s=suma(c)||1;return c.map(x=>x/s)},memoT=memo();
// Las curvas de nivel se buscan por rayos desde el centro, donde la entropía es máxima.
const nivelesT=a=>memoT(a.toFixed(2),()=>{const M=ent([1/3,1/3,1/3],a);return [.93,.8,.64,.46,.27].map(f=>{const ps=veces(121,i=>{const t=i/120*2*Math.PI;let l=0,h=TL*1.02;const en=r=>baric([TX+r*Math.cos(t),TY+r*Math.sin(t)]),bien=r=>{const v=en(r);return v.every(x=>x>=-1e-9)};let R=h;if(!bien(h)){let x=0,y=h;for(let k=0;k<22;k++){const z=(x+y)/2;bien(z)?x=z:y=z}R=x}
 if(ent(en(R),a)>f*M)return null;h=R;for(let k=0;k<22;k++){const z=(l+h)/2;ent(en(z),a)>f*M?l=z:h=z}return [TX+l*Math.cos(t),TY+l*Math.sin(t)]});const tr=[];let c=[];for(const q of ps){if(q)c.push(q);else{if(c.length>1)tr.push(c);c=[]}}if(c.length>1)tr.push(c);return tr})});
const sorpresa=escena({
 tam:[720,396],
 controles:[barra('a','Exponente α',1,3,.05,'R')],sueltos:['p'],
 asas:[{nombre:'Distribución',mueve:'p',donde:({p})=>lugar([p[0],p[1],1-p[0]-p[1]]),suelta:q=>{const v=meteT(baric(q));return {p:[v[0],v[1]]}}}],
 inicio:{a:1,p:[.62,.25],i:0,h:0,t:0},libre:{i:1,h:1,t:1},ajuste:{a:1,p:[.7,.2]},
 pasos:[{ms:2000,parejo:true,a:{i:1}},{ms:1800,parejo:true,a:{h:1}},{ms:2800,a:{a:2}},{ms:1600,a:{t:1}},{ms:3000,a:{p:[1/3,1/3]}}],
 dibuja({a,p,i,h,t}){
  const v=[p[0],p[1],Math.max(0,1-p[0]-p[1])],A=plano({x:[0,1],y:[0,2.4],en:[44,44,290,116],xs:[0,.5,1],ys:[0,1,2]}),B=plano({x:[0,1],y:[0,.75],en:[44,230,290,120],xs:[0,.5,1],ys:[0,.5]});let s='';
  s+=texto(189,28,'sorpresa de algo con probabilidad p',C.Tt,16)+A.arte+A.curva(x=>Math.min(9,inf(Math.max(x,1e-4),a)),C.T,4,{de:.004,a:Math.max(.02,i)});
  s+=op(.12+.88*entre(h*3),texto(189,214,'sorpresa promedio de un volado',C.Rt,16)+B.arte+(h>.02?B.curva(x=>ent([x,1-x],a),C.R,4,{de:0,a:h}):''));
  const H=ent(v,a),M=ent([1/3,1/3,1/3],a);
  s+=op(.1+.9*t,linea([...VT,VT[0]],C.grafito,2.4,C.lamina)+nivelesT(a).map((g,j)=>g.map(q=>linea(q,C.R,1.6,'none',`opacity="${n2(.95-j*.13)}"`)).join('')).join('')+punto(TX,TY,3.5,C.R)+['(1, 0, 0)','(0, 1, 0)','(0, 0, 1)'].map((e,j)=>texto(VT[j][0]+(j===1?14:j===2?-14:0),VT[j][1]+(j?24:-12),e,C.grafito,15)).join('')+punto(...lugar(v),9,C.P,C.lamina,2.6));
  s+=op(t,texto(TX,340,'('+v.map(x=>fija(x)).join(', ')+')',C.Pt,17)+fuerte(TX,370,'entropía '+fija(H,3)+' de '+fija(M,3),H>.99*M?C.St:C.Rt,18));
  return [lamina(s,720,396,'La sorpresa de un evento, la entropía de un volado y las curvas de nivel de la entropía en un triángulo')];
 },
 lee({a,p}){const v=[p[0],p[1],Math.max(0,1-p[0]-p[1])];return `${a<1.03?'Con α = 1 es la entropía de Shannon.':Math.abs(a-2)<.03?'Con α = 2 es la entropía de Gini.':`Entropía de Tsallis con α = ${fija(a)}.`} La de esta distribución es <b class="tR">${fija(ent(v,a),3)}</b>. Arrastra el punto.`},
 solucion:{p:[1/3,1/3]},
 meta:({p})=>[p[0],p[1],1-p[0]-p[1]].every(x=>Math.abs(x-1/3)<.03)
});

// ---------- 13.5 El máximo, con las esquinas limadas ----------
const RT=[[-1.15,-.15],[-.3,.5],[.45,.35],[1.35,-.85]],TIPO=['Shannon','Gini'];
function proyecta(u){const o=[...u].sort((a,b)=>b-a);let c=0,t=0;o.forEach((x,i)=>{c+=x;if(x-(c-1)/(i+1)>0)t=(c-1)/(i+1)});return {t,p:u.map(x=>Math.max(0,x-t))}}
const blando=u=>{const m=Math.max(...u),w=u.map(x=>Math.exp(x-m)),s=suma(w);return w.map(x=>x/s)};
const pesosT=(u,e,k)=>k?proyecta(u.map(x=>x/e)).p:blando(u.map(x=>x/e)),omega=(p,k)=>k?.5*suma(p.map(x=>x*(x-1))):suma(p.map(x=>x<1e-12?0:x*Math.log(x))),maxS=(u,e,k)=>{const p=pesosT(u,e,k);return pto(u,p)-e*omega(p,k)};
const HUE=['X','Z','P','R'],memoH=memo();
const techos=escena({
 tam:[720,412],
 controles:[barra('x','Posición <i>x</i>',-2.4,2.4,.05,'N'),barra('e','Temperatura ε',.02,1.2,.02,'R'),elige('k','Entropía',TIPO,'R')],
 inicio:{x:-2,e:.6,k:[1,0],s:0,w:0},libre:{s:1,w:1},ajuste:{x:.1,e:.6,k:[1,0]},
 pasos:[{ms:3000,a:{x:.4}},{ms:1700,a:{s:1}},{ms:1700,a:{w:1}},{ms:1700,a:{k:()=>[0,1]}},{ms:2800,a:{e:.15}}],
 dibuja({x,e,k,s:sm,w}){
  const K=cual(k),E=Math.max(e,.02),p=plano({x:[-2.4,2.4],y:[-.7,3],en:[30,16,440,236],xs:[]}),q=plano({x:[-2.4,2.4],y:[0,1],en:[30,284,440,92],xs:[-2,-1,0,1,2]}),us=x=>RT.map(([a,b])=>a*x+b),M=x=>Math.max(...us(x)),u=us(x),P=pesosT(u,E,K);let s=p.arte;
  s+=RT.map(([a,b],j)=>p.recta(a,b,C[HUE[j]],2.2,{guion:'7 6'})).join('')+p.curva(M,C.tinta,3.4,{n:240});
  s+=op(sm,p.curva(z=>maxS(us(z),E,K),C.S,4.4,{n:160}))+raya([p.X(x),p.u],[p.X(x),q.b],C.grafito,1.6,'5 5')+p.punto(x,M(x),C.tinta,6)+op(sm,p.punto(x,maxS(u,E,K),C.S,7.5));
  // Cuánto pesa cada recta en cada lugar.
  const ar=memoH(E.toFixed(3)+K,()=>{const v=veces(121,i=>pesosT(us(-2.4+i*.04),E,K));return HUE.map((_,j)=>{const a=v.map((z,i)=>[-2.4+i*.04,suma(z.slice(0,j))]),b=v.map((z,i)=>[-2.4+i*.04,suma(z.slice(0,j+1))]);return [...a,...b.reverse()]})});
  s+=op(.1+.9*w,ar.map((a,j)=>linea(a.map(z=>[q.X(z[0]),q.Y(z[1])]),C.lamina,.8,C[HUE[j]],'fill-opacity=".75"')).join('')+q.arte+rect(q.l,q.u,q.r-q.l,q.b-q.u,'none',C.raya,1.4)+linea([[q.X(x),q.u],[q.X(x),q.b]],C.tinta,2));
  const x0=496,V=maxS(u,E,K),tope=K?E*3/8:E*Math.log(4);
  s+=texto(x0,42,'el máximo',C.tinta,16.5,'start')+fuerte(700,42,fija(M(x),3),C.tinta,18,'end')+op(sm,texto(x0,74,K?'sparsemax':'softmax',C.St,16.5,'start')+fuerte(700,74,fija(V,3),C.St,18,'end')+texto(x0,106,'lo rebasa por',C.grafito,16.5,'start')+fuerte(700,106,fija(V-M(x),3),C.grafito,18,'end')+texto(x0,132,'nunca más de '+fija(tope,3),C.suave,15,'start'));
  s+=op(w,texto(x0,166,'peso de cada recta',C.grafito,16,'start')+P.map((v,j)=>{const y=192+j*42;return rect(x0,y,204,22,C.niebla,'none',0,4)+rect(x0,y,Math.max(0,204*v),22,C[HUE[j]],'none',0,4)+(v<1e-9?fuerte(x0+10,y+16,'0 exacto',C.St,14.5,'start'):fuerte(x0+204,y-5,cifra(100*v,1)+'%',C[HUE[j]+'t'],14.5,'end'))}).join(''));
  return [lamina(s,720,412,'Cuatro rectas, su máximo, una versión suave y el peso de cada recta')];
 },
 lee({x,e,k}){const K=cual(k),u=RT.map(([a,b])=>a*x+b),p=pesosT(u,e,K),n=p.filter(v=>v>1e-9).length;return K?`Con la entropía de Gini, ${n===1?'una sola recta tiene':n+' rectas tienen'} peso. Las demás valen <b class="tS">cero exacto</b>.`:'Con la entropía de Shannon, las cuatro rectas siempre tienen algo de peso.'},
 meta:({x,e,k})=>k[1]>.5&&e>=.3&&pesosT(RT.map(([a,b])=>a*x+b),e,1).filter(v=>v>1e-9).length===1
});

// ---------- 13.6 Proyectar sobre el triángulo ----------
const QX=214,QY=226,QL=118,VQ=[[QX,QY-QL],[QX-QL*Math.sqrt(3)/2,QY+QL/2],[QX+QL*Math.sqrt(3)/2,QY+QL/2]],pon=v=>[suma(v.map((p,i)=>p*VQ[i][0])),suma(v.map((p,i)=>p*VQ[i][1]))],quita=([x,y])=>{const a=1/3+2*(QY-y)/QL/3,d=2*(x-QX)/QL/Math.sqrt(3);return [a,(1-a-d)/2,(1-a+d)/2]},HP=['X','Z','P'];
const triangulo=escena({
 tam:[720,408],
 controles:[barra('e','Temperatura ε',.1,2,.05,'R')],sueltos:['u'],
 asas:[{nombre:'Calificaciones u',mueve:'u',donde:({u})=>pon([u[0],u[1],1-u[0]-u[1]]),suelta:([x,y])=>{const v=quita([entre(x,20,410),entre(y,20,380)]);return {u:[v[0],v[1]]}}}],
 inicio:{u:[.45,.2],e:1,p:0,s:0,n:0},libre:{p:1,s:1,n:1},ajuste:{u:[.55,.3],e:1},
 pasos:[{ms:2600,a:{u:[1.05,.42]}},{ms:1700,a:{p:1}},{ms:1700,a:{s:1}},{ms:1700,a:{n:1}},{ms:3000,a:{e:.35}}],
 dibuja({u,e,p,s:so,n}){
  const v=[u[0],u[1],1-u[0]-u[1]],E=Math.max(e,.05),w=v.map(x=>1/3+(x-1/3)/E),{t,p:pr}=proyecta(w),bl=blando(w),a=pon(v),b=pon(w),c=pon(pr),d=pon(bl);let s='';
  s+=rect(14,14,408,380,C.lamina,C.raya,1.3,8)+linea([...VQ,VQ[0]],C.grafito,2.4,C.Ss)+['clase 1','clase 2','clase 3'].map((z,j)=>rotulo(VQ[j][0]+(j===1?-6:j===2?6:34),VQ[j][1]+(j?26:-16),z,C[HP[j]+'t'],15)).join('');
  const lim=([x,y])=>[entre(x,20,416),entre(y,20,388)];
  s+=raya(pon([1/3,1/3,1/3]),lim(b),C.R,1.6,'4 5')+op(p,linea([lim(b),c],C.S,3)+punto(...c,8.5,C.S,C.lamina,2.6))+op(so,punto(...d,8.5,C.T,C.lamina,2.6)+rotulo(d[0]+(d[0]>QX?-13:13),d[1]+(Math.hypot(d[0]-c[0],d[1]-c[1])<24?26:5),'softargmax',C.Tt,15,d[0]>QX?'end':'start'))+op(p,rotulo(c[0]+(c[0]>=QX-1?14:-14),c[1]+(c[1]>QY?24:c[0]>=QX-1?4:-8),'proyección',C.St,15,c[0]>=QX-1?'start':'end'));
  s+=(E<.97&&b[0]>18&&b[0]<418&&b[1]>18&&b[1]<390?punto(...b,6,C.R,C.lamina,2):'')+punto(...a,8.5,C.P,C.lamina,2.6)+mat(a[0]+(a[0]<QX?-13:13),a[1]-8,'𝒖',{t:21,color:C.Pt,halo:true,ancla:a[0]<QX?'end':'start'});
  // El nivel del agua: lo que sobresale de τ son los pesos.
  const top=Math.max(1.4,...w)+.1,bot=Math.min(-.4,...w,t)-.1,Y=z=>40+(top-z)/(top-bot)*182;
  s+=op(n,texto(566,28,'se corta en τ y queda lo que sobresale',C.grafito,15.5)+w.map((z,j)=>{const x=466+j*76;return rect(x,Math.min(Y(z),Y(0)),48,Math.abs(Y(z)-Y(0)),C[HP[j]+'s'],C[HP[j]],1.6,3)+(z>t?rect(x,Y(z),48,Y(t)-Y(z),C[HP[j]],'none',0,3):'')}).join('')+linea([[452,Y(0)],[694,Y(0)]],C.raya,1.6)+linea([[452,Y(t)],[694,Y(t)]],C.S,3)+rotulo(700,Y(t)-7,'τ = '+fija(t),C.St,15,'end'));
  const ren=(y,z,q,T)=>texto(440,y,z,C[T+'t'],16,'start')+q.map((k,j)=>rect(560+j*47,y-17,43,24,k<1e-9?C.niebla:C[T+'s'],k<1e-9?C.raya:C[T],1.4,5)+fuerte(581.5+j*47,y,k<1e-9?'0':fija(k),k<1e-9?C.suave:C[T+'t'],14.5)).join('');
  s+=op(p,ren(284,'proyección',pr,'S'))+op(so,ren(318,'softargmax',bl,'T'))+ren(352,'argmax',uno(cual(w),3),'N');
  return [lamina(s,720,408,'Un triángulo de probabilidades y dos maneras de llevar un punto cualquiera adentro')];
 },
 lee({u,e}){const v=[u[0],u[1],1-u[0]-u[1]],n=proyecta(v.map(x=>1/3+(x-1/3)/Math.max(e,.05))).p.filter(x=>x>1e-9).length;return `La proyección ${n===3?'usa las tres clases: el punto cae adentro del triángulo':n===2?'usa solo <b class="tS">dos clases</b>: cae en un lado':'escoge <b class="tS">una sola clase</b>: cae en una esquina'}. El softargmax siempre usa las tres.`},
 meta:({u,e})=>proyecta([u[0],u[1],1-u[0]-u[1]].map(x=>1/3+(x-1/3)/Math.max(e,.05))).p.filter(x=>x>1e-9).length===2
});

return {rueda,tangentes,dosrutas,sorpresa,proyecta,techos,triangulo};
})();
CURSO.m_curso_js.enciende(m_escenas_13_suavizar_optimizando_js);
})();
