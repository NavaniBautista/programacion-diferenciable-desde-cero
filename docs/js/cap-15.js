'use strict';
(()=>{
const m_escenas_15_optimizar_js=(()=>{
// Capítulo 15. Qué se puede saber de una función, qué se le puede suponer y qué tan rápido se puede bajar.
const {C,n2,lamina,texto,fuerte,mat,rotulo,rect,punto,linea,raya,trazo,op,fase,entre,mezcla,cifra,fija,miles,barra,elige,veces,uno,cual,valor,flecha,cable,mover,suave,llave,si,no}=CURSO.m_dibujo_js;
const {plano}=CURSO.m_planos_js;
const {escena}=CURSO.m_guion_js;
const suma=v=>v.reduce((a,b)=>a+b,0);

// ---------- 15.1 Bajar con niebla ----------
const LN=w=>.16*(w-1.35)**2+.42*Math.log(Math.cosh(1.3*(w-1.35)))+.25,DN=w=>.32*(w-1.35)+.546*Math.tanh(1.3*(w-1.35)),HN=w=>.32+.7098/Math.cosh(1.3*(w-1.35))**2,W0N=-1.85,ORDEN=['Solo el valor','Y la pendiente','Y la curvatura'];
// Un paso con cada tipo de información. Sin pendiente, se prueban los dos lados.
const avanza=(w,g,k)=>k===0?[w-g*.55,w,w+g*.55].reduce((a,b)=>LN(b)<LN(a)?b:a):k===1?w-g*DN(w):w-DN(w)/(HN(w)+.35/g);
const andaN=(g,k)=>{const v=[W0N];for(let i=0;i<12;i++)v.push(entre(avanza(v[i],g,k),-3.2,3.2));return v};
const niebla=escena({
 tam:[720,396],
 controles:[elige('k','Qué se puede preguntar',ORDEN,'X'),barra('g','Tamaño del paso γ',.1,3,.1,'P'),barra('t','Paso',0,10,1,'N',v=>cifra(v,0))],
 inicio:{k:[1,0,0],g:1,t:0,m:0,q:0,s:.02},libre:{m:1,q:1,s:1},ajuste:{k:[0,1,0],g:.5,t:3},
 pasos:[{ms:1500,a:{s:1}},{ms:1700,a:{k:()=>[0,1,0]}},{ms:1800,a:{m:1}},{ms:1600,a:{q:1,t:1}},{ms:3400,parejo:true,a:{t:6}}],
 dibuja({k,g,t,m,q,s}){
  const K=cual(k),p=plano({x:[-3.2,3.2],y:[0,3.5],en:[30,20,460,316],xs:[]}),v=andaN(g,K),f=Math.floor(t+1e-6),z=t-f,w=mezcla(v[f],v[f+1],z),L=LN(w),d=DN(w),X=p.X;let a=p.arte;
  // La niebla: la función está ahí, pero solo se conoce donde se ha preguntado.
  a+=op(.18+.5*(1-s),p.curva(LN,C.N,3,{guion:'3 7'}));
  const r=[.06,.5,1.05][K]*mezcla(.2,1,s);a+=op(Math.min(1,.2+s),p.curva(LN,C.X,4.6,{de:Math.max(-3.2,w-r),a:Math.min(3.2,w+r),n:40}));
  for(let i=0;i<=f;i++)a+=op(i===f?1:.55,p.punto(v[i],LN(v[i]),C.X,i===f&&z<.01?0:5));
  // El modelo que se arma con lo que se sabe, y el término que pide no alejarse.
  if(K>0){const mod=x=>L+d*(x-w)+(K>1?.5*HN(w)*(x-w)**2:0),pr=x=>mod(x)+(x-w)**2/2/(K>1?g/.35:g),sig=v[Math.min(12,f+1)];
   a+=op((k[1]+k[2])*(1-.55*m),p.curva(mod,C.T,3))+op(m,p.curva(pr,C.P,3.2,{n:160})+raya([X(sig),p.Y(entre(pr(sig),0,3.5))],[X(sig),p.b],C.P,2,'5 5')+(pr(sig)>0?p.punto(sig,pr(sig),C.P,6.5):''))}
  else a+=op(m,[-1,1].map(i=>{const x=w+i*g*.55;return Math.abs(x)<3.2?p.punto(x,LN(x),C.P,5.5):''}).join(''));
  a+=p.punto(w,L,C.X,8.5)+op(q,mat(X(w),p.b+24,'w',{t:19,color:C.Xt}));
  const x0=522;a+=texto(x0,52,'se conoce',C.grafito,16,'start')+mat(x0,84,'L(w) = '+fija(L),{t:19,color:C.Xt,ancla:'start'})+op(entre(k[1]+k[2]),mat(x0,114,'∇L(w) = '+fija(d),{t:19,color:C.Tt,ancla:'start'}))+op(k[2],mat(x0,144,'∇^2L(w) = '+fija(HN(w)),{t:19,color:C.Rt,ancla:'start'}));
  a+=op(m*(K?1:0),linea([[x0,190],[x0+26,190]],C.T,3.4)+texto(x0+36,196,'modelo de L',C.Tt,15.5,'start')+linea([[x0,218],[x0+26,218]],C.P,3.4)+texto(x0+36,224,'modelo + distancia',C.Pt,15.5,'start')+punto(x0+13,248,6.5,C.P)+texto(x0+36,253,'el siguiente punto',C.Pt,15.5,'start'));
  a+=op(q,texto(x0,300,'paso '+f,C.grafito,16,'start')+texto(x0,324,'falta bajar',C.grafito,16,'start')+fuerte(700,324,fija(L-.25,3),L-.25<.02?C.St:C.Xt,18,'end'));
  return [lamina(a,720,396,'Una función tapada por la niebla, de la que solo se conoce lo que se pregunta en un punto')];
 },
 lee({k,g,t}){const K=cual(k),L=LN(andaN(g,K)[Math.round(t)])-.25;return `${['Sin pendiente hay que probar a los dos lados.','Con la pendiente se sabe hacia dónde, pero no qué tan lejos.','Con la curvatura también se sabe más o menos qué tan lejos.'][K]} Después de ${Math.round(t)} ${Math.round(t)===1?'paso':'pasos'} falta bajar <b class="tX">${fija(L,3)}</b>.`},
 meta:({k,g,t})=>k[1]>.5&&Math.round(t)<=3&&Math.round(t)>0&&LN(andaN(g,1)[Math.round(t)])-.25<.01
});

// ---------- 15.2 Entre dos parábolas ----------
const fB=w=>.13*w*w+.62*Math.log(Math.cosh(1.35*(w-.3)))+.3,dB=w=>.26*w+.837*Math.tanh(1.35*(w-.3)),MUB=.26,BEB=.26+.837*1.35,CLASE=['Convexa','Suave','Fuertemente convexa','Las dos'],WMB=(()=>{let a=-1,b=1;for(let i=0;i<50;i++){const m=(a+b)/2;dB(m)>0?b=m:a=m}return a})();
const bandas=escena({
 tam:[720,392],
 controles:[barra('w','Punto <i>w</i>',-2.4,2.4,.05,'X'),elige('c','Clase',CLASE,'R'),barra('b','β',.4,2.4,.05,'R'),barra('m','μ',.05,1,.05,'S')],
 inicio:{w:-2.2,c:[1,0,0,0],b:.5,m:.05,s:0},libre:{s:0},ajuste:{w:-1.5,c:[0,1,0,0],b:.7,m:.25},
 pasos:[{ms:3000,a:{w:1.5}},{ms:2200,parejo:true,a:{s:1}},{ms:2600,a:{c:()=>[0,1,0,0],b:1.4,s:0,w:-.6}},{ms:2400,a:{c:()=>[0,0,1,0],m:.25}},{ms:2600,a:{c:()=>[0,0,0,1],w:1.3}}],
 dibuja({w,c,b,m,s}){
  const p=plano({x:[-2.6,2.6],y:[-.5,3.6],en:[30,16,460,340],xs:[-2,-1,0,1,2]}),L=fB(w),d=dB(w),T=x=>L+d*(x-w),U=x=>T(x)+b/2*(x-w)**2,D=x=>T(x)+m/2*(x-w)**2,usa=c[1]+c[3],usm=c[2]+c[3];let a=p.arte;
  // Donde falla la cota se marca en rojo.
  const falla=(F,abajo)=>{const zs=[];let t=[];for(let i=0;i<=160;i++){const x=-2.6+5.2*i/160,mal=abajo?F(x)>fB(x)+2e-3:F(x)<fB(x)-2e-3;if(mal)t.push([x,fB(x)]);else{if(t.length>1)zs.push(t);t=[]}}if(t.length>1)zs.push(t);return zs},zu=usa>.5?falla(U,false):[],zd=usm>.5?falla(D,true):[];
  if(c[3]>.01)a+=op(c[3]*.8,p.sombra(x=>Math.min(U(x),3.6),C.Rs,{hasta:x=>Math.max(D(x),-.5)}));
  a+=p.curva(T,C.T,2.6)+op(usa,p.curva(U,C.R,3.4))+op(usm,p.curva(D,C.S,3.4))+p.curva(fB,C.X,4.4);
  a+=[...zu,...zd].map(z=>p.quebrada(z,C.Q,7,'opacity=".55"')).join('');
  // La secante de una función convexa queda arriba.
  const u=-1.9,v=1.2;a+=op(entre(s*4),(()=>{const t=entre(s*1.4-.3),q=mezcla(u,v,t),h=mezcla(fB(u),fB(v),t);return linea([[p.X(u),p.Y(fB(u))],[p.X(v),p.Y(fB(v))]],C.P,3.4)+p.punto(u,fB(u),C.P,6)+p.punto(v,fB(v),C.P,6)+raya([p.X(q),p.Y(h)],[p.X(q),p.Y(fB(q))],C.P,2,'4 4')+p.punto(q,h,C.P,7)})());
  a+=p.punto(w,L,C.X,8);
  const x0=516,bien=!zu.length&&!zd.length,ren=(y,t,T,o)=>op(o,linea([[x0,y-5],[x0+26,y-5]],C[T],3.6)+texto(x0+36,y,t,C[T+'t'],15.5,'start'));
  a+=ren(46,'la función','X',1)+ren(74,'su tangente','T',1)+ren(102,'cota de arriba, β = '+fija(b),'R',usa)+ren(usa>.5?130:102,'cota de abajo, μ = '+fija(m),'S',usm);
  a+=op(c[0]*(1-s)+(1-c[0]),rect(x0-8,176,204,92,bien?C.Ss:C.Qs,'none',0,10)+(c[0]>.5?texto(x0+4,204,'la tangente queda',C.St,16,'start')+texto(x0+4,228,'siempre abajo',C.St,16,'start'):texto(x0+4,204,bien?'las cotas se cumplen':'la cota no se cumple',bien?C.St:C.Qt,16,'start')+texto(x0+4,228,bien?'desde este punto':'en lo marcado en rojo',bien?C.St:C.Qt,16,'start')));
  a+=op(s*c[0],rect(x0-8,176,204,92,C.Ps,'none',0,10)+texto(x0+4,204,'la secante queda',C.Pt,16,'start')+texto(x0+4,228,'siempre arriba',C.Pt,16,'start'));
  a+=op(c[3],texto(x0,306,'el mínimo tiene que',C.Rt,15.5,'start')+texto(x0,328,'estar en la franja',C.Rt,15.5,'start'));
  return [lamina(a,720,392,'Una función convexa con su tangente en un punto y las parábolas que la encierran')];
 },
 lee({c,b,m}){const k=cual(c);return k===0?'La tangente en cualquier punto queda abajo de la función.':k===1?`La mayor curvatura de esta función es ${fija(BEB)}. ${b<BEB?'Con esta β hay puntos en los que la parábola se mete abajo.':'Con esta β la parábola siempre queda arriba.'}`:k===2?`La menor curvatura es un poco más que ${fija(MUB)}. ${m>MUB+.01?'Con esta μ la cota puede fallar.':'Con esta μ la cota siempre se cumple.'}`:'Conocer β y μ es saber entre qué dos parábolas está todo lo que falta por ver.'},
 meta:({c,b})=>c[1]>.5&&b>=BEB&&b<BEB+.05
});

// ---------- 15.3 Carreras contra el error ----------
const RITMO=[['1/√t',t=>.5*Math.log10(1/t),'Q'],['1/t',t=>-Math.log10(t),'P'],['1/t^2',t=>-2*Math.log10(t),'T'],['c^t',(t,c)=>(t-1)*Math.log10(c),'X'],['{cuadrático}',(t,c)=>(2**(t-1)-1)*Math.log10(c)*1,'S']];
const cuantos=[e=>10**(2*e),e=>10**e,e=>10**(e/2),(e,c)=>1-e/Math.log10(c),(e,c)=>1+Math.log2(1-e/Math.log10(c))];
const rapidez=escena({
 tam:[720,400],
 controles:[barra('e','Error buscado',1,12,1,'S',v=>'10^−'+cifra(v,0)),barra('c','Factor <i>c</i>',.5,.94,.02,'X')],
 inicio:{n:1.2,e:3,c:.8,l:0,q:0,m:0,r:0},libre:{n:60,l:1,q:1,m:1,r:1},ajuste:{e:3,c:.8},
 pasos:[{ms:2800,parejo:true,a:{n:60}},{ms:1500,a:{l:1}},{ms:1500,a:{q:1}},{ms:1600,a:{m:1}},{ms:3000,a:{e:9,r:1},ventana:{r:[0,.3]}}],
 dibuja({n,e,c,l,q,m,r}){
  const p=plano({x:[0,60],y:[-13,.4],en:[56,20,380,320],xs:[0,20,40,60],nx:'vueltas'});let a='';for(let y=-12;y<=0;y+=3)a+=linea([[p.l,p.Y(y)],[p.r,p.Y(y)]],C.linea,1)+mat(p.l-8,p.Y(y)+6,y?`10^{${y}}`:'1',{t:15,color:C.suave,ancla:'end'});a+=p.arte;
  const E=Math.round(e*100)/100,op3=[1,1,1,l,q];
  a+=op(m,raya([p.l,p.Y(-E)],[p.r,p.Y(-E)],C.S,2.6,'8 6'));
  RITMO.forEach(([,f,T],i)=>{const M=Math.min(60,n);a+=op(op3[i],p.quebrada(veces(121,j=>1+(M-1)*j/120).map(t=>[t,Math.max(-13.4,f(t,c))]).filter((z,j,v)=>!j||v[j-1][1]>-13.4),C[T],i>2?4:3.2))});
  a+=op(l,rotulo(p.X(56),p.Y(Math.max(-12.4,55*Math.log10(c)))+(55*Math.log10(c)<-11?-10:-12),'lineal',C.Xt,15.5,'end'))+op(q,rotulo(p.X(9),p.Y(-11.4),'cuadrático',C.St,15.5,'start'))+rotulo(p.X(59),p.Y(-.88)-9,'sublineales',C.Pt,15.5,'end');
  // Cuántas vueltas hacen falta para bajar del error buscado.
  const x0=466,T=cuantos.map(f=>Math.max(1,f(E,c)));
  a+=op(.12+.88*Math.max(m,n>20?.5*l:0),texto(x0,40,'vueltas para llegar a',C.grafito,16,'start')+mat(700,40,`10^{−${Math.round(E)}}`,{t:18,color:C.St,ancla:'end'})+RITMO.map(([s,,K],i)=>{const y=80+i*52,lg=Math.log10(T[i]),tx=T[i]<1e6?miles(Math.ceil(T[i]-1e-9)):`10^{${Math.round(lg)}}`;return op(op3[i],mat(x0,y,s,{t:19,color:C[K+'t'],ancla:'start'})+(T[i]<1e6?fuerte(700,y,tx,C[K+'t'],17,'end'):mat(700,y,tx,{t:19,color:C[K+'t'],ancla:'end'}))+rect(x0,y+8,234,12,C.niebla,'none',0,3)+rect(x0,y+8,Math.max(4,234*Math.min(1,lg/12)),12,C[K],'none',0,3))}).join(''));
  a+=op(r,texto(x0,358,'cada barra crece diez veces',C.suave,15,'start')+texto(x0,378,'por cada '+cifra(234/12,0)+' puntos de ancho',C.suave,15,'start'));
  return [lamina(a,720,400,'Cinco maneras de acercarse a cero, en escala logarítmica, y cuántas vueltas necesita cada una')];
 },
 lee({e,c}){const T=cuantos.map(f=>Math.max(1,f(Math.round(e),c)));return `Para un error de 10<sup>−${Math.round(e)}</sup>, un método que baja como 1/t necesita ${T[1]<1e7?miles(T[1]):'10<sup>'+Math.round(e)+'</sup>'} vueltas. Uno lineal con c = ${fija(c)} necesita <b class="tX">${Math.ceil(T[3])}</b>.`},
 meta:({e,c})=>{const T=cuantos.map(f=>f(Math.round(e),c));return T[2]/T[3]>1e3}
});

return {niebla,bandas,rapidez};
})();
CURSO.m_curso_js.enciende(m_escenas_15_optimizar_js);
})();
