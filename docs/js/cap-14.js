'use strict';
(()=>{
const m_escenas_14_suavizar_integrando_js=(()=>{
// Capítulo 14. Suavizar promediando: convoluciones, ruido en la entrada y carreras con ruido de Gumbel.
const {C,n2,lamina,texto,fuerte,mat,rotulo,rect,punto,linea,raya,trazo,op,fase,entre,mezcla,cifra,fija,miles,barra,elige,veces,uno,cual,valor,flecha,cable,caja,mover,suave,normales,dado,llave,si,no}=CURSO.m_dibujo_js;
const {plano,relieve,terreno,barras}=CURSO.m_planos_js;
const {escena}=CURSO.m_guion_js;
const suma=v=>v.reduce((a,b)=>a+b,0),media=v=>suma(v)/v.length,pto=(a,b)=>suma(a.map((x,i)=>x*b[i])),fiN=x=>Math.exp(-x*x/2)/Math.sqrt(2*Math.PI);
const memo=(tope=400)=>{const m=new Map();return (k,f)=>{if(m.has(k))return m.get(k);const v=f();if(m.size>tope)m.clear();m.set(k,v);return v}};
function erf(x){const t=1/(1+.3275911*Math.abs(x)),y=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-x*x);return x>=0?y:-y}
const FiN=x=>.5*(1+erf(x/Math.SQRT2));

// ---------- 14.1 Mirar por una ventana borrosa ----------
const W1=9,FB=[['Escalón',u=>u>=0?1:0,(m,s)=>FiN(m/s),(m,s)=>fiN(m/s)/s],['ReLU',u=>Math.max(u,0),(m,s)=>m*FiN(m/s)+s*fiN(m/s),(m,s)=>FiN(m/s)],['Con rizos',u=>.32*u*u+.22*Math.cos(W1*u),(m,s)=>.32*(m*m+s*s)+.22*Math.exp(-W1*W1*s*s/2)*Math.cos(W1*m),(m,s)=>.64*m-.22*W1*Math.exp(-W1*W1*s*s/2)*Math.sin(W1*m)]],ZB=normales(60,81).map(z=>entre(z,-2.6,2.6));
const borrosa=escena({
 tam:[720,408],
 controles:[barra('m','Centro μ',-2.4,2.4,.05,'P'),barra('s','Ancho σ',.04,1.2,.02,'Z'),elige('f','Función',FB.map(f=>f[0]),'X')],
 inicio:{m:.35,s:.04,f:[1,0,0],w:-3,n:0,d:0},libre:{w:3,n:0,d:1},ajuste:{m:.4,s:.5,f:[1,0,0]},
 pasos:[{ms:2400,a:{s:.55}},{ms:4200,parejo:true,a:{m:u=>-2.4+4.8*u,w:u=>-2.4+5.4*u}},{ms:2600,a:{n:1,m:.5}},{ms:1900,a:{d:1,n:0}},{ms:3000,a:{f:()=>[0,0,1],s:u=>.05+.3*u,m:.6}}],
 dibuja({m,s,f,w,n,d}){
  const k=cual(f),[,F,G,D]=FB[k],p=plano({x:[-2.6,2.6],y:[-.35,2.2],en:[30,14,440,266],xs:[],ys:[0,1,2]}),X=p.X;let q=p.arte;
  // La ventana: cuánto pesa cada lugar.
  const alto=x=>1.35*fiN((x-m)/s)/fiN(0)*.55;q+=p.sombra(x=>alto(x),C.Zs,{hasta:()=>0,n:200})+p.curva(alto,C.Z,2.2,{n:260});
  q+=(k===0?linea([[p.l,p.Y(0)],[X(0),p.Y(0)]],C.X,3.6)+linea([[X(0),p.Y(1)],[p.r,p.Y(1)]],C.X,3.6)+punto(X(0),p.Y(0),4.4,C.lamina,C.X,2.2):p.curva(F,C.X,3.2,{n:300}));
  if(w>-2.55)q+=p.curva(x=>G(x,s),C.S,4.4,{de:-2.6,a:Math.min(2.6,w),n:200});
  // La otra lectura: la función se evalúa en lugares movidos por el ruido.
  if(n>.01){const N=36;q+=op(n,veces(N,i=>{const x=m+s*ZB[i];return x<2.6&&x>-2.6?linea([[X(x),p.Y(0)],[X(x),p.Y(F(x))]],C.Z,1)+p.punto(x,F(x),C.Z,4.2):''}).join(''))}
  q+=raya([X(m),p.Y(0)],[X(m),p.Y(G(m,s))],C.P,2,'5 5')+p.punto(m,G(m,s),C.S,8)+mat(X(m),p.b+22,'μ',{t:20,color:C.Pt});
  const x0=500;q+=texto(x0,44,'función en μ',C.Xt,16,'start')+fuerte(700,44,fija(F(m)),C.Xt,18,'end')+texto(x0,76,'promedio',C.St,16,'start')+fuerte(700,76,fija(G(m,s)),C.St,18,'end');
  q+=op(n,rect(x0-8,100,208,74,C.Zs,'none',0,10)+mat(x0+4,128,'U = μ + σZ',{t:19,color:C.Zt,ancla:'start'})+texto(x0+4,156,'se promedia f(U)',C.Zt,15.5,'start'));
  // La derivada del promedio.
  const top=k===0?Math.max(1,.42/s):k===1?1:2.2,g=plano({x:[-2.6,2.6],y:k===2?[-2,2]:[-.1*top,1.1*top],en:[30,306,440,76],xs:[-2,-1,0,1,2]});
  q+=op(d,g.arte+linea([[g.l,g.Y(0)],[g.r,g.Y(0)]],C.raya,1.4)+g.curva(x=>D(x,s),C.T,3.4,{n:300})+g.punto(m,entre(D(m,s),k===2?-2:0,k===2?2:1.1*top),C.T,6)+texto(x0,330,'su derivada',C.Tt,16,'start')+fuerte(700,330,fija(D(m,s)),C.Tt,18,'end')+texto(x0,356,['es la ventana misma','es el escalón suave','casi sin rizos'][k],C.grafito,15.5,'start'));
  return [lamina(q,720,408,'Una función, una ventana en forma de campana y el promedio que se ve por ella')];
 },
 lee({s,f}){const k=cual(f),r=Math.exp(-W1*W1*s*s/2);return k===2?`Quedan <b class="tQ">${cifra(100*r,0)}%</b> de los rizos. A cambio, el fondo del valle subió <b class="tP">${fija(.32*s*s,3)}</b>.`:k===0?'El escalón se volvió la función de distribución de la normal. Su derivada ya no es cero.':'La esquina desapareció. Lejos del cero, el promedio casi es igual a la función.'},
 meta:({s,f})=>f[2]>.5&&Math.exp(-W1*W1*s*s/2)<.05&&.32*s*s<.04
});

// ---------- 14.2 Dos mundos con las mismas reglas ----------
const ONDA=[[1,.6],[4,.34],[7,.24]],senal=(t,s)=>suma(ONDA.map(([w,a])=>a*Math.exp(-2*Math.PI**2*s*s*w*w)*Math.cos(2*Math.PI*w*t))),MUNDO=['Sumar y multiplicar','Mínimo y sumar'],quebra=u=>Math.max(-1.3*u-.75,-.35*u,.5*u-.25,1.6*u-1.35),memoS=memo();
const huber=(m,e)=>{let b=1e9;for(let i=0;i<=360;i++){const u=-3+i/60,v=quebra(u)+(m-u)**2/2/e;if(v<b)b=v}return b},conjQ=v=>{let b=-1e9;for(let i=0;i<=360;i++){const u=-3+i/60,q=u*v-quebra(u);if(q>b)b=q}return b};
const dosmundos=escena({
 tam:[720,408],
 controles:[elige('m','Mundo',MUNDO,'R'),barra('s','Suavidad',.01,.2,.005,'Z',v=>cifra(v/.2*100,0)+'%')],
 inicio:{m:[1,0],s:.01,k:0,r:0,t:0},libre:{k:1,r:1,t:1},ajuste:{m:[1,0],s:.05},
 pasos:[{ms:1900,a:{t:1}},{ms:2200,a:{k:1,s:.07}},{ms:2400,a:{r:1,s:.11}},{ms:1900,a:{m:()=>[0,1]}},{ms:3000,a:{s:.2}}],
 dibuja({m,s,k,r,t}){
  const caj=(x,y,o={})=>plano({x:[-1,1],y:[-1.25,1.3],en:[x,y,200,126],xs:[],...o}),XX=[22,260,498],ya=44,yb=236;let A='',B='';
  const signo=(x,y,z)=>mat(x,y,z,{t:26,color:C.grafito}),marcos=XX.map(x=>rect(x,ya,200,126,C.lamina,C.raya,1.3,7)+rect(x,yb,200,126,C.lamina,C.raya,1.3,7)).join('');
  // Primer mundo: ondas y sus frecuencias.
  const f1=caj(XX[0],ya),f2=caj(XX[1],ya),f3=caj(XX[2],ya),g=(x)=>plano({x:[-.5,9],y:[0,.7],en:[x,yb+6,200,114],xs:[]}),G=[0,1,2].map(i=>g(XX[i]));
  const bar=(p,w,a,T)=>rect(p.X(w)-9,p.Y(a),18,p.Y(0)-p.Y(a),C[T],'none',0,2);
  A+=marcos+f1.curva(x=>senal(x,0),C.X,2.6,{n:260})+op(k,f2.curva(x=>1.15*Math.exp(-x*x/2/s/s)-.02,C.Z,3,{n:300}))+op(r,f3.curva(x=>senal(x,s),C.S,3.4,{n:260}));
  A+=op(.1+.9*t,ONDA.map(([w,a])=>bar(G[0],w,a,'X')).join(''))+op(k,G[1].sombra(w=>.62*Math.exp(-2*Math.PI**2*s*s*w*w),C.Zs)+G[1].curva(w=>.62*Math.exp(-2*Math.PI**2*s*s*w*w),C.Z,3))+op(r,ONDA.map(([w,a])=>rect(G[2].X(w)-9,G[2].Y(a),18,G[2].Y(0)-G[2].Y(a),'none',C.raya,1.4,2,'stroke-dasharray="4 3"')+bar(G[2],w,a*Math.exp(-2*Math.PI**2*s*s*w*w),'S')).join(''));
  A+=[0,1,2].map(i=>op(i===0?t:i===1?k:r,[1,4,7].map(w=>texto(G[i].X(w),yb+144,String(w),C.suave,14.5)).join(''))).join('')+op(k,signo(241,ya+72,'∗')+signo(241,yb+72,'×'))+op(r,signo(479,ya+72,'=')+signo(479,yb+72,'='));
  A+=texto(122,30,'señal',C.Xt,16)+op(k,texto(360,30,'ventana',C.Zt,16))+op(r,texto(598,30,'convolución',C.St,16))+op(t,texto(360,yb-24,'↓  transformada de Fourier: cuánto hay de cada frecuencia  ↓',C.Rt,16));
  // Segundo mundo: una quebrada y sus pendientes.
  const e=s*3,q1=caj(XX[0],ya,{x:[-1.7,1.7],y:[-.2,1.5]}),q2=caj(XX[1],ya,{x:[-1.7,1.7],y:[-.2,1.5]}),q3=caj(XX[2],ya,{x:[-1.7,1.7],y:[-.2,1.5]}),h=i=>caj(XX[i],yb,{x:[-1.7,1.9],y:[-.1,1.9]}),H=[h(0),h(1),h(2)],hu=memoS('h'+e.toFixed(3),()=>veces(69,i=>{const x=-1.7+i*.05;return [x,huber(x,e)]})),cq=memoS('q',()=>veces(59,i=>{const v=-1.3+i*.05;return [v,conjQ(v)]}));
  B+=marcos+q1.curva(quebra,C.X,3.2,{n:200})+q2.curva(x=>x*x/2/e,C.Z,3,{n:200})+q3.curva(quebra,C.X,1.4,{n:200,guion:'4 4'})+q3.quebrada(hu,C.S,3.4);
  const pared=(p,T)=>linea([[p.X(-1.3),p.u+3],[p.X(-1.3),p.Y(cq[0][1])]],C[T],2,'none','stroke-dasharray="3 4"')+linea([[p.X(1.6),p.u+3],[p.X(1.6),p.Y(cq.at(-1)[1])]],C[T],2,'none','stroke-dasharray="3 4"');
  B+=H[0].quebrada(cq,C.X,3.2)+pared(H[0],'X')+H[1].curva(v=>e*v*v/2,C.Z,3)+H[2].quebrada(cq,C.X,1.4,'stroke-dasharray="4 4"')+H[2].quebrada(cq.map(([v,c])=>[v,c+e*v*v/2]),C.S,3.4)+pared(H[2],'S');
  B+=signo(241,ya+72,'□')+signo(241,yb+72,'+')+signo(479,ya+72,'=')+signo(479,yb+72,'=')+texto(122,30,'función con esquinas',C.Xt,16)+texto(360,30,'parábola',C.Zt,16)+texto(598,30,'envolvente',C.St,16)+texto(360,yb-24,'↓  conjugada: la altura para cada pendiente  ↓',C.Rt,16);
  return [lamina(op(m[0],A)+op(m[1],B)+texto(360,402,m[1]>.5?'conjugar convierte la convolución ínfima en una suma':'Fourier convierte la convolución en un producto',C.grafito,16),720,408,'Dos maneras de suavizar y la transformación que simplifica cada una')];
 },
 lee({m,s}){const p=w=>cifra(100*Math.exp(-2*Math.PI**2*s*s*w*w),0);return m[0]>.5?`De la onda lenta queda <b class="tS">${p(1)}%</b>, de la de 4 vueltas <b class="tS">${p(4)}%</b> y de la de 7, <b class="tS">${p(7)}%</b>.`:'Sumar una parábola a la conjugada es lo mismo que rodar una parábola bajo la función original.'},
 meta:({m,s})=>m[0]>.5&&Math.exp(-2*Math.PI**2*s*s*16)<.05&&Math.exp(-2*Math.PI**2*s*s)>.7
});

// ---------- 14.3 Una nube que baja sin ver la pendiente ----------
const rug=(x,y)=>.42*(x*x+1.25*y*y)+.4*(1-Math.cos(5*x)*Math.cos(5*y)),grug=(x,y)=>[.84*x+2*Math.sin(5*x)*Math.cos(5*y),1.05*y+2*Math.cos(5*x)*Math.sin(5*y)],P0=[-1.72,1.28],ZN=normales(2*20*60,3131),ESTI=['Directo','Con diferencia','Por parejas'],NS=20,VT14=46;
// Un estimado del gradiente de la función suavizada con 20 evaluaciones.
function esti(p,s,k,ini){let g=[0,0];const f0=k===1?rug(...p):0,n=k===2?NS/2:NS;for(let i=0;i<n;i++){const z=[ZN[(2*(ini+i))%2400],ZN[(2*(ini+i)+1)%2400]],a=rug(p[0]+s*z[0],p[1]+s*z[1]),v=k===2?(a-rug(p[0]-s*z[0],p[1]-s*z[1]))/2:a-f0;g[0]+=v*z[0]/s/n;g[1]+=v*z[1]/s/n}return g}
const memoE=memo(),gsuave=(p,s)=>{const a=Math.exp(-25*s*s);return [.84*p[0]+2*a*Math.sin(5*p[0])*Math.cos(5*p[1]),1.05*p[1]+2*a*Math.cos(5*p[0])*Math.sin(5*p[1])]};
const andaE=(s,k)=>memoE(s.toFixed(2)+k,()=>{const v=[P0];for(let t=0;t<VT14;t++){const p=v[t],g=k<0?grug(...p):esti(p,s,k,t*NS),L=Math.hypot(...g),c=Math.min(1,2.4/Math.max(L,1e-9));v.push([entre(p[0]-.11*c*g[0],-2.2,2.2),entre(p[1]-.11*c*g[1],-1.95,1.95)])}return v});
const errE=(s,k)=>memoE('e'+s.toFixed(2)+k,()=>{const T=gsuave(P0,s);return Math.sqrt(media(veces(100,i=>{const g=esti(P0,s,k,i*7);return (g[0]-T[0])**2+(g[1]-T[1])**2})))});
const nube=escena({
 tam:[720,396],
 controles:[barra('s','Ancho de la nube σ',.04,.8,.02,'Z'),elige('k','Estimador',ESTI,'Y'),barra('t','Vuelta',0,VT14,1,'N',v=>cifra(v,0))],
 inicio:{s:.36,k:[0,1,0],t:0,g:0,c:0,e:0},libre:{g:0,c:1,e:1},ajuste:{s:.1,k:[0,0,1],t:VT14},
 pasos:[{ms:2600,parejo:true,a:{g:1}},{ms:1600,a:{c:1}},{ms:4200,parejo:true,a:{t:VT14}},{ms:1500,a:{e:1}},{ms:2600,a:{k:()=>[0,0,1]}}],
 dibuja({s,k,t,g,c,e}){
  const K=cual(k),R=relieve('rugoso',rug,{x:[-2.2,2.2],y:[-1.95,1.95],en:[16,16,404,358],n:96}),nv=veces(12,i=>.1+i*.3);let q=terreno(R,nv,{o:.55})+R.marco();
  const u=t,f=Math.floor(u+1e-6),v=andaE(s,K),z=u-f,pos=f<VT14?[mezcla(v[f][0],v[f+1][0],z),mezcla(v[f][1],v[f+1][1],z)]:v[VT14];
  // Bajar con la pendiente propia: se atora en el primer hoyo.
  const w=andaE(.36,-1),j=Math.max(1,Math.floor(g*30));q+=op(g>0?1-.45*c:0,R.curva(w.slice(0,j+1),C.lamina,5)+R.curva(w.slice(0,j+1),C.Q,3)+R.punto(...w[j],C.Q,6.5));
  q+=op(c,R.curva([...v.slice(0,f+1),pos],C.lamina,5.6)+R.curva([...v.slice(0,f+1),pos],C.Y,3.4)+veces(K===2?10:20,i=>{const a=[ZN[(2*(f*NS+i))%2400],ZN[(2*(f*NS+i)+1)%2400]],P=x=>punto(entre(R.X(pos[0]+x*s*a[0]),18,418),entre(R.Y(pos[1]+x*s*a[1]),18,372),3.4,C.Z,C.lamina,1);return K===2?raya([entre(R.X(pos[0]+s*a[0]),18,418),entre(R.Y(pos[1]+s*a[1]),18,372)],[entre(R.X(pos[0]-s*a[0]),18,418),entre(R.Y(pos[1]-s*a[1]),18,372)],C.Z,.8,'2 3')+P(1)+P(-1):P(1)}).join('')+R.punto(...pos,C.Y,8));
  q+=R.punto(...P0,C.P,6)+R.punto(0,0,C.S,8);
  const x0=446,val=rug(...pos);q+=op(c,texto(x0,44,'altura en el centro',C.grafito,16,'start')+fuerte(700,44,fija(val),val<.12?C.St:C.Yt,19,'end')+texto(x0,72,'vuelta '+f+' de '+VT14,C.grafito,16,'start'));
  const es=[0,1,2].map(i=>errE(s,i)),mx=Math.max(...es);
  q+=op(.08+.92*e,texto(x0,132,'error de un estimado',C.grafito,16,'start')+texto(x0,154,'con 20 evaluaciones',C.grafito,16,'start')+es.map((a,i)=>{const y=182+i*54;return texto(x0,y,ESTI[i],i===K?C.Yt:C.grafito,16,'start')+fuerte(700,y,fija(a),i===K?C.Yt:C.grafito,16.5,'end')+rect(x0,y+8,254,14,C.niebla,'none',0,3)+rect(x0,y+8,Math.max(4,254*a/mx),14,i===K?C.Y:C.N,'none',0,3)}).join(''));
  q+=op(g,linea([[x0,356],[x0+28,356]],C.Q,3.4)+texto(x0+38,362,'con la pendiente',C.Qt,15.5,'start'))+op(c,linea([[x0,380],[x0+28,380]],C.Y,3.4)+texto(x0+38,386,'con la nube, sin pendiente',C.Yt,15.5,'start'));
  return [lamina(q,720,396,'Un terreno lleno de hoyos y una nube de puntos que baja hasta el fondo')];
 },
 lee({s,k}){const v=andaE(s,cual(k)),z=rug(...v.at(-1));return z<.12?'La nube llegó al fondo sin conocer ninguna pendiente.':s<.2?`Terminó a una altura de <b class="tQ">${fija(z)}</b>. Una nube tan chica ve los hoyos y se atora.`:`Terminó a una altura de <b class="tQ">${fija(z)}</b>.`},
 meta:({s,k,t})=>t>=VT14-1&&rug(...andaE(s,cual(k)).at(-1))<.12
});

// ---------- 14.4 Una carrera con ruido ----------
const GE=.5772156649,MU=[1.1,.5,0,-.9],UG14=(()=>{const r=dado(64);return veces(600,()=>veces(4,()=>r()))})(),NG14=normales(2400,65),HG=['X','Z','P','R'],RUI=['Gumbel','Normal'],gu=u=>-Math.log(-Math.log(entre(u,1e-9,1-1e-9)))-GE,dGu=z=>Math.exp(-(z+GE)-Math.exp(-(z+GE)));
const blando=u=>{const m=Math.max(...u),w=u.map(x=>Math.exp(x-m)),s=suma(w);return w.map(x=>x/s)},memoG=memo();
const corre=(i,s,k)=>MU.map((m,j)=>m+s*(k?1.2825*NG14[(4*i+j)%2400]:gu(UG14[i][j]))),gano=(s,k)=>memoG(s.toFixed(2)+k,()=>veces(600,i=>cual(corre(i,s,k))));
const carrera=escena({
 tam:[720,396],
 controles:[barra('s','Ruido σ',.05,2.5,.05,'Z'),barra('n','Carreras',1,600,1,'N',v=>cifra(v,0)),elige('k','Tipo de ruido',RUI,'Z')],
 inicio:{s:1,n:1,k:[1,0],a:0,b:0,v:0},libre:{a:1,b:1,v:1},ajuste:{s:1,n:600,k:[1,0]},
 pasos:[{ms:1900,a:{a:1}},{ms:3000,parejo:true,a:{n:u=>Math.floor(1+11*u)}},{ms:3200,a:{n:u=>Math.floor(12+588*u*u),b:1},ventana:{b:[0,.2]}},{ms:1500,a:{v:1}},{ms:1800,a:{k:()=>[0,1]}}],
 dibuja({s,n,k,a,b,v}){
  const K=cual(k),N=Math.max(1,Math.floor(n)),X=z=>146+(z+3)*41,u=corre(N-1,s,K),W=cual(u),y=j=>72+j*78;let q=texto(250,28,'calificación más ruido',C.grafito,16);
  for(let z=-3;z<=5;z++)q+=linea([[X(z),44],[X(z),350]],C.linea,1)+texto(X(z),370,cifra(z),C.suave,14.5);
  MU.forEach((m,j)=>{const T=HG[j],Y=y(j)+22,on=a>.5&&W===j,d=z=>K?fiN(z/1.2825)/1.2825:dGu(z),ps=veces(81,i=>{const z=-3.4+9.4*i/80;return [z,d(z)]}).filter(([z])=>X(m+s*z)>104&&X(m+s*z)<478);
   q+=linea([[104,Y],[478,Y]],C.raya,1.3)+op(.95,linea([...ps.map(([z,w])=>[X(m+s*z),Y-92*Math.min(1,w/Math.max(s,.35)*.95)]),[X(m+s*ps.at(-1)[0]),Y],[X(m+s*ps[0][0]),Y]],C[T],1.4,C[T+'s']))+raya([X(m),Y],[X(m),Y+12],C[T],2.4,'');
   q+=texto(28,Y-14,'opción '+(j+1),C[T+'t'],16,'start')+texto(28,Y+7,fija(m,1),C.grafito,15,'start')+op(a,(()=>{const x=entre(X(mezcla(m,u[j],a)),106,476);return (on?punto(x,Y-9,15,C.Ss,C.S,2.4):'')+punto(x,Y-9,8.5,C[T],C.lamina,2)})())});
  // Quién gana, y cuántas veces.
  const c=[0,0,0,0];gano(s,K).slice(0,N).forEach(j=>c[j]++);const pi=blando(MU.map(m=>m/s)),x0=510;
  q+=op(a,texto(x0,44,N===1?'gana la opción '+(W+1):'en '+N+' carreras gana',C.grafito,16,'start'));
  q+=op(.12+.88*Math.max(b,n>1.5?1:0),c.map((z,j)=>{const Y=y(j)-4,f=z/N;return rect(x0,Y,190,24,C.niebla,'none',0,4)+rect(x0,Y,190*f,24,C[HG[j]],'none',0,4)+fuerte(x0+186,Y-6,cifra(100*f,1)+'%',C[HG[j]+'t'],15,'end')+op(b,linea([[x0+190*pi[j],Y-4],[x0+190*pi[j],Y+28]],C.tinta,3.4))}).join(''));
  q+=op(b,linea([[x0+2,372],[x0+2,388]],C.tinta,3.4)+texto(x0+14,386,'softargmax',C.tinta,15.5,'start'));
  const dif=Math.max(...c.map((z,j)=>Math.abs(z/N-pi[j])));q+=op(v,texto(290,392,K?'con ruido normal se parecen, pero no son iguales':'las proporciones son las del softargmax',K?C.Qt:C.St,16));
  return [lamina(q,720,396,'Cuatro opciones con su calificación más ruido y la frecuencia con la que gana cada una')];
 },
 lee({s,k}){const p=blando(MU.map(m=>m/s));return `El softargmax con temperatura ${fija(s)} le da <b class="tX">${cifra(100*p[0],0)}%</b> a la primera opción.${cual(k)?' Con ruido normal la proporción es parecida, pero no hay fórmula.':''}`},
 meta:({s,k})=>k[0]>.5&&Math.abs(blando(MU.map(m=>m/s))[0]-.9)<.025
});

// ---------- 14.5 Un ganador a medias ----------
const TX=196,TY=218,TL=172,V3=[[TX,TY-TL],[TX-TL*Math.sqrt(3)/2,TY+TL/2],[TX+TL*Math.sqrt(3)/2,TY+TL/2]],pon3=v=>[suma(v.map((p,i)=>p*V3[i][0])),suma(v.map((p,i)=>p*V3[i][1]))],M3=[.7,.2,-.3],PI3=blando(M3),A3=[1.8,-.4,.9],G3=A3.map(a=>a*a),EX3=PI3[0]*(G3[0]-pto(PI3,G3)),US3=(()=>{const r=dado(912);return veces(1400,()=>veces(3,()=>gu(r())))})();
const suave3=(i,t)=>blando(M3.map((m,j)=>(m+US3[i][j])/t));
// Derivada con la trayectoria respecto a la primera calificación, para g(t) = ⟨a, t⟩².
const der3=(i,t)=>{const p=suave3(i,t),z=pto(A3,p);return 2*z*p[0]*(A3[0]-z)/t},memo3=memo(),resu=t=>memo3(t.toFixed(3),()=>{const v=veces(1400,i=>der3(i,t)),m=media(v);return {s:Math.abs(m-EX3),d:Math.sqrt(media(v.map(x=>(x-m)**2))),m}});
const relajada=escena({
 tam:[720,396],
 controles:[barra('t','Temperatura τ',.05,3,.05,'R')],
 inicio:{t:.05,n:4,c:0,e:0,h:1},libre:{c:1,e:1,h:0,n:220},ajuste:{t:1},
 pasos:[{ms:2600,parejo:true,a:{n:220}},{ms:2200,a:{t:.8,h:0}},{ms:2400,a:{t:2.6}},{ms:2600,a:{t:.25,c:1}},{ms:1600,a:{e:1}}],
 dibuja({t,n,c,e,h}){
  const N=Math.floor(n),T=h>.5?.02:Math.max(t,.05);let q=linea([...V3,V3[0]],C.grafito,2.4,C.lamina)+['opción 1','opción 2','opción 3'].map((z,j)=>texto(V3[j][0]+(j===1?14:j===2?-14:0),V3[j][1]+(j?26:-14),z,C[['Xt','Zt','Pt'][j]],16)).join('');
  const cu=[0,0,0];for(let i=0;i<N;i++){const p=suave3(i,T),w=cual(M3.map((m,j)=>m+US3[i][j]));cu[w]++;const [x,y]=pon3(p),jx=h*(((i*37)%19)/18-.5)*34,jy=h*(((i*53)%23)/22-.5)*26;q+=punto(x+jx,y+jy,3.8,C[['X','Z','P'][w]],C.lamina,.8,'opacity=".8"')}
  q+=op(h,V3.map((v,j)=>rotulo(v[0]+(j===1?52:j===2?-52:0),v[1]+(j?-8:52),cifra(100*cu[j]/Math.max(1,N),0)+'%',C[['Xt','Zt','Pt'][j]],16)).join(''))+punto(...pon3(PI3),7,C.S,C.lamina,2.4)+rotulo(pon3(PI3)[0]+12,pon3(PI3)[1]+5,'softargmax',C.St,14.5,'start');
  q+=texto(TX,364,h>.5?'muestras duras: solo hay tres respuestas':'muestras suaves, cada una es un reparto',C.grafito,16);
  // Cuánto se equivoca la derivada: por sesgo o por ruido.
  const g=plano({x:[Math.log10(.05),Math.log10(3)],y:[0,3.4],en:[448,50,246,214],xs:[Math.log10(.1),Math.log10(.3),0,Math.log10(3)],ys:[0,1,2,3],fx:z=>cifra(10**z,1)}),pts=memo3('curvas',()=>veces(25,i=>{const l=Math.log10(.05)+i/24*(Math.log10(3)-Math.log10(.05)),r=resu(10**l);return [l,r.s,r.d]})),R=resu(T);
  q+=op(.08+.92*e,g.arte+mat(571,308,'τ',{t:20,color:C.Rt})+g.quebrada(pts.map(p=>[p[0],p[2]]),C.Q,3.2)+g.quebrada(pts.map(p=>[p[0],p[1]]),C.T,3.6)+raya([g.X(Math.log10(Math.max(T,.05))),g.u],[g.X(Math.log10(Math.max(T,.05))),g.b],C.R,2,'5 5')+texto(571,30,'error de la derivada',C.grafito,16)+rotulo(g.X(Math.log10(.11)),g.Y(3)+4,'ruido',C.Qt,15.5,'start')+rotulo(g.r-4,g.Y(pts[22][1])-12,'sesgo',C.Tt,15.5,'end'));
  q+=op(e,texto(448,340,'sesgo',C.Tt,16,'start')+fuerte(562,340,fija(R.s),C.Tt,18,'end')+texto(590,340,'ruido',C.Qt,16,'start')+fuerte(694,340,fija(R.d),C.Qt,18,'end')+texto(571,372,'derivada verdadera '+fija(EX3),C.St,16));
  return [lamina(q,720,396,'Muestras suaves de una distribución sobre tres opciones y el error de la derivada según la temperatura')];
 },
 lee({t}){const r=resu(t);return `Con τ = ${fija(t)} la derivada sale en promedio <b class="tT">${fija(r.m)}</b>, en lugar de ${fija(EX3)}. Cada muestra se desvía más o menos <b class="tQ">${fija(r.d)}</b>.`},
 meta:({t})=>{const r=resu(t);return r.s<.06&&r.d<1}
});

return {borrosa,dosmundos,nube,carrera,relajada};
})();
CURSO.m_curso_js.enciende(m_escenas_14_suavizar_integrando_js);
})();
