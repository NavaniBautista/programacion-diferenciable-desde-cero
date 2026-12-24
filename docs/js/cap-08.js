'use strict';
(()=>{
const m_escenas_08_automatica_js=(()=>{
// Capítulo 8. Diferenciación automática: los dos modos, su costo, su memoria y una biblioteca hecha en casa.
const {C,n2,lamina,texto,fuerte,mat,rotulo,rect,punto,linea,raya,trazo,op,fase,entre,mezcla,cifra,fija,miles,barra,elige,veces,uno,cual,valor,flecha,nodo,caja,cable,normales,codigo,ficha,vector,dado}=CURSO.m_dibujo_js;
const {plano,barras,casilla,programa,entreNodos,relieve,terreno,corchetes}=CURSO.m_planos_js;
const {escena}=CURSO.m_guion_js;
const suma=v=>v.reduce((a,b)=>a+b,0);

// ---------- 8.1 Cada valor viaja con su tangente ----------
const FN=[['w²',x=>x*x,x=>2*x,'2w'],['{sen}',Math.sin,Math.cos,'{cos }s_1'],['{exp}',Math.exp,Math.exp,'e^{s₂}']];
const duales=escena({
 tam:[720,396],
 controles:[barra('w','Entrada <i>w</i>',.1,1.6,.01,'X'),barra('v','Dirección <i>v</i>',-2,2,.1,'T')],
 inicio:{w:.8,v:1,e:0,t:0,m:0},libre:{e:1,t:3,m:0},ajuste:{w:.8,v:1},
 pasos:[{ms:1500,a:{e:1}},{ms:2200,parejo:true,a:{t:1}},{ms:3600,parejo:true,a:{t:3}},{ms:1600,a:{m:1}},{ms:2400,a:{m:0,v:2}}],
 dibuja({w,v,e,t,m}){
  const s=[w],d=[v];FN.forEach(([,f,g],i)=>{s.push(f(s[i]));d.push(g(s[i])*d[i])});
  const X=i=>74+i*190,YA=104,YB=246;let q='';
  q+=texto(74,38,'valores',C.Xt,16)+texto(74,322,'tangentes',C.Tt,16);
  for(let i=0;i<3;i++){const u=entre(t-i);
   q+=cable('X',[[X(i)+34,YA],[X(i+1)-36,YA]],{u:entre(u*1.25),tenue:.22,g:3.4})+cable('T',[[X(i)+34,YB],[X(i+1)-36,YB]],{u:entre(u*1.25-.25),tenue:.22,g:3.4});
   const x=X(i)+95;q+=cable('N',[[x,YA+26],[x,YB-27]],{u:entre(u*2-.4),tenue:.25,g:2,color:C.R});
   q+=caja(x-40,YA-25,80,50,FN[i][0].replace('w²','w^2'),{mates:true,t:21,brillo:u>0&&u<1?1-Math.abs(u-.3)*1.4:0,T:'N'})+caja(x-40,YB-25,80,50,'× '+fija(FN[i][2](s[i])),{T:'R',t:18,brillo:u>0&&u<1?1-Math.abs(u-.7)*1.4:0})+mat(x+8,(YA+YB)/2+7,FN[i][3],{t:18,color:C.Rt,ancla:'start'})}
  for(let i=0;i<4;i++){const o=(i?fase(t,i-.25,i):e)*(m>0&&i<3?1-.78*m:1);
   q+=op(i?1:e,mat(X(i),YA-40,i?'s_'+i:'w',{t:19,color:C.grafito})+mat(X(i),YB+48,i?'t_'+i:'v',{t:19,color:C.grafito}));
   q+=op(o,rect(X(i)-34,YA-21,68,42,C.Xs,C.X,2.2,8)+fuerte(X(i),YA+7,fija(s[i]),C.Xt,19)+rect(X(i)-34,YB-21,68,42,C.Ts,C.T,2.2,8)+fuerte(X(i),YB+7,fija(d[i]),C.Tt,19))}
  q+=op(.1+.9*m,rect(X(3)-46,YA-68,92,YB-YA+128,'none',C.S,2.6,14,'stroke-dasharray="8 6"'))+op(m,fuerte(X(3)-60,366,'en la memoria solo hace falta la última pareja',C.St,17,'end'));
  q+=op(fase(t,2.8,3)*(1-m),fuerte(360,372,'∂f(w)[v] = '+fija(d[3]),C.Tt,21));
  return [lamina(q,720,396,'Una cadena de tres operaciones en la que cada valor viaja junto a su tangente')];
 },
 lee({w,v}){let s=w,d=v;for(const [,f,g] of FN){d*=g(s);s=f(s)}return `La salida es <b class="tX">${fija(s)}</b>. Si w se mueve en la dirección ${fija(v,1)}, la salida se mueve <b class="tT">${fija(d)}</b> por unidad.`},
 meta:({w,v})=>Math.abs(v)>.5&&Math.abs(Math.cos(w*w))<.012
});

// ---------- 8.2 De regreso ----------
const F4=[['w^2',x=>x*x,x=>2*x],['{sen}',Math.sin,Math.cos],['{exp}',Math.exp,Math.exp],['√',Math.sqrt,x=>.5/Math.sqrt(x)]];
const regreso=escena({
 tam:[720,420],
 controles:[barra('w','Entrada <i>w</i>',.1,1.6,.01,'X'),barra('t','Instante',0,8,1,'N',v=>cifra(v,0))],
 inicio:{w:.8,t:0,c:0},libre:{c:0},ajuste:{w:.8,t:8},
 pasos:[{ms:2600,parejo:true,a:{t:2}},{ms:2600,parejo:true,a:{t:4}},{ms:1900,parejo:true,a:{t:5}},{ms:3600,parejo:true,a:{t:8}},{ms:1400,a:{c:1}}],
 dibuja({w,t,c}){
  const s=[w];F4.forEach(([,f],i)=>s.push(f(s[i])));const r=[];r[4]=1;for(let i=3;i>=0;i--)r[i]=r[i+1]*F4[i][2](s[i]);
  const X=i=>64+i*148,YA=86,YB=222,K=4;let q='';
  const ida=entre(t,0,4),vta=entre(t-4,0,4);
  for(let i=0;i<K;i++){const u=entre(ida-i),b=entre(vta-(K-1-i)),x=X(i)+74;
   q+=cable('X',[[X(i)+30,YA],[X(i+1)-32,YA]],{u:entre(u*1.2),tenue:.2,g:3.2})+cable('Y',[[X(i+1)-30,YB],[X(i)+32,YB]],{u:entre(b*1.3-.3),tenue:.16,g:3.6});
   q+=caja(x-27,YA-20,54,40,F4[i][0],{mates:true,t:19,brillo:u>0&&u<1?1-Math.abs(u-.5)*1.2:0});
   // El paso de regreso usa el valor guardado a la ida.
   q+=op(b>0&&b<1||t>=8?1:.34,cable('X',[[X(i),YA+58],[X(i),YB-52],[x-18,YB-52],[x-18,YB-21]],{u:b>0?1:0,tenue:.25,g:2.4,r:10}))+rect(x-33,YB-20,66,40,C.lamina,'none',0,9)+op(b>0?1:.3,caja(x-33,YB-20,66,40,'× '+fija(F4[i][2](s[i])),{T:'R',t:16,brillo:b>0&&b<1?1-Math.abs(b-.5)*1.2:0}))}
  for(let i=0;i<=K;i++){const o=i?fase(ida,i-.25,i):1,viva=i<K?1-fase(vta,K-i-.12,K-i):1,g=i<K?o*viva:0;
   q+=op(o,rect(X(i)-30,YA-18,60,36,C.Xs,C.X,2,7)+fuerte(X(i),YA+6,fija(s[i]),C.Xt,17))+mat(X(i),YA-30,i?'s_'+i:'w',{t:18,color:C.grafito});
   if(i<K)q+=op(.18+.82*g,rect(X(i)-27,YA+28,54,30,g>.02?C.Ps:C.niebla,g>.02?C.P:C.raya,1.8,5)+(g>.02?fuerte(X(i),YA+49,fija(s[i]),C.Pt,15.5):''));
   const p=i===K?fase(t,4.02,4.25):fase(vta,K-i-.25,K-i);q+=op(p,rect(X(i)-30,YB-18,60,36,C.Ys,C.Y,2,7)+fuerte(X(i),YB+6,fija(r[i]),C.Yt,17))+op(.25+.75*p,mat(X(i),YB+40,'r_'+i,{t:18,color:C.Yt}))}
  q+=texto(690,YA+48,'guardado',C.Pt,15,'end');
  // La memoria en cada instante.
  const T0=60,W=68,yM=386,guard=k=>k<=4?k:8-k,k0=Math.floor(t+1e-6);
  q+=linea([[T0,yM],[T0+9*W,yM]],C.raya,1.5)+veces(9,k=>{const h=guard(k)+(k===8?0:1)-(k>=4?1:0),n=k<4?k+1:k===4?4:8-k,o=k<=t+1e-6?1:.16;return op(o,veces(n,j=>rect(T0+k*W+8,yM-15*(j+1)+1,W-16,13,k===k0?C.P:C.Ps,C.P,1.2,2)).join(''))+(k===k0?texto(T0+k*W+W/2,yM+19,'ahora',C.Pt,15):'')}).join('')+texto(T0,302,'valores guardados: suben a la ida y bajan al regreso',C.grafito,15.5,'start');
  q+=op(c,rect(452,284,248,30,C.lamina,'none',0,8)+fuerte(576,304,'r₀ = '+fija(r[0])+' es la derivada',C.Yt,18));
  return [lamina(q,720,420,'Una cadena que se calcula hacia adelante guardando valores y se recorre de regreso')];
 },
 lee({w,t}){const n=t<4?t+1:t===4?4:8-t;return t<4?`Vamos de ida. Hay <b class="tP">${n}</b> ${n===1?'valor guardado':'valores guardados'}.`:t<8?`Vamos de regreso. Quedan <b class="tP">${n}</b> ${n===1?'valor guardado':'valores guardados'}.`:'Ya no queda nada guardado. En r<sub>0</sub> está la derivada de la salida respecto a w.'},
 meta:({t})=>Math.round(t)===4||Math.round(t)===3
});

// ---------- 8.3 ¿Por dónde empezar a multiplicar? ----------
const ANCHO_C=36,costoA=(D,M)=>D*(ANCHO_C*D+2*ANCHO_C**2+M*ANCHO_C),costoR=(D,M)=>M*(ANCHO_C*D+2*ANCHO_C**2+M*ANCHO_C);
const productos=escena({
 tam:[720,392],
 controles:[barra('D','Entradas D',1,60,1,'T',v=>cifra(v,0)),barra('M','Salidas M',1,60,1,'Y',v=>cifra(v,0))],
 inicio:{D:36,M:18,e:.05,a:0,b:0,k:0},libre:{e:1,a:0,b:0,k:1},ajuste:{D:36,M:6},
 pasos:[{ms:1500,a:{e:1}},{ms:3600,parejo:true,a:{a:1}},{ms:3200,parejo:true,a:{a:0,b:1},ventana:{a:[0,.06]}},{ms:2200,a:{b:0,k:1,M:1},ventana:{b:[0,.1],k:[0,.4],M:[.3,1]}},{ms:2200,a:{D:1,M:30}}],
 dibuja({D,M,e,a,b,k}){
  const z=2.15,H=ANCHO_C*z,d=Math.max(3,D*z),m=Math.max(3,M*z),yc=128,gap=14;let s='';
  // La jacobiana es un producto de cuatro matrices, dibujadas a escala.
  const ws=[H,H,H,d],hs=[m,H,H,H],W=suma(ws)+3*gap,x0=360-W/2,xs=[];let x=x0;ws.forEach((w,i)=>{xs.push(x);x+=w+gap});
  const nom=['∂f_4','∂f_3','∂f_2','∂f_1'];
  xs.forEach((X,i)=>{const h=hs[i]*e,w=ws[i];s+=rect(X,yc-h/2,w,h,C.Rs,C.R,2,3)+(h>22&&w>40?mat(X+w/2,yc+7,nom[i],{t:19,color:C.Rt}):mat(X+w/2,yc-h/2-10,nom[i],{t:18,color:C.Rt}))});
  s+=mat(x0-10,yc+7,'∂f(𝒘) =',{t:20,color:C.Rt,ancla:'end'});
  if(a>0){ // una columna a la vez, de derecha a izquierda
   const n=Math.max(1,Math.round(D)),c=Math.min(n-1,Math.floor(a*4)),u=entre(a*4-Math.floor(Math.min(a*4,3.999)))*4,cx=xs[3]+d*(Math.min(3,Math.floor(a*4))+.5)/4;
   s+=op(Math.min(1,a*20),rect(xs[3]+d*Math.min(3,Math.floor(a*4))/4,yc-H/2,Math.max(3,d/12),H,C.T,'none',0,1)+[2,1,0].map((i,j)=>{const o=entre(u-1-j);return op(o,rect(xs[i]-9,yc-hs[i]/2,7,hs[i],C.T,'none',0,2))}).join('')+fuerte(360,236,'hacia adelante: una pasada por cada columna, '+n+' en total',C.Tt,18))}
  if(b>0){const n=Math.max(1,Math.round(M)),f=Math.min(3,Math.floor(b*4)),u=entre(b*4-f)*4;
   s+=op(Math.min(1,b*20),rect(xs[0],yc-m/2+m*f/4,H,Math.max(3,m/12),C.Y,'none',0,1)+[1,2,3].map((i,j)=>op(entre(u-1-j),rect(xs[i],yc-H/2-10,ws[i],7,C.Y,'none',0,2))).join('')+fuerte(360,236,'hacia atrás: una pasada por cada renglón, '+n+' en total',C.Yt,18))}
  // El costo de cada orden.
  const A=costoA(D,M),B=costoR(D,M),T=Math.max(A,B),fila=(y,c,n,v,p)=>texto(34,y+20,n,C[c+'t'],17,'start')+rect(196,y,380,28,C.niebla,'none',0,5)+rect(196,y,Math.max(4,380*v/T),28,C[c],'none',0,5)+fuerte(690,y+20,miles(v),C.tinta,17,'end');
  s+=op(.14+.86*k,texto(196,286,'multiplicaciones para la jacobiana completa',C.grafito,16,'start')+fila(300,'T','hacia adelante',A)+fila(342,'Y','hacia atrás',B));
  return [lamina(s,720,392,'Un producto de cuatro matrices y el costo de calcularlo empezando por la derecha o por la izquierda')];
 },
 lee({D,M}){const A=costoA(D,M),B=costoR(D,M),r=Math.max(A,B)/Math.min(A,B);return `Con ${Math.round(D)} ${Math.round(D)===1?'entrada':'entradas'} y ${Math.round(M)} ${Math.round(M)===1?'salida':'salidas'}, ${Math.abs(r-1)<.01?'los dos modos cuestan lo mismo':`conviene ir <b class="${A<B?'tT':'tY'}">hacia ${A<B?'adelante':'atrás'}</b>: cuesta ${cifra(r,1)} veces menos`}.`},
 meta:({D,M})=>Math.round(D)===Math.round(M)&&D>1
});

// ---------- 8.4 Retropropagación ----------
const X0V=[1,-.6],W1=[[.7,-.5],[-.4,.9],[.8,.3]],W2=[[.9,-.7,.6]],YV=.3;
function capa2(A,B){const a=A.map(f=>suma(f.map((w,j)=>w*X0V[j]))),s1=a.map(Math.tanh),s2=suma(B[0].map((w,j)=>w*s1[j])),L=.5*(s2-YV)**2,r2=s2-YV,g2=[s1.map(v=>r2*v)],r1=B[0].map(w=>w*r2),z=r1.map((v,i)=>v*(1-s1[i]**2)),g1=z.map(v=>X0V.map(x=>v*x));return {s1,s2,L,r2,g2,r1,g1}}
const retropropaga=escena({
 tam:[720,430],
 controles:[barra('g','Tamaño del paso γ',0,1.6,.05,'P')],
 inicio:{t:0,b:0,g:0},libre:{t:3,b:2},ajuste:{g:.1},
 pasos:[{ms:2800,parejo:true,a:{t:2}},{ms:1500,parejo:true,a:{t:3}},{ms:2000,parejo:true,a:{b:1}},{ms:2000,parejo:true,a:{b:2}},{ms:2200,a:{g:.5}}],
 dibuja({t,b,g}){
  const o=capa2(W1,W2),A=W1.map((f,i)=>f.map((w,j)=>w-g*o.g1[i][j])),B=[W2[0].map((w,j)=>w-g*o.g2[0][j])],n=capa2(A,B),v=g>.001?n:o,c=46;let s='';
  const col=(x,yc,vals,T,ap)=>vals.map((q,i)=>op(ap,rect(x,yc-vals.length*c/2+i*c,c,c-3,C[T+'s'],C[T],1.8,5)+fuerte(x+c/2,yc-vals.length*c/2+i*c+28,fija(q),C[T+'t'],15.5))).join('');
  const mt=(x,yc,m,T,ap,k=1)=>op(ap,m.map((f,i)=>f.map((q,j)=>rect(x+j*c,yc-m.length*c/2+i*c,c-3,c-3,C[T+'s'],C[T],1.6,5)+fuerte(x+j*c+c/2-1.5,yc-m.length*c/2+i*c+28,fija(q),C[T+'t'],15)).join('')).join(''));
  const yA=112,yB=316,xs=[26,112,264,352,540];
  // Hacia adelante.
  s+=mat(49,26,'𝒙',{t:20,color:C.Xt})+col(xs[0],yA,X0V,'X',1)+mat(158,26,'𝑾_1',{t:20,color:C.Pt})+mt(xs[1],yA,A,'P',1)+mat(287,26,'𝒔_1',{t:20,color:C.Xt})+col(xs[2],yA,v.s1,'X',fase(t,.7,1))+mat(421,26,'𝑾_2',{t:20,color:C.Pt})+mt(xs[3],yA,B,'P',1)+mat(563,26,'s_2',{t:20,color:C.Xt})+col(xs[4],yA,[v.s2],'X',fase(t,1.7,2));
  s+=cable('X',[[74,yA],[108,yA]],{u:entre(t*2),g:3})+cable('X',[[206,yA],[260,yA]],{u:entre(t*2-1),g:3})+texto(233,yA-12,'tanh',C.grafito,14)+cable('X',[[312,yA],[348,yA]],{u:entre(t*2-2),g:3})+cable('X',[[492,yA],[536,yA]],{u:entre(t*2-3),g:3});
  s+=op(fase(t,2.1,2.8),cable('X',[[588,yA],[628,yA]],{g:3})+rect(632,yA-34,74,68,C.Qs,C.Q,2,8)+fuerte(669,yA-6,'pérdida',C.Qt,14.5)+fuerte(669,yA+20,fija(v.L,3),C.Qt,18))+op(fase(t,2.1,2.8),fuerte(563,yA+52,'meta '+fija(YV),C.St,15.5));
  // Hacia atrás.
  s+=op(fase(t,2.6,3),cable('Y',[[669,yA+36],[669,yB],[592,yB]],{g:3.4,r:16})+col(xs[4],yB,[o.r2],'Y',1)+mat(563,yB+44,'r_2',{t:20,color:C.Yt}));
  s+=op(fase(b,.05,.4),cable('Y',[[536,yB],[494,yB]],{g:3.4}))+mt(xs[3],yB,o.g2,'Y',fase(b,.3,.7))+op(fase(b,.3,.7),mat(421,yB+44,'𝒈_2 = r_2 𝒔_1^⊤',{t:18,color:C.Yt})+cable('Y',[[421,yB-28],[421,yA+30]],{g:2.2,guion:'6 5'}))+op(fase(b,.5,.9),cable('Y',[[348,yB],[314,yB]],{g:3.4})+col(xs[2],yB,o.r1,'Y',1)+mat(287,yB+90,'𝒓_1',{t:20,color:C.Yt}));
  s+=op(fase(b,1.1,1.5),cable('Y',[[260,yB],[208,yB]],{g:3.4})+texto(234,yB-12,'× tanh′',C.grafito,14)+mt(xs[1],yB,o.g1,'Y',1)+mat(158,yB+90,'𝒈_1',{t:20,color:C.Yt})+cable('Y',[[158,yB-74],[158,yA+74]],{g:2.2,guion:'6 5'}));
  s+=op(g>.001?1:0,fuerte(563,404,'con γ = '+fija(g)+' la pérdida baja de '+fija(o.L,3)+' a '+fija(n.L,3),C.St,0)+rotulo(700,414,'pérdida: de '+fija(o.L,3)+' a '+fija(n.L,3),n.L<o.L?C.St:C.Qt,18,'end'));
  return [lamina(s,720,430,'Una red de dos capas, sus valores hacia adelante y los gradientes que regresan a cada matriz')];
 },
 lee({g}){const o=capa2(W1,W2),A=W1.map((f,i)=>f.map((w,j)=>w-g*o.g1[i][j])),B=[W2[0].map((w,j)=>w-g*o.g2[0][j])],n=capa2(A,B);return `Con un paso de ${fija(g)} la pérdida pasa de ${fija(o.L,3)} a <b class="t${n.L<o.L?'S':'Q'}">${fija(n.L,3)}</b>.`},
 meta:({g})=>{const o=capa2(W1,W2),A=W1.map((f,i)=>f.map((w,j)=>w-g*o.g1[i][j])),B=[W2[0].map((w,j)=>w-g*o.g2[0][j])];return capa2(A,B).L<.0008}
});

// ---------- 8.5 El modo hacia atrás en una gráfica ----------
const NB={1:{x:92,y:98,s:'x_1'},2:{x:92,y:312,s:'x_2'},3:{x:226,y:178,s:'{exp}'},4:{x:336,y:290,s:'×'},5:{x:384,y:98,s:'+'},6:{x:524,y:138,s:'√'},7:{x:606,y:286,s:'×'}},AB=[[1,3],[2,4],[3,4],[1,5],[4,5],[5,6],[4,7],[6,7]],OB=[7,6,5,4,3],hijosDe=i=>AB.filter(a=>a[0]===i).map(a=>a[1]);
const valB=(a,b)=>{const s={1:a,2:b};s[3]=Math.exp(a);s[4]=b*s[3];s[5]=a+s[4];s[6]=Math.sqrt(s[5]);s[7]=s[4]*s[6];return s},locB=s=>({'1-3':s[3],'2-4':s[3],'3-4':s[2],'1-5':1,'4-5':1,'5-6':.5/s[6],'4-7':s[6],'6-7':s[4]});
const cotB=s=>{const l=locB(s),r={7:1},m={};for(const j of [7,6,5,4,3]){for(const [a,b] of AB)if(b===j){m[a+'-'+b]=r[j]*l[a+'-'+b];r[a]=(r[a]||0)+m[a+'-'+b]}}return {r,m,l}};
const nadie=Object.fromEntries(OB.map(k=>['b'+k,0]));
const repartir=escena({
 tam:[720,408],
 controles:[barra('a','x<sub>1</sub>',0,1.5,.1,'X'),barra('b','x<sub>2</sub>',.2,2,.1,'X')],sueltos:OB.map(k=>'b'+k),
 zonas:S=>OB.map(k=>({x:NB[k].x,y:NB[k].y,r:26,nombre:'Regresar por el nodo '+k,puesta:S['b'+k]>.5,parche:hijosDe(k).every(j=>S['b'+j]>.5)?{['b'+k]:1,q:0}:{q:k},ms:620})),
 inicio:{a:.5,b:1,q:0,s:0,j:0,...nadie},libre:{q:0,s:1,j:0},ajuste:{a:.5,b:1,...nadie},
 pasos:[{ms:1500,a:{s:1}},{ms:3600,parejo:true,a:{b7:u=>entre(u*3),b6:u=>entre(u*3-1),b5:u=>entre(u*3-2)}},{ms:1500,a:{j:1}},{ms:3000,parejo:true,a:{j:0,b4:u=>entre(u*2),b3:u=>entre(u*2-1)},ventana:{j:[0,.1]}},{ms:1500,a:{j:2}}],
 dibuja(S){
  const {a,b,q,s:z,j}=S,v=valB(a,b),{r,m,l}=cotB(v),B=k=>S['b'+k]||0;let g='';
  const completo=k=>k===7?z:Math.min(...hijosDe(k).map(B)),llega=k=>k===7?z:Math.max(...hijosDe(k).map(B));
  for(const [i,k] of AB){const [P,Q]=entreNodos(NB[i],NB[k],24,26),L=Math.hypot(Q[0]-P[0],Q[1]-P[1]),n=[-(Q[1]-P[1])/L*7,(Q[0]-P[0])/L*7],id=i+'-'+k,u=B(k),M=[(P[0]+Q[0])/2,(P[1]+Q[1])/2];
   g+=op(.5,flecha(...P,...Q,C.X,2))+(u>.002?cable('Y',[[Q[0]+n[0],Q[1]+n[1]],[P[0]+n[0],P[1]+n[1]]],{u,tenue:0,g:3.8,r:0}):'');
   if(u>.6){const D={'1-3':[-12,16],'2-4':[0,24],'3-4':[-30,14],'1-5':[0,24],'4-5':[34,8],'5-6':[2,28],'4-7':[0,24],'6-7':[34,-2]}[id];g+=op(entre((u-.6)*2.5),valor(M[0]+D[0],M[1]+D[1],fija(m[id]),'Y',{t:14.5}))}}
  for(const k of [1,2,3,4,5,6,7]){const n=NB[k],mal=Math.round(q)===k&&j<.02,c=completo(k),pv={1:[0,-40],2:[0,42],3:[-50,2],4:[0,42],5:[0,-40],6:[4,-40],7:[0,44]}[k];
   g+=nodo(n.x,n.y,24,n.s,{T:mal?'Q':c>.5?'Y':'X',lleno:c>.5?1:.5,t:k===3?17:22,g:mal?3.4:2.4})+texto(n.x+{1:-46,2:-46,3:-8,4:48,5:46,6:46,7:46}[k],n.y+({3:-34,4:32}[k]??6),fija(v[k]),C.Xt,15);
   if(k===7?z>.02:llega(k)>.6){const parcial=k===7?1:suma(hijosDe(k).map(h=>B(h)>.6?m[k+'-'+h]:0));g+=op(k===7?z:entre((llega(k)-.6)*2.5),ficha(n.x+pv[0],n.y+pv[1],fija(parcial),'Y',{t:16}))}}
  if(j>.02&&j<=1.001)g+=op(j,punto(NB[4].x,NB[4].y,38,'none',C.Y,3,'stroke-dasharray="6 5"')+fuerte(226,388,'r₄ = '+fija(m['4-5'])+' + '+fija(m['4-7'])+' = '+fija(r[4]),C.Yt,19));
  if(j>1.02)g+=op(j-1,fuerte(360,388,'en un solo regreso: ∂f/∂x₁ = '+fija(r[1])+' y ∂f/∂x₂ = '+fija(r[2]),C.Yt,18));
  if(q>.5&&j<.02&&z>.5)g+=rotulo(360,388,'al nodo '+Math.round(q)+' todavía le falta recibir de '+hijosDe(Math.round(q)).filter(h=>B(h)<.5).join(' y '),C.Qt,17);
  g+=texto(700,34,'en azul, los valores',C.Xt,15,'end')+texto(700,56,'en rosa, las cotangentes',C.Yt,15,'end');
  return [lamina(g,720,408,'La gráfica de un programa y las cotangentes que regresan por sus flechas')];
 },
 lee(S){const n=OB.filter(k=>S['b'+k]>.5).length,{r}=cotB(valB(S.a,S.b));return n===5?`Listo. El gradiente es (<b class="tY">${fija(r[1])}</b>, <b class="tY">${fija(r[2])}</b>).`:`Van ${n} de 5. Pulsa un nodo que ya haya recibido de todos sus hijos. Empieza por el último.`},
 meta:S=>OB.every(k=>S['b'+k]>.5)
});

// ---------- 8.6 Una cinta que recuerda ----------
const cinta=escena({
 tam:[720,392],
 controles:[barra('a','x<sub>1</sub>',-3,3,.05,'X'),barra('b','x<sub>2</sub>',-2,2,.05,'X')],
 inicio:{a:.8,b:1.5,t:0,d:0,r:0},libre:{t:3,d:1,r:4},ajuste:{a:.8,b:1.5},
 pasos:[{ms:3000,parejo:true,a:{t:3}},{ms:1400,a:{d:1}},{ms:1900,parejo:true,a:{r:1}},{ms:3200,parejo:true,a:{r:3}},{ms:1500,parejo:true,a:{r:4}}],
 dibuja({a,b,t,d,r}){
  const A=a*b,B=Math.sin(a),y=A+B,rows=[['x1',a,'',''],['x2',b,'',''],['a',A,'x1, x2','x_2, x_1'],['b',B,'x1','{cos }x_1'],['y',y,'a, b','1, 1']];
  const L=['a = x1 * x2','b = sin(x1)','y = a + b'],X=[262,336,424,520,640],Y=i=>86+i*46;let s='';
  s+=texto(112,44,'el programa',C.grafito,16.5)+programa(14,60,L,{t:16,alto:32,w:206,activa:i=>t<3?fase(t,i,i+.15)*(1-fase(t,i+.9,i+1)):0});
  s+=['','valor','padres','derivadas','cotangente'].map((h,i)=>texto(X[i]+(i?0:0),44,h,C.grafito,15.5)).join('')+linea([[232,56],[704,56]],C.raya,1.6);
  const cot=[b*fase(r,2.3,2.9)+Math.cos(a)*fase(r,1.3,1.9),a*fase(r,2.3,2.9),fase(r,.3,.9),fase(r,.3,.9),r>0?fase(r,0,.1):0];
  // Orden de regreso: y, luego b, luego a.
  const lee2=r<=0||r>=4?-1:r<1?4:r<2?3:r<3?2:-1;
  rows.forEach(([n,v,p,g],i)=>{const o=i<2?1:fase(t,i-2+.25,i-2+.8);
   s+=op(lee2===i?1:0,rect(232,Y(i)-28,472,40,C.Ys,'none',0,6))+op(o,codigo(X[0],Y(i),n,C.tinta,18,'middle')+fuerte(X[1],Y(i),fija(v),C.Xt,17)+codigo(X[2],Y(i),p||'entrada',p?C.grafito:C.suave,p?16:14.5,'middle'))
    +(g?op(d*o,mat(X[3],Y(i),g,{t:18,color:C.Rt})):'');
   const listo=i===4?r>0:i>=2?r>.6:i===0?r>1.6:r>2.6;if(listo)s+=ficha(X[4],Y(i)-6,fija(cot[i]),'Y',{t:16.5});
   s+=linea([[232,Y(i)+16],[704,Y(i)+16]],C.linea,1)});
  s+=op(entre(t-2.6),flecha(246,Y(0)-10,246,Y(4)-4,C.X,2.4))+op(fase(r,0,.4)*.9,flecha(696,Y(4)-6,696,Y(0)-14,C.Y,3));
  s+=op(fase(r,3.3,3.9),fuerte(468,340,'a x₁ le llegó de dos lados: x₂ + cos x₁ = '+fija(b+Math.cos(a)),C.Yt,18));
  s+=op(1-fase(r,3,3.4),texto(468,340,r>0?'se lee de abajo hacia arriba':t>=3?'la cinta ya está escrita':'cada operación escribe un renglón',C.grafito,17));
  return [lamina(s,720,392,'Un programa de tres líneas y la cinta donde anota cada operación')];
 },
 lee({a,b}){return `∂y/∂x₁ = x₂ + cos x₁ = <b class="tY">${fija(b+Math.cos(a))}</b> y ∂y/∂x₂ = x₁ = <b class="tY">${fija(a)}</b>.`},
 meta:({a,b})=>Math.abs(b+Math.cos(a))<.03
});

// ---------- 8.7 Recordar o volver a calcular ----------
const memoP=new Map(),optimo=(k,s)=>{if(k<=1)return [0,0];if(s<=1)return [k*(k-1)/2,0];const q=k+'|'+s;if(!memoP.has(q)){let m=[1e9,0];for(let l=1;l<k;l++){const c=optimo(k-l,s-1)[0]+optimo(l,s)[0]+l;if(c<m[0])m=[c,l]}memoP.set(q,m)}return memoP.get(q)};
const planes=new Map();
function plan(K,modo,S){
 const key=[K,modo,modo===3?S:0].join('|');if(planes.has(key))return planes.get(key);
 // Tramos de tiempo: ida (azul), regreso (rosa) y valores guardados (dorado).
 let t=0,llamadas=0,vivos=0,pico=0;const ida=[],vuelta=[],guarda=[];
 const abre=k=>{vivos++;pico=Math.max(pico,vivos);const g={k,a:t,b:null};guarda.push(g);return g},cierra=g=>{g.b=t;vivos--},sube=(i,j)=>{for(let k=i;k<j;k++){ida.push([t,k]);t++;llamadas++}},baja=k=>{vuelta.push([t,k]);t++};
 if(modo===0){const g=[abre(0)];for(let k=1;k<K;k++){sube(k-1,k);g.push(abre(k))}for(let k=K;k>=1;k--){baja(k);cierra(g[k-1])}}
 else{
  // El estado de entrada de cada tramo ya está guardado en g.
  const rec=(i,j,s,g)=>{const n=j-i;if(n===1){baja(j);return}
   if(modo===1||modo===3&&s<=1||modo===2&&n===2){for(let k=j;k>i;k--){sube(i,k-1);baja(k)}return}
   const l=modo===2?Math.floor(n/2):optimo(n,s)[1];sube(i,i+l);const h=abre(i+l);rec(i+l,j,s-1,h);cierra(h);rec(i,i+l,s,g)};
  const g=abre(0);rec(0,K,modo===3?S:99,g);cierra(g)}
 const r={ida,vuelta,guarda,T:t,llamadas,pico};if(planes.size>300)planes.clear();planes.set(key,r);return r}
const ESTR=['Guardar todo','No guardar','Mitades','Óptima'];
const guardar=escena({
 tam:[720,404],
 controles:[elige('m','Estrategia',ESTR,'P'),barra('K','Largo de la cadena',4,16,1,'X',v=>cifra(v,0)),barra('S','Memoria disponible',1,6,1,'P',v=>cifra(v,0))],
 inicio:{m:uno(0,4),K:8,S:3,p:0},libre:{p:1},ajuste:{m:uno(2,4),K:16,S:2},
 pasos:[{ms:3600,parejo:true,a:{p:1}},{ms:4200,parejo:true,a:{m:()=>uno(1,4),p:u=>u}},{ms:4200,parejo:true,a:{m:()=>uno(2,4),p:u=>u}},{ms:4200,parejo:true,a:{m:()=>uno(3,4),p:u=>u}},{ms:4600,parejo:true,a:{K:()=>16,p:u=>u}}],
 dibuja({m,K,S,p}){
  const M=cual(m),N=Math.round(K),r=plan(N,M,Math.round(S)),X0=52,W=640,Y0=300,H=252,x=t=>X0+W*t/r.T,y=k=>Y0-H*k/N,now=p*r.T;let s='';
  for(let k=0;k<=N;k++)s+=linea([[X0,y(k)],[X0+W,y(k)]],C.linea,1)+(N<=10||k%4===0?texto(X0-8,y(k)+5,String(k),C.suave,14.5,'end'):'');
  s+=r.guarda.filter(g=>g.a<=now).map(g=>linea([[x(g.a),y(g.k)],[x(Math.min(g.b??r.T,now)),y(g.k)]],C.P,N>10?3.4:5)).join('');
  s+=r.ida.filter(a=>a[0]<now).map(([t,k])=>{const u=entre(now-t);return linea([[x(t),y(k)],[x(t+u),y(k+u)]],C.X,N>10?2.2:3)}).join('');
  s+=r.vuelta.filter(a=>a[0]<now).map(([t,k])=>{const u=entre(now-t);return linea([[x(t),y(k)],[x(t+u),y(k-u)]],C.Y,N>10?3:4.4)}).join('');
  s+=texto(X0,30,'paso de la cadena',C.grafito,15.5,'start')+texto(X0+W,Y0+22,'tiempo',C.grafito,15.5,'end');
  const hechas=r.ida.filter(a=>a[0]<now-.5).length;
  s+=[['X','calcula'],['P','guarda'],['Y','regresa']].map(([T,n],i)=>linea([[X0+i*112,340],[X0+i*112+26,340]],C[T],5)+texto(X0+i*112+34,345,n,C[T+'t'],16,'start')).join('');
  s+=fuerte(690,346,hechas+(hechas===1?' llamada':' llamadas')+' a las funciones',C.Xt,18,'end')+fuerte(690,378,'memoria: '+r.pico+(r.pico===1?' valor':' valores'),C.Pt,18,'end');
  return [lamina(s,720,404,'Qué se calcula, qué se guarda y qué se regresa a lo largo del tiempo')];
 },
 lee({m,K,S}){const M=cual(m),r=plan(Math.round(K),M,Math.round(S)),t=plan(Math.round(K),0,1);return `${ESTR[M]}: <b class="tX">${r.llamadas}</b> llamadas y <b class="tP">${r.pico}</b> ${r.pico===1?'valor guardado':'valores guardados'}. Guardar todo pide ${t.llamadas} llamadas y ${t.pico} valores.`},
 meta:({m,K,S})=>cual(m)===3&&Math.round(K)===16&&Math.round(S)===4
});

// ---------- 8.8 Capas que se pueden deshacer ----------
const KR=8,GATO=(()=>{const v=[],c=(x,y)=>v.push([x,y]),seg=(a,b,n)=>veces(n,i=>c(mezcla(a[0],b[0],i/n),mezcla(a[1],b[1],i/n)));
 for(let i=0;i<34;i++){const t=-Math.PI*.18+i/33*Math.PI*1.36+Math.PI*0;const q=Math.PI-t+Math.PI*.0;c(.8*Math.cos(q+Math.PI*.0),-.08-.66*Math.sin(q))}
 seg([-.68,.27],[-.6,.92],7);seg([-.6,.92],[-.2,.55],7);seg([-.2,.55],[.2,.55],6);seg([.2,.55],[.6,.92],7);seg([.6,.92],[.68,.27],7);
 seg([-.34,.08],[-.34,.2],3);seg([.34,.08],[.34,.2],3);seg([-.08,-.18],[.08,-.18],4);seg([0,-.2],[0,-.34],3);seg([-.4,-.28],[-.98,-.2],6);seg([-.4,-.38],[-.98,-.46],6);seg([.4,-.28],[.98,-.2],6);seg([.4,-.38],[.98,-.46],6);return v})();
const capaR=(k,[x,y])=>k%2?[x+.42*Math.sin(2.1*y+k*1.3),y]:[x,y+.42*Math.sin(2.1*x+k*.9)],inversaR=(k,[x,y])=>k%2?[x-.42*Math.sin(2.1*y+k*1.3),y]:[x,y-.42*Math.sin(2.1*x+k*.9)];
const corta=(k,[x,y])=>k%2?[Math.max(x,-.5),y]:[x,Math.max(y,-.35)];
const caminoR=[0,1].map(modo=>{const e=[GATO];for(let k=1;k<=KR;k++)e.push(e[k-1].map(p=>modo?corta(k,capaR(k,p)):capaR(k,p)));const v=[];v[KR]=e[KR];for(let k=KR;k>=1;k--)v[k-1]=v[k].map(p=>inversaR(k,p));return {e,v}});
// Cuántos puntos ha tocado el recorte hasta cada capa.
const TOCA=(()=>{const t=GATO.map(()=>false),n=[0];let ps=GATO;for(let k=1;k<=KR;k++){const a=ps.map(p=>capaR(k,p)),b=a.map(p=>corta(k,p));a.forEach((p,i)=>{if(Math.hypot(p[0]-b[i][0],p[1]-b[i][1])>1e-9)t[i]=true});n.push(t.filter(Boolean).length);ps=b}return n})();
const reversible=escena({
 tam:[720,396],
 controles:[barra('t','Recorrido',0,16,1,'N',v=>v<=8?'capa '+cifra(v,0):'de regreso a la '+cifra(16-v,0)),elige('m','Capas',['Reversibles','Con recorte'],'R')],
 inicio:{t:0,m:[1,0],o:0},libre:{o:1},ajuste:{t:8,m:[1,0]},
 pasos:[{ms:4200,parejo:true,a:{t:8}},{ms:1200,a:{o:1}},{ms:4200,parejo:true,a:{t:16}},{ms:3600,parejo:true,a:{m:()=>[0,1],t:u=>8*u}},{ms:3600,parejo:true,a:{t:16}}],
 dibuja({t,m,o}){
  const M=m[1]>.5?1:0,{e,v}=caminoR[M],ida=t<=8,q=ida?t:16-t,k=Math.min(KR-1,Math.floor(q)),z=q-k,L=ida?e:v,ps=GATO.map((_,i)=>[mezcla(L[k][i][0],L[k+1][i][0],z),mezcla(L[k][i][1],L[k+1][i][1],z)]),p=plano({x:[-1.75,1.75],y:[-1.45,1.45],en:[24,20,410,340],cruz:true});let s=p.arte;
  s+=op(ida?0:.35,GATO.map(([x,y])=>punto(p.X(x),p.Y(y),2.6,C.N)).join(''));
  s+=ps.map(([x,y],i)=>punto(p.X(entre(x,-1.7,1.7)),p.Y(entre(y,-1.4,1.4)),4.2,ida?C.X:C.Y)).join('');
  // La fila de capas.
  const X=472,W=26;s+=fuerte(X+KR*W/2,44,ida?'hacia adelante':'de regreso',ida?C.Xt:C.Yt,18)+veces(KR,i=>rect(X+i*W+2,62,W-4,54,i<q?(ida?C.Xs:C.Ys):C.caja,M?C.Q:C.R,1.8,4)+(i<q&&i>=q-1?rect(X+i*W+2,62,W-4,54,'none',ida?C.X:C.Y,3.4,4):'')).join('')+texto(X+KR*W/2,140,M?'cada capa recorta con ReLU':'cada capa se puede deshacer',M?C.Qt:C.Rt,16);
  const n=M?ida?mezcla(TOCA[k],TOCA[k+1],z):TOCA[KR]:0;
  s+=texto(X,196,'puntos recortados',C.grafito,16,'start')+fuerte(X+KR*W,196,String(Math.round(n)),n>.5?C.Qt:C.St,18,'end')+rect(X,208,KR*W,12,C.niebla,'none',0,6)+rect(X,208,KR*W*n/GATO.length,12,C.Q,'none',0,6);
  const mem=M?(ida?q+1:q+1):1;s+=op(.15+.85*Math.max(o,M),texto(X,268,'valores guardados',C.grafito,16,'start')+fuerte(X+KR*W,268,String(Math.round(M?mem:1)),C.Pt,18,'end')+veces(9,i=>rect(X+i*23.2,280,20,20,i<Math.round(mem)?C.P:C.caja,C.P,1.5,3)).join('')+texto(X+KR*W/2,332,M?'habría que guardar cada capa':'basta con el último',C.grafito,16));
  if(t>15.6)s+=rotulo(229,386,M?'no volvió: el recorte borró información':'volvió exactamente a donde empezó',M?C.Qt:C.St,17);
  return [lamina(s,720,396,'Una figura de puntos que atraviesa ocho capas y luego regresa')];
 },
 lee({t,m}){const q=Math.round(t<=8?t:8);return m[1]>.5?`Hasta aquí el recorte cambió <b class="tQ">${TOCA[q]}</b> de los ${GATO.length} puntos. Lo que les quitó no se puede recuperar.`:'Ninguna capa pierde información. Cada una se deshace con una resta.'},
 meta:({t,m})=>{const k=Math.round(t);return m[1]>.5&&t<=8&&k>0&&TOCA[k]>GATO.length/3&&TOCA[k-1]<=GATO.length/3}
});

// ---------- 8.9 Preguntar en direcciones al azar ----------
const Gz=[.86,.52],NZ=2000,Z1=normales(NZ,754),Z2=normales(NZ,755),ACU=(()=>{const a=[[0,0]];for(let i=0;i<NZ;i++){const d=Gz[0]*Z1[i]+Gz[1]*Z2[i];a.push([a[i][0]+d*Z1[i],a[i][1]+d*Z2[i]])}return a})();
const estima=M=>{const k=Math.min(NZ,Math.max(1,Math.round(M))),e=[ACU[k][0]/k,ACU[k][1]/k];if(M<=NZ)return e;const q=Math.sqrt(NZ/M);return e.map((x,i)=>Gz[i]+(x-Gz[i])*q)};
const direcciones=escena({
 tam:[720,392],
 controles:[barra('m','Direcciones M',0,8,.25,'Z',v=>miles(10**v)),barra('p','Parámetros P',.25,8,.25,'P',v=>miles(10**v))],
 inicio:{m:0,p:.3,u:0,e:0,c:0},libre:{u:1,e:1,c:1},ajuste:{m:1,p:3},
 pasos:[{ms:1500,a:{u:1}},{ms:1500,a:{e:1}},{ms:2800,parejo:true,a:{m:.9}},{ms:3000,parejo:true,a:{m:3}},{ms:3200,parejo:true,a:{c:1,p:6},ventana:{c:[0,.2],p:[.2,1]}}],
 dibuja({m,p,u,e,c}){
  const M=10**m,P=10**p,cx=186,cy=196,E=104,V=(g,x)=>[cx+x[0]*E,cy-x[1]*E],n=Math.min(60,Math.round(M)),g=estima(M);let s='';
  s+=op(.9,veces(6,i=>{const r=26+i*26,a=Math.atan2(Gz[1],Gz[0]);return linea([[cx+(i-2.5)*34*Math.cos(a)+130*Math.sin(a),cy-(i-2.5)*34*Math.sin(a)+130*Math.cos(a)],[cx+(i-2.5)*34*Math.cos(a)-130*Math.sin(a),cy-(i-2.5)*34*Math.sin(a)-130*Math.cos(a)]],C.linea,1.6)}).join(''));
  // Direcciones al azar y lo que aporta cada una.
  for(let i=0;i<n;i++){const z=[Z1[i],Z2[i]],d=Gz[0]*z[0]+Gz[1]*z[1],w=[d*z[0],d*z[1]],o=n<4?1:entre(6/n,.12,.6);
   s+=op(u*o,flecha(cx,cy,...V(0,z.map(q=>entre(q,-1.33,1.33))),C.T,n<4?3.4:1.6))+op(e*o,flecha(cx,cy,...V(0,w.map(q=>entre(q,-1.33,1.33))),C.Z,n<4?3.4:1.6))}
  s+=flecha(cx,cy,...V(0,Gz),C.lamina,8)+flecha(cx,cy,...V(0,Gz),C.Y,5)+mat(cx+Gz[0]*E+14,cy-Gz[1]*E+2,'∇f',{t:21,color:C.Yt,ancla:'start',halo:true})+(n>=4?flecha(cx,cy,...V(0,g.map(q=>entre(q,-1.33,1.33))),C.lamina,8)+flecha(cx,cy,...V(0,g.map(q=>entre(q,-1.33,1.33))),C.Zt,5):'')+punto(cx,cy,6,C.X,C.lamina,2);
  if(n<4){const z=[Z1[0],Z2[0]],d=Gz[0]*z[0]+Gz[1]*z[1];s+=op(u,rotulo(24,350,'una dirección al azar 𝐳',C.Tt,16,'start'))+op(e,rotulo(24,376,'JVP = '+fija(d)+', y la estimación es JVP · 𝐳',C.Zt,16,'start'))}
  else s+=rotulo(24,372,miles(M)+' direcciones, promediadas',C.Zt,17,'start');
  // El error relativo según cuántas direcciones se usan.
  const q=plano({x:[0,8],y:[-4,4],en:[432,50,262,236]}),er=x=>.5*(Math.log10(P+1)-x);let h='';
  for(let y=-4;y<=4;y+=2)h+=linea([[q.l,q.Y(y)],[q.r,q.Y(y)]],C.linea,1)+mat(q.l-8,q.Y(y)+6,y?`10^{${y}}`:'1',{t:15,color:C.suave,ancla:'end'});
  for(let x=0;x<=8;x+=2)h+=mat(q.X(x),q.b+22,x?`10^{${x}}`:'1',{t:15,color:C.suave});
  h+=linea([[q.l,q.b],[q.r,q.b]],C.raya,1.5)+fuerte(563,32,'error relativo esperado',C.grafito,16)+raya([q.l,q.Y(-1)],[q.r,q.Y(-1)],C.S,2,'6 5')+(er(.9)>-.2||er(.9)<-1.6?rotulo(q.l+6,q.Y(-1)-7,'10 %',C.St,15,'start'):rotulo(q.r-4,q.Y(-1)-7,'10 %',C.St,15,'end'))+q.curva(er,C.Z,3.2)+q.punto(m,entre(er(m),-4,4),C.Z,8)+texto(563,330,'direcciones M',C.grafito,16)+fuerte(563,364,'con '+miles(P)+' parámetros',C.Pt,17);
  s+=op(.13+.87*c,h);
  return [lamina(s,720,392,'Estimaciones del gradiente con direcciones al azar y su error')];
 },
 lee({m,p}){const M=10**m,P=10**p,e=100*Math.sqrt((P+1)/M);return `Con ${miles(P)} parámetros y ${miles(M)} direcciones, el error típico es de <b class="tQ">${e>999?miles(e):cifra(e,e<10?1:0)} %</b> del tamaño del gradiente.`},
 meta:({m,p})=>Math.abs(p-3)<.01&&m>=4.99&&m<=5.26
});

return {duales,regreso,productos,retropropaga,repartir,cinta,plan,guardar,reversible,direcciones};
})();
CURSO.m_curso_js.enciende(m_escenas_08_automatica_js);
})();
