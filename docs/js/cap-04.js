'use strict';
(()=>{
const m_escenas_04_programas_js=(()=>{
// Capítulo 4. Programas con parámetros: gráficas de cómputo, capas, softargmax, normalización, recurrencia y atención.
const {C,n2,lamina,texto,fuerte,mat,rotulo,rect,punto,linea,raya,trazo,op,fase,entre,mezcla,cifra,fija,barra,elige,veces,uno,cual,valor,flecha,arco,nodo,corriente,ficha,normales,caja,cable,marco,dado,codigo,pulso}=CURSO.m_dibujo_js;
const {plano,barras,programa,entreNodos,grafica,casilla,tinte}=CURSO.m_planos_js;
const {escena}=CURSO.m_guion_js;
const suma=v=>v.reduce((a,b)=>a+b,0),sof=(v,g=1)=>{const m=Math.max(...v),e=v.map(x=>Math.exp((x-m)/g)),z=suma(e);return e.map(x=>x/z)},relu=x=>Math.max(x,0);

// ---------- 4.1 Un programa es una gráfica ----------
const NG={1:{x:352,y:112,s:'x_1',T:'X'},2:{x:352,y:300,s:'x_2',T:'X'},3:{x:440,y:176,s:'{exp}',T:'N'},4:{x:498,y:268,s:'×',T:'N'},5:{x:534,y:112,s:'+',T:'N'},6:{x:620,y:156,s:'√',T:'N'},7:{x:660,y:262,s:'×',T:'N'}};
const AG=[[1,3],[2,4],[3,4],[1,5],[4,5],[5,6],[4,7],[6,7]],OPS=[3,4,5,6,7],padresDe=j=>AG.filter(a=>a[1]===j).map(a=>a[0]);
const LG=['s3 = exp(x1)','s4 = x2 * s3','s5 = x1 + s4','s6 = sqrt(s5)','s7 = s4 * s6','return s7'];
const valoresG=(a,b)=>{const s={1:a,2:b};s[3]=Math.exp(a);s[4]=b*s[3];s[5]=a+s[4];s[6]=Math.sqrt(relu(s[5]));s[7]=s[4]*s[6];return s};
const hechos=o=>Object.fromEntries(OPS.map((k,i)=>['d'+k,o===undefined?0:o[i]]));
const grafica1=escena({
 tam:[720,400],
 controles:[barra('a','x<sub>1</sub>',0,1.5,.1,'X'),barra('b','x<sub>2</sub>',.2,2,.1,'X')],sueltos:OPS.map(k=>'d'+k),
 zonas:S=>OPS.map(k=>({x:NG[k].x,y:NG[k].y,r:25,nombre:`Operación ${LG[k-3].split(' = ')[1]}`,puesta:S['d'+k]>.5,parche:padresDe(k).every(p=>p<3||S['d'+p]>.5)?{['d'+k]:1,m:0}:{m:k},ms:380})),
 inicio:{a:.5,b:1,g:0,h:0,m:0,p:0,...hechos()},libre:{g:1,h:0,m:0,p:0},ajuste:{a:.5,b:1,...hechos()},
 pasos:[{ms:1700,parejo:true,a:{g:.62}},{ms:1500,parejo:true,a:{g:1}},{ms:4200,parejo:true,a:Object.fromEntries(OPS.map((k,i)=>['d'+k,u=>fase(u,.03+i*.19,.2+i*.19)]))},{ms:1500,a:{p:1}},{ms:1500,a:{p:0,h:1}}],
 dibuja(S){
  const {a,b,g,h,m,p}=S,v=valoresG(a,b),d=k=>k<3?1:S['d'+k];let s='';
  // El programa, línea por línea.
  s+=programa(18,84,LG,{t:17,alto:30,w:268,activa:i=>i<5?Math.max(fase(g/.62,i/5,(i+.7)/5)*(1-fase(g/.62,(i+1)/5,(i+1.7)/5)),d(i+3)*(1-(i<4?d(i+4):1))):0});
  s+=texto(152,62,'el programa',C.grafito,17)+texto(506,46,'su gráfica',C.grafito,17);
  const sale=k=>k<3?fase(g,0,.1):fase(g/.62,(k-3)/5,(k-2.4)/5),fl=fase(g,.62,1);
  // En p se miran los padres y los hijos del nodo 4.
  for(const [i,j] of AG){const [P,Q]=entreNodos(NG[i],NG[j]),padre=p*(j===4),hijo=p*(i===4),col=padre>.02?C.X:hijo>.02?C.P:C.raya;s+=op(fl*Math.min(sale(i),sale(j)),flecha(...P,...Q,col,2+1.6*Math.max(padre,hijo)));if(d(i)>0&&d(j)>0&&p<.5)s+=op(Math.min(d(i),d(j))*(1-p),flecha(...P,...Q,C.X,2.6))}
  for(const k of [1,2,...OPS]){const n=NG[k],mal=Math.round(m)===k?1:0,f=k<3?1:d(k);
   s+=op(sale(k),nodo(n.x,n.y,22,n.s,{T:mal?'Q':p>.5&&k===4?'R':f>.5||k<3?'X':'N',lleno:Math.max(f,mal),t:k===3?17:22,g:mal?3:2.2})+(k<3?'':mat(n.x+{3:30,4:-33,5:31,6:0,7:36}[k],n.y+{3:-16,4:27,5:-17,6:-31,7:6}[k],'s_'+k,{t:16,color:C.suave}))+(f>.02?op(k<3?1:f,valor(n.x+{1:0,2:0,3:-49,4:0,5:0,6:49,7:0}[k],n.y+{1:-39,2:40,3:0,4:40,5:-39,6:0,7:40}[k],fija(v[k]),'X',{t:15})):''))}
  if(p>.02)s+=op(p,fuerte(436,376,'padres: lo que s₄ necesita',C.Xt,16)+fuerte(626,376,'hijos: quien usa s₄',C.Pt,16));
  // Otro orden que también sirve.
  s+=op(h,fuerte(530,364,'x₁ y x₂ pueden ir en cualquier orden',C.grafito,16)+texto(530,388,'1, 2, 3, 4, 5, 6, 7   o   2, 1, 3, 4, 5, 6, 7',C.grafito,16));
  if(m>2.5&&p<.02&&h<.02)s+=rotulo(520,376,'todavía falta calcular '+padresDe(Math.round(m)).filter(q=>q>2&&d(q)<.5).map(q=>'s'+'₀₁₂₃₄₅₆₇'[q]).join(' y '),C.Qt,17);
  return [lamina(s,720,400,'Un programa de cinco líneas y la gráfica que dice de qué depende cada una')];
 },
 lee(S){const n=OPS.filter(k=>S['d'+k]>.5).length,v=valoresG(S.a,S.b);return n===5?`Todo calculado. La salida es <b class="tX">${fija(v[7])}</b>.`:`Van ${n} de 5 operaciones. Pulsa una que ya tenga listos a todos sus padres.`},
 meta:S=>OPS.every(k=>S['d'+k]>.5)
});

// ---------- 4.2 Capas: una curva hecha de pedazos ----------
const blanco=x=>.9*Math.sin(2.1*x)*Math.exp(-.12*x*x)+.25*x,XA=-2.6,XB=2.6;
// Los quiebres van más juntos donde la curva se dobla más.
const DOBLA=(()=>{const a=[0];for(let i=1;i<=520;i++){const x=XA+(XB-XA)*(i-.5)/520,h=.01;a[i]=a[i-1]+Math.sqrt(Math.abs((blanco(x+h)-2*blanco(x)+blanco(x-h))/h/h)+.15)}return a})(),nudos=n=>veces(n+1,k=>{const q=DOBLA[520]*k/n;let i=0;while(i<520&&DOBLA[i]<q)i++;return XA+(XB-XA)*i/520});
const conN=new Map(),redN=n=>{if(!conN.has(n)){const t=nudos(n),y=t.map(blanco),m=veces(n,i=>(y[i+1]-y[i])/(t[i+1]-t[i])),c=m.map((x,i)=>i?x-m[i-1]:x);conN.set(n,{t,c,y0:y[0]})}return conN.get(n)};
const evalN=(r,x)=>r.y0+suma(r.c.map((c,i)=>c*relu(x-r.t[i]))),errN=n=>{const r=redN(n);return Math.max(...veces(261,i=>{const x=XA+(XB-XA)*i/260;return Math.abs(blanco(x)-evalN(r,x))}))};
const pedazos=escena({
 tam:[720,388],
 controles:[barra('n','Neuronas',1,14,1,'P',v=>cifra(v,0)),elige('f','Activación',['ReLU','softplus'],'X')],
 inicio:{n:1,f:[1,0],q:0,c:0,b:0},libre:{q:1,c:1,b:1},ajuste:{n:3,f:[1,0]},
 pasos:[{ms:1800,a:{q:1}},{ms:1500,a:{b:1}},{ms:2200,a:{c:1,n:u=>u<.5?1:4}},{ms:3000,parejo:true,a:{n:u=>Math.round(4+8*u)}},{ms:1200,a:{f:()=>[0,1],n:u=>5}}],
 dibuja({n,f,q,c,b}){
  const N=Math.max(1,Math.round(n)),r=redN(N),so=f[1]>.5,k=5,act=x=>so?Math.log1p(Math.exp(-Math.abs(k*x)))/k+relu(x):relu(x),p=plano({x:[-2.8,2.8],y:[-1.75,2.05],en:[300,26,398,318],xs:[-2,-1,0,1,2],ys:[-1,0,1,2],cruz:true}),red=x=>r.y0+suma(r.c.map((c,i)=>c*act(x-r.t[i])));let s=p.arte;
  s+=op(c,p.curva(blanco,C.S,3,{de:XA,a:XB,guion:'8 6'})+rotulo(p.X(-1.75),p.Y(1.55),'la curva buscada',C.St,16));
  if(c<.5)s+=op(1-c,p.curva(x=>act(x+.4*(1-b)-.5*b)*mezcla(1,.55,b),C.X,3.6,{a:mezcla(-2.4,2.8,q)}));
  s+=op(c,p.curva(red,C.X,3.6,{de:XA,a:XB}))+op(c,r.t.slice(0,N).map((t,i)=>so?'':p.punto(t,evalN(r,t),C.X,4.6)).join(''));
  // La red: una entrada, N neuronas y una salida.
  const X=[42,142,242],M=Math.min(N,8),y=i=>184+(i-(M-1)/2)*Math.min(40,270/M),R=Math.min(15,128/M);
  for(let i=0;i<M;i++){const o=c>.01?1:i?0:1;s+=op(o,linea([[X[0]+18,184],[X[1]-R,y(i)]],C.P,1.6)+linea([[X[1]+R,y(i)],[X[2]-18,184]],C.P,1.6)+punto(X[1],y(i),R,C.caja,C.X,2)+(R>10?trazo(`M${n2(X[1]-R*.6)} ${n2(y(i)+R*.3)}H${n2(X[1])}L${n2(X[1]+R*.55)} ${n2(y(i)-R*.5)}`,C.X,2):''))}
  s+=nodo(X[0],184,18,'x',{T:'X',lleno:1,t:20})+nodo(X[2],184,18,'s_2',{T:'X',lleno:1,t:18})+(N>8?rotulo(X[1],y(M-1)+34,'y '+(N-8)+' más',C.grafito,15):'');
  s+=c>.5?fuerte(142,372,'error máximo '+fija(errN(N),3),so?C.suave:C.Qt,17):mat(142,372,'{relu}(w·x+b)',{t:20,color:C.Xt});
  return [lamina(s,720,388,'Una red de una capa escondida forma una curva con pedazos rectos')];
 },
 lee({n,f}){return f[1]>.5?'Con softplus las esquinas se redondean y la red tiene derivada en todos lados.':`Con <b class="tP">${Math.round(n)}</b> ${Math.round(n)===1?'neurona':'neuronas'}, la mayor distancia entre la red y la curva es <b class="tQ">${fija(errN(Math.round(n)),3)}</b>.`},
 meta:({n,f})=>f[0]>.5&&errN(Math.round(n))<.05
});

// ---------- 4.3 Del máximo al máximo suave ----------
const UT=[1.2,2.4,.4,2];
const temperatura=escena({
 tam:[720,392],
 controles:[barra('u','u<sub>4</sub>',0,3.4,.1,'X'),barra('g','Temperatura γ',.05,4,.05,'P')],
 inicio:{u:1,g:.0501,d:1,l:0},libre:{d:0,l:1},ajuste:{u:2,g:1},
 pasos:[{ms:2600,parejo:true,a:{u:3}},{ms:2200,parejo:true,a:{d:()=>0,g:()=>1,u:x=>1+2*x}},{ms:2000,a:{u:2,g:.1}},{ms:2200,a:{g:4}},{ms:2200,a:{l:1,g:1},ventana:{l:[0,.35],g:[.35,1]}}],
 dibuja({u,g,d,l}){
  const U=[UT[0],UT[1],UT[2],u],duro=d>.5,m=Math.max(...U),k=cual(U),p=duro?uno(k,4):sof(U,g),lse=m+g*Math.log(suma(U.map(x=>Math.exp((x-m)/g))));let s='';
  s+=mat(150,30,'𝒖',{t:24,color:C.Xt})+barras(20,54,260,190,U,{T:'X',tope:3.6,num:v=>fija(v,1),nombres:['1','2','3','4'],hueco:.34,t:17});
  s+=flecha(306,148,410,148,C.raya,2.4)+mat(358,130,duro?'{argmax}':'{softargmax}',{t:18,color:C.Rt})+(duro?'':mat(358,176,'γ = '+fija(g),{t:18,color:C.Pt}));
  s+=mat(570,30,duro?'𝒆_k':'𝝅',{t:24,color:C.Zt})+barras(440,54,260,190,p,{T:'Z',tope:1.06,num:v=>fija(v),nombres:['1','2','3','4'],hueco:.34,t:17});
  // El máximo y su versión suave en una recta.
  const X=v=>70+(v+.2)*68,t=m+g*Math.log(4);
  s+=op(.1+.9*l,linea([[X(0),336],[X(8.6),336]],C.raya,2)+veces(9,i=>linea([[X(i),331],[X(i),341]],C.raya,1.6)+texto(X(i),362,String(i),C.suave,15)).join('')
   +linea([[X(m),336],[X(Math.min(t,8.6)),336]],C.Ps,9)+raya([X(t),316],[X(t),344],C.P,2.4,'4 4')+punto(X(m),336,8,C.X,C.lamina,2.4)+punto(X(lse),336,8,C.R,C.lamina,2.4)
   +rotulo(X(m),308,'max',C.Xt,16,'end')+rotulo(X(Math.max(lse,m+.35)),308,'suave '+fija(lse),C.Rt,16,'start')+mat(X(t)+8,382,'{max }+ γ·{log }4',{t:17,color:C.Pt,ancla:t>6.6?'end':'start'}));
  return [lamina(s,720,392,'Cuatro números se convierten en cuatro probabilidades según la temperatura')];
 },
 lee({u,g}){const U=[...UT.slice(0,3),u],p=sof(U,g);return `La probabilidad más alta es <b class="tZ">${fija(Math.max(...p),3)}</b>. Con γ chica se parece al argmax. Con γ grande reparte por igual.`},
 meta:({u,g})=>Math.abs(u-2)<.01&&Math.max(...sof([...UT.slice(0,3),u],g))>.95
});

// ---------- 4.4 Que la señal no se apague ni explote ----------
const D4=16,K4=24,MW=veces(K4,k=>veces(D4,i=>normales(D4,900+k*31+i*7))),std=v=>{const m=suma(v)/v.length;return Math.sqrt(suma(v.map(x=>(x-m)**2))/v.length)},norma=v=>Math.hypot(...v)/Math.sqrt(v.length);
const memoR=new Map();
// Una red de 24 capas de verdad: se corre hacia adelante y luego se jala una cotangente hasta el principio.
function profunda(g,modo){
 const key=modo+'|'+Math.round(g*1000);if(memoR.has(key))return memoR.get(key);
 let s=normales(D4,5);const S=[s],b=[];
 for(let k=0;k<K4;k++){const W=MW[k],a=W.map(f=>suma(f.map((w,j)=>w*s[j]))*g*Math.sqrt(2/D4)),h=a.map(relu);let y=modo===2?s.map((x,i)=>x+.25*h[i]):h,nn=null;
  if(modo===1){const m=suma(y)/D4,q=std(y)+1e-9;y=y.map(x=>(x-m)/q);nn=[q,y]}
  b.push({a,nn});S.push(s=y)}
 let u=normales(D4,77);const U=[];U[K4]=u;
 for(let k=K4-1;k>=0;k--){const W=MW[k],{a,nn}=b[k];let q=u;if(nn){const [z,y]=nn,m=suma(q)/D4,c=suma(q.map((x,i)=>x*y[i]))/D4;q=q.map((x,i)=>(x-m-y[i]*c)/z)}
  const h=q.map((x,i)=>a[i]>0?x:0),r=veces(D4,j=>suma(W.map((f,i)=>f[j]*h[i]))*g*Math.sqrt(2/D4));u=modo===2?q.map((x,i)=>x+.25*r[i]):r;U[k]=u}
 const res={a:S.map(v=>Math.log10(norma(v)+1e-30)),b:U.map(v=>Math.log10(norma(v)+1e-30))};if(memoR.size>400)memoR.clear();memoR.set(key,res);return res}
const MODOS=['Sin nada','Normalizar','Atajo residual'];
const senal=escena({
 tam:[720,404],
 controles:[elige('m','En cada capa',MODOS,'R'),barra('g','Tamaño de los pesos',.4,1.8,.02,'P')],
 inicio:{m:[1,0,0],g:.6,k:0,b:0},libre:{k:1,b:1},ajuste:{m:[1,0,0],g:.6},
 pasos:[{ms:2400,parejo:true,a:{k:1}},{ms:2400,parejo:true,a:{g:()=>1.7,k:u=>u}},{ms:2400,parejo:true,a:{m:()=>[0,1,0],k:u=>u}},{ms:2600,parejo:true,a:{m:()=>[1,0,0],g:()=>.6,k:()=>1,b:u=>u}},{ms:2600,parejo:true,a:{m:()=>[0,0,1],g:()=>1,b:u=>u}}],
 dibuja({m,g,k,b}){
  const M=cual(m),r=profunda(g,M),p=plano({x:[0,K4],y:[-9,9],en:[74,94,620,236],xs:[0,4,8,12,16,20,24],ys:[-8,-4,0,4,8],fy:v=>v?'':'1',cruz:true,nx:'capa'});let s='';
  // La red, como una fila de capas.
  const X=i=>p.X(i),n=k*K4,z=K4-b*K4;
  for(let i=1;i<=K4;i++)s+=rect(X(i)-9,28,18,40,i<=n?C.Xs:C.caja,i<=n?C.X:C.raya,1.6,4)+(b>0&&i>=z?rect(X(i)-9,28,18,40,'none',C.Y,2.4,4):'')+(M===2?trazo(`M${n2(X(i-1)+1)} 28C${n2(X(i-1)+4)} 12 ${n2(X(i)-4)} 12 ${n2(X(i))} 27`,C.R,1.6):M===1?rect(X(i)-6,56,12,7,C.R,'none',0,2):'');
  s+=p.arte+[-8,-4,4,8].map(v=>mat(66,p.Y(v)+6,`10^{${v}}`,{t:16,color:C.suave,ancla:'end'})).join('')+rect(74,p.Y(1),620,p.Y(-1)-p.Y(1),C.Ss,'none',0,0,'opacity=".6"');
  const ps=r.a.map((v,i)=>[i,entre(v,-40,40)]),corta=(v,A,B)=>v.filter(q=>q[0]>=A-1e-9&&q[0]<=B+1e-9);
  const va=corta(ps,0,n);if(n<K4&&n>0){const i=Math.floor(n);va.push([n,mezcla(ps[i][1],ps[i+1][1],n-i)])}
  s+=p.quebrada(va,C.X,3.6);if(va.length){const q=va.at(-1);if(Math.abs(q[1])<9)s+=p.punto(...q,C.X,7)}
  if(b>0){const qs=r.b.map((v,i)=>[i,entre(v,-40,40)]),ve=corta(qs,z,K4);if(z>0){const i=Math.floor(z);if(i<z)ve.unshift([z,mezcla(qs[i][1],qs[i+1][1],z-i)])}s+=p.quebrada(ve,C.Y,3.6);const q=ve[0];if(Math.abs(q[1])<9)s+=p.punto(...q,C.Y,7)}
  s+=linea([[92,386],[122,386]],C.X,4)+texto(132,391,'tamaño de la señal hacia adelante',C.Xt,16,'start')+op(.2+.8*Math.min(1,b*4),linea([[424,386],[454,386]],C.Y,4)+texto(464,391,'tamaño del gradiente de regreso',C.Yt,16,'start'));
  return [lamina(s,720,404,'Tamaño de la señal y del gradiente en cada una de las 24 capas de una red')];
 },
 lee({m,g}){const r=profunda(g,cual(m)),q=v=>v>3?'explota':v<-3?'se apaga':'conserva su tamaño';return `En 24 capas la señal <b class="tX">${q(r.a[K4]-r.a[0])}</b> y el gradiente <b class="tY">${q(r.b[0]-r.b[K4])}</b>.`},
 meta:({m,g})=>{if(cual(m))return false;const r=profunda(g,0);return Math.abs(r.a[K4]-r.a[0])<.6&&Math.abs(r.b[0]-r.b[K4])<.6}
});

// ---------- 4.5 Un estado que se actualiza ----------
const TIPOR=['Uno a muchos','Muchos a uno','Parejo','Con otro largo'];
const recurrente=escena({
 tam:[720,372],
 controles:[elige('m','Forma',TIPOR,'R')],
 inicio:{m:uno(1,4),d:0,t:0,w:0},libre:{d:1,t:6,w:1},ajuste:{m:uno(1,4)},
 pasos:[{ms:1800,a:{d:1}},{ms:3200,parejo:true,a:{t:6}},{ms:1300,a:{w:1}},{ms:2600,parejo:true,a:{m:()=>uno(2,4),t:u=>6*u}},{ms:3000,parejo:true,a:{m:()=>uno(3,4),t:u=>7*u}}],
 dibuja({m,d,t,w}){
  const k=cual(m),L=k===3?6:5,x=i=>k===3?80+i*112:112+i*124,yE=186,e=mezcla(0,1,d);let s='',arriba='';
  const X=i=>mezcla(360,x(i),e),entra=i=>k===0?i===0:k===3?i<3:true,saca=i=>k===0||k===2||k===1&&i===L-1||k===3&&i>=3,G=i=>k===3&&i>=3||k===0?'g':'γ';
  const on=i=>fase(t,i+.1,i+.7),cu=[];
  for(let i=0;i<L;i++){
   const o=i?fase(d,.15,.7):1;
   if(i)cu.push(op(o,cable(k===3&&i===3?'Y':'X',[[X(i-1)+32,yE],[X(i)-33,yE]],{u:on(i)*1,tenue:.28,g:k===3&&i===3?4.5:3.2})));
   if(entra(i))cu.push(op(o,cable('X',[[X(i),304],[X(i),yE+33]],{u:fase(t,i-.1,i+.3),tenue:.28})+nodo(X(i),322,17,'x'+(d>.4&&k?'_'+(i+1):''),{T:'X',lleno:1,t:20})));
   if(saca(i))cu.push(op(o,cable('Z',[[X(i),yE-32],[X(i),68]],{u:fase(t,i+.6,i+1.1),tenue:.28})+nodo(X(i),50,17,'p'+(d>.4&&k!==1?'_'+(k===3?i-2:i+1):''),{T:'Z',lleno:fase(t,i+.9,i+1.1),t:20})));
   const T=k===3&&i>=3||k===0?'R':'X';
   s+=op(o,rect(X(i)-31,yE-31,62,62,C.caja,C[T],2.4,10)+op(on(i)*.9,rect(X(i)-29,yE-29,58,58,C[T+'s'],'none',0,8))+mat(X(i),yE+8,(k===3&&i>=3||k===0?'z':'s')+(d>.4?'_'+(k===3&&i>=3?i-2:i+1):''),{t:22,color:C[T+'t']}));
  }
  // Doblada: un solo estado con un lazo.
  const l=1-fase(d,0,.35);s+=op(l,trazo(`M392 ${yE+8}C470 ${yE+30} 470 ${yE-74} 360 ${yE-74}C250 ${yE-74} 250 ${yE+30} 322 ${yE+8}`,C.X,3)+flecha(318,yE+10,327,yE+6,C.X,3));
  // Los mismos parámetros en todos los pasos.
  if(w>0)for(let i=0;i<L;i++)s+=op(w*fase(d,.6,1),linea([[X(i)-20,yE+50],[X(i)-20,yE+37]],C.P,2)+rect(X(i)-52,yE+50,40,25,C.Ps,C.P,1.6,6)+mat(X(i)-32,yE+68,G(i)==='g'?'𝒘_g':'𝒘_γ',{t:17,color:C.Pt}));
  if(k===3)s+=op(fase(t,2.6,3.4),rotulo((X(2)+X(3))/2,yE-46,'todo pasa por aquí',C.Yt,16));
  return [lamina(cu.join('')+s+arriba,720,372,'Una red recurrente desenrollada a lo largo de una secuencia')];
 },
 lee({m}){return ['Una entrada y una secuencia de salida. Por ejemplo, describir una imagen con palabras.','Una secuencia y una sola salida. Por ejemplo, decidir si una reseña es buena o mala.','Una salida por cada entrada. Por ejemplo, decir si cada palabra es verbo o sustantivo.','Primero lee todo y después escribe, con un largo distinto. Por ejemplo, traducir.'][cual(m)]},
 meta:({m})=>cual(m)===3
});

// ---------- 4.6 Atención ----------
const PAL=['la','gata','que','duerme','ronca'],QA=[[.2,-.1],[1.1,.4],[-.3,1.2],[1.6,1.2],[1.5,1.3]],KA=[[-.6,-.7],[1.5,.7],[-.4,1.1],[.7,1.5],[.5,1.2]],VA=[[.3,.2],[2,.5],[.6,1.7],[1.2,2.2],[2.1,1.9]];
const atA=c=>QA.map((q,i)=>{const s=KA.map((k,j)=>1.5*(q[0]*k[0]+q[1]*k[1]));return sof(c>.5?s.map((x,j)=>j>i?-1e9:x):s)}),puntosA=i=>KA.map(k=>1.5*(QA[i][0]*k[0]+QA[i][1]*k[1]));
const atiende=escena({
 tam:[720,424],
 controles:[barra('i','Palabra que pregunta',1,5,1,'T',v=>PAL[Math.round(v)-1]),elige('c','Máscara',['Ninguna','Causal'],'Q')],
 zonas:S=>PAL.map((p,j)=>({x:52+j*80,y:362,w:72,h:44,nombre:'Preguntar por '+p,puesta:Math.round(S.i)===j+1,parche:{i:j+1}})),
 inicio:{i:5,c:[1,0],a:0,b:0,s:0,m:0},libre:{a:1,b:1,s:1,m:1},ajuste:{i:5,c:[1,0]},
 pasos:[{ms:1500,a:{a:1}},{ms:1500,a:{b:1}},{ms:1500,a:{s:1}},{ms:3200,parejo:true,a:{m:u=>u}},{ms:1200,a:{c:()=>[0,1],i:()=>2}}],
 dibuja({i,c,a,b,s:f,m}){
  const I=Math.round(entre(i,1,5))-1,A=atA(c[1]),x=j=>88+j*80,p=puntosA(I),w=A[I],pre=b<.02,fuerza=j=>pre?entre((p[j]+2)/7,.03,1):mezcla(entre((p[j]+2)/7,.03,1),w[j],b);let s='';
  // Arcos de la palabra que pregunta hacia todas.
  for(let j=0;j<5;j++){const g=fuerza(j);if(c[1]>.5&&j>I){s+=op(.5*a,raya([x(j)-6,344],[x(j)+6,356],C.Q,2.4,'')+raya([x(j)+6,344],[x(j)-6,356],C.Q,2.4,''));continue}
   const dx=x(j)-x(I),h=j===I?44:44+Math.abs(dx)*.29,d=j===I?`M${n2(x(I)-9)} 356C${n2(x(I)-46)} 292 ${n2(x(I)+46)} 292 ${n2(x(I)+9)} 356`:`M${n2(x(I))} 354C${n2(x(I))} ${n2(354-h*1.33)} ${n2(x(j))} ${n2(354-h*1.33)} ${n2(x(j))} 354`;
   s+=op(a*(.18+.82*g),trazo(d,b>.5?C.R:C.T,1.5+13*g*(b>.5?1:.55)))}
  PAL.forEach((q,j)=>{s+=rect(x(j)-36,362,72,44,j===I?C.Ts:C.caja,j===I?C.T:C.raya,j===I?2.4:1.6,8)+fuerte(x(j),390,q,j===I?C.Tt:C.tinta,17)});
  s+=veces(5,j=>{const no=c[1]>.5&&j>I;return op(a,fuerte(x(j),194,no?'−∞':b<.5?fija(p[j],1):fija(w[j]),no?C.Qt:b<.5?C.Tt:C.Rt,17))}).join('')+op(a,texto(x(0)-38,170,b<.5?'qué tanto se parecen la pregunta y cada llave':'repartido con softargmax: suma 1',C.grafito,15.5,'start'));
  // La mezcla de los valores.
  const pl=plano({x:[0,2.6],y:[0,2.6],en:[52,24,132,122]}),u=[suma(w.map((q,j)=>q*VA[j][0])),suma(w.map((q,j)=>q*VA[j][1]))];
  if(f>.01){let g=pl.arte;VA.forEach((v,j)=>{g+=linea([[pl.X(v[0]),pl.Y(v[1])],[pl.X(u[0]),pl.Y(u[1])]],C.R,1+7*w[j],'none','opacity=".45"')+pl.punto(...v,C.N,4+9*w[j])});s+=op(f,g+pl.punto(...u,C.X,8)+mat(200,60,'𝒖_i = Σ_j a_{ij} 𝒗_j',{t:20,color:C.Xt,ancla:'start'})+texto(200,88,'un promedio de los valores,',C.grafito,15.5,'start')+texto(200,108,'más cerca de los que pesan más',C.grafito,15.5,'start'))}
  // La matriz completa.
  const Mx=512,My=74,l=38;s+=op(.15+.85*Math.min(1,m*5),mat(Mx+l*2.5,34,'𝑨 = {softargmax}(𝑸𝑲^⊤)',{t:18,color:C.Rt})+A.map((r,k)=>r.map((v,j)=>op(m*5.4-k<=0?.001:entre(m*5.4-k),casilla(Mx+j*l,My+k*l,l,l,v,{num:fija(v).replace('0.','.'),t:14}))).join('')+texto(Mx-8,My+k*l+24,PAL[k],k===I?C.Tt:C.grafito,14.5,'end')+texto(Mx+k*l+19,My+5*l+(k%2?35:18),PAL[k],C.grafito,14)).join('')+rect(Mx,My,5*l,5*l,'none',C.raya,1.4,3)+op(m>.02?1:0,rect(Mx-2,My+I*l-1,5*l+4,l+2,'none',C.T,3,5)));
  return [lamina(s,720,424,'Una palabra reparte su atención entre todas las de la frase')];
 },
 lee({i,c}){const I=Math.round(i)-1,w=atA(c[1])[I],k=cual(w);return `«${PAL[I]}» atiende sobre todo a <b class="tR">«${PAL[k]}»</b>, con peso <b class="tR">${fija(w[k])}</b>.${c[1]>.5?' Con la máscara causal no puede ver las que siguen.':''}`},
 meta:({i,c})=>c[1]>.5&&atA(1)[Math.round(i)-1][Math.round(i)-1]>.999
});

// ---------- 4.7 Relojes que dicen la posición ----------
const OM=[1,.178,.0316,.0056],onda=(i,j)=>j%2?Math.cos(OM[j>>1]*i):Math.sin(OM[j>>1]*i);
const relojes=escena({
 tam:[720,400],
 controles:[barra('i','Posición <i>i</i>',0,60,1,'X',v=>cifra(v,0)),barra('d','Desplazamiento δ',0,30,1,'T',v=>cifra(v,0))],
 inicio:{i:0,d:0,h:0,b:1,r:0},libre:{h:1,b:0,r:1},ajuste:{i:12,d:6},
 pasos:[{ms:2300,parejo:true,a:{i:7}},{ms:3600,parejo:true,a:{b:()=>0,i:u=>40*u}},{ms:1500,a:{h:1}},{ms:1800,a:{r:1,d:18}},{ms:2600,a:{i:55}}],
 dibuja({i,d,h,b,r}){
  let s='';
  if(b>.5){const n=Math.floor(i+1e-6);s+=fuerte(360,40,'el número '+n+' en binario',C.grafito,19);
   for(let f=0;f<8;f++){const on=f===n;s+=texto(196,86+f*36,String(f),on?C.Xt:C.suave,18,'end');for(let q=0;q<3;q++){const v=f>>(2-q)&1;s+=rect(226+q*96,64+f*36,82,31,v?C.X:C.caja,on?C.tinta:C.raya,on?2.6:1.2,5,on||f<n?'':'opacity=".45"')+op(on||f<n?1:.45,fuerte(267+q*96,86+f*36,String(v),v?C.sobre:C.suave,17))}}
   s+=[['despacio',267],['más rápido',363],['rapidísimo',459]].map(([t,x])=>texto(x,374,t,C.grafito,15.5)).join('');
   return [lamina(s,720,400,'Los dígitos binarios de un número cambian a distintos ritmos')]}
  // Cuatro manecillas, cada una más lenta que la anterior.
  OM.forEach((w,j)=>{const x=92+j*178,y=92,R=58,a=w*i,q=[Math.cos(a),Math.sin(a)],e=w*(i+d),z=[Math.cos(e),Math.sin(e)];
   s+=punto(x,y,R,C.caja,C.raya,1.8)+veces(8,k=>linea([[x+(R-5)*Math.cos(k*Math.PI/4),y-(R-5)*Math.sin(k*Math.PI/4)],[x+R*Math.cos(k*Math.PI/4),y-R*Math.sin(k*Math.PI/4)]],C.raya,1.6)).join('');
   if(r>.01&&d>0){const A=Math.min(w*d,6.2),n=24,ps=veces(n+1,k=>[x+30*Math.cos(a+A*k/n),y-30*Math.sin(a+A*k/n)]);s+=op(r,linea(ps,C.T,3)+flecha(x,y,x+(R-6)*z[0],y-(R-6)*z[1],C.T,3))}
   s+=flecha(x,y,x+(R-6)*q[0],y-(R-6)*q[1],C.X,4)+punto(x,y,4.5,C.X)+mat(x,182,'ω = '+[1,.178,.032,.006][j],{t:17,color:C.grafito})});
  // El mapa de calor: una columna por posición y un renglón por coordenada.
  const X=54,Y=212,a=9.9,l=17.5;s+=op(.14+.86*h,veces(62,k=>veces(8,j=>{const v=onda(k,j);return rect(X+k*a,Y+j*l,a+.4,l+.4,v>=0?C.R:C.T,'none',0,0,`opacity="${n2(.06+.9*Math.abs(v))}"`)}).join('')).join('')+rect(X,Y,62*a,8*l,'none',C.raya,1.4)+veces(5,k=>texto(X+(k*15+.5)*a,Y+8*l+18,String(k*15),C.suave,15)).join('')+texto(X+31*a,Y+8*l+40,'posición i',C.grafito,16)+mat(X-10,Y+76,'j',{t:18,color:C.grafito,ancla:'end'}))
   +op(h,rect(X+i*a-1,Y-4,a+2,8*l+8,'none',C.X,3,3)+(r>.01&&d>0&&i+d<62?op(r,rect(X+(i+d)*a-1,Y-4,a+2,8*l+8,'none',C.T,3,3)):''));
  return [lamina(s,720,400,'Cuatro manecillas que giran a distinta velocidad y el mapa de sus coordenadas')];
 },
 lee({i,d}){return `De la posición ${Math.round(i)} a la ${Math.round(i+d)}, la segunda manecilla gira <b class="tT">${cifra(.178*d*180/Math.PI,0)}°</b>. Ese giro es el mismo desde cualquier posición.`},
 meta:({d})=>Math.abs(.178*d-Math.PI)<.09
});

// ---------- 4.8 Una palabra a la vez ----------
const FR=[['▷',[['el',.46],['la',.31],['un',.14],['hoy',.09]]],['el',[['gato',.44],['perro',.27],['sol',.18],['pan',.11]]],['gato',[['duerme',.41],['come',.33],['negro',.17],['.',.09]]],['duerme',[['en',.52],['.',.24],['mucho',.15],['y',.09]]],['en',[['casa',.48],['el',.26],['la',.19],['paz',.07]]],['casa',[['.',.63],['y',.2],['hoy',.1],['mía',.07]]],['.',[]]];
const genera=escena({
 tam:[720,420],
 controles:[barra('n','Palabras generadas',0,6,1,'S',v=>cifra(v,0))],
 inicio:{n:2,t:0,k:0},libre:{t:5,k:1},ajuste:{n:2},
 pasos:[{ms:1500,parejo:true,a:{t:1}},{ms:2000,parejo:true,a:{t:2}},{ms:1800,parejo:true,a:{t:3}},{ms:2000,parejo:true,a:{t:4,k:1}},{ms:4800,parejo:true,a:{n:6,t:u=>4+.98*u}}],
 dibuja({n,t,k}){
  const N=Math.min(6,Math.floor(n+1e-6)),z=entre((n-N)/.45),x=i=>66+i*62,w=54;let s='';
  // Lo escrito hasta ahora, abajo.
  for(let i=0;i<=N;i++)s+=rect(x(i)-w/2,372,w,32,i?C.Ss:C.niebla,i?C.S:C.raya,1.8,7)+fuerte(x(i),393,FR[i][0],i?C.St:C.grafito,i===3?14:16);
  // Los bloques.
  const Y={v:314,a:248,m:160},on=(a,b)=>fase(t,a,b),marcoY=132;
  s+=op(.25+.75*on(3,3.6),rect(24,marcoY,430,158,'none',C.suave,1.6,14,'stroke-dasharray="7 6"')+op(1-fase(n,2.3,2.8),rotulo(446,marcoY+5,'se repite K veces',C.grafito,16,'end'))+op(fase(n,2.3,2.8),rotulo(38,marcoY+5,'se repite K veces',C.grafito,16,'start')));
  for(let i=0;i<=N;i++){const nuevo=i===N&&n>N?1:1;s+=op(nuevo,cable('X',[[x(i),370],[x(i),332]],{u:on(0,.7),tenue:.25,g:2.4})+rect(x(i)-22,Y.v-12,44,26,C.caja,C.X,1.8,5)+op(on(.4,1),veces(4,j=>rect(x(i)-20+j*10,Y.v-10,9.4,22,j%2?C.R:C.X,'none',0,2,`opacity="${n2(.2+.7*Math.abs(Math.sin(i*2.1+j*1.7+1)))}"`)).join('')))
   +cable('X',[[x(i),300],[x(i),Y.a+17]],{u:on(1,1.4),tenue:.2,g:2.2})+cable('X',[[x(i),Y.a-17],[x(i),Y.m+17]],{u:on(2,2.4),tenue:.2,g:2.2})
   // La atención causal: cada lugar mira a los de su izquierda.
   +(i?op(on(1.3,2),veces(i,j=>trazo(`M${n2(x(j)+6)} ${Y.a-15}C${n2(x(j)+10)} ${Y.a-15-13-6*(i-j)} ${n2(x(i)-10)} ${Y.a-15-13-6*(i-j)} ${n2(x(i)-5)} ${Y.a-14}`,C.R,1.3)).join('')):'')}
  s+=op(.35+.65*on(1,1.8),rect(36,Y.a-15,406,32,C.Rs,C.R,2,8)+fuerte(239,Y.a+7,'atención con máscara causal',C.Rt,16));
  s+=op(.35+.65*on(2,2.7),rect(36,Y.m-15,406,32,C.Ps,C.P,2,8)+fuerte(239,Y.m+7,'la misma red pequeña en cada lugar',C.Pt,16));
  // De la última posición salen las probabilidades de la palabra siguiente.
  const q=FR[Math.min(N,5)][1],fin=N===6;
  s+=op(.12+.88*k,cable('Z',[[x(N),Y.m-17],[x(N),92],[482,92]],{u:on(3,3.8),tenue:.2,g:2.8,r:16})+fuerte(588,62,fin?'la frase terminó':'la palabra que sigue',C.Zt,17)+(fin?'':q.map(([p,v],i)=>{const y=92+i*46,a=i===0?z:0;return fuerte(556,y+22,p,i===0&&z>.02?C.St:C.tinta,17,'end')+rect(568,y+4,104,25,C.niebla,'none',0,5)+rect(568,y+4,104*v*on(3.4,4)/.7,25,i===0&&z>.4?C.S:C.Z,'none',0,5)+texto(708,y+22,fija(v),C.grafito,16,'end')}).join(''))
   +(z>.4&&N<6?op(entre((z-.4)*2)*(1-fase(n-N,.8,1)),raya([600,282],[600,388],C.S,2.2)+raya([600,388],[x(N+1)+34,388],C.S,2.2)+rotulo(604,340,'se agrega',C.St,16,'start')):''));
  return [lamina(s,720,420,'Un transformer escribe una frase, una palabra a la vez')];
 },
 lee({n}){const N=Math.round(n);return `Lleva escrito: <b class="tS">${FR.slice(1,N+1).map(f=>f[0]).join(' ').replace(' .','.')||'nada todavía'}</b>`},
 meta:({n})=>Math.round(n)===6
});

return {grafica1,pedazos,temperatura,profunda,senal,recurrente,atiende,relojes,genera};
})();
CURSO.m_curso_js.enciende(m_escenas_04_programas_js);
})();
