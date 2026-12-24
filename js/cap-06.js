'use strict';
(()=>{
const m_escenas_06_datos_js=(()=>{
// Capítulo 6. Listas y diccionarios que se consultan con pesos.
const {C,n2,lamina,texto,fuerte,mat,rotulo,rect,punto,linea,raya,trazo,op,fase,entre,mezcla,cifra,fija,barra,elige,veces,uno,cual,valor,flecha}=CURSO.m_dibujo_js;
const {plano,barras}=CURSO.m_planos_js;
const {escena}=CURSO.m_guion_js;
const suma=v=>v.reduce((a,b)=>a+b,0),norm=w=>{const z=suma(w);return w.map(x=>x/z)};

// ---------- 6.1 Un índice que se reparte ----------
const LIS=[2,5.5,3,1,4,6.4,3.4,1.8],pesosI=(i,s)=>s<.03?uno(entre(Math.round(i)-1,0,7),8):norm(LIS.map((_,j)=>Math.exp(-.5*((j+1-i)/s)**2)));
const indice=escena({
 tam:[720,392],
 controles:[barra('i','Índice',1,8,.05,'T'),barra('s','Ancho σ',0,2,.05,'Z'),barra('v','Valor que se escribe',0,7,.1,'S')],
 inicio:{i:2,s:0,l:0,v:6,e:0},libre:{l:1,e:0},ajuste:{i:3,s:.7,v:6},
 pasos:[{ms:3000,parejo:true,a:{i:6.4}},{ms:1500,a:{l:1}},{ms:1700,a:{s:.7}},{ms:3200,parejo:true,a:{i:2.5}},{ms:2200,a:{e:1}}],
 dibuja({i,s,l,v,e}){
  const w=pesosI(i,s),r=suma(w.map((p,j)=>p*LIS[j])),X=52,A=50,x=j=>X+A*j+A/2,q=plano({x:[1,8],y:[0,7],en:[510,56,186,170],xs:[1,3,5,7],ys:[0,2,4,6],nx:'índice'});let g='';
  // La lista, con el peso de cada lugar.
  g+=texto(X+A*4,28,e>.5?'la lista después de escribir':'la lista',C.grafito,16)+LIS.map((a,j)=>{const n=mezcla(a,w[j]*v+(1-w[j])*a,e),h=22*n;return rect(X+A*j+5,226-h,A-10,h,tinteX(w[j]),C.X,1.6,4)+(e>.02&&Math.abs(n-a)>.02?raya([X+A*j+3,226-22*a],[X+A*j+A-3,226-22*a],C.X,1.8,'4 3'):'')+fuerte(x(j),219-h,fija(n,1),C.Xt,16)+texto(x(j),247,String(j+1),C.suave,15)}).join('')+linea([[X,226],[X+A*8,226]],C.raya,1.5);
  g+=e>.02?op(e,raya([X,226-22*v],[X+A*8,226-22*v],C.S,2)+rotulo(X+A*8-4,218-22*v,'v = '+fija(v,1),C.St,16,'end')):'';
  g+=w.map((p,j)=>rect(X+A*j+5,346-74*p,A-10,74*p,C.Z,'none',0,3)+(p>.004?fuerte(x(j),340-74*p,fija(p),C.Zt,14.5):'')).join('')+linea([[X,346],[X+A*8,346]],C.raya,1.5)+flecha(X+A*(i-.5),376,X+A*(i-.5),352,C.T,3.6)+mat(X+A*(i-.5)+14,382,'i',{t:20,color:C.Tt,ancla:'start'});
  // Lo que se lee, según el índice.
  const f=t=>{const k=pesosI(t,s);return suma(k.map((p,j)=>p*LIS[j]))};
  g+=op(.14+.86*l,q.arte+fuerte(603,30,'lo que se lee',C.grafito,16)+LIS.map((a,j)=>q.punto(j+1,a,C.X,4)).join('')+q.curva(f,s<.03?C.R:C.Z,3.2,{n:210}))+q.punto(i,r,s<.03?C.R:C.Z,8)+fuerte(603,300,'se lee '+fija(r),s<.03?C.Rt:C.Zt,22);
  g+=op(l,texto(603,330,s<.03?'un solo lugar a la vez':'un promedio de los cercanos',C.grafito,16));
  return [lamina(g,720,392,'Una lista de ocho números y los pesos con los que se lee')];
 },
 lee({i,s}){const w=pesosI(i,s),r=suma(w.map((p,j)=>p*LIS[j]));return s<.03?`Con un índice exacto se lee el lugar ${cual(w)+1}: <b class="tR">${fija(r)}</b>.`:`Con el índice en ${fija(i)} se lee <b class="tZ">${fija(r)}</b>, un promedio en el que el lugar ${cual(w)+1} pesa ${cifra(100*Math.max(...w),0)} %.`},
 meta:({i,s})=>Math.abs(s-.7)<.01&&Math.abs(suma(pesosI(i,s).map((p,j)=>p*LIS[j]))-5)<.05
});
const tinteX=p=>p>.5?C.X:p>.06?C.Xs:C.caja;

// ---------- 6.2 Un diccionario que contesta entre llaves ----------
const DK=[.08,.27,.42,.71,.9],DV=[.52,.18,.36,.82,.44],nuc=(k,s)=>norm(DK.map(q=>Math.exp(-.5*((k-q)/s)**2+.5*Math.min(...DK.map(z=>((k-z)/s)**2))))),leeD=(k,s)=>suma(nuc(k,s).map((p,i)=>p*DV[i]));
const diccionario=escena({
 tam:[720,392],
 controles:[barra('k','Llave que se busca',0,1,.01,'T'),barra('s','Ancho σ',.01,.3,.01,'Z')],
 inicio:{k:.27,s:.08,w:0,c:0},libre:{w:1,c:1},ajuste:{k:.3,s:.08},
 pasos:[{ms:2000,a:{k:.56}},{ms:1700,a:{w:1}},{ms:3000,parejo:true,a:{c:1,k:u=>.56*(1-Math.min(1,u*3))+entre(u*1.5-.5)*1}},{ms:2200,a:{s:.01,k:.58}},{ms:2200,a:{s:.3}}],
 dibuja({k,s,w,c}){
  const p=plano({x:[0,1],y:[0,1],en:[62,28,424,250],xs:[0,.25,.5,.75,1],ys:[0,.5,1],ny:''}),P=nuc(k,s),r=leeD(k,s);let g=p.arte+mat(40,40,'v',{t:20,color:C.Xt})+mat(274,320,'k',{t:20,color:C.Tt});
  // La campana que mide qué tan cerca está cada llave.
  g+=op(w,p.sombra(t=>.34*Math.exp(-.5*((t-k)/s)**2),C.Ts,{n:200})+p.curva(t=>.34*Math.exp(-.5*((t-k)/s)**2),C.T,2.2,{n:200}));
  g+=raya([p.X(k),p.u],[p.X(k),p.b],C.T,2.2,'')+(c>0?p.curva(t=>leeD(t,s),C.Z,3.4,{a:Math.max(.004,c>=1?1:k),n:260}):'');
  DK.forEach((q,i)=>{if(w>.01&&P[i]>.004)g+=op(w,linea([[p.X(q),p.Y(DV[i])],[p.X(k),p.Y(r)]],C.R,1+7*P[i],'none','opacity=".4"'));g+=p.punto(q,DV[i],C.X,6+6*P[i]*w)+rotulo(p.X(q),p.Y(DV[i])-15,'k'+'₁₂₃₄₅'[i],C.Xt,16)});
  const j=DK.findIndex(q=>Math.abs(q-k)<.004);
  g+=w>.4||j>=0?p.punto(k,j>=0&&w<.4?DV[j]:r,w>.4?C.Z:C.X,9):'';
  // Los pesos.
  g+=op(.12+.88*w,fuerte(604,30,'peso de cada llave',C.grafito,16)+barras(514,62,182,190,P,{T:'R',num:v=>v>.004?fija(v):'0',nombres:['k₁','k₂','k₃','k₄','k₅'],hueco:.26,t:15.5}));
  g+=w<.4?fuerte(274,362,j>=0?'k'+'₁₂₃₄₅'[j]+' está en el diccionario: vale '+fija(DV[j]):'esa llave no está en el diccionario',j>=0?C.Xt:C.Qt,18):fuerte(604,316,'contesta '+fija(r),C.Zt,21);
  return [lamina(g,720,392,'Un diccionario de cinco llaves que contesta con un promedio de sus valores')];
 },
 lee({k,s}){const P=nuc(k,s),i=cual(P);return `Para la llave ${fija(k)} contesta <b class="tZ">${fija(leeD(k,s))}</b>. La llave más cercana es k<sub>${i+1}</sub>, con peso <b class="tR">${fija(P[i])}</b>.`},
 meta:({k,s})=>{const P=nuc(k,s);return Math.abs(P[2]-P[3])<.12&&P[2]>.4}
});

return {indice,diccionario};
})();
CURSO.m_curso_js.enciende(m_escenas_06_datos_js);
})();
