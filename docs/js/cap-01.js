'use strict';
(()=>{
const m_escenas_01_idea_js=(()=>{
// Capítulo 1. Un programa con perillas y lo que cuesta probar a ciegas.
const {C,n2,lamina,texto,fuerte,mat,rotulo,rect,punto,linea,trazo,op,fase,entre,cifra,fija,miles,barra,junta,veces,valor,punta,mezcla}=CURSO.m_dibujo_js;
const {plano,programa}=CURSO.m_planos_js;
const {escena}=CURSO.m_guion_js;

// ---------- 1.1 Tres perillas ----------
const DATOS=[-1.6,-1.25,-.95,-.6,-.3,0,.35,.7,1,1.3,1.6].map((x,i)=>[x,.35-.55*x+.62*x*x+[.07,-.06,.04,-.05,.06,-.04,.05,-.07,.03,-.05,.06][i]]);
const f3=(w,x)=>w[0]+w[1]*x+w[2]*x*x,error=w=>DATOS.reduce((s,[x,y])=>s+(f3(w,x)-y)**2,0)/DATOS.length;
const grad=w=>DATOS.reduce((g,[x,y])=>{const r=2*(f3(w,x)-y)/DATOS.length;return [g[0]+r,g[1]+r*x,g[2]+r*x*x]},[0,0,0]);
// El camino que sigue el descenso de gradiente, para recorrerlo en el último paso.
const RUTA=(()=>{let w=[1.1,0,0];const r=[w];for(let i=0;i<90;i++){const g=grad(w);w=w.map((x,k)=>x-.16*g[k]);r.push(w)}return r})();
const enRuta=(u,k)=>{const q=u*(RUTA.length-1),i=Math.min(RUTA.length-2,Math.floor(q));return mezcla(RUTA[i][k],RUTA[i+1][k],q-i)};
const p1=plano({x:[-1.8,1.8],y:[-.6,3.4],en:[318,26,346,322],xs:[-1,0,1],ys:[0,1,2,3],cruz:true});
function perilla(x,y,v,nombre,g,verG){
 const a=q=>(-90+q/2*135)*Math.PI/180,R=33,r=[R*Math.cos(a(v)),R*Math.sin(a(v))];
 let s=punto(x,y,R+7,C.Ps,C.P,2)+trazo(`M${n2(x+(R+13)*Math.cos(a(-2)))} ${n2(y+(R+13)*Math.sin(a(-2)))}A${R+13} ${R+13} 0 1 1 ${n2(x+(R+13)*Math.cos(a(2)))} ${n2(y+(R+13)*Math.sin(a(2)))}`,C.raya,2);
 s+=linea([[x+r[0]*.25,y+r[1]*.25],[x+r[0],y+r[1]]],C.Pt,6)+mat(x-82,y+7,nombre,{t:25,color:C.Pt})+fuerte(x+76,y+6,fija(v),C.tinta,18);
 // La flecha rosa va contra el gradiente: hacia donde el error baja.
 const L=entre(-g*.75,-1.25,1.25);
 if(verG>0&&Math.abs(L)>.03){const q=R+22,b=a(v),e=b+L,n=14,ps=veces(n+1,i=>[x+q*Math.cos(b+(e-b)*i/n),y+q*Math.sin(b+(e-b)*i/n)]);s+=op(verG,linea(ps.slice(0,-1),C.Y,4.5)+punta(...ps.at(-1),e+(L>0?1:-1)*Math.PI/2,C.Y,Math.min(17,8+Math.abs(L)*12)))}
 return s;
}
const w3=v=>cifra(v);
const perillas=escena({
 tam:[680,376],
 controles:[barra('a','w<sub>1</sub>',-2,2,.05,'P',w3),barra('b','w<sub>2</sub>',-2,2,.05,'P',w3),barra('c','w<sub>3</sub>',-2,2,.05,'P',w3)],
 inicio:{a:1.6,b:.5,c:-.35,e:0,g:0},libre:{e:1,g:1},ajuste:{a:0,b:0,c:0},
 pasos:[{ms:1300,a:{a:0,b:0,c:0,e:.001}},{ms:1500,a:{a:1.1}},{ms:1100,a:{e:1}},{ms:1000,a:{g:1}},{ms:4200,parejo:true,a:{a:u=>enRuta(u,0),b:u=>enRuta(u,1),c:u=>enRuta(u,2)}}],
 dibuja({a,b,c,e,g}){
  const w=[a,b,c],G=grad(w),E=error(w);
  let s=perilla(130,62,a,'w_1',G[0],g)+perilla(130,166,b,'w_2',G[1],g)+perilla(130,270,c,'w_3',G[2],g);
  s+=fuerte(130,346,'error '+E.toFixed(3),C.Qt,20,'middle',`opacity="${n2(Math.max(e,.001))}"`);
  s+=p1.arte+op(e,DATOS.map(([x,y])=>{const q=f3(w,x);return linea([[p1.X(x),p1.Y(y)],[p1.X(x),p1.Y(entre(q,-.6,3.4))]],C.Q,2.4)}).join(''));
  s+=p1.curva(x=>f3(w,x),C.X,3.6)+DATOS.map(([x,y])=>p1.punto(x,y,C.S,6.5)).join('');
  return [lamina(s,680,376,'Tres perillas controlan una curva que debe pasar cerca de once puntos')];
 },
 lee({a,b,c}){const E=error([a,b,c]);return `El error es <b class="tQ">${E.toFixed(3)}</b>. ${E<.02?'Casi no queda nada que corregir: las flechas rosas desaparecieron.':'Gira cada perilla hacia donde señala su flecha.'}`},
 meta:({a,b,c})=>error([a,b,c])<.05
});

// ---------- 1.2 Probar a ciegas ----------
const UNIV=13.8e9,ANO=3.156e7;
function tiempo(P){const s=10**P/1e6;return s<1e-3?'nada':s<1?cifra(s*1000)+' ms':s<60?cifra(s)+' s':s<3600?cifra(s/60,0)+' min':s<86400?cifra(s/3600,1)+' horas':s<ANO?cifra(s/86400,0)+' días':s<1e3*ANO?miles(s/ANO)+' años':s<1e6*ANO?cifra(s/ANO/1e3,0)+' mil años':s<1e9*ANO?cifra(s/ANO/1e6,0)+' millones de años':s<1e12*ANO?cifra(s/ANO/1e9,s/ANO<1e10?1:0)+' mil millones de años':'más de un billón de años'}
const ciegas=escena({
 tam:[680,356],
 controles:[barra('P','Número de perillas',1,30,1,'P',v=>cifra(v,0))],
 inicio:{P:1,k:0,r:0},libre:{k:1,r:1},ajuste:{P:4},
 pasos:[{ms:1500,parejo:true,a:{r:1}},{ms:1300,a:{P:2}},{ms:1300,a:{P:3}},{ms:2600,a:{P:20}},{ms:1200,a:{k:1}}],
 dibuja({P,k,r}){
  // La cuadrícula: una fila, un cuadro y un cubo de puntos, vistos de lado.
  const d2=fase(P,1,2),d3=fase(P,2,3),mas=fase(P,3.3,4);let s='',v='';
  const cx=54,cy=250,e=19;
  for(let z=9;z>=0;z--)for(let y=0;y<10;y++)for(let x=0;x<10;x++){
   if(z&&d3<=0||y&&d2<=0)continue;if(z&&!(y===9||x===9||z===9))continue;
   const X=cx+x*e+z*7.4*d3,Y=cy-y*e*d2-z*6.2*d3,o=(z?d3:1)*(y?d2:1)*(.16+.84*entre(r*10.5-x));
   if(o>.02)v+=`<circle cx="${n2(X)}" cy="${n2(Y)}" r="${z?3.6:4.2}" fill="${z?C.P:C.Pt}" stroke="${C.lamina}" stroke-width="1"${o<1?` opacity="${n2(o)}"`:''}/>`;
  }
  s+=op(1-mas*.72,v)+op(mas,rotulo(cx+118,cy-104,'y así con cada',C.Pt,19)+rotulo(cx+118,cy-80,'perilla nueva',C.Pt,19));
  s+=fuerte(cx+118,cy+44,P<1.5?'1 perilla':cifra(Math.round(P),0)+' perillas',C.Pt,20);
  // Barras en escala de potencias de diez.
  const X0=330,W=300,q=n=>entre(n/30)*W,fila=(y,T,nombre,n,t,o=1)=>op(o,fuerte(X0,y-12,nombre,C[T+'t'],17,'start')+rect(X0,y,W,20,C.niebla,'none',0,4)+rect(X0,y,Math.max(4,q(n)),20,C[T],'none',0,4)+fuerte(X0+W,y-12,t,C.tinta,17,'end'));
  const R=Math.round(P),pot=R<7?miles(10**R)+' pruebas':'';
  s+=fila(66,'Q','cuadrícula',P,pot)+(pot?'':mat(X0+W,54,`10^{${R}} {pruebas}`,{t:19,ancla:'end'}))+texto(X0,108,'a un millón por segundo tarda',C.grafito,16,'start')+fuerte(X0,131,tiempo(R),C.Qt,17,'start');
  s+=fila(172,'T','mover una perilla a la vez',Math.log10(P+1),(R+1)+' corridas',.15+.85*k);
  s+=fila(252,'Y','modo hacia atrás',Math.log10(4),'unas 4 corridas',.15+.85*k);
  s+=veces(7,i=>linea([[X0+i*50,292],[X0+i*50,298]],C.suave,1.2)+mat(X0+i*50,318,i?`10^{${i*5}}`:'1',{t:15,color:C.suave})).join('')+linea([[X0,292],[X0+W,292]],C.raya,1.3)+texto(X0+W/2,344,'veces que se corre el programa',C.grafito,15);
  return [lamina(s,680,356,'Número de pruebas de una cuadrícula contra el costo de usar la derivada')];
 },
 lee({P}){const R=Math.round(P);return `Con ${R===1?'una perilla':R+' perillas'}, la cuadrícula tarda <b class="tQ">${tiempo(R)}</b>. Con diferencias finitas hacen falta ${R+1} corridas. Con el modo hacia atrás, unas cuantas, siempre.`},
 meta:({P})=>Math.round(P)===24
});

return {perillas,ciegas};
})();
CURSO.m_curso_js.enciende(m_escenas_01_idea_js);
})();
