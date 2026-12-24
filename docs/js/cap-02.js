'use strict';
(()=>{
const m_escenas_02_derivar_js=(()=>{
// Capítulo 2. La derivada: una recta, un gradiente, una transformación lineal, una curvatura.
const {C,n2,lamina,texto,fuerte,mat,rotulo,rect,punto,linea,raya,trazo,ovalo,op,fase,entre,mezcla,cifra,fija,barra,elige,junta,veces,uno,cual,valor,flecha,vector,arco,nodo,corriente,pesa,ficha,anchoMat}=CURSO.m_dibujo_js;
const {plano,relieve,terreno}=CURSO.m_planos_js;
const {escena}=CURSO.m_guion_js;
const G=Math.PI/180;

// ---------- 2.1 La recta que mejor se pega ----------
const f1=x=>.22*x**3-.75*x+1.45,d1=x=>.66*x*x-.75;
const p1=plano({x:[-2.6,2.7],y:[-.3,3.7],en:[40,18,366,318],xs:[-2,-1,0,1,2],ys:[0,1,2,3],cruz:true});
const tangente=escena({
 tam:[680,376],
 controles:[barra('w','Punto <i>w</i>',-2,2.1,.02,'X'),barra('d','Separación δ',.02,1.6,.02,'T')],
 inicio:{w:-.2,d:1.6,t:0,z:0,r:0},libre:{t:1,z:1,r:1},ajuste:{w:-.2,d:.8},
 pasos:[{ms:1000,a:{d:1.55}},{ms:2400,a:{d:.02}},{ms:1000,a:{t:1}},{ms:2200,a:{z:1}},{ms:1200,a:{r:1,d:.8}}],
 dibuja({w,d,t,z,r}){
  const y=f1(w),m=(f1(w+d)-y)/d,D=d1(w),X=p1.X,Y=p1.Y;let s=p1.arte;
  s+=op(t,p1.recta(D,y-D*w,C.T,3))+op(1-t*.75,p1.recta(m,y-m*w,C.T,2,{guion:'7 5'}))+p1.curva(f1,C.X,3.4);
  s+=p1.punto(w,y,C.X,8)+p1.punto(w+d,f1(w+d),C.T,6.5)+raya([X(w),Y(-.12)],[X(w+d),Y(-.12)],C.T,3,'')+mat(X(w+d/2),Y(-.12)-9,'δ',{color:C.Tt,t:19,halo:true});
  // La lupa: una ventana que se cierra alrededor de w.
  const h=mezcla(1.1,.03,z),cx=548,cy=132,R=104,q=v=>[cx+(v[0]-w)/h*R,cy-(v[1]-y)/h*R],corta=ps=>{const v=[];for(const p of ps){const a=q(p);if(Math.hypot(a[0]-cx,a[1]-cy)<R-2)v.push(a)}return v};
  const N=161,xs=veces(N,i=>w-h*1.5+3*h*i/(N-1));
  s+=raya([X(w)+12,Y(y)-6],[cx-R*.94,cy-R*.3],C.raya,1.3)+punto(cx,cy,R,C.caja,C.suave,2.4)+linea(corta(xs.map(x=>[x,y+D*(x-w)])),C.T,3)+linea(corta(xs.map(x=>[x,f1(x)])),C.X,4)+punto(cx,cy,7,C.X,C.lamina,2.4);
  s+=fuerte(cx,cy+R+26,'aumento '+cifra(1.1/h,0)+'×',C.grafito,17);
  const sobra=(f1(w+d)-y-D*d)/d;
  s+=texto(430,292,'pendiente',C.Tt,18,'start')+fuerte(660,292,fija(t>.5?D:m),C.Tt,21,'end')+op(r,texto(430,328,'lo que sobra / δ',C.Qt,18,'start')+fuerte(660,328,fija(sobra),C.Qt,21,'end'));
  return [lamina(s,680,376,'Una curva, su recta tangente en un punto y un acercamiento donde la curva parece recta')];
 },
 lee({w,d}){const D=d1(w),s=(f1(w+d)-f1(w)-D*d)/d;return `La pendiente en <i>w</i> es <b class="tT">${fija(D)}</b>. Con δ = ${cifra(d)}, la recta se equivoca por <b class="tQ">${fija(Math.abs(s),3)}</b> por cada unidad de δ.`},
 meta:({w})=>Math.abs(d1(w))<.03
});

// ---------- 2.2 Cambios que se estiran ----------
const U=122,L0=w=>46+U*w,L1=z=>46+U*z,L2=y=>330+U*y;
const estira=escena({
 tam:[680,372],
 controles:[barra('w','Punto <i>w</i>',.1,2,.01,'X')],
 inicio:{w:.8,h:.02,k:0},libre:{h:.22,k:3},ajuste:{w:.8},
 pasos:[{ms:900,a:{h:.22}},{ms:1500,a:{k:1}},{ms:1500,a:{k:2}},{ms:1000,a:{k:3}},{ms:1900,a:{w:1.25}}],
 dibuja({w,h,k}){
  const z=w*w,y=Math.sin(z),a=2*w,b=Math.cos(z),y0=70,y1=186,y2=302;let s='';
  const eje=(X,lo,hi,Y,ts,n)=>linea([[X(lo),Y],[X(hi),Y]],C.raya,2)+ts.map(t=>linea([[X(t),Y-5],[X(t),Y+5]],C.raya,2)+rotulo(X(t),Y+25,cifra(t),C.suave,15)).join('')+mat(652,Y-14,n,{t:21,color:C.Xt,ancla:'end',halo:true});
  const u1=entre(k),u2=entre(k-1),q=(x,v,Y,T)=>vector([x,Y],[x+v*U,Y],T,7);
  s+=op(u1,raya([L0(w),y0+9],[mezcla(L0(w),L1(z),u1),mezcla(y0+9,y1-10,u1)],C.X,1.6)+raya([L0(w)+h*U,y0+9],[mezcla(L0(w)+h*U,L1(z)+a*h*U,u1),mezcla(y0+9,y1-10,u1)],C.T,1.6));
  s+=op(u2,raya([L1(z),y1+9],[mezcla(L1(z),L2(y),u2),mezcla(y1+9,y2-10,u2)],C.X,1.6)+raya([L1(z)+a*h*U,y1+9],[mezcla(L1(z)+a*h*U,L2(y)+a*b*h*U,u2),mezcla(y1+9,y2-10,u2)],C.T,1.6));
  s+=eje(L0,0,2.2,y0,[0,1,2],'w')+eje(L1,0,4.7,y1,[0,1,2,3,4],'f(w)=w^2')+eje(L2,-1,1,y2,[-1,0,1],'g(z)={sen} z');
  s+=q(L0(w),h,y0,'T')+op(fase(k,.6,1),q(L1(z),a*h,y1,'T'))+op(fase(k,1.6,2),q(L2(y),a*b*h,y2,'T'));
  s+=punto(L0(w),y0,7,C.X,C.lamina,2.4)+op(fase(k,.6,1),punto(L1(z),y1,7,C.X,C.lamina,2.4))+op(fase(k,1.6,2),punto(L2(y),y2,7,C.X,C.lamina,2.4));
  s+=op(fase(k,.4,.8),valor(592,126,'× '+fija(a),'R',{t:18})+mat(536,132,"f'(w)",{t:20,color:C.Rt,ancla:'end'}))+op(fase(k,1.4,1.8),valor(592,244,'× '+fija(b),'R',{t:18})+mat(536,250,"g'(f(w))",{t:20,color:C.Rt,ancla:'end'}));
  s+=op(fase(k,2,3),valor(150,254,'en total × '+fija(a*b),'T',{t:19}));
  return [lamina(s,680,372,'Un cambio pequeño pasa por dos funciones y cada una lo estira o lo encoge')];
 },
 lee({w}){const a=2*w,b=Math.cos(w*w);return `La primera función multiplica el cambio por <b class="tR">${fija(a)}</b> y la segunda por <b class="tR">${fija(b)}</b>. En total, por <b class="tT">${fija(a*b)}</b>.`},
 meta:({w})=>Math.abs(2*w*Math.cos(w*w))<.04
});

// ---------- 2.3 La pendiente en cada dirección ----------
const monte=(x,y)=>1.25*Math.exp(-((x-.95)**2+(y-.55)**2)/1.1)-1.05*Math.exp(-((x+.85)**2+(y+.55)**2)/1.2)+.12*x;
const gmonte=(x,y)=>{const e=1e-5;return [(monte(x+e,y)-monte(x-e,y))/2/e,(monte(x,y+e)-monte(x,y-e))/2/e]};
const CM=()=>relieve('monte',monte,{x:[-2.2,2.2],y:[-1.9,1.9],en:[14,14,372,321],n:60}),NM=veces(12,i=>-.95+i*.17);
const P0=[-.35,.25],A0=Math.round((Math.atan2(...gmonte(...P0).reverse())/G+360)%360);
const laderas=escena({
 tam:[700,350],
 controles:[barra('q','Dirección',0,360,2,'T',v=>cifra(v,0)+'°')],sueltos:['a','b'],
 asas:[{nombre:'Punto del terreno',tipo:'X',donde:({a,b})=>[CM().X(a),CM().Y(b)],pon(_,x,y){const [a,b]=CM().de(x,y);return {a:entre(a,-2.1,2.1),b:entre(b,-1.8,1.8)}},tecla:({a,b},dx,dy)=>({a:entre(a+dx*.08,-2.1,2.1),b:entre(b+dy*.08,-1.8,1.8)})}],
 solucion:{a:1.02,b:.55},
 inicio:{a:P0[0],b:P0[1],q:50,m:0,g:0},libre:{m:1,g:1},ajuste:{a:P0[0],b:P0[1],q:0},
 pasos:[{ms:1100,a:{q:0,m:.001}},{ms:3600,parejo:true,a:{q:360,m:1}},{ms:1500,a:{q:A0,g:1}},{ms:1500,a:{q:A0+90}},{ms:1500,a:{q:A0+180}}],
 dibuja({a,b,q,m,g}){
  const c=CM(),X=c.X(a),Y=c.Y(b),[gx,gy]=gmonte(a,b),v=[Math.cos(q*G),Math.sin(q*G)],D=gx*v[0]+gy*v[1],N=Math.hypot(gx,gy),A=Math.atan2(gy,gx)/G;
  let s=terreno(c,NM)+c.marco();
  const E=96;s+=op(g,flecha(X,Y,X+gx*E,Y-gy*E,C.lamina,8)+flecha(X,Y,X+gx*E,Y-gy*E,C.Y,4)+(N>.25?mat(X+gx*E+(gx>=0?14:-14),Y-gy*E-8,'∇f',{color:C.Yt,t:21,ancla:gx>=0?'start':'end',halo:true}):''));
  s+=punto(X,Y,58,'none',C.tinta,1.2,'stroke-dasharray="3 5" opacity=".55"')+flecha(X,Y,X+58*v[0],Y-58*v[1],C.lamina,7)+flecha(X,Y,X+58*v[0],Y-58*v[1],C.T,4)+punto(X,Y,8,C.X,C.lamina,2.4);
  const p=plano({x:[0,360],y:[-1.5,1.5],en:[448,62,230,222],xs:[0,90,180,270,360],ys:[-1,0,1],cruz:true,fx:t=>t+'°'});
  s+=p.arte+fuerte(563,24,'pendiente en cada dirección',C.grafito,16)+p.curva(t=>N*Math.cos((t-A)*G),C.raya,2)+(m>.01?p.curva(t=>N*Math.cos((t-A)*G),C.T,3.2,{a:Math.max(2,360*m)}):'');
  const mx=((A%360)+360)%360;s+=op(g,p.baja(mx,N,C.Y)+p.punto(mx,N,C.Y,6)+fuerte(entre(p.X(mx),500,630),50,'‖∇f‖ = '+fija(N),C.Yt,16))+p.punto(q,D,C.T,8);
  s+=fuerte(566,334,'pendiente '+fija(D),C.Tt,19);
  return [lamina(s,700,350,'Un terreno con curvas de nivel, una dirección que gira y la gráfica de la pendiente según la dirección')];
 },
 lee({a,b,q}){const [x,y]=gmonte(a,b),D=x*Math.cos(q*G)+y*Math.sin(q*G),N=Math.hypot(x,y);return N<.06?'Aquí el gradiente es cero. En todas las direcciones la pendiente vale 0.':`En esta dirección la pendiente es <b class="tT">${fija(D)}</b>. La más empinada que hay en este punto es <b class="tY">${fija(N)}</b>.`},
 meta:({a,b})=>Math.hypot(...gmonte(a,b))<.06
});

// ---------- 2.4 La jacobiana ----------
const F=(x,y)=>[x+y*y/2,y+x*x/2],JF=(x,y)=>[[1,y],[x,1]];
const pD=plano({x:[-1.55,1.55],y:[-1.55,1.55],en:[18,34,286,286]}),pI=plano({x:[-1.6,2.7],y:[-1.6,2.7],en:[372,34,286,286]});
const malla=escena({
 tam:[680,372],
 controles:[barra('a','w<sub>1</sub>',-1.2,1.2,.05,'X'),barra('b','w<sub>2</sub>',-1.2,1.2,.05,'X'),barra('d','Lado del cuadrito',.05,.6,.05,'T')],
 asas:[{nombre:'Esquina del cuadrito',tipo:'X',donde:({a,b})=>[pD.X(a),pD.Y(b)],pon(_,x,y){const [a,b]=pD.de(x,y);return {a:entre(a,-1.2,1.2),b:entre(b,-1.2,1.2)}},tecla:({a,b},dx,dy)=>({a:entre(a+dx*.05,-1.2,1.2),b:entre(b+dy*.05,-1.2,1.2)})}],
 inicio:{a:.3,b:.55,d:.6,k:0,j:0,n:0},libre:{k:1,j:1,n:1},ajuste:{a:.3,b:.55,d:.5},
 pasos:[{ms:800,a:{d:.55}},{ms:2200,a:{k:1}},{ms:1500,a:{j:1}},{ms:1300,a:{n:1}},{ms:2200,a:{a:.9,b:.9,d:.6}}],
 dibuja({a,b,d,k,j,n}){
  const M=(x,y)=>{const f=F(x,y);return [pI.X(mezcla(x,f[0],k)),pI.Y(mezcla(y,f[1],k))]},D=(x,y)=>[pD.X(x),pD.Y(y)],J=JF(a,b),g=veces(11,i=>-1.5+i*.3);let s='';
  s+=mat(161,24,'{antes: }𝒘',{t:19,color:C.grafito})+mat(515,24,'{después: }f(𝒘)',{t:19,color:C.grafito});
  for(const t of g)s+=linea([D(t,-1.5),D(t,1.5)],C.raya,1.2)+linea([D(-1.5,t),D(1.5,t)],C.raya,1.2)+linea(veces(25,i=>M(t,-1.5+i/8)),C.X,1.2,'none','opacity=".5"')+linea(veces(25,i=>M(-1.5+i/8,t)),C.X,1.2,'none','opacity=".5"');
  const lado=(h,p)=>[...veces(9,i=>p(a+h*i/8,b)),...veces(9,i=>p(a+h,b+h*i/8)),...veces(9,i=>p(a+h-h*i/8,b+h)),...veces(9,i=>p(a,b+h-h*i/8))];
  s+=linea(lado(d,D),C.X,2,C.Xs)+linea(lado(d,M),C.X,2,C.Xs);
  const o=M(a,b),e=pI.X(1)-pI.X(0),c1=[J[0][0]*d*e,-J[1][0]*d*e],c2=[J[0][1]*d*e,-J[1][1]*d*e],su=(p,q)=>[p[0]+q[0],p[1]+q[1]];
  s+=op(j,linea([o,su(o,c1),su(su(o,c1),c2),su(o,c2)],C.R,2.4,C.R,'fill-opacity=".16"')+vector(o,su(o,c1),'R',4)+vector(o,su(o,c2),'R',4));
  s+=op(j,vector(D(a,b),D(a+d,b),'T',4)+vector(D(a,b),D(a,b+d),'T',4));
  s+=op(n,mat(...su(o,[c1[0]+16,c1[1]+22]),'∂_1f',{t:19,color:C.Rt,halo:true})+mat(...su(o,[c2[0]-8,c2[1]-12]),'∂_2f',{t:19,color:C.Rt,halo:true}));
  s+=punto(...D(a,b),7,C.X,C.lamina,2.4)+punto(...o,7,C.X,C.lamina,2.4);
  const det=1-a*b;s+=op(n,fuerte(515,352,'el área se multiplica por '+fija(Math.abs(det)),C.Rt,18))+op(k,arco([312,176],[366,176],14,'N',{g:2.4})+mat(339,152,'f',{t:22}));
  return [lamina(s,680,372,'Una cuadrícula y su imagen deformada, con un paralelogramo que aproxima la imagen de un cuadrito')];
 },
 lee({a,b}){const det=1-a*b;return `La matriz jacobiana aquí es <b class="tR">[1, ${cifra(b)}; ${cifra(a)}, 1]</b> y su determinante, <b>${fija(det)}</b>. ${Math.abs(det)<.04?'El paralelogramo se aplastó: se perdió una dirección.':'Mientras más chico es el cuadrito, mejor le queda el paralelogramo.'}`},
 meta:({a,b})=>Math.abs(1-a*b)<.04
});

// ---------- 2.5 Empujar y jalar ----------
const J5=[[1.3,.6],[-.4,.95]],E5=78,c5=[164,196],c6=[516,196];
const pareja=escena({
 tam:[680,384],
 controles:[barra('p','Dirección de <b><i>v</i></b>',0,360,5,'T',v=>cifra(v,0)+'°'),barra('q','Dirección de <b><i>u</i></b>',0,360,5,'Y',v=>cifra(v,0)+'°')],
 inicio:{p:35,q:80,a:0,b:0,c:0,d:0,e:0},libre:{a:1,b:1,c:1,d:1,e:1},ajuste:{p:35,q:80},
 pasos:[{ms:900,a:{a:1}},{ms:1500,a:{b:1}},{ms:900,a:{c:1}},{ms:1500,a:{d:1}},{ms:1200,a:{e:1}}],
 dibuja({p,q,a,b,c,d,e}){
  const v=[Math.cos(p*G),Math.sin(p*G)],u=[Math.cos(q*G),Math.sin(q*G)],Jv=J5.map(f=>f[0]*v[0]+f[1]*v[1]),Ju=[0,1].map(j=>J5[0][j]*u[0]+J5[1][j]*u[1]),ip=u[0]*Jv[0]+u[1]*Jv[1];
  const disco=(o,n)=>punto(o[0],o[1],132,C.caja,C.raya,1.6)+linea([[o[0]-132,o[1]],[o[0]+132,o[1]]],C.linea,1.4)+linea([[o[0],o[1]-132],[o[0],o[1]+132]],C.linea,1.4)+punto(o[0],o[1],E5,'none',C.raya,1.2,'stroke-dasharray="3 5"')+mat(o[0],44,n,{t:20,color:C.grafito});
  const lugar=(o,w,k,largo)=>{const L=Math.hypot(...w)||1,x=o[0]+w[0]*E5*k,y=o[1]-w[1]*E5*k;return [entre(x+w[0]/L*20,largo?(o===c5?56:396):0,largo?(o===c5?286:628):680),y-w[1]/L*16+7-(largo&&Math.abs(w[1])/L<.4?20:0)]};
  // Si el nombre corto queda encima del largo, se pasa al costado de su flecha.
  const va=(o,w,T,g,z,n,k=1,otro)=>{const x=o[0]+w[0]*E5*k,y=o[1]-w[1]*E5*k,L=Math.hypot(...w)||1,largo=n.length>3;let p=lugar(o,w,k,largo);if(otro){const r=lugar(o,otro,1,true);if(Math.abs(p[0]-r[0])<58&&Math.abs(p[1]-r[1])<27){const l=Math.sign(w[1]*otro[0]-w[0]*otro[1])||1;p=[o[0]+w[0]*E5*.55-w[1]*18*l,o[1]-w[1]*E5*.55-w[0]*18*l+7]}}return op(z,vector(o,[x,y],T,g)+(k>.5&&L>.12?mat(...p,n,{t:21,color:C[T+'t'],halo:true}):''))};
  let s=disco(c5,'ℰ')+disco(c6,'ℱ');
  s+=op(b,arco([250,86],[430,86],26,'T',{u:b,g:3})+mat(340,52,'∂f(𝒘)',{t:20,color:C.Tt})+texto(340,106,'JVP',C.Tt,16))+op(d,arco([430,306],[250,306],26,'Y',{u:d,g:3})+mat(340,304,'∂f(𝒘)^{*}',{t:20,color:C.Yt})+texto(340,356,'VJP',C.Yt,16));
  s+=va(c5,v,'T',4.6,Math.max(a,.001),'𝒗',1,d>.5?Ju:null)+va(c6,Jv,'T',4.6,b,'∂f(𝒘)[𝒗]',b)+va(c6,u,'Y',4.6,c,'𝒖',1,b>.5?Jv:null)+va(c5,Ju,'Y',4.6,d,'∂f(𝒘)^{*}[𝒖]',d);
  s+=op(e,valor(c6[0],362,'⟨u, ∂f(w)[v]⟩ = '+fija(ip),'N',{t:18})+valor(c5[0],362,'⟨∂f(w)*[u], v⟩ = '+fija(ip),'N',{t:18})+fuerte(340,210,'=',C.tinta,34));
  s+=punto(...c5,5,C.tinta)+punto(...c6,5,C.tinta);
  return [lamina(s,680,384,'Dos planos: una dirección se empuja del primero al segundo y otra se jala del segundo al primero')];
 },
 lee({p,q}){const v=[Math.cos(p*G),Math.sin(p*G)],u=[Math.cos(q*G),Math.sin(q*G)],Jv=J5.map(f=>f[0]*v[0]+f[1]*v[1]),i=u[0]*Jv[0]+u[1]*Jv[1];return `Los dos productos internos valen <b>${fija(i)}</b>. Gira lo que quieras: siempre coinciden.`},
 meta:({p,q})=>{const v=[Math.cos(p*G),Math.sin(p*G)],u=[Math.cos(q*G),Math.sin(q*G)],Jv=J5.map(f=>f[0]*v[0]+f[1]*v[1]);return Math.abs(u[0]*Jv[0]+u[1]*Jv[1])<.055}
});

// ---------- 2.6 La cadena, con dos caminos ----------
const caminos=escena({
 tam:[680,376],
 controles:[barra('w','Entrada <i>w</i>',.2,3,.01,'X')],
 inicio:{w:1.2,t:0,k:0},libre:{t:6,k:1},ajuste:{w:1.2},
 pasos:[{ms:2600,parejo:true,a:{t:2}},{ms:1400,parejo:true,a:{t:3}},{ms:1400,parejo:true,a:{t:4}},{ms:900,a:{k:1}},{ms:2600,parejo:true,a:{t:6}}],
 dibuja({w,t,k}){
  const a=w*w,b=Math.sin(w),da=2*w,db=Math.cos(w),W=[86,188],A=[318,92],B=[318,284],Y=[560,188];let s='';
  const q=(p,r,d=0)=>{const L=Math.hypot(r[0]-p[0],r[1]-p[1]),x=(r[0]-p[0])/L,y=(r[1]-p[1])/L;return [[p[0]+x*37-y*d,p[1]+y*37+x*d],[r[0]-x*40-y*d,r[1]-y*40+x*d]]};
  // Hacia adelante, azul. Cada arista guarda cuánto multiplica un cambio.
  s+=corriente(t,[{T:'X',ps:q(W,A),a:0,b:.9,v:fija(w)},{T:'X',ps:q(W,B),a:0,b:.9,v:fija(w)},{T:'X',ps:q(A,Y),a:1.05,b:1.95,v:fija(a)},{T:'X',ps:q(B,Y),a:1.05,b:1.95,v:fija(b)}],{g:2.6,tenue:.3});
  const luz=(o,p,r,T)=>op(o*.3,linea([p,r],C[T],16));
  s+=luz(fase(t,2,2.4)*(1-fase(t,3,3.3)),W,A,'T')+luz(fase(t,2.4,2.9)*(1-fase(t,3,3.3)),A,Y,'T')+luz(fase(t,3,3.4)*(1-fase(t,4,4.3)),W,B,'T')+luz(fase(t,3.4,3.9)*(1-fase(t,4,4.3)),B,Y,'T');
  // Hacia atrás, rosa, por el lado de afuera.
  s+=corriente(t-4,[t>4&&{T:'Y',ps:q(Y,A,14),a:.05,b:.9,v:fija(b),tenue:0},t>4&&{T:'Y',ps:q(Y,B,-14),a:.05,b:.9,v:fija(a),tenue:0},t>4&&{T:'Y',ps:q(A,W,14),a:1.05,b:1.9,v:fija(b*da),tenue:0},t>4&&{T:'Y',ps:q(B,W,-14),a:1.05,b:1.9,v:fija(a*db),tenue:0}],{g:2.6});
  const n=(p,nom,v,T,o)=>punto(p[0],p[1],33,C.caja,C[T],2.4)+mat(p[0],p[1]-(o>0?3:-8),nom,{t:22,color:C[T+'t']})+op(o,fuerte(p[0],p[1]+20,v,C.tinta,16));
  s+=n(W,'w',fija(w),'X',1)+n(A,'a',fija(a),'X',fase(t,.85,1))+n(B,'b',fija(b),'X',fase(t,.85,1))+n(Y,'y',fija(a*b),'S',fase(t,1.9,2));
  const m=(x,y,f,v,o)=>op(o,mat(x,y+6,f+' = '+v,{t:19,color:C.Rt}));
  const et=fase(t,1.9,2.2);s+=m(158,104,'2w',fija(da),et)+m(158,278,'{cos} w',fija(db),et)+m(486,104,'b',fija(b),et)+m(486,278,'a',fija(a),et);
  s+=mat(318,46,'a=w^2',{t:20,color:C.Xt})+mat(318,346,'b={sen} w',{t:20,color:C.Xt})+mat(560,140,'y=a·b',{t:20,color:C.St});
  s+=op(fase(t,2.5,3),mat(318,160,`[T:2w·b = ${fija(da*b)}]`,{t:20,halo:true}))+op(fase(t,3.5,4),mat(318,224,`[T:{cos} w·a = ${fija(db*a)}]`,{t:20,halo:true}))+op(k,mat(318,193,`[T:{suma} = ${fija(da*b+db*a)}]`,{t:22,halo:true}));
  return [lamina(s,680,376,'Una gráfica con dos caminos de la entrada a la salida; la derivada suma lo que pasa por cada camino')];
 },
 lee({w}){const p=2*w*Math.sin(w),q=w*w*Math.cos(w);return `Por arriba llega ${fija(p)} y por abajo ${fija(q)}. La derivada de <i>y</i> es <b class="tT">${fija(p+q)}</b>.`},
 meta:({w})=>Math.abs(2*w*Math.sin(w)+w*w*Math.cos(w))<.03
});

// ---------- 2.7 La curvatura ----------
const TH=30*G,LA=2.4,formaQ=l=>(x,y)=>{const u=x*Math.cos(TH)+y*Math.sin(TH),v=-x*Math.sin(TH)+y*Math.cos(TH);return .5*(LA*u*u+l*v*v)};
const Hv=(l,v)=>{const c=Math.cos(TH),s=Math.sin(TH),u=v[0]*c+v[1]*s,w=-v[0]*s+v[1]*c;return [LA*u*c-l*w*s,LA*u*s+l*w*c]};
const curvatura=escena({
 tam:[700,360],
 controles:[barra('q','Dirección <b><i>v</i></b>',0,180,2,'T',v=>cifra(v,0)+'°'),barra('l','Segunda curvatura λ<sub>2</sub>',-2,2,.1,'R')],
 inicio:{q:36,l:.8,h:0,e:0},libre:{h:1,e:1},ajuste:{q:0,l:.8},
 pasos:[{ms:1100,a:{q:0,h:.001}},{ms:3000,parejo:true,a:{q:180}},{ms:1800,a:{q:30,h:1,e:.5}},{ms:1600,a:{q:120,e:1}},{ms:2200,a:{l:-1.2}}],
 dibuja({q,l,h,e}){
  const L=Math.round(l*100)/100,f=formaQ(L),c=relieve('q'+L,f,{x:[-2,2],y:[-2,2],en:[14,16,328,328],n:48}),v=[Math.cos(q*G),Math.sin(q*G)],H=Hv(l,v),k=v[0]*H[0]+v[1]*H[1],o=[c.X(0),c.Y(0)];
  let s=terreno(c,veces(13,i=>-3.6+i*.6))+c.marco();
  const eje=(a,n,z)=>op(z*.75,raya([o[0]-150*Math.cos(a),o[1]+150*Math.sin(a)],[o[0]+150*Math.cos(a),o[1]-150*Math.sin(a)],C.R,1.8)+mat(o[0]-162*Math.cos(a),o[1]+162*Math.sin(a)*.96+6,'𝒗_'+n,{t:19,color:C.Rt,halo:true}));
  s+=eje(TH,1,Math.min(1,e*2))+eje(TH+90*G,2,Math.max(0,e*2-1));
  s+=raya([o[0]-150*v[0],o[1]+150*v[1]],[o[0]+150*v[0],o[1]-150*v[1]],C.T,1.6,'')+op(h,vector(o,[o[0]+H[0]*52,o[1]-H[1]*52],'R',4.4)+mat(o[0]+H[0]*52+H[1]/(Math.hypot(...H)||1)*24,o[1]-H[1]*52+H[0]/(Math.hypot(...H)||1)*22+7,'𝑯𝒗',{t:20,color:C.Rt,halo:true}))+vector(o,[o[0]+72*v[0],o[1]-72*v[1]],'T',4.4)+punto(...o,6,C.X,C.lamina,2.2);
  const p=plano({x:[-2,2],y:[-3,5],en:[416,54,264,226],xs:[-2,-1,0,1,2],ys:[-2,0,2,4],cruz:true});
  s+=fuerte(548,32,'corte en esa dirección',C.grafito,16)+p.arte+p.curva(t=>k*t*t/2,C.T,3.6)+p.punto(0,0,C.X,6)+fuerte(548,320,'curvatura '+fija(k),Math.abs(k)<.08?C.St:C.Tt,20)+texto(548,344,k>.08?'se abre hacia arriba':k<-.08?'se abre hacia abajo':'no se dobla',C.grafito,16);
  return [lamina(s,700,360,'Curvas de nivel de una forma cuadrática, una dirección que gira y el corte del terreno en esa dirección')];
 },
 lee({q,l}){const v=[Math.cos(q*G),Math.sin(q*G)],H=Hv(l,v),k=v[0]*H[0]+v[1]*H[1];return `En esta dirección la curvatura es <b class="tT">${fija(k)}</b>. La mayor de todas es ${fija(Math.max(LA,l))} y la menor, ${fija(Math.min(LA,l))}. ${l<-.01?'Es una silla: sube por un lado y baja por el otro.':l>.01?'Es un tazón.':'Es un canal: hay una dirección plana.'}`},
 meta:({q,l})=>{const v=[Math.cos(q*G),Math.sin(q*G)],H=Hv(l,v);return l<-.05&&Math.abs(v[0]*H[0]+v[1]*H[1])<.08}
});

// ---------- 2.8 Taylor ----------
const fac=n=>n<2?1:n*fac(n-1);
const FT=[{n:'sen <i>x</i>',f:Math.sin,c:k=>k%2?(k%4===1?1:-1)/fac(k):0},{n:'<i>e</i><sup><i>x</i></sup>',f:Math.exp,c:k=>1/fac(k)},{n:'ln(1 + <i>x</i>)',f:x=>x>-1?Math.log(1+x):-1e6,c:k=>k?(k%2?1:-1)/k:0}];
const poli=(q,n,x)=>{let s=0;for(let k=0;k<=n;k++)s+=FT[q].c(k)*x**k;return s};
const taylor=escena({
 tam:[680,372],
 controles:[elige('f','Función',FT.map(x=>x.n),'X'),barra('n','Grado del polinomio',0,11,1,'T',v=>cifra(v,0))],
 inicio:{f:[1,0,0],n:0,o:0},ajuste:{f:[1,0,0],n:1},
 pasos:[{ms:1000,a:{o:1}},{ms:1100,a:{n:1}},{ms:1500,a:{n:3}},{ms:3000,parejo:true,a:{n:9}},{ms:1400,a:{f:[0,0,1]}}],
 dibuja({f,n,o}){
  const q=cual(f),p=plano({x:[-4.6,4.6],y:[-2.7,2.7],en:[40,20,612,310],xs:[-4,-3,-2,-1,0,1,2,3,4],ys:[-2,-1,0,1,2],cruz:true}),a=Math.floor(n+1e-9),t=n-a,g=x=>mezcla(poli(q,a,x),poli(q,Math.min(a+1,11),x),t);
  let s='';if(q===2)s+=rect(p.X(-1),p.u,p.X(1)-p.X(-1),p.b-p.u,C.Ss,'none')+rotulo(p.X(.5),p.b-30,'aquí sí',C.St,14.5)+rotulo(p.X(.5),p.b-12,'converge',C.St,14.5);
  s+=p.arte+p.curva(FT[q].f,C.X,4.2,{n:220})+op(o,p.curva(g,C.T,3,{n:220}))+p.punto(0,FT[q].f(0),C.X,7);
  // Hasta dónde se parecen: el error es menor que una décima.
  let r=0;while(r<4.6&&Math.abs(FT[q].f(r+.05)-g(r+.05))<.1)r+=.05;let l=0;while(l<4.6&&Math.abs(FT[q].f(-l-.05)-g(-l-.05))<.1)l+=.05;
  s+=op(o,linea([[p.X(-l),p.b+2],[p.X(r),p.b+2]],C.S,7))+texto(p.X(4.6),p.b+34,'verde: donde el error es menor que 0.1',C.St,16,'end')+rotulo(56,40,'grado '+Math.round(n),C.Tt,20,'start');
  return [lamina(s,680,372,'Una función y su polinomio de Taylor alrededor del cero')];
 },
 lee({f,n}){const q=cual(f),g=Math.round(n),e=Math.abs(FT[q].f(3)-poli(q,g,3));return `Con grado ${g}, el error en <i>x</i> = 3 es <b class="tQ">${e>99?cifra(e,0):fija(e,3)}</b>.${q===2&&g>2?' Agregar términos lo empeora, porque 3 está fuera de donde la serie converge.':''}`},
 meta:({f,n})=>cual(f)===0&&Math.round(n)===7
});

// ---------- 2.9 Sobre una esfera ----------
const R9=132,O9=[176,186];
const esf=(la,lo)=>[Math.cos(la)*Math.sin(lo),Math.sin(la),Math.cos(la)*Math.cos(lo)];
const gira=p=>{const a=22*G;return [p[0],p[1]*Math.cos(a)-p[2]*Math.sin(a),p[1]*Math.sin(a)+p[2]*Math.cos(a)]},proy=p=>{const q=gira(p);return [O9[0]+q[0]*R9,O9[1]-q[1]*R9,q[2]]};
const visible=ps=>{const v=[];let a=null;for(const p of ps){const q=proy(p);if(q[2]>-.02){if(!a)v.push(a=[]);a.push([q[0],q[1]])}else a=null}return v};
const LO=-14*G;
const esfera=escena({
 tam:[700,372],
 controles:[barra('la','Latitud del punto',0,70,5,'X',v=>cifra(v,0)+'°'),barra('q','Dirección de la velocidad',0,360,5,'T',v=>cifra(v,0)+'°')],
 inicio:{la:35,q:40,c:0,v:0,p:0,m:0,k:0},libre:{c:1,v:1,p:1,m:1,k:1},ajuste:{la:35,q:40},
 pasos:[{ms:1700,a:{c:1}},{ms:1000,a:{v:1}},{ms:1000,a:{p:1}},{ms:1500,a:{m:1}},{ms:1200,a:{k:1}}],
 dibuja({la,q,c,v,p,m,k}){
  const a=la*G,e=[Math.cos(LO),0,-Math.sin(LO)],n=[-Math.sin(a)*Math.sin(LO),Math.cos(a),-Math.sin(a)*Math.cos(LO)],P=esf(a,LO),V=[Math.cos(q*G),Math.sin(q*G)],d=e.map((x,i)=>x*V[0]+n[i]*V[1]),su=(r,s,t)=>P.map((x,i)=>x+e[i]*r+n[i]*s);
  let s=punto(...O9,R9,C.Xs,C.X,2);
  for(let i=-2;i<=2;i++)s+=visible(veces(73,j=>esf(i*30*G,j*5*G))).map(x=>linea(x,C.X,1,'none','opacity=".4"')).join('');
  for(let i=0;i<6;i++)s+=visible(veces(73,j=>{const t=j*5*G;return [Math.sin(t)*Math.sin(i*30*G),Math.cos(t),Math.sin(t)*Math.cos(i*30*G)]})).map(x=>linea(x,C.X,1,'none','opacity=".4"')).join('');
  // El plano tangente, con franjas donde cambia la altura.
  const L=.72,esq=[[-L,-L],[L,-L],[L,L],[-L,L]].map(([x,y])=>proy(su(x,y)));
  s+=op(p,linea(esq,C.R,2,C.R,'fill-opacity=".14"'));
  s+=op(k,veces(5,i=>{const y=(i-2)*.3;return linea([proy(su(-L,y)),proy(su(L,y))],C.Y,2.2)}).join(''));
  const curva=veces(49,j=>{const t=(j/48-.38)*2.1*c;return P.map((x,i)=>x*Math.cos(t)+d[i]*Math.sin(t))});
  s+=visible(curva).map(x=>linea(x,C.X,3.4)).join('');
  const o=proy(P),f=proy(su(V[0]*.66*v,V[1]*.66*v));
  s+=op(v,vector(o,f,'T',4.6)+(v>.6?mat(f[0]+(f[0]>o[0]?14:-14),f[1]-8,'𝒗',{t:21,color:C.Tt,halo:true}):''))+punto(o[0],o[1],7.5,C.X,C.lamina,2.4);
  // El mapa plano: la misma velocidad, vista en longitud y latitud.
  const w=plano({x:[-90,90],y:[-45,90],en:[426,62,252,189],xs:[-60,0,60],ys:[-30,0,30,60],fx:x=>x+'°',fy:x=>x+'°'}),X=w.X(-14),Y=w.Y(la),esc=54;
  const dv=[V[0]/Math.cos(a),V[1]];
  s+=op(.12+.88*m,w.arte+fuerte(552,34,'la misma velocidad en el mapa',C.grafito,16)+op(m,vector([X,Y],[X+dv[0]*esc*m,Y-dv[1]*esc*m],'T',4.6))+punto(X,Y,7.5,C.X,C.lamina,2.4));
  s+=op(m*.999,arco([318,120],[378,120],12,'N',{g:2.2})+mat(348,98,'∂φ(𝒘)',{t:18}));
  s+=op(k,valor(540,336,'la altura cambia a razón de '+fija(Math.cos(a)*V[1]),'Y',{t:17}));
  return [lamina(s,700,372,'Una esfera con una curva, su velocidad en el plano tangente y la misma velocidad en un mapa plano')];
 },
 lee({la,q}){const a=la*G,V=[Math.cos(q*G),Math.sin(q*G)];return `En el mapa, el componente este–oeste se estira ${fija(1/Math.cos(a))} veces. En esta dirección, la altura cambia a razón de <b class="tY">${fija(Math.cos(a)*V[1])}</b>.`},
 meta:({la,q})=>la>0&&Math.abs(Math.sin(q*G))<.03
});

// ---------- 2.10 Donde hay esquinas ----------
const esquina=escena({
 tam:[700,360],
 controles:[barra('w','Punto <i>w</i>',-2,2,.1,'X'),barra('g','Pendiente que propones',-1.5,1.5,.1,'T')],
 inicio:{w:-1.2,g:-1,a:0,c:0},libre:{a:1,c:1},ajuste:{w:0,g:.5},
 pasos:[{ms:900,a:{w:-1}},{ms:1700,a:{w:1.2,g:1}},{ms:2600,a:{w:0,g:-.4,a:1}},{ms:1500,a:{g:1.4}},{ms:1400,a:{g:.4,c:1}}],
 dibuja({w,g,a,c}){
  const p=plano({x:[-2.3,2.3],y:[-1.2,2.3],en:[34,18,350,288],xs:[-2,-1,0,1,2],ys:[-1,0,1,2],cruz:true}),f=Math.abs,enE=Math.abs(w)<.05,vale=enE?Math.abs(g)<=1.0001:Math.abs(g-Math.sign(w))<.05;
  let s='';s+=op(a,linea([[p.X(0),p.Y(0)],[p.X(1.2),p.Y(1.2)],[p.X(1.2),p.Y(-1.2)]],'none',0,C.Ts)+linea([[p.X(0),p.Y(0)],[p.X(-1.2),p.Y(1.2)],[p.X(-1.2),p.Y(-1.2)]],'none',0,C.Ts));
  s+=p.arte+p.recta(g,f(w)-g*w,vale?C.T:C.Q,3)+p.curva(f,C.X,4,{n:92})+p.punto(w,f(w),C.X,8);
  s+=rotulo(p.X(.12),p.Y(1.92),'f(w) = |w|',C.Xt,18,'start')+valor(209,345,(vale?'pendiente permitida ':'pendiente no permitida ')+fija(g,1),vale?'T':'Q',{t:17});
  // La trampa: la misma función identidad, escrita con dos ReLU.
  const n=(x,y,t,T,k)=>punto(x,y,27,C.caja,C[T],2.2)+mat(x,y+6,t,{t:17,color:C[T+'t']})+(k?'':'');
  s+=op(.1+.9*c,rect(414,26,272,300,C.niebla,'none',0,10)+fuerte(550,56,'La identidad, disfrazada',C.tinta,18)+mat(550,86,'h(w)={ReLU}(w)−{ReLU}(−w)',{t:18,color:C.Xt})
   +linea([[466,176],[528,138]],C.raya,2)+linea([[466,186],[528,224]],C.raya,2)+linea([[574,138],[630,172]],C.raya,2)+linea([[574,224],[630,190]],C.raya,2)+n(446,181,'w','X')+n(551,134,'{ReLU}','X')+n(551,228,'{ReLU}','X')+n(650,181,'h','S')
   +texto(550,276,'derivada de verdad en 0:',C.grafito,16)+fuerte(660,276,'1',C.St,20)+texto(550,304,'si ReLU’(0) = 0:',C.grafito,16)+fuerte(660,304,'0',C.Qt,20)+mat(486,140,'0',{t:19,color:C.Qt})+mat(486,234,'0',{t:19,color:C.Qt}));
  return [lamina(s,700,360,'El valor absoluto con una recta que lo toca en la esquina, y la identidad escrita con dos ReLU')];
 },
 lee({w,g}){const e=Math.abs(w)<.05;return e?(Math.abs(g)<=1.0001?`En la esquina se vale cualquier pendiente entre −1 y 1. Con ${fija(g,1)}, la recta queda siempre por debajo de la función.${Math.abs(g)<.05?' Y con 0 se confirma que ahí está el mínimo.':''}`:'Con esa pendiente la recta corta a la función. No es una derivada generalizada de |<i>w</i>| en 0.'):`Fuera de la esquina solo hay una pendiente posible: <b class="tT">${w>0?1:'−1'}</b>.`},
 meta:({w,g})=>Math.abs(w)<.05&&Math.abs(g)<.05
});

return {tangente,estira,laderas,malla,pareja,caminos,curvatura,taylor,esfera,esquina};
})();
CURSO.m_curso_js.enciende(m_escenas_02_derivar_js);
})();
