'use strict';
(()=>{
const m_escenas_05_control_js=(()=>{
// Capítulo 5. Comparaciones, condiciones y ciclos con derivada útil.
const {C,n2,lamina,texto,fuerte,mat,rotulo,rect,punto,linea,raya,trazo,op,fase,entre,mezcla,cifra,fija,barra,elige,veces,uno,cual,valor,flecha,nodo,normales,caja,cable,marco,no,pulso,suave,separa}=CURSO.m_dibujo_js;
const {plano,barras,relieve,tinte,programa}=CURSO.m_planos_js;
const {escena}=CURSO.m_guion_js;
const suma=v=>v.reduce((a,b)=>a+b,0),logi=x=>1/(1+Math.exp(-x)),sof=(v,g=1)=>{const m=Math.max(...v),e=v.map(x=>Math.exp((x-m)/g)),z=suma(e);return e.map(x=>x/z)};
// Distribución acumulada de la normal estándar, con error menor que 2e-7.
const Fi=x=>{const z=Math.abs(x)/Math.SQRT2,t=1/(1+.3275911*z),e=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-z*z);return x>=0?.5+.5*e:.5-.5*e},den=(x,s=1)=>Math.exp(-.5*(x/s)**2)/(s*Math.sqrt(2*Math.PI));

// ---------- 5.1 Comparar con ruido ----------
const NU=110,ZA=normales(NU,41),ZB=normales(NU,42);
const escalon=escena({
 tam:[720,392],
 controles:[barra('a','u<sub>1</sub>',0,5,.05,'X'),barra('s','Ruido σ',0,1.5,.05,'Z')],
 inicio:{a:.6,s:0,d:0,k:0},libre:{d:1,k:1},ajuste:{a:3,s:1},
 pasos:[{ms:2600,a:{a:3.4}},{ms:1700,a:{d:1,a:3.9}},{ms:1700,a:{s:1,a:3.1}},{ms:3000,a:{k:1,a:1.4},ventana:{k:[0,.25],a:[.25,1]}},{ms:2200,a:{s:.15,a:2.8}}],
 dibuja({a,s,d,k}){
  const B=2.5,p=plano({x:[-.6,5.6],y:[-.6,5.6],en:[34,40,300,300],xs:[],ys:[]}),q=plano({x:[-2.6,2.6],y:[-.08,1.14],en:[410,56,288,238],xs:[-2,-1,0,1,2],ys:[0,.5,1]}),dif=a-B,c=s/Math.SQRT2,v=s<.01?(dif>=0?1:0):Fi(dif/s);let g='';
  // Izquierda: la pareja (U1,U2) y la región donde la respuesta es sí.
  g+=linea([[p.X(-.6),p.b],[p.r,p.b],[p.r,p.Y(5.6)]],'none',0,C.Ss)+p.arte+linea([[p.X(-.6),p.Y(-.6)],[p.X(5.6),p.Y(5.6)]],C.S,2.2)+rotulo(p.X(5.32),p.Y(-.2),'sí',C.St,19)+rotulo(p.X(.55),p.Y(4.9),'no',C.Nt,20);
  g+=mat(184,364,'u_1',{t:20,color:C.Xt})+mat(24,196,'u_2',{t:20,color:C.Pt,ancla:'end'});
  if(s>.004)g+=op(Math.min(1,s*6),ZA.map((z,i)=>{const x=a+c*z,y=B+c*ZB[i],si=x>=y;return x>-.6&&x<5.6&&y>-.6&&y<5.6?punto(p.X(x),p.Y(y),3.4,si?C.S:C.N,'none',0,'opacity=".75"'):''}).join(''));
  g+=raya([p.X(a),p.Y(B)],[p.X(a),p.b],C.X)+raya([p.X(a),p.Y(B)],[p.l,p.Y(B)],C.P)+punto(p.X(a),p.Y(B),8,C.X,C.lamina,2.4);
  // Derecha: la respuesta según la diferencia.
  g+=q.arte+mat(554,34,s>.01||k>.5?'{gt}_σ(u_1,u_2)':'{gt}(u_1,u_2)',{t:21,color:C.Rt})+mat(554,340,'u_1 − u_2',{t:19,color:C.grafito});
  g+=op(1-.62*k,linea([[q.l,q.Y(0)],[q.X(0),q.Y(0)]],C.R,3)+linea([[q.X(0),q.Y(1)],[q.r,q.Y(1)]],C.R,3)+raya([q.X(0),q.Y(0)],[q.X(0),q.Y(1)],C.R,1.6));
  g+=op(k,q.curva(x=>s<.01?(x>=0?1:0):Fi(x/s),C.Z,3.4));
  const m=s<.01?0:den(dif/s)/s;if(d>0){const L=.62/Math.hypot(1,m*q.X(1)*0+m),x0=Math.max(dif-L,-2.6),x1=Math.min(dif+L,2.6);g+=op(d,linea([[q.X(x0),q.Y(entre(v+m*(x0-dif),-.08,1.14))],[q.X(x1),q.Y(entre(v+m*(x1-dif),-.08,1.14))]],C.T,4))}
  g+=q.punto(entre(dif,-2.6,2.6),v,s>.01?C.Z:C.R,8);
  g+=fuerte(mezcla(554,480,d),374,'respuesta '+fija(v),s>.01?C.Zt:C.Rt,18)+op(d,fuerte(634,374,'pendiente '+fija(m),C.Tt,18));
  return [lamina(g,720,392,'Una comparación con ruido: la parte de la nube que cae en la región del sí')];
 },
 lee({a,s}){const d=a-2.5,v=s<.01?(d>=0?1:0):Fi(d/s);return s<.01?`Sin ruido la respuesta es <b class="tR">${v}</b> y su derivada es 0.`:`La comparación suave vale <b class="tZ">${fija(v)}</b>. Es la probabilidad de que, con el ruido, u<sub>1</sub> siga siendo mayor que u<sub>2</sub> = 2.5.`},
 meta:({a,s})=>Math.abs(s-1)<.01&&Math.abs(Fi((a-2.5)/s)-.9)<.012
});

// ---------- 5.2 Iguales, más o menos ----------
const sech2=x=>{const c=2/(Math.exp(x)+Math.exp(-x));return c*c};
const iguales=escena({
 tam:[720,384],
 controles:[barra('d','Diferencia u<sub>1</sub> − u<sub>2</sub>',-3,3,.02,'X'),barra('s','Escala σ',.2,1.6,.05,'Z'),elige('n','Ruido',['Normal','Gumbel'],'Z')],
 inicio:{d:-1.6,s:1,n:[1,0],r:0,e:.9,k:0},libre:{r:1,e:.05,k:1},ajuste:{d:.6,s:1,n:[1,0]},
 pasos:[{ms:2400,a:{d:1}},{ms:1500,a:{r:1}},{ms:2200,a:{e:.05}},{ms:2600,a:{k:1,d:-.6},ventana:{k:[0,.3],d:[.3,1]}},{ms:1800,a:{n:()=>[0,1],s:.6}}],
 dibuja({d,s,n,r,e,k}){
  const G=n[1]>.5,f=t=>G?sech2((t-d)/(2*s))/(4*s):den(t-d,s),acum=t=>G?logi((t-d)/s):Fi((t-d)/s),nuc=t=>G?sech2(t/(2*s)):Math.exp(-.5*(t/s)**2),top=Math.max(.5,1.12*f(d));
  const p=plano({x:[-4,4],y:[0,top],en:[30,58,310,236],xs:[-2,0,2],ys:[]}),q=plano({x:[-3.2,3.2],y:[-.06,1.12],en:[402,58,296,236],xs:[-2,0,2],ys:[0,.5,1]});let g='';
  g+=p.arte+op(r,p.sombra(f,C.Zs)+p.curva(f,C.Z,3)+p.sombra(f,C.S,{de:-e,a:e,n:24})+rotulo(185,32,G?'':'','',16))+op(1-r,linea([[p.X(d),p.b],[p.X(d),p.Y(top*.9)]],C.X,4)+punto(p.X(d),p.Y(top*.9),6,C.X))+raya([p.X(0),p.u],[p.X(0),p.b],C.S,2);
  g+=mat(185,36,r>.5?'U_1 − U_2':'u_1 − u_2',{t:20,color:C.Zt});
  const area=acum(e)-acum(-e);g+=op(r,fuerte(185,348,'cae a menos de '+fija(e)+': '+fija(area,3),C.St,17)+texto(185,373,'dividido entre el ancho: '+fija(area/2/e,3),C.grafito,16));
  g+=q.arte+mat(550,36,k>.5?'{eq}_σ(u_1,u_2)':'{eq}(u_1,u_2)',{t:20,color:C.Rt})+op(1-.6*k,linea([[q.l,q.Y(0)],[q.r,q.Y(0)]],C.R,3)+punto(q.X(0),q.Y(0),5,C.lamina,C.R,2.4)+punto(q.X(0),q.Y(1),5.4,C.R))+op(k,q.curva(nuc,C.Z,3.4,{n:160}))+mat(550,348,'u_1 − u_2',{t:19,color:C.grafito});
  g+=q.punto(d,k>.5?nuc(d):Math.abs(d)<.01?1:0,k>.5?C.Z:C.R,8)+op(k,fuerte(550,375,fija(nuc(d)),C.Zt,18));
  return [lamina(g,720,384,'La densidad de la diferencia de dos números con ruido y la igualdad suave que sale de ahí')];
 },
 lee({d,s,n}){const v=n[1]>.5?sech2(d/(2*s)):Math.exp(-.5*(d/s)**2);return `La igualdad suave vale <b class="tZ">${fija(v)}</b>. Es 1 solo cuando los dos números coinciden, y baja poco a poco al separarse.`},
 meta:({d,s,n})=>n[0]>.5&&Math.abs(s-1)<.01&&Math.abs(Math.exp(-.5*d*d)-.5)<.015
});

// ---------- 5.3 Y, o, con números intermedios ----------
const NT=[(a,b)=>a*b,(a,b)=>Math.min(a,b),(a,b)=>Math.max(a+b-1,0)],NC=[(a,b)=>a+b-a*b,(a,b)=>Math.max(a,b),(a,b)=>Math.min(a+b,1)];
const compuertas=escena({
 tam:[720,388],
 controles:[barra('a','π',0,1,.01,'X'),barra('b',"π′",0,1,.01,'P'),elige('o','Operador',['y','o'],'R'),elige('t','Versión',['Producto','Extremos','Łukasiewicz'],'Z')],
 asas:[{nombre:'Los dos valores',tipo:'Z',donde:({a,b})=>[58+a*270,322-b*270],pon(_,x,y){return {a:entre((x-58)/270),b:entre((322-y)/270)}},tecla:({a,b},dx,dy)=>({a:entre(a+dx*.05),b:entre(b+dy*.05)})}],
 inicio:{a:0,b:0,o:[1,0],t:[1,0,0],k:0,r:0},libre:{k:1,r:1},ajuste:{a:.4,b:.8,o:[1,0],t:[1,0,0]},
 pasos:[{ms:3000,parejo:true,a:{a:u=>fase(u,.03,.2),b:u=>fase(u,.45,.62)}},{ms:1400,a:{k:1,a:.6,b:.75}},{ms:1500,a:{r:1}},{ms:1500,a:{o:()=>[0,1]}},{ms:3200,parejo:true,a:{o:()=>[1,0],t:u=>uno(u<.5?1:2,3)}}],
 dibuja({a,b,o,t,k,r}){
  const K=cual(t),O=o[1]>.5,f=(O?NC:NT)[K],v=f(a,b),X=58,Y=52,L=270,N=18,e=L/N;let s='';
  s+=mat(X+L/2,30,O?"π {o} π'":"π {y} π'",{t:21,color:C.Rt});
  if(k>.01)s+=op(k,veces(N*N,i=>{const x=i%N,y=Math.floor(i/N),z=f((x+.5)/N,(y+.5)/N);return rect(X+x*e,Y+L-(y+1)*e,e+.5,e+.5,tinte(C.lamina,C.R,z*.92),'none',0,0)}).join(''));
  s+=rect(X,Y,L,L,'none',C.raya,1.6);
  // La tabla de verdad, en las esquinas.
  for(const [x,y] of [[0,0],[1,0],[0,1],[1,1]]){const z=O?(x||y?1:0):(x&&y?1:0),act=k<.5&&Math.hypot(a-x,b-y)<.15;s+=punto(X+x*L,Y+L-y*L,act?17:14,z?C.R:C.caja,C.R,act?3.4:2)+fuerte(X+x*L,Y+L-y*L+6,String(z),z?C.sobre:C.Rt,16)}
  s+=mat(X+L/2,Y+L+44,'π',{t:21,color:C.Xt})+mat(X-30,Y+L/2+6,"π'",{t:21,color:C.Pt})+(k>.01||a%1||b%1?punto(X+a*L,Y+L-b*L,9,C.Z,C.lamina,2.6):'');
  // Áreas: dos sucesos independientes en un cuadrado de lado 1.
  const A=422,B=52,M=250;
  if(K===0)s+=op(.1+.9*r,rect(A,B,M,M,C.niebla,C.raya,1.6)+(O?linea([[A,B],[A+M*a,B],[A+M*a,B+M*(1-b)],[A+M,B+M*(1-b)],[A+M,B+M],[A,B+M]],'none',0,C.Rs)+linea([[A,B],[A+M*a,B],[A+M*a,B+M*(1-b)],[A+M,B+M*(1-b)],[A+M,B+M],[A,B+M]],C.R,2.6,'none'):rect(A,B+M*(1-b),M*a,M*b,C.Rs,C.R,2.6))
   +linea([[A+M*a,B],[A+M*a,B+M]],C.X,2.4,'none','stroke-dasharray="7 5"')+linea([[A,B+M*(1-b)],[A+M,B+M*(1-b)]],C.P,2.4,'none','stroke-dasharray="7 5"')
   +mat(A+M*a/2,B+M+24,'π = '+fija(a),{t:18,color:C.Xt})+mat(A+M+8,B+M*(1-b/2)+6,"π'",{t:19,color:C.Pt,ancla:'start'})+fuerte(A+M/2,B-22,'dos sucesos independientes',C.grafito,16)+(v>.05?fuerte(O?A+M*(a>.5?a/2:(1+a)/2):A+M*a/2,O?B+M-14:B+M*(1-b/2)+6,'área '+fija(v),C.Rt,17):''));
  else{const c=['','{min}(π,π\')','{max}(π+π\'−1, 0)'][K],w=['','{max}(π,π\')','{min}(π+π\', 1)'][K],p=plano({x:[0,1],y:[0,1.05],en:[A,B,M,M],xs:[0,.5,1],ys:[0,.5,1]});s+=p.arte+mat(A+M/2,B-20,O?w:c,{t:20,color:C.Rt})+p.curva(x=>f(x,b),C.R,3.4,{n:200})+p.curva(x=>(O?NC:NT)[0](x,b),C.raya,2,{guion:'6 5'})+p.punto(a,v,C.Z,8)+mat(A+M/2,B+M+44,'π',{t:20,color:C.Xt})}
  s+=fuerte(A+M/2,374,'vale '+fija(v),C.Rt,20);
  return [lamina(s,720,388,'Un cuadrado con la tabla de verdad en las esquinas y valores intermedios adentro')];
 },
 lee({a,b,o,t}){const K=cual(t),f=o[1]>.5?NC:NT;return `Con producto sale ${fija(f[0](a,b))}, con extremos ${fija(f[1](a,b))} y con Łukasiewicz ${fija(f[2](a,b))}. En las esquinas las tres coinciden.`},
 solucion:{a:.71,b:.71,o:[1,0],t:[1,0,0]},
 meta:({a,b,o,t})=>o[0]>.5&&t[0]>.5&&Math.abs(a*b-.5)<.012&&Math.abs(a-b)<.015
});

// ---------- 5.4 Una condición ----------
const g1=.82,g0=.2;
const bifurca=escena({
 tam:[720,400],
 controles:[barra('p','Condición p',-3,3,.05,'X'),barra('s','Suavidad σ',0,2,.05,'Z')],
 inicio:{p:-2.2,s:0,b:0,x:0},libre:{b:1,x:1},ajuste:{p:-1,s:.2},
 pasos:[{ms:2400,a:{p:1.4}},{ms:1900,parejo:true,a:{b:1}},{ms:1200,a:{x:1}},{ms:2600,a:{s:.7,p:-.8}},{ms:2400,a:{s:.1}}],
 dibuja({p,s,b,x}){
  const duro=s<.02,w=duro?(p>=0?1:0):logi(p/s),dw=duro?0:w*(1-w)/s,f=w*g1+(1-w)*g0,N={p:{x:62,y:308,s:'p'},c:{x:62,y:206,s:duro?'{step}':'{logistic}'},u1:{x:176,y:308,s:'𝒖_1'},u0:{x:290,y:308,s:'𝒖_0'},g1:{x:176,y:206,s:'g_1'},g0:{x:290,y:206,s:'g_0'}};let c='',g='';
  const on=(o,k)=>o?1:.2;
  // La gráfica: la condición escoge o mezcla las dos ramas.
  c+=cable(w>.02?'X':'N',[[176,284],[176,231]],{u:1,tenue:.2,g:3})+cable(w<.98?'X':'N',[[290,284],[290,231]],{g:3});
  c+=op(.18+.82*w,cable('X',[[176,181],[176,134],[200,128]],{g:2+3*w,r:18}))+op(.18+.82*(1-w),cable('X',[[290,181],[290,134],[266,128]],{g:2+3*(1-w),r:18}));
  c+=cable('R',[[62,284],[62,234]],{g:3})+cable('R',[[62,178],[62,106],[176,106]],{g:3,r:18,guion:duro?'7 6':''})+cable('S',[[233,82],[233,48]],{g:3});
  for(const [k,n] of Object.entries(N))g+=k==='c'?caja(n.x-46,n.y-26,92,52,n.s,{T:'R',t:17,mates:true}):k[0]==='g'?op(on((k==='g1'?w:1-w)>.02),caja(n.x-32,n.y-24,64,48,n.s,{t:21,mates:true})):nodo(n.x,n.y,22,n.s,{T:'X',lleno:1,t:19});
  g+=caja(178,84,110,46,'{ifelse}',{T:'N',t:18,mates:true})+mat(233,38,'f(p,𝒖_1,𝒖_0)',{t:19,color:C.St})+valor(116,86,'π = '+fija(w),'R',{t:15});
  // Lo que regresa.
  if(b>0){const u=b,q=(ps,ini,fin,peso)=>peso<.02?'':op(.25+.75*peso,cable('Y',ps,{u:entre((u-ini)/(fin-ini)),tenue:0,g:2+3*peso,r:18}));
   g+=q([[245,48],[245,82]],0,.2,1)+q([[186,136],[190,181]],.25,.5,w)+q([[190,232],[190,284]],.6,.95,w)+q([[280,136],[276,181]],.25,.5,1-w)+q([[276,232],[276,284]],.6,.95,1-w);
   const dp=entre(dw*(g1-g0)*2.2);if(!duro)g+=q([[174,118],[76,118],[76,178]],.25,.55,Math.max(dp,.05))+q([[76,234],[76,286]],.6,.95,Math.max(dp,.05));
   if(duro)g+=op(x,no(62,150,13)+rotulo(8,358,'aquí no llega nada',C.Qt,15.5,'start'))}
  // La salida según p.
  const P=plano({x:[-3,3],y:[0,1],en:[404,56,294,150],xs:[-2,0,2],ys:[0,.5,1]}),Q=plano({x:[-3,3],y:[-.05,1.05],en:[404,268,294,84],xs:[-2,0,2],ys:[0,1]});
  g+=P.arte+mat(551,34,'f, {al cambiar} p',{t:18,color:C.St})+(duro?linea([[P.l,P.Y(g0)],[P.X(0),P.Y(g0)]],C.S,3.4)+linea([[P.X(0),P.Y(g1)],[P.r,P.Y(g1)]],C.S,3.4)+raya([P.X(0),P.Y(g0)],[P.X(0),P.Y(g1)],C.S,1.5):P.curva(t=>g0+(g1-g0)*logi(t/s),C.S,3.4,{n:200}))+P.punto(p,f,C.X,8);
  g+=op(.12+.88*Math.max(x,duro?0:1),Q.arte+mat(551,250,'∂_pf',{t:18,color:C.Yt})+(duro?linea([[Q.l,Q.Y(0)],[Q.r,Q.Y(0)]],C.Y,3.2):Q.curva(t=>{const z=logi(t/s);return Math.min(1.05,(g1-g0)*z*(1-z)/s)},C.Y,3.2,{n:240}))+Q.punto(p,Math.min(1.05,dw*(g1-g0)),C.Y,7));
  return [lamina(c+g,720,400,'Un programa con una condición, dura o suave, y la derivada respecto a lo que se compara')];
 },
 lee({p,s}){const d=s<.02,w=d?(p>=0?1:0):logi(p/s),dw=d?0:w*(1-w)/s*(g1-g0);return d?`Solo se usa la rama ${w?'<b>g₁</b>':'<b>g₀</b>'}. La derivada respecto a p es <b class="tY">0</b>.`:`La salida mezcla ${cifra(100*w,0)} % de g₁ con ${cifra(100-100*w,0)} % de g₀. La derivada respecto a p es <b class="tY">${fija(dw,3)}</b>.`},
 meta:({p,s})=>{if(Math.abs(p+1)>.01||s<.1)return false;const w=logi(-1/s);return w*(1-w)/s>.2235}
});

// ---------- 5.5 Tres ramas ----------
const RAM=[u=>0,u=>u-1,u=>u+1],puntajes=u=>[1-Math.abs(u),u-1,-u-1],TR=['N','X','P'];
const umbral=escena({
 tam:[720,392],
 controles:[barra('u','Entrada u',-4,4,.05,'X'),barra('g','Temperatura γ',0,2,.05,'Z')],
 inicio:{u:-3.4,g:0,e:0,m:0,d:0},libre:{e:1,m:1,d:1},ajuste:{u:2,g:1},
 pasos:[{ms:3400,parejo:true,a:{u:3.4}},{ms:1500,a:{e:1}},{ms:2200,a:{g:1,u:1.6}},{ms:1600,a:{m:1}},{ms:3200,parejo:true,a:{d:1,u:-3},ventana:{d:[0,.25],u:[.25,1]}}],
 dibuja({u,g,e,m,d}){
  const duro=g<.03,W=x=>duro?uno(cual(puntajes(x)),3):sof(puntajes(x),g),f=x=>{const w=W(x);return suma(w.map((p,i)=>p*RAM[i](x)))},ds=x=>{const w=W(x),M=f(x);return Math.sqrt(suma(w.map((p,i)=>p*(RAM[i](x)-M)**2)))},w=W(u);
  const p=plano({x:[-4,4],y:[-3.4,3.4],en:[46,34,340,316],xs:[-4,-2,0,2,4],ys:[-2,0,2],cruz:true}),q=plano({x:[-4,4],y:[-5,3.2],en:[462,34,236,166],xs:[-4,-2,0,2,4],ys:[-4,-2,0,2],cruz:true});let s=p.arte;
  s+=RAM.map((r,i)=>op(.16+.84*w[i]*(1-m*.7),p.curva(r,C[TR[i]],2+2.4*w[i],{guion:'8 6'}))).join('');
  if(d>0&&!duro){const N=80,xs=veces(N+1,i=>-4+8*i/N);s+=op(d*.8,linea([...xs.map(x=>[p.X(x),p.Y(entre(f(x)+ds(x),-3.4,3.4))]),...xs.reverse().map(x=>[p.X(x),p.Y(entre(f(x)-ds(x),-3.4,3.4))])],'none',0,C.Zs))}
  s+=(duro?'':op(.45,p.curva(x=>RAM[cual(puntajes(x))](x),C.S,2.6)))+op(duro?1:m,p.curva(f,duro?C.S:C.Z,3.6,{n:200}))+p.punto(u,f(u),C.X,8)+rotulo(p.X(-3.9),p.Y(2.75),'salida',C.grafito,17,'start');
  s+=op(.14+.86*e,q.arte+fuerte(580,22,'puntaje de cada rama',C.grafito,16)+[0,1,2].map(i=>q.curva(x=>puntajes(x)[i],C[TR[i]],3)).join('')+q.punto(u,puntajes(u)[cual(puntajes(u))],C[TR[cual(puntajes(u))]],7)+raya([q.X(u),q.u],[q.X(u),q.b],C.X,1.4));
  s+=op(.14+.86*e,barras(470,246,220,96,w,{T:'Z',color:i=>C[TR[i]],num:v=>fija(v),nombres:['0','u − 1','u + 1'],hueco:.36,t:15.5}));
  return [lamina(s,720,392,'Una función de tres ramas, los puntajes que escogen la rama y sus pesos')];
 },
 lee({u,g}){const w=g<.03?uno(cual(puntajes(u)),3):sof(puntajes(u),g),M=suma(w.map((p,i)=>p*RAM[i](u))),D=Math.sqrt(suma(w.map((p,i)=>p*(RAM[i](u)-M)**2)));return `La salida es <b class="tZ">${fija(M)}</b>${g<.03?', de una sola rama.':` con desviación <b class="tQ">${fija(D)}</b>: qué tan indeciso está el programa.`}`},
 meta:({u,g})=>{if(g<.95||g>1.05)return false;const w=sof(puntajes(u),g);return Math.abs(w[0]-w[1])<.02}
});

// ---------- 5.6 Ordenar suavemente ----------
const L5=[4,1.4,3.2,.6,2.2],PASOS5=veces(4,i=>veces(4-i,j=>j)).flat();
function burbuja(v,g){let x=[...v];const h=[x];for(const j of PASOS5){const d=x[j]-x[j+1],w=g<.02?(d>=0?1:0):logi(d/g),y=[...x];y[j]=x[j]-w*d;y[j+1]=x[j+1]+w*d;h.push(x=y)}return h}
const ordena=escena({
 tam:[720,392],
 controles:[barra('a','Primer valor',0,4.6,.1,'X'),barra('g','Suavidad σ',0,1.5,.02,'Z')],
 inicio:{a:4,g:0,t:0,b:0},libre:{t:10,b:0},ajuste:{a:4,g:.8},
 pasos:[{ms:2000,parejo:true,a:{t:1}},{ms:4200,parejo:true,a:{t:10}},{ms:2600,a:{g:.6}},{ms:2600,parejo:true,a:{b:1}},{ms:2200,a:{b:0,g:.1}}],
 dibuja({a,g,t,b}){
  const h=burbuja([a,...L5.slice(1)],g),X=i=>96+i*50,Y=v=>334-v*62,k=Math.min(9,Math.floor(t)),z=t-k,COL=[C.X,C.T,C.S,C.P,C.R];let s='';
  s+=texto(20,34,'lugar',C.grafito,15.5,'start')+separa(h[0].map(Y),19).map((y,j)=>fuerte(48,y+6,String(j+1),COL[j],17)).join('')+linea([[70,Y(0)+22],[X(10)+14,Y(0)+22]],C.raya,1.4);
  // Cada comparación se marca abajo con la pareja que mira.
  s+=veces(10,i=>op(t>i+.02?1:.25,rect(X(i)+4,Y(0)+30,42,25,t>i&&t<=i+1?C.Ps:C.niebla,t>i&&t<=i+1?C.P:'none',1.6,6)+texto(X(i)+25,Y(0)+48,(PASOS5[i]+1)+' y '+(PASOS5[i]+2),C.grafito,14))).join('');
  // Cada línea es un lugar de la lista y su altura es el número que guarda. Con el orden duro, dos lugares intercambian
  // sus números. Con el suave, los dos se acercan.
  s+=op(t>=9.5?1:.25,[...h[0]].sort((x,y)=>x-y).map(v=>raya([X(10)-4,Y(v)],[X(10)+40,Y(v)],C.S,1.6)).join(''));
  for(let j=0;j<5;j++){const ps=[[X(0)-16,Y(h[0][j])],[X(0),Y(h[0][j])]];for(let i=0;i<10;i++){if(t<=i)break;const u=i<k?1:z;for(let q=1;q<=10*u+1e-9;q++)ps.push([X(i)+50*q/10,Y(mezcla(h[i][j],h[i+1][j],suave(q/10)))])}const e=ps.at(-1);s+=linea(ps,COL[j],3.6)+(t<9.99?punto(e[0],e[1],5.5,COL[j],C.lamina,2):'')}
  if(t>=9.99)s+=separa(h[10].map(Y),19).map((y,j)=>fuerte(X(10)+48,y+6,fija(h[10][j]),COL[j],17,'start')).join('');
  if(b>0&&g>=.02){const x=X(10)-500*b;s+=op(Math.min(1,b*5)*(b>.97?1:1),veces(5,j=>{const i=Math.max(0,Math.min(10,(x-X(0))/50)),q=Math.floor(i),v=mezcla(h[q][j],h[Math.min(10,q+1)][j],suave(i-q));return flecha(x+26,Y(v),x-8,Y(v),C.Y,3.4)}).join(''))}
  return [lamina(s,720,392,'Cinco valores que pasan por diez comparaciones hasta quedar en orden')];
 },
 lee({a,g}){const h=burbuja([a,...L5.slice(1)],g)[10],r=[a,...L5.slice(1)].sort((x,y)=>x-y),e=Math.max(...h.map((v,i)=>Math.abs(v-r[i])));return `Sale (${h.map(v=>fija(v,1)).join(', ')}). La mayor diferencia con el orden exacto es <b class="tQ">${fija(e)}</b>.`},
 meta:({a,g})=>{if(g<.02)return false;const h=burbuja([a,...L5.slice(1)],g)[10],r=[a,...L5.slice(1)].sort((x,y)=>x-y);return Math.max(...h.map((v,i)=>Math.abs(v-r[i])))<.05}
});

// ---------- 5.7 Un ciclo que decide cuándo parar ----------
const TM=6,itera=x=>{const s=[x>=1?x:1];for(let i=0;i<TM;i++)s.push(.5*(s[i]+x/s[i]));return s};
function paradas(x,lt,g){const s=itera(x),q=s.map((v,i)=>{const e=Math.log10((v*v-x)**2+1e-16),z=lt-e;return i===TM?1:g<.02?(z>=0?1:0):logi(z/g)});let v=1;const p=q.map(a=>{const r=v*a;v*=1-a;return r});return {s,p,r:suma(p.map((a,i)=>a*s[i]))}}
const mientras=escena({
 tam:[720,408],
 controles:[barra('x','Número x',2,20,1,'X',v=>cifra(v,0)),barra('t','Tolerancia τ',-8,4,.1,'P',v=>'10^'+cifra(v,1).replace('.',',')),barra('g','Suavidad',0,3,.1,'Z')],
 inicio:{x:9,t:-4,g:0,n:0,p:0,c:0},libre:{n:6,p:1,c:1},ajuste:{x:9,t:-2,g:0},
 pasos:[{ms:3600,parejo:true,a:{n:6}},{ms:1400,a:{p:1}},{ms:2800,a:{c:1,t:2.6},ventana:{c:[0,.25],t:[.25,1]}},{ms:2000,a:{g:1.4}},{ms:3000,a:{t:-3}}],
 dibuja({x,t,g,n,p,c}){
  const {s,p:w,r}=paradas(x,t,g),k=cual(w);let q='';
  // El ciclo desenrollado: una vuelta por casilla.
  const X=i=>62+i*100,Y=108,top=Math.max(...s);
  for(let i=0;i<=TM;i++){const o=fase(n,i-1,i-.3),vivo=g<.02?i<=k:1,peso=w[i];if(i)q+=op(o,cable('X',[[X(i-1)+35,Y],[X(i)-36,Y]],{g:2.6,tenue:.25,u:p>.5&&!vivo?0:1}));
   q+=op(i?o:1,op(p>.5&&!vivo?.3:1,rect(X(i)-34,Y-25,68,50,p>.01?tinte(C.caja,C.Zs,p):C.caja,p>.5&&i===k&&g<.02?C.S:C.X,p>.5&&i===k&&g<.02?3.6:2,9)+fuerte(X(i),Y+7,fija(s[i],i>2?3:2),C.Xt,17)+mat(X(i),Y-38,'s_'+i,{t:18,color:C.grafito})))}
  q+=op(1-fase(n,5.6,6)*0,texto(360,38,'cada vuelta: s ← ½(s + x/s)',C.grafito,17));
  // La probabilidad de pararse en cada vuelta.
  q+=op(p,(g<.02?texto(X(entre(k,1,5)),160,'se detiene aquí',C.St,16):texto(X(0)-34,160,'probabilidad de detenerse en cada vuelta',C.Zt,16,'start'))+w.map((v,i)=>rect(X(i)-30,244-52*v,60,52*v,g<.02?C.S:C.Z,'none',0,4)+(v>.004?fuerte(X(i),237-52*v,fija(v),C.tinta,14.5):'')).join('')+linea([[X(0)-34,244],[X(6)+34,244]],C.raya,1.4));
  // La salida según la tolerancia.
  const P=plano({x:[-8,4],y:[Math.sqrt(x)*.92,Math.min(x,top)*.9+Math.sqrt(x)*.1],en:[66,290,620,78],xs:[-8,-6,-4,-2,0,2,4],ys:[]}),M=v=>'10^{'+String(v)+'}';
  q+=op(.1+.9*c,rect(66,290,620,78,'none',C.raya,1.3)+[-8,-6,-4,-2,0,2,4].map(v=>mat(P.X(v),392,M(v),{t:15.5,color:C.suave})+linea([[P.X(v),368],[P.X(v),374]],C.raya,1.4)).join('')+raya([66,P.Y(Math.sqrt(x))],[686,P.Y(Math.sqrt(x))],C.S,1.6)+rotulo(74,P.Y(Math.sqrt(x))-7,'√x',C.St,15.5,'start')
   +op(g<.02?1:.3,P.curva(v=>paradas(x,v,0).r,C.R,2.6,{n:400}))+(g>=.02?P.curva(v=>paradas(x,v,g).r,C.Z,3.2,{n:160}):'')+punto(P.X(t),entre(P.Y(r),292,366),8,g<.02?C.R:C.Z,C.lamina,2.4)+rotulo(680,308,'salida, según τ',C.grafito,15.5,'end'));
  return [lamina(q,720,408,'Un ciclo que calcula una raíz cuadrada y la probabilidad de detenerse en cada vuelta')];
 },
 lee({x,t,g}){const {p,r}=paradas(x,t,g),k=cual(p);return g<.02?`El ciclo se detiene en la vuelta <b class="tS">${k}</b> y contesta <b class="tR">${fija(r,4)}</b>. Mover un poco τ no cambia nada.`:`La salida es un promedio, <b class="tZ">${fija(r,4)}</b>. Ahora sí responde a τ.`},
 meta:({x,t,g})=>g<.02&&x===9&&cual(paradas(x,t,0).p)===2
});

return {escalon,iguales,compuertas,bifurca,umbral,burbuja,ordena,paradas,mientras};
})();
CURSO.m_curso_js.enciende(m_escenas_05_control_js);
})();
