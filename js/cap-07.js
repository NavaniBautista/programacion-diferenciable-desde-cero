'use strict';
(()=>{
const m_escenas_07_diferencias_js=(()=>{
// Capítulo 7. Derivar con restas: diferencias finitas, sus errores y el paso complejo.
const {C,n2,lamina,texto,fuerte,mat,rotulo,rect,punto,linea,raya,trazo,op,fase,entre,mezcla,cifra,fija,barra,elige,veces,uno,cual,valor,flecha,codigo,vector}=CURSO.m_dibujo_js;
const {plano}=CURSO.m_planos_js;
const {escena}=CURSO.m_guion_js;

// ---------- 7.1 Una resta y una división ----------
const f=x=>1.5+Math.sin(1.1*x+.4)*1.05+.12*x*x,df=x=>1.155*Math.cos(1.1*x+.4)+.24*x;
const p1=plano({x:[-2.4,3],y:[.2,3.8],en:[38,22,386,300],xs:[-2,-1,0,1,2,3],ys:[1,2,3]});
const restas=escena({
 tam:[720,380],
 controles:[barra('w','Punto <i>w</i>',-1,1.6,.05,'X'),barra('d','Separación δ',.02,1.3,.02,'T'),elige('m','Forma',['Hacia adelante','Centrada'],'R')],
 inicio:{w:.3,d:1.28,m:[1,0],t:0,k:0},libre:{t:1,k:0},ajuste:{w:.3,d:.8,m:[1,0]},
 pasos:[{ms:1300,a:{d:1.2}},{ms:1400,a:{t:1}},{ms:2200,a:{d:.6}},{ms:2600,parejo:true,a:{m:()=>[0,1],d:u=>1.2-.6*fase(u,.45,1)}},{ms:3600,parejo:true,a:{k:1,m:()=>[1,0]}}],
 dibuja({w,d,m,t,k}){
  const c=m[1]>.5,a=c?w-d:w,b=w+d,M=(f(b)-f(a))/(b-a),D=df(w),e=M-D,X=p1.X,Y=p1.Y;let s=op(1-k,p1.arte+op(t,p1.recta(D,f(w)-D*w,C.S,2.6))+p1.curva(f,C.X,3.4)+p1.recta(M,f(a)-M*a,C.T,2.8,{guion:'9 6'})
   +raya([X(a),Y(f(a))],[X(a),p1.b],C.suave)+raya([X(b),Y(f(b))],[X(b),p1.b],C.suave)+p1.punto(w,f(w),C.X,7.5)+(c?p1.punto(a,f(a),C.T,7):'')+p1.punto(b,f(b),C.T,7)+mat(X(a)-6,p1.b-8,c?'w−δ':'w',{t:18,color:c?C.Tt:C.Xt,halo:true,ancla:'end'})+mat(X(b)+6,p1.b-8,'w+δ',{t:18,color:C.Tt,halo:true,ancla:'start'}));
  const x=456;
  s+=op(1-k,mat(x,58,c?"{(}f(w+δ) − f(w−δ){) / }2δ":"{(}f(w+δ) − f(w){) / }δ",{t:20,color:C.Tt,ancla:'start'})+fuerte(x+240,96,fija(M,3),C.Tt,24,'end')+op(t,texto(x,146,'la verdadera',C.St,18,'start')+fuerte(x+240,146,fija(D,3),C.St,22,'end')+linea([[x,164],[x+240,164]],C.raya,1.5)+texto(x,196,'error',C.Qt,18,'start')+fuerte(x+240,196,fija(Math.abs(e),4),C.Qt,24,'end')
   +rect(x,212,240,12,C.niebla,'none',0,6)+rect(x,212,entre(Math.abs(e)/.6)*240,12,C.Q,'none',0,6)+texto(x,262,'con la mitad de δ, el error',C.grafito,16.5,'start')+texto(x,284,c?'baja a la cuarta parte':'baja más o menos a la mitad',C.grafito,16.5,'start')));
  // Para el gradiente completo hay que mover cada parámetro por separado.
  if(k>.01){const n=8,N=n*n,on=k*(N+1);s+=op(Math.min(1,k*6),fuerte(360,48,'para un gradiente con 64 parámetros',C.grafito,19)
    +veces(N,i=>{const X0=212+(i%n)*37,Y0=68+Math.floor(i/n)*29,u=entre(on-1-i);return rect(X0,Y0,32,24,u>.5?C.Ts:C.caja,u>.5?C.T:C.raya,1.6,5)+(u>.5?mat(X0+16,Y0+17,'δ',{t:15,color:C.Tt}):'')}).join('')
    +fuerte(360,334,`${Math.min(N+1,Math.ceil(on))} corridas del programa`,C.Qt,21))}
  return [lamina(s,720,380,'Una curva, su tangente y la recta que pasa por dos puntos cercanos')];
 },
 lee({w,d,m}){const c=m[1]>.5,M=c?(f(w+d)-f(w-d))/2/d:(f(w+d)-f(w))/d;return `Con δ = ${cifra(d)}, la resta da <b class="tT">${fija(M,3)}</b> y la derivada es <b class="tS">${fija(df(w),3)}</b>. El error es <b class="tQ">${fija(Math.abs(M-df(w)),4)}</b>.`},
 meta:({w,d,m})=>m[1]>.5&&d>=.3&&Math.abs((f(w+d)-f(w-d))/2/d-df(w))<.01
});

// ---------- 7.2 Dos errores que se pelean ----------
const sp=x=>Math.log(1+Math.exp(x)),lg=x=>1/(1+Math.exp(-x)),W0=1,D0=lg(W0);
const FORM=[d=>(sp(W0+d)-sp(W0))/d,d=>(sp(W0+d)-sp(W0-d))/(2*d),d=>(-sp(W0+2*d)+8*sp(W0+d)-8*sp(W0-d)+sp(W0-2*d))/(12*d)];
const err=(k,e)=>Math.max(Math.abs(FORM[k](10**e)-D0),1e-16),COLF=['T','X','R'],NOMF=['hacia adelante','centrada','con 4 puntos'];
const memoE=veces(3,k=>veces(321,i=>{const e=-15+i*15/320;return [e,Math.log10(err(k,e))]}));
const precision=escena({
 tam:[720,416],
 controles:[barra('e','δ',-15,0,.25,'T',v=>'10^'+cifra(v)),elige('m','Forma',['Hacia adelante','Centrada','Con 4 puntos'],'R')],
 inicio:{e:-.5,m:[1,0,0],v:0,c:0,h:0},libre:{v:1,c:1,h:1},ajuste:{e:-2,m:[1,0,0]},
 pasos:[{ms:3400,parejo:true,a:{e:-7.5,v:.5}},{ms:3200,parejo:true,a:{e:-14,v:1}},{ms:1900,a:{e:-8}},{ms:3000,parejo:true,a:{m:()=>[0,1,0],c:1,e:u=>-1-4.3*u}},{ms:2600,parejo:true,a:{m:()=>[0,0,1],h:1,e:u=>-1-2.1*u}}],
 dibuja({e,m,v,c,h}){
  const k=cual(m),d=10**e,A=sp(W0+d),B=k?sp(W0-d):sp(W0),q=plano({x:[-15,0],y:[-16,0],en:[74,150,616,212]}),E=err(k,e);let s='';
  // Los dos números que se restan, con todas sus cifras. Las que coinciden se pierden.
  const cif=x=>x.toFixed(16),a=cif(A),b=cif(B);let ig=0;while(ig<a.length&&a[ig]===b[ig])ig++;
  const fila=(y,n,t)=>mat(150,y,n,{t:18,color:C.grafito,ancla:'end'})+[...t].map((ch,i)=>codigo(166+i*17.5,y,ch,i<ig?C.suave:C.Tt,23,'middle',i<ig?'opacity=".55"':'font-weight="700"')).join('');
  s+=fila(34,'f(w+δ)',a)+fila(66,k?'f(w−δ)':'f(w)',b)+linea([[158,78],[490,78]],C.raya,1.5);
  const quedan=Math.max(0,a.length-Math.max(ig,2));s+=texto(520,34,'al restar quedan',C.grafito,16,'start')+fuerte(520,62,quedan+(quedan===1?' cifra buena':' cifras buenas'),quedan<5?C.Qt:C.St,20,'start');
  s+=texto(74,132,'error',C.grafito,16,'start');
  for(let y=-16;y<=0;y+=4)s+=linea([[q.l,q.Y(y)],[q.r,q.Y(y)]],C.linea,1)+mat(66,q.Y(y)+6,y?`10^{${y}}`:'1',{t:15.5,color:C.suave,ancla:'end'});
  for(let x=-15;x<=0;x+=3)s+=linea([[q.X(x),q.u],[q.X(x),q.b]],C.linea,1)+mat(q.X(x),q.b+22,x?`10^{${x}}`:'1',{t:15.5,color:C.suave});
  s+=linea([[q.l,q.b],[q.r,q.b]],C.raya,1.5)+mat(382,q.b+44,'δ',{t:20,color:C.Tt});
  // Lo ya recorrido por el punto, de derecha a izquierda.
  const desde=v<1?e:-15;s+=q.quebrada(memoE[0].filter(p=>p[0]>=desde-1e-9||c>0),C.T,k===0?2.6:1.6,k===0?'':'opacity=".45"');
  s+=op(c,q.quebrada(memoE[1].filter(p=>c<1&&k===1?p[0]>=e:true),C.X,k===1?2.6:1.6,k===1?'':'opacity=".45"'))+op(h,q.quebrada(memoE[2].filter(p=>h<1&&k===2?p[0]>=e:true),C.R,k===2?2.6:1.6,k===2?'':'opacity=".45"'));
  s+=op(Math.min(1,v*2)*.95,rotulo(q.X(-1.6),q.Y(-14.2),'domina el truncamiento',C.St,15.5,'end'))+op(entre(v*2-1),rotulo(q.X(-14.6),q.Y(-14.2),'domina el redondeo',C.Qt,15.5,'start'));
  s+=q.punto(e,Math.log10(E),C[COLF[k]],8)+fuerte(690,132,NOMF[k]+': error '+E.toExponential(0).replace('e-','·10⁻').replace(/\d+$/,x=>[...x].map(t=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[t]).join('')),C[COLF[k]+'t'],17,'end');
  return [lamina(s,720,416,'El error de las diferencias finitas según la separación, en escala de potencias de diez')];
 },
 lee({e,m}){const k=cual(m);return `Con δ = 10<sup>${cifra(e)}</sup>, la fórmula ${NOMF[k]} se equivoca en <b class="tQ">10<sup>${cifra(Math.log10(err(k,e)),1)}</sup></b>.`},
 meta:({e,m})=>cual(m)===2&&err(2,e)<1e-12
});

// ---------- 7.3 Un paso en otra dirección ----------
const spc=(x,y)=>{const a=1+Math.exp(x)*Math.cos(y),b=Math.exp(x)*Math.sin(y);return [.5*Math.log(a*a+b*b),Math.atan2(b,a)]};
// Para pasos muy chicos, la parte imaginaria se calcula sin perder cifras: seno y arcotangente son exactos cerca de cero.
const compl=e=>{const d=10**e;return Math.max(Math.abs(spc(W0,d)[1]/d-D0),1.1e-16)};
const memoC=veces(241,i=>{const e=-15+i*15/240;return [e,Math.log10(compl(e))]});
const complejo=escena({
 tam:[720,400],
 controles:[barra('e','δ',-15,0,.25,'T',v=>'10^'+cifra(v))],
 inicio:{d:.05,e:0,a:0,r:0},libre:{d:1,a:1,r:1},ajuste:{e:-1},
 pasos:[{ms:1800,a:{d:1.3}},{ms:1500,a:{a:1}},{ms:2600,a:{d:.4}},{ms:1300,a:{r:1}},{ms:3600,parejo:true,a:{e:-14}}],
 dibuja({d,e,a,r}){
  const z=spc(W0,d),p=plano({x:[.2,2.2],y:[-.25,1.55],en:[30,40,190,190],xs:[1,2],ys:[0,1]}),q=plano({x:[.4,2.1],y:[-.25,1.35],en:[272,40,190,190],xs:[1,2],ys:[0,1]});let s='';
  s+=mat(125,24,'z',{t:20,color:C.Xt})+p.arte+linea([[p.l,p.Y(0)],[p.r,p.Y(0)]],C.raya,2)+flecha(p.X(W0),p.Y(0),p.X(W0),p.Y(d),C.T,4)+p.punto(W0,0,C.X,7)+mat(p.X(W0)-10,p.Y(d/2)+6,'iδ',{t:20,color:C.Tt,ancla:'end',halo:true})+mat(p.X(W0)+13,p.b-7,'w',{t:18,color:C.Xt,halo:true});
  s+=flecha(230,136,258,136,C.raya,2.4)+mat(367,24,'f(z)',{t:20,color:C.Xt})+q.arte+linea([[q.l,q.Y(0)],[q.r,q.Y(0)]],C.raya,2)+q.curva(x=>0,'none',0);
  const tr=veces(40,i=>{const t=d*i/39,w=spc(W0,t);return [w[0],w[1]]});s+=q.quebrada(tr,C.T,2.4,'stroke-dasharray="4 4"');
  s+=op(a,linea([[q.X(z[0]),q.Y(0)],[q.X(z[0]),q.Y(z[1])]],C.S,4.4)+rotulo(q.X(z[0])+9,q.Y(z[1]/2)+6,'≈ δ·f′(w)',C.St,16,'start'))+q.punto(sp(W0),0,C.X,7)+q.punto(z[0],z[1],C.T,7);
  s+=op(a,texto(30,276,'parte imaginaria / δ',C.St,17,'start')+fuerte(224,276,fija(z[1]/d,4),C.St,20,'start')+texto(30,306,'derivada verdadera',C.grafito,17,'start')+fuerte(224,306,fija(D0,4),C.grafito,20,'start')+texto(30,350,'No hay ninguna resta:',C.grafito,16,'start')+texto(30,372,'no se pierde ninguna cifra.',C.grafito,16,'start'));
  // La comparación con las otras fórmulas.
  const g=plano({x:[-15,0],y:[-16.4,0],en:[536,56,160,252]});let h='';
  for(let y=-16;y<=0;y+=4)h+=linea([[g.l,g.Y(y)],[g.r,g.Y(y)]],C.linea,1)+mat(g.l-8,g.Y(y)+6,y?`10^{${y}}`:'1',{t:14.5,color:C.suave,ancla:'end'});
  for(const x of [-15,-10,-5,0])h+=mat(g.X(x),g.b+22,x?`10^{${x}}`:'1',{t:14.5,color:C.suave});
  h+=linea([[g.l,g.b],[g.r,g.b]],C.raya,1.5)+fuerte(616,34,'error según δ',C.grafito,16)+g.quebrada(memoE[0],C.T,1.4,'opacity=".6"')+g.quebrada(memoE[1],C.X,1.4,'opacity=".6"')+g.quebrada(memoC,C.S,3)+g.punto(e,Math.log10(compl(e)),C.S,7.5)+rotulo(616,g.Y(-15.1)-9,'paso complejo',C.St,14.5);
  s+=op(.12+.88*r,h+(r>.5?mat(616,374,`{error }10^{${cifra(Math.log10(compl(e)),0)}}`,{t:19,color:C.St}):''));
  return [lamina(s,720,400,'Un paso pequeño en la dirección imaginaria y la imagen que produce')];
 },
 lee({e}){return `Con δ = 10<sup>${cifra(e)}</sup>, el paso complejo se equivoca en <b class="tS">10<sup>${cifra(Math.log10(compl(e)),1)}</sup></b>. No empeora al hacer δ más chica.`},
 meta:({e})=>compl(e)<1e-10&&e>=-4.3
});

return {restas,precision,complejo};
})();
CURSO.m_curso_js.enciende(m_escenas_07_diferencias_js);
})();
