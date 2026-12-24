'use strict';
(()=>{
const m_escenas_18_dualidad_js=(()=>{
// Capítulo 18. Cada problema de bajar tiene otro de subir.
const {C,n2,lamina,texto,fuerte,mat,rotulo,rect,punto,linea,raya,trazo,op,fase,entre,mezcla,cifra,fija,barra,elige,veces,uno,cual,flecha,mover,llave}=CURSO.m_dibujo_js;
const {plano,relieve}=CURSO.m_planos_js;
const {escena}=CURSO.m_guion_js;
const suma=v=>v.reduce((a,b)=>a+b,0);
const recorta=(c,b,k)=>`<clipPath id="r18${k}"><rect x="${n2(c.l)}" y="${n2(c.u)}" width="${n2(c.r-c.l)}" height="${n2(c.b-c.u)}"/></clipPath><g clip-path="url(#r18${k})">${b}</g>`;

// ---------- 18.1 Dos bolas ----------
// La norma se nombra con k = 1/p. La dual tiene 1/q = 1 − k.
const normaP=(x,y,k)=>{const a=Math.abs(x),b=Math.abs(y),m=Math.max(a,b);if(m<1e-12)return 0;return k<.01?m:m*((a/m)**(1/k)+(b/m)**(1/k))**k};
const alinea=([x,y],k)=>{const j=1-k;if(j<.01)return Math.abs(x)>=Math.abs(y)?[Math.sign(x)||1,0]:[0,Math.sign(y)];const q=1/j,N=normaP(x,y,j),f=v=>Math.sign(v)*(Math.abs(v)/N)**(q-1);return k<.01?[Math.sign(x)||0,Math.sign(y)||0]:[f(x),f(y)]};
// El tramo de una recta que cabe en un cuadro.
const enCaja=(p,d,L)=>{let a=-9,b=9;for(const i of [0,1]){if(Math.abs(d[i])<1e-9){if(Math.abs(p[i])>L)return null;continue}const x=(-L-p[i])/d[i],y=(L-p[i])/d[i];a=Math.max(a,Math.min(x,y));b=Math.min(b,Math.max(x,y))}return b-a>.02?[a,b].map(u=>[p[0]+u*d[0],p[1]+u*d[1]]):null};
const nombreP=k=>k<.01?'∞':cifra(1/k,2);
const bolas=escena({
 tam:[720,396],
 controles:[barra('k','Norma <i>p</i>',0,1,.05,'X',nombreP),barra('a','Dirección de <i>v</i>',0,360,5,'Y',v=>cifra(v,0)+'°')],
 inicio:{k:.5,a:30,c:0,d:0,z:0,l:0},libre:{c:1,d:1,z:1,l:1},ajuste:{k:1,a:30},
 pasos:[{ms:2200,a:{k:1}},{ms:2600,parejo:true,a:{l:1,c:1},ventana:{l:[0,.15]}},{ms:5200,parejo:true,a:{d:1,z:1,a:u=>(30+360*u)%360},ventana:{d:[0,.06]}},{ms:3000,a:{k:0}},{ms:2600,a:{k:.5}}],
 dibuja({k,a,c,d,z,l}){
  const an=a*Math.PI/180,v=[Math.cos(an),Math.sin(an)],N=normaP(...v,1-k),u=alinea(v,k),P=x0=>plano({x:[-1.62,1.62],y:[-1.62,1.62],en:[x0,46,300,300],xs:[],cruz:true}),A=P(24),B=P(396),bola=(p,j)=>veces(181,i=>{const t=i/90*Math.PI,x=Math.cos(t),y=Math.sin(t),n=normaP(x,y,j);return [p.X(x/n),p.Y(y/n)]});
  let s=rect(24,46,300,300,C.lamina,C.raya,1.2,6)+A.arte+linea(bola(A,k),C.X,4,C.Xs);
  // La recta de puntos con el mismo producto se empuja hasta que deja de tocar la bola.
  const h=c*N,o=[v[0]*h,v[1]*h],t=[-v[1],v[0]];s+=op(l,veces(4,i=>{const q=h*(i+1)/4,e=enCaja([v[0]*q,v[1]*q],t,1.62);return e?linea(e.map(r=>[A.X(r[0]),A.Y(r[1])]),C.Y,i===3?3.4:1.2,'none',i===3?'':'opacity=".45"'):''}).join(''));
  s+=op(l,flecha(A.X(0),A.Y(0),A.X(v[0]),A.Y(v[1]),C.Y,4)+rotulo(A.X(v[0]*1.17),A.Y(v[1]*1.17)+5,'v',C.Yt,18)+op(fase(c,.86,1),A.punto(...u,C.P,8)));
  // La bola dual se traza con las direcciones que ya se probaron.
  const ps=bola(B,1-k),n=Math.max(2,Math.round(181*z)),i0=Math.round((((a-360*z)%360+360)%360)/2),tr=z>=.999?ps:veces(n,i=>ps[(i0+i+360)%180]);
  s+=op(d,rect(396,46,300,300,C.lamina,C.raya,1.2,6)+B.arte+(z>=.999?linea(ps,C.S,4,C.Ss):linea(tr,C.S,4))+flecha(B.X(0),B.Y(0),B.X(v[0]/N),B.Y(v[1]/N),C.Y,4));
  s+=texto(174,30,'bola de la norma con p = '+nombreP(k),C.Xt,17)+op(d,texto(546,30,'bola dual, con q = '+nombreP(1-k),C.St,17));
  s+=op(l,texto(24,378,'lo más que vale el producto ⟨u, v⟩ en la bola',C.grafito,16,'start')+fuerte(364,378,fija(c*N),C.Yt,18,'start'));
  return [lamina(s,720,396,'La bola unitaria de una norma, una dirección que la empuja y la bola de la norma dual')];
 },
 lee({k,a}){const an=a*Math.PI/180;return `La norma dual de <i>v</i> vale <b class="tY">${fija(normaP(Math.cos(an),Math.sin(an),1-k))}</b>. La alcanza el punto dorado.`},
 meta:({k,a})=>normaP(Math.cos(a*Math.PI/180),Math.sin(a*Math.PI/180),1-k)>1.4
});

// ---------- 18.2 Dos curvas y dos rectas paralelas ----------
const LH=[w=>.8*Math.log(1+Math.exp(-1.3*(w-1)))+.05,w=>.95+.62*Math.cos(2.5*(w-.12))],RH=w=>.26*w*w+.3,FH=['Convexa','No convexa'],GH=veces(1201,i=>-3+i/200);
// El punto donde una recta de pendiente −α toca a cada curva sin cruzarla.
const memoH=new Map(),tocaH=(k,a)=>{const n=k+'|'+a.toFixed(3);if(memoH.has(n))return memoH.get(n);let A=[0,1e9],B=[0,-1e9];for(const w of GH){const x=LH[k](w)+a*w,y=-RH(w)+a*w;if(x<A[1])A=[w,x];if(y>B[1])B=[w,y]}const r={A,B,g:A[1]-B[1]};if(memoH.size>400)memoH.clear();memoH.set(n,r);return r};
const mejorH=[0,1].map(k=>{let m=[0,1e9],d=[0,-1e9];for(const w of GH){const v=LH[k](w)+RH(w);if(v<m[1])m=[w,v]}for(let a=-1;a<=1;a+=.005){const g=tocaH(k,a).g;if(g>d[1])d=[a,g]}return {m,d}});
const dosproblemas=escena({
 tam:[720,404],
 controles:[barra('w','Punto <i>w</i>',-2.4,2.4,.05,'X'),barra('a','Pendiente α',-.4,.8,.02,'S'),elige('k','La de arriba es',FH,'R')],
 inicio:{w:-1.4,a:.1,k:[1,0],l:0},libre:{l:1},ajuste:{w:-.5,a:.2,k:[1,0]},
 pasos:[{ms:2600,a:{w:.1}},{ms:1700,a:{l:1}},{ms:2600,a:{a:()=>mejorH[0].d[0]}},{ms:2200,a:{w:()=>mejorH[0].m[0]}},{ms:3200,a:{k:()=>[0,1],w:()=>mejorH[1].m[0],a:()=>mejorH[1].d[0]}}],
 dibuja({w,a,k,l}){
  const p=plano({x:[-2.6,2.6],y:[-2.1,2.75],en:[24,18,436,362],xs:[]}),K=cual(k),f=x=>k[0]*LH[0](x)+k[1]*LH[1](x),g=x=>-RH(x),h=tocaH(K,a),ab=x=>h.A[1]-a*x,ba=x=>h.B[1]-a*x,pr=f(w)-g(w);let s='';
  s+=recorta(p,p.sombra(f,C.Xs,{hasta:g,extra:'fill-opacity=".45"'})+op(l,p.sombra(ab,C.Ss,{hasta:x=>Math.min(ba(x),ab(x)),extra:'fill-opacity=".9"'}))+p.curva(f,C.X,4.4)+p.curva(g,C.R,4.4)+op(l,p.curva(ab,C.S,3)+p.curva(ba,C.S,3)+p.punto(h.A[0],f(h.A[0]),C.S,6)+p.punto(h.B[0],g(h.B[0]),C.S,6)),'h');
  // La altura entre las curvas y la altura entre las rectas.
  s+=linea([[p.X(w),p.Y(f(w))],[p.X(w),p.Y(g(w))]],C.P,5)+p.punto(w,f(w),C.P,6.5)+p.punto(w,g(w),C.P,6.5);
  const xr=-2.25;s+=op(l*(h.g>.02?1:0),linea([[p.X(xr),p.Y(ab(xr))],[p.X(xr),p.Y(ba(xr))]],C.S,5));
  s+=rotulo(p.X(2.05),p.Y(f(2.05))-16,'ℓ',C.Xt,21)+rotulo(p.X(1.75),p.Y(g(1.75))+26,'−R',C.Rt,20);
  // Los dos valores en la misma regla.
  const x0=560,Y=v=>370-entre(v,-.3,2.9)*100-10,mn=mejorH[K].m[1],mx=mejorH[K].d[1];s+=linea([[x0,Y(-.2)],[x0,Y(2.85)]],C.raya,3)+[0,1,2].map(v=>linea([[x0-5,Y(v)],[x0+5,Y(v)]],C.suave,1.5)+texto(x0-12,Y(v)+5,String(v),C.suave,14.5,'end')).join('');
  s+=op(l,rect(x0-9,Y(pr),18,Math.max(0,Y(h.g)-Y(pr)),C.Q,'none',0,0,'fill-opacity=".28"'));
  const junto=Math.abs(Y(pr)-Y(h.g))<20,dy=junto?(20-Math.abs(Y(pr)-Y(h.g)))/2:0;
  s+=punto(x0,Y(pr),8,C.P,C.lamina,2)+fuerte(x0+18,Y(pr)-dy+1,'primal '+fija(pr),C.Pt,17,'start')+op(l,punto(x0,Y(h.g),8,C.S,C.lamina,2)+fuerte(x0+18,Y(h.g)+dy+10,'dual '+fija(h.g),C.St,17,'start'));
  s+=texto(590,28,'altura entre las dos',C.grafito,15.5);
  s+=op(l,texto(590,54,pr-h.g<.015?'se encontraron':'hueco '+fija(pr-h.g),pr-h.g<.015?C.St:C.Qt,17));
  return [lamina(s,720,404,'Una curva convexa arriba, una cóncava abajo y dos rectas paralelas entre ellas')];
 },
 lee({w,a,k}){const K=cual(k),h=tocaH(K,a).g,p=LH[K](w)+RH(w);return K?`Con esta función no convexa, el hueco nunca baja de <b class="tQ">${fija(mejorH[1].m[1]-mejorH[1].d[1])}</b>.`:`El mínimo está entre <b class="tS">${fija(h)}</b> y <b class="tP">${fija(p)}</b>, aunque no sepamos dónde.`},
 meta:({w,a,k})=>k[0]>.5&&LH[0](w)+RH(w)-tocaH(0,a).g<.01
});

// ---------- 18.3 La tajada entre una función y su tangente ----------
const FB=[u=>u*u/2,u=>u>1e-9?u*Math.log(u):0],DB=[u=>u,u=>Math.log(Math.max(u,1e-9))+1],BRE=(k,u,v)=>FB[k](u)-FB[k](v)-DB[k](v)*(u-v),NB=['Cuadrado','Entropía'],proyB=(k,[a,b])=>k?[a/(a+b),b/(a+b)]:(x=>[x,1-x])(entre((a-b+1)/2));
const tajada=escena({
 tam:[720,392],
 controles:[elige('k','Función',NB,'R'),barra('u','Punto <i>u</i>',.05,2.4,.05,'P')],sueltos:['v'],
 asas:[{nombre:'Punto v',mueve:'v',donde:({v})=>[404+v[0]*156,334-v[1]*156],suelta:([x,y])=>({v:[entre((x-404)/156,.06,1.85),entre((334-y)/156,.06,1.85)]}),cuando:({r})=>r>.5}],
 inicio:{k:[1,0],u:.85,v:[.8,1.45],r:0,p:0},libre:{r:1,p:1},ajuste:{k:[1,0],u:2,v:[.8,1.45]},
 pasos:[{ms:2400,a:{u:2.2}},{ms:2000,a:{k:()=>[0,1]}},{ms:2000,a:{k:()=>[1,0],r:1}},{ms:1900,a:{p:1}},{ms:2600,a:{k:()=>[0,1]}}],
 dibuja({k,u,v,r,p}){
  const K=cual(k),q=plano({x:[0,2.5],y:[-.75,3],en:[30,30,310,266],xs:[]}),f=x=>k[0]*FB[0](x)+k[1]*FB[1](x),d=x=>k[0]*DB[0](x)+k[1]*DB[1](x),a=v[0],T=x=>f(a)+d(a)*(x-a);let s=q.arte+recorta(q,q.curva(T,C.T,3)+q.curva(f,C.X,4.4,{n:200}),'t');
  s+=linea([[q.X(u),q.Y(f(u))],[q.X(u),q.Y(entre(T(u),-.75,3))]],C.S,6)+q.punto(u,f(u),C.P,6.5)+q.punto(a,f(a),C.T,7)+mat(q.X(a),q.b+22,'v',{t:19,color:C.Tt})+(Math.abs(u-a)>.12?mat(q.X(u),q.b+22,'u',{t:19,color:C.Pt}):'');
  const b1=k[0]*BRE(0,u,a)+k[1]*BRE(1,u,a),b2=k[0]*BRE(0,a,u)+k[1]*BRE(1,a,u);s+=mat(34,352,'B(u, v) = ',{t:19,color:C.St,ancla:'start'})+fuerte(118,352,fija(b1+1e-7),C.St,18,'start')+mat(190,352,'B(v, u) = ',{t:19,color:C.grafito,ancla:'start'})+fuerte(274,352,fija(b2+1e-7),C.grafito,18,'start')+texto(34,380,Math.abs(b1-b2)<.004?'iguales de ida y de regreso':'de ida no es lo mismo que de regreso',Math.abs(b1-b2)<.004?C.grafito:C.Qt,15.5,'start');
  // En el plano, las curvas de nivel alrededor de v.
  if(r>.01){const w=proyB(K,v),m=Math.max(.004,BRE(K,w[0],v[0])+BRE(K,w[1],v[1])),c=relieve(['tajada18',K,...v.map(x=>x.toFixed(3))].join(),(x,y)=>BRE(K,Math.max(x,1e-6),v[0])+BRE(K,Math.max(y,1e-6),v[1]),{x:[0,1.92],y:[0,1.92],en:[404,34.5,299.5,299.5],n:46});
   let z=rect(404,34,300,300,C.lamina,C.raya,1.2,4)+c.niveles([.02,.06,.13,.24,.4,.62,.9,1.25],C.cota,1.3)+op(p,c.niveles([m],C.S,3));
   z+=op(p,linea([[c.X(1),c.Y(0)],[c.X(0),c.Y(1)]],C.R,5)+raya([c.X(v[0]),c.Y(v[1])],[c.X(w[0]),c.Y(w[1])],C.P,2.4,'6 5')+c.punto(...w,C.P,8));
   s+=op(r,z+punto(c.X(v[0]),c.Y(v[1]),8,C.T,C.lamina,2.2)+mat(c.X(v[0])+(v[0]>1.6?-20:18),c.Y(v[1])+6,'𝒗',{t:20,color:C.Tt,halo:true})+texto(554,24,'puntos a la misma divergencia de v',C.grafito,16)+op(p,texto(554,360,'el segmento son las probabilidades',C.Rt,16)+texto(554,382,`${K?'con entropía, softargmax':'normal, sparsemax'}: (${fija(w[0])}, ${fija(w[1])})`,C.Pt,16)))}
  return [lamina(s,720,392,'Una función convexa, su tangente y la distancia entre ellas, junto con las curvas de nivel de esa distancia')];
 },
 lee({k,v}){const K=cual(k),w=proyB(K,v);return `La proyección es (${fija(w[0])}, ${fija(w[1])}). ${K?'Con la entropía nunca hay ceros.':Math.min(...w)<1e-9?'Una de las dos quedó en cero exacto.':'Arrastra el punto <i>v</i>.'}`},
 solucion:{k:[1,0],v:[.3,1.6]},
 meta:({k,v})=>k[0]>.5&&Math.min(...proyB(0,v))<1e-9
});

// ---------- 18.4 Una pérdida para cada función ----------
const xl=p=>p<=0?0:p*Math.log(p),OM=[p=>xl(p)+xl(1-p),p=>p*p-p,()=>0],PF=[s=>1/(1+Math.exp(-s)),s=>entre((s+1)/2),s=>s>0?1:0],CO=OM.map((o,i)=>s=>s*PF[i](s)-o(PF[i](s))),NF=['Entropía','Cuadrado','Cero'],APE=['pérdida logística','pérdida de la sparsemax','pérdida del perceptrón'],FY=(k,s,t)=>CO[k](s)+OM[k](t)-s*t;
const pierde=escena({
 tam:[720,396],
 controles:[barra('s','Puntaje <i>s</i>',-3,3,.1,'T'),barra('t','Verdad <i>t</i>',0,1,.1,'S'),elige('k','Ω es',NF,'R')],
 inicio:{s:2,t:1,k:[1,0,0],c:0,g:0,d:0},libre:{c:1,g:1,d:1},ajuste:{s:-.6,t:1,k:[1,0,0]},
 pasos:[{ms:2600,a:{s:-1}},{ms:2200,a:{c:1,s:.8}},{ms:3800,parejo:true,a:{g:1,s:u=>-3+6*u},ventana:{g:[0,.08]}},{ms:2200,a:{d:1,s:-.6}},{ms:3800,a:{k:()=>[0,1,0],s:1.4}}],
 dibuja({s,t,k,c,g,d}){
  const Kc=(F,x)=>k.reduce((a,w,i)=>w<1e-6?a:a+w*F[i](x),0),om=p=>Kc(OM,p),co=Kc(CO,s),ph=Kc(PF,s),L=co+om(t)-s*t,A=plano({x:[-.06,1.06],y:[-2.5,.4],en:[30,34,316,290],xs:[0,.5,1]}),r=p=>s*p-co;let z=A.arte;
  z+=linea([[A.X(0),A.Y(0)],[A.X(0),A.u]],C.R,1.8,'none','stroke-dasharray="4 5"')+linea([[A.X(1),A.Y(0)],[A.X(1),A.u]],C.R,1.8,'none','stroke-dasharray="4 5"')+recorta(A,A.curva(r,C.T,3.2),'f')+A.curva(om,C.R,4.4,{de:0,a:1,n:200});
  z+=linea([[A.X(t),A.Y(om(t))],[A.X(t),A.Y(entre(r(t),-2.5,.4))]],C.Y,6)+A.punto(t,om(t),C.S,7.5)+op(c,A.punto(ph,om(ph),C.T,7.5));
  z+=mat(entre(A.X(t),48,330),A.b+42,'t',{t:19,color:C.St});
  z+=texto(188,24,'Ω y una recta de pendiente s',C.Rt,16);
  // La pérdida como función del puntaje.
  const B=plano({x:[-3.1,3.1],y:[0,3.2],en:[404,34,296,290],xs:[-2,0,2]}),fL=x=>Kc(CO,x)+om(t)-x*t,R=x=>L+(ph-t)*(x-s);
  z+=op(g,B.arte+recorta(B,B.curva(fL,C.Y,4.4,{n:200})+op(d,B.curva(R,C.T,2.8,{guion:'7 5'})),'g')+raya([B.X(s),B.Y(0)],[B.X(s),B.Y(Math.min(L,3.2))],C.Y,2,'4 4')+(L<3.2?B.punto(s,L,C.Y,8):'')+texto(552,24,Math.max(...k)>.98?APE[cual(k)]:'otra pérdida',C.Yt,16)+texto(552,B.b+42,'puntaje s',C.grafito,15.5));
  z+=op(c,texto(30,388,'predicción '+fija(ph),C.Tt,16,'start'))+texto(346,388,'pérdida '+fija(L,3),L<5e-4?C.St:C.Yt,17.5,'end')+op(d,texto(552,388,`pendiente ${fija(ph-t)} = predicción − verdad`,C.Tt,16));
  return [lamina(z,720,396,'Una función convexa con una recta que la toca y la pérdida que resulta de esa pareja')];
 },
 lee({s,t,k}){const K=cual(k),L=FY(K,s,t);return `Predicción ${fija(PF[K](s))}, verdad ${fija(t)}. La pérdida vale <b class="tY">${fija(L,3)}</b>${L<5e-4?', y aquí es cero exacto.':'.'}`},
 meta:({s,t,k})=>k[1]>.5&&t>.35&&t<.65&&FY(1,s,t)<5e-4
});

return {bolas,dosproblemas,tajada,pierde};
})();
CURSO.m_curso_js.enciende(m_escenas_18_dualidad_js);
})();
