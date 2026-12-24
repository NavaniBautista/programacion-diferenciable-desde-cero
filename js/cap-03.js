'use strict';
(()=>{
const m_escenas_03_probabilidad_js=(()=>{
// Capítulo 3. Aprender con probabilidades: verosimilitud, distribuciones como salida, familia exponencial y entropía.
const {C,n2,lamina,texto,fuerte,mat,rotulo,rect,punto,linea,raya,trazo,op,fase,entre,mezcla,cifra,fija,barra,elige,veces,uno,cual,valor,flecha,normales}=CURSO.m_dibujo_js;
const {plano,barras}=CURSO.m_planos_js;
const {escena}=CURSO.m_guion_js;
const suma=v=>v.reduce((a,b)=>a+b,0),media=v=>suma(v)/v.length,normal=(y,m,s)=>Math.exp(-.5*((y-m)/s)**2)/(s*Math.sqrt(2*Math.PI));
const cuna=(x,y,color=C.S,h=15)=>linea([[x,y],[x-10,y+h],[x+10,y+h]],color,1.6,color);

// ---------- 3.1 La distribución que mejor explica los datos ----------
const D9=[1.7,2.3,2.9,3.1,3.6,4,4.4,5.2,5.9],MU=4,SI=1.2,MU9=media(D9),SI9=Math.sqrt(media(D9.map(y=>(y-MU9)**2)));
const TODOS=[...D9,...normales(391,12).map(z=>MU+SI*z)],est=new Map(),deN=N=>{if(!est.has(N)){const v=TODOS.slice(0,N),m=media(v);est.set(N,[m,Math.sqrt(media(v.map(y=>(y-m)**2)))])}return est.get(N)};
const cuantosN=n=>Math.round(9*(400/9)**n),nll=(m,s)=>.5*Math.log(2*Math.PI)+Math.log(s)+.5*((SI9**2+(MU9-m)**2)/s**2);
const verosimil=escena({
 tam:[720,372],
 controles:[barra('m','Media μ',0,7,.05,'P'),barra('s','Desviación σ',.4,3,.05,'P')],
 inicio:{m:1.3,s:.8,b:0,r:0,n:0},libre:{b:1,r:1,n:0},ajuste:{m:2,s:1},
 pasos:[{ms:1300,a:{b:1}},{ms:1100,a:{r:1}},{ms:2200,a:{m:MU9}},{ms:1600,a:{s:SI9}},{ms:3600,parejo:true,a:{n:1,m:t=>deN(cuantosN(t))[0],s:t=>deN(cuantosN(t))[1]}}],
 dibuja({m,s,b,r,n}){
  const p=plano({x:[-1,8.6],y:[0,.56],en:[42,34,376,268],xs:[0,2,4,6,8],ys:[0,.2,.4],nx:'y'}),N=cuantosN(n);let g=p.arte;
  g+=p.sombra(y=>normal(y,m,s),C.Zs)+(n>0?op(n,p.curva(y=>normal(y,MU,SI),C.S,2.6,{guion:'8 6'})):'')+p.curva(y=>normal(y,m,s),C.Z,3.2);
  if(n>0)g+=op(.75*Math.min(1,n*6),linea([[0,0],[0,0]],C.S)+TODOS.slice(9,N).map((y,i)=>raya([p.X(y),p.b-1],[p.X(y),p.b-9-(i%5)*2],C.S,1.1,'')).join(''));
  for(const y of D9){const h=normal(y,m,s)*b;g+=op(1-n,linea([[p.X(y),p.b],[p.X(y),p.Y(entre(h,0,.56))]],C.Z,3)+punto(p.X(y),p.Y(entre(h,0,.56)),4.4,C.Z))+punto(p.X(y),p.b,6.4,C.S,C.lamina,2)}
  g+=mat(p.X(entre(m,-.4,7.4)),24,'p_λ',{t:21,color:C.Zt})+(n>0?op(n,rotulo(410,88,'la verdadera',C.St,16,'end')+rotulo(410,64,N+' datos',C.St,18,'end')):'');
  // A la derecha, el error como función de la media.
  const q=plano({x:[0,7],y:[1.2,7.2],en:[474,64,230,206],xs:[0,2,4,6],ys:[2,4,6],nx:'μ'}),v=nll(m,s);
  g+=op((1-n)*(.12+.88*r),q.arte+fuerte(589,30,'menos el logaritmo,',C.grafito,16)+fuerte(589,50,'en promedio',C.grafito,16)+q.curva(x=>nll(x,s),C.Q,3)+q.baja(MU9,nll(MU9,s),C.S)+(v<7.2?q.punto(m,v,C.P,8):'')+fuerte(589,346,fija(v),C.Qt,21));
  return [lamina(g,720,372,'Nueve datos, una campana que los explica y el error que mide qué tan mal los explica')];
 },
 lee({m,s}){return `El error promedio es <b class="tQ">${fija(nll(m,s),3)}</b>. La media de los datos es <b class="tS">${fija(MU9)}</b> y su desviación, <b class="tS">${fija(SI9)}</b>.`},
 meta:({m,s,n})=>n<.01&&nll(m,s)-nll(MU9,SI9)<.003
});

// ---------- 3.2 Contestar una distribución ----------
const logi=x=>1/(1+Math.exp(-x)),sof=v=>{const m=Math.max(...v),e=v.map(x=>Math.exp(x-m)),z=suma(e);return e.map(x=>x/z)},lfac=k=>{let s=0;for(let i=2;i<=k;i++)s+=Math.log(i);return s},pois=(k,l)=>Math.exp(k*Math.log(l)-l-lfac(k));
const CASOS=[
 {n:'Bernoulli',enlace:'{logistic}(θ)',y:[-.05,1.1],ys:[0,.5,1],m:t=>logi(t),dato:'1',L:t=>Math.log(1+Math.exp(t))-t,top:3.4,ly:[0,1,2,3],pide:'y = 1'},
 {n:'Categórica',enlace:'{softargmax}(θ,1,0)',y:[-.05,1.1],ys:[0,.5,1],m:t=>sof([t,1,0])[0],dato:'1',L:t=>-Math.log(sof([t,1,0])[0]),top:4.8,ly:[0,2,4],pide:'y = 1'},
 {n:'Normal',enlace:'θ',y:[-3.2,3.2],ys:[-2,0,2],m:t=>t,L:t=>.5*(1-t)**2,top:8.4,ly:[0,4,8],pide:'y = 1'},
 {n:'Poisson',enlace:'{exp}(θ)',y:[-1,21],ys:[0,10,20],m:t=>Math.exp(t),L:t=>Math.exp(t)-4*t+lfac(4),top:16,ly:[0,5,10,15],pide:'y = 4'}];
const salidas=escena({
 tam:[720,408],
 controles:[elige('c','Salida',CASOS.map(c=>c.n),'Z'),barra('t','Lo que contesta la red, θ',-3,3,.05,'X')],
 inicio:{c:uno(0,4),t:-2.6,l:0},libre:{l:1},ajuste:{c:uno(3,4),t:.5},
 pasos:[{ms:1900,a:{t:1.7}},{ms:2100,a:{c:()=>uno(1,4),t:u=>-1.6+4.1*u}},{ms:1900,a:{c:()=>uno(2,4),t:u=>-2+3.6*u}},{ms:2100,a:{c:()=>uno(3,4),t:u=>.2+2.1*u}},{ms:2400,a:{t:1.4,l:1},ventana:{l:[0,.3],t:[.3,1]}}],
 dibuja({c,t,l}){
  const k=cual(c),z=CASOS[k],p=plano({x:[-3,3],y:z.y,en:[52,40,262,136],xs:[-2,0,2],ys:z.ys,cruz:true}),q=plano({x:[-3,3],y:[0,z.top],en:[52,236,262,130],xs:[-2,0,2],ys:z.ly,nx:'θ'}),mu=z.m(t);let s='';
  s+=mat(183,24,z.enlace,{t:20,color:C.Rt})+p.arte;
  if(k===1){const col=[C.Z,C.T,C.N];s+=[2,1,0].map(i=>p.curva(x=>sof([x,1,0])[i],col[i],i?2:3.2)).join('')}else s+=p.curva(z.m,C.Z,3.2);
  s+=p.punto(t,mu,C.X,8);
  s+=op(.12+.88*l,q.arte+fuerte(183,218,'error si salió '+z.pide,C.Qt,16)+q.curva(z.L,C.Q,3)+(l>0&&z.L(t)<z.top?op(l,q.punto(t,z.L(t),C.X,8)):''));
  s+=flecha(330,108,378,108,C.raya,2.2);
  const X=404,W=288,Y=62,H=252;s+=fuerte(X+W/2,30,z.n,C.Zt,20);
  if(k===0)s+=barras(X+30,Y,W-60,H,[1-mu,mu],{T:'Z',num:v=>fija(v),nombres:['0','1'],hueco:.42,t:18});
  if(k===1)s+=barras(X,Y,W,H,sof([t,1,0]),{T:'Z',color:i=>[C.Z,C.T,C.N][i],num:v=>fija(v),nombres:['1','2','3'],hueco:.36,t:18});
  if(k===2){const g=plano({x:[-5.5,5.5],y:[0,.44],en:[X,Y,W,H],xs:[-4,-2,0,2,4],ys:[]});s+=g.arte+g.sombra(y=>normal(y,t,1),C.Zs)+g.curva(y=>normal(y,t,1),C.Z,3.2)+g.baja(t,.4,C.X)+rotulo(g.X(entre(t,-4,4)),g.Y(.415),'μ = '+fija(t),C.Xt,17)}
  if(k===3){const v=veces(25,i=>pois(i,mu));s+=barras(X,Y,W,H,v,{T:'Z',tope:Math.max(.24,Math.max(...v)*1.08),num:null,hueco:.22})+[0,5,10,15,20].map(i=>texto(X+W/25*(i+.5),Y+H+20,String(i),C.suave,15)).join('')+fuerte(X+W,Y+12,'λ = '+fija(mu),C.Xt,17,'end')}
  // El dato que se observó, en verde.
  const dx=[X+30+(W-60)*.75,X+W/6,404+(1+5.5)/11*288,X+W/25*4.5][k];s+=op(l,punto(dx,Y+H,8,C.S,C.lamina,2.4)+rotulo(dx,Y+H+46,'lo que salió',C.St,16));
  return [lamina(s,720,408,'Una función convierte el número que da la red en los parámetros de una distribución')];
 },
 lee({c,t}){const k=cual(c),z=CASOS[k],m=z.m(t),y=k===3?4:1;return `${k===3?'La media':k===2?'La media':'La probabilidad de 1'} es <b class="tZ">${fija(m)}</b>. Si salió <b class="tS">${y}</b>, el error es <b class="tQ">${fija(z.L(t))}</b> y su derivada, ${fija(m)} − ${y} = <b class="tY">${fija(m-y)}</b>.`},
 meta:({c,t})=>cual(c)===3&&Math.abs(Math.exp(t)-4)<.12
});

// ---------- 3.3 Una sola fórmula ----------
const H7=[.12,.24,.26,.16,.08,.05,.09],pesos=t=>H7.map((h,y)=>h*Math.exp(t*y)),AT=t=>Math.log(suma(pesos(t))),p7=t=>{const w=pesos(t),z=suma(w);return w.map(x=>x/z)},m7=t=>suma(p7(t).map((p,y)=>p*y)),v7=t=>{const m=m7(t);return suma(p7(t).map((p,y)=>p*(y-m)**2))};
const inclina=escena({
 tam:[720,384],
 controles:[barra('t','Parámetro θ',-1.5,1.5,.02,'P')],
 inicio:{t:0,b:.02,z:1,r:0,g:0,v:0},libre:{b:1,z:1,r:1,g:1,v:1},ajuste:{t:-.5},
 pasos:[{ms:1200,a:{b:1}},{ms:1900,a:{z:u=>u<.001?1:0,t:.35}},{ms:1500,a:{z:1,r:1}},{ms:2600,a:{g:1,t:-.7},ventana:{g:[0,.25],t:[.25,1]}},{ms:2400,a:{v:1,t:.62},ventana:{v:[0,.25],t:[.25,1]}}],
 dibuja({t,b,z,r,g,v}){
  const w=pesos(t),A=suma(w),h=w.map(x=>x*b/mezcla(1,A,z)),X=34,W=352,a=W/7,m=m7(t),S=Math.sqrt(v7(t)),x=y=>X+a*(y+.5);let s='';
  s+=mat(210,28,z<.5?'h(y)·e^{θy}':"p_θ(y)",{t:22,color:C.Zt})+barras(X,56,W,236,h,{T:'Z',tope:.76,num:q=>fija(q),hueco:.24,t:15});
  s+=H7.map((_,y)=>texto(x(y),314,String(y),C.grafito,16)).join('')+mat(20,314,'y',{t:19,color:C.grafito});
  s+=op(b*z,cuna(x(m),322,C.S))+op(v,raya([x(entre(m-S,-.4,6.4)),356],[x(entre(m+S,-.4,6.4)),356],C.R,3.4,'')+linea([[x(entre(m-S,-.4,6.4)),350],[x(entre(m-S,-.4,6.4)),362]],C.R,3)+linea([[x(entre(m+S,-.4,6.4)),350],[x(entre(m+S,-.4,6.4)),362]],C.R,3));
  const q=plano({x:[-1.5,1.5],y:[-2.2,6.8],en:[458,46,242,250],xs:[-1,0,1],ys:[-2,0,2,4,6],cruz:true}),k=AT(t);
  s+=op(.12+.88*r,q.arte+mat(579,28,'A(θ)',{t:22,color:C.Pt})+q.curva(AT,C.P,3.2))+op(r,op(g,q.recta(m,k-m*t,C.T,3,{de:Math.max(-1.5,t-.8),a:Math.min(1.5,t+.8)}))+q.punto(t,k,C.P,8)
   +op(g,texto(458,338,'pendiente = media',C.Tt,17,'start')+fuerte(700,338,fija(m),C.St,20,'end'))+op(v,texto(458,368,'curvatura = varianza',C.Rt,17,'start')+fuerte(700,368,fija(S*S),C.Rt,20,'end')));
  return [lamina(s,720,384,'Siete barras que se inclinan con un parámetro, y la función que las normaliza')];
 },
 lee({t}){return `A(θ) = <b class="tP">${fija(AT(t))}</b>. Su pendiente, <b class="tS">${fija(m7(t))}</b>, es la media de las barras. Su curvatura, <b class="tR">${fija(v7(t))}</b>, es la varianza.`},
 meta:({t})=>Math.abs(m7(t)-4)<.05
});

// ---------- 3.4 La que supone menos ----------
const Q2=[5,-1,-4,-4,-1,5],Q3=[-5,7,4,-4,-7,5],A0=-.4,B0=.3;
const dado6=(a,b,M=4.5)=>{ // la exponencial con media M después de agregarle dos deformaciones
 let th=0;const f=h=>sof(veces(6,i=>h*(i+1)+.17*(a-A0)*Q2[i]+.13*(b-B0)*Q3[i]));
 for(let i=0;i<60;i++){const p=f(th),m=suma(p.map((x,j)=>x*(j+1))),v=suma(p.map((x,j)=>x*(j+1-m)**2));th+=entre((M-m)/v,-1,1);if(Math.abs(M-m)<1e-11)break}
 return f(th)};
const entro=p=>-suma(p.map(x=>x>0?x*Math.log(x):0)),HM=entro(dado6(A0,B0));
const incierta=escena({
 tam:[720,392],
 controles:[barra('a','Deformar por las orillas',-1,1,.1,'Z'),barra('b','Deformar en zigzag',-1,1,.1,'Z')],
 inicio:{a:1,b:1,h:0,l:0,M:4.5,e:0},libre:{h:1,l:1,M:4.5,e:0},ajuste:{a:.6,b:-.5},
 pasos:[{ms:3200,parejo:true,a:{a:t=>A0+1.4*Math.cos(t*4.6)*(1-.25*t),b:t=>B0+.7*Math.cos(1.3+t*5.2)}},{ms:1100,a:{h:1}},{ms:2000,a:{a:A0,b:B0}},{ms:1200,a:{l:1}},{ms:2600,a:{e:u=>1,M:u=>3.5+u}}],
 dibuja({a,b,h,l,M,e}){
  const p=dado6(entre(a,-1.9,1),entre(b,-1,1.2),M),X=30,W=350,s0=W/6,x=y=>X+s0*(y-.5),H=entro(p);let s='';
  s+=fuerte(X+W/2,26,'un dado cargado',C.Zt,18)+barras(X,48,W,222,p,{T:'Z',tope:.72,num:q=>fija(q),hueco:.28,t:16})+veces(6,i=>texto(x(i+1),292,String(i+1),C.grafito,17)).join('');
  s+=cuna(x(M),300,e>.5?C.Z:C.S)+(e>.5?raya([x(4.5),272],[x(4.5),322],C.S,3,'')+(4.5-M>.04?flecha(x(M)+13,309,x(4.5)-3,309,C.Y,3.4):'')+rotulo(x(4.5),344,'media de los datos',C.St,16):rotulo(x(M),338,'media 4.5',C.St,17));
  // La entropía, en un termómetro que llega hasta el máximo posible con esa media.
  s+=op(h,rect(X,366,W,13,C.niebla,'none',0,7)+rect(X,366,W*entre(H/Math.log(6)),13,C.R,'none',0,7)+linea([[X+W*HM/Math.log(6),360],[X+W*HM/Math.log(6),385]],C.tinta,2))+op(h,texto(X+W+14,379,'entropía',C.Rt,16,'start')+fuerte(X+W+132,379,fija(H,3),C.Rt,18,'end'));
  const g=plano({x:[.5,6.5],y:[-6,0],en:[462,56,238,230],xs:[1,2,3,4,5,6],ys:[-6,-4,-2,0]}),L=p.map(q=>Math.log(q));
  s+=op(.12+.88*l,g.arte+mat(581,34,'{log }p(y)',{t:20,color:C.Zt})+'')+op(l,g.quebrada(L.map((v,i)=>[i+1,v]),C.Z,2.6)+L.map((v,i)=>v>-6?g.punto(i+1,v,C.Z,6):'').join(''));
  return [lamina(s,720,392,'Seis barras con la misma media, su entropía y el logaritmo de sus probabilidades')];
 },
 lee({a,b}){const H=entro(dado6(a,b));return `La media sigue en <b class="tS">4.5</b>. La entropía es <b class="tR">${fija(H,3)}</b> y la mayor posible es ${fija(HM,3)}.`},
 meta:({a,b,e})=>e<.5&&HM-entro(dado6(a,b))<.0015
});

return {verosimil,salidas,inclina,incierta};
})();
CURSO.m_curso_js.enciende(m_escenas_03_probabilidad_js);
})();
