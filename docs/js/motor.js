'use strict';
(()=>{
const m_dibujo_js=(()=>{
// Biblioteca de dibujo. Todo devuelve texto SVG, así la misma función sirve al construir la página y al animarla.
// Regla del curso: el color dice qué papel juega cada cosa.
//   X azul    lo que el programa calcula hacia adelante     T naranja  tangentes: una dirección que se empuja (JVP)
//   Y rosa    cotangentes: lo que regresa (VJP)             R morado   transformaciones lineales, jacobianas, curvatura
//   P dorado  los parámetros                                S verde    la meta: el mínimo, la solución, el dato
//   Z cian    el azar y las probabilidades                  Q rojo     lo que falla    N gris  todo lo demás

const dia={papel:'#ffffff',lamina:'#fbfcf9',tinta:'#14262b',grafito:'#42545a',suave:'#64757b',linea:'#dce4df',raya:'#bccac4',niebla:'#f0f4f1',caja:'#ffffff',borde:'#14262b',sobre:'#ffffff',cota:'#b0622f',
 X:'#1565d8',Y:'#d6246e',R:'#7440d6',S:'#119a55',P:'#dc9d00',T:'#e8640c',Z:'#0b95ae',Q:'#d92b2b',N:'#64757a',
 Xt:'#0e4fb0',Yt:'#b3125a',Rt:'#5a27bd',St:'#0b7340',Pt:'#815900',Tt:'#ad4300',Zt:'#06687b',Qt:'#b21c1c',Nt:'#33444a',
 Xs:'#e1ecfd',Ys:'#fde3ee',Rs:'#ece4fd',Ss:'#dbf4e5',Ps:'#fdf0c8',Ts:'#fee8d8',Zs:'#d8f2f7',Qs:'#fde4e2',Ns:'#e9efec'};
const noche={papel:'#0f1c1f',lamina:'#132327',tinta:'#eef5f3',grafito:'#b1c2bf',suave:'#8fa3a0',linea:'#26393d',raya:'#41595c',niebla:'#182b2f',caja:'#1a2e32',borde:'#d5e2df',sobre:'#0f1c1f',cota:'#d98f5a',
 X:'#6aaeff',Y:'#ff78ae',R:'#b99bff',S:'#4cd98a',P:'#ffc845',T:'#ff9a52',Z:'#3fd0e6',Q:'#ff7d76',N:'#98abab',
 Xt:'#92c3ff',Yt:'#ff9dc4',Rt:'#ccb6ff',St:'#79e5a8',Pt:'#ffd571',Tt:'#ffb27c',Zt:'#74deef',Qt:'#ffa19b',Nt:'#c6d4d2',
 Xs:'#17314f',Ys:'#47203a',Rs:'#30265a',Ss:'#123d2b',Ps:'#3d3415',Ts:'#432a17',Zs:'#0f3b45',Qs:'#45221f',Ns:'#1f3438'};
const C={...dia};
const pintar=oscuro=>Object.assign(C,oscuro?noche:dia);
const TIPOS=['X','Y','R','S','P','T','Z','Q'];

// ---------- Números y tiempo ----------
const n2=x=>Math.round(x*100)/100;
const entre=(x,a=0,b=1)=>x<a?a:x>b?b:x;
const mezcla=(a,b,t)=>a+(b-a)*t;
// Arranca y frena sin tirones: la velocidad mayor es vez y media la promedio.
const suave=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
// Contesta de inmediato y se asienta despacio. Es la curva de lo que sigue a la mano de quien explora.
const sale=t=>t<=0?0:t>=1?1:1-(1-t)**3;
// Lo que viaja por un cable toma velocidad pronto, va parejo y frena al llegar.
const viaje=t=>{
 if(t<=0)return 0;if(t>=1)return 1;
 const a=.2,b=.34,v=1/(1-a/2-b/2);
 return t<a?v*t*t/(2*a):t<=1-b?v*(t-a/2):1-v*(1-t)**2/(2*b);
};
const fase=(t,a,b)=>suave((t-a)/(b-a));
// Un destello: se enciende desde a, se queda, y se apaga despacio alrededor de b.
const pulso=(t,a,b,k=.16)=>Math.min(fase(t,a,a+1.4*k),1-fase(t,b-.6*k,b+1.5*k));
const cifra=(v,n=2)=>{const r=Math.round(v*10**n)/10**n;return String(Object.is(r,-0)?0:r).replace('-','−')};
// Siempre con los mismos decimales, para que un número que cambia no brinque de ancho.
const fija=(v,n=2)=>{const s=v.toFixed(n);return (Number(s)===0?s.replace('-',''):s).replace('-','−')};
// Con separador de miles, como se escribe en México.
const miles=v=>String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g,' ');
const veces=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const junta=(n,f)=>veces(n,f).join('');
const uno=(k,n)=>veces(n,i=>i===k?1:0);
const cual=w=>w.reduce((k,x,i)=>x>w[k]?i:k,0);
// Mezcla los resultados de cada opción según los pesos w. Sirve para pasar de una opción a otra poco a poco.
const pesa=(w,f)=>w.reduce((s,x,i)=>Math.abs(x)<1e-9?s:s+x*f(i),0);
const xml=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
// Azar repetible: con la misma semilla salen siempre los mismos números.
const dado=s=>()=>(s=Math.imul(s^s>>>15,2246822519)^Math.imul(s^s>>>13,3266489917),((s^=s>>>16)>>>0)/4294967296);
const normales=(n,semilla)=>{const r=dado(semilla);return veces(n,()=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r()))};

// Separa etiquetas que quedarían encimadas: conserva su orden y las aparta lo menos posible.
function separa(ys,d){
 const g=[],r=[];
 for(const [y,i] of ys.map((y,i)=>[y,i]).sort((a,b)=>a[0]-b[0])){
  g.push({s:y,i:[i]});
  while(g.length>1){const b=g.at(-1),a=g.at(-2);if(b.s/b.i.length-a.s/a.i.length>=d*(a.i.length+b.i.length)/2)break;g.pop();a.s+=b.s;a.i.push(...b.i)}
 }
 for(const c of g)c.i.forEach((i,k)=>{r[i]=c.s/c.i.length+(k-(c.i.length-1)/2)*d});
 return r;
}

// ---------- Texto ----------
// La letra chica crece en pantallas angostas: --l y --m valen 1, y en el teléfono un poco más.
const talla=t=>t<18?`style="font-size:calc(${n2(t)}px*var(--${t<=15?'l':'m'},1))"`:`font-size="${n2(t)}"`;
const texto=(x,y,s,color=C.tinta,t=16,ancla='middle',extra='')=>`<text x="${n2(x)}" y="${n2(y)}" fill="${color}" text-anchor="${ancla}" ${talla(t)}${extra?' '+extra:''}>${xml(s)}</text>`;
const fuerte=(x,y,s,color=C.tinta,t=16,ancla='middle',extra='')=>texto(x,y,s,color,t,ancla,'font-weight="650"'+(extra?' '+extra:''));
// Encima de una línea: con borde del color del papel.
const rotulo=(x,y,s,color=C.tinta,t=15,ancla='middle')=>texto(x,y,s,color,t,ancla,`font-weight="600" stroke="${C.lamina}" stroke-width="5" stroke-linejoin="round" paint-order="stroke"`);
const codigo=(x,y,s,color=C.tinta,t=15,ancla='start',extra='')=>`<text class="mt" xml:space="preserve" x="${n2(x)}" y="${n2(y)}" fill="${color}" text-anchor="${ancla}" ${talla(t)}${extra?' '+extra:''}>${xml(s)}</text>`;
const ancho=(s,t)=>[...String(s)].reduce((w,c)=>w+(/[ilj.,()'′:|!]/.test(c)?.3:/[mwMW]/.test(c)?.86:/[A-ZÑ−+=$→]/.test(c)?.68:.56),0)*t;

// Fórmulas cortas dentro del dibujo, con la notación del curso.
//   ∂f(𝒘)[𝒗]     las letras 𝒘 𝒗 𝒖 son vectores, en negrita cursiva      a_k, a^{2}   subíndices y exponentes
//   [T:𝒗]        un tramo con el color de una letra                      {prox}       letra derecha
//   𝒲 𝒮          espacios, en caligráfica                                 ℝ 𝔼          letras de pizarrón
const PIZ={'ℝ':'R','ℕ':'N','ℤ':'Z','𝔼':'E','𝕍':'V','ℙ':'P'},CAL={};
[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].forEach((c,i)=>{CAL[String.fromCodePoint(0x1D49C+i)]=c});
Object.assign(CAL,{'ℬ':'B','ℰ':'E','ℱ':'F','ℋ':'H','ℐ':'I','ℒ':'L','ℳ':'M','ℛ':'R'});
const GRIEGO='αβγδεζηθικλμνξοπρςστυφχψω',NEG={};
[...'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'].forEach((c,i)=>{NEG[String.fromCodePoint(0x1D468+i)]=c});
[...GRIEGO].forEach((c,i)=>{NEG[String.fromCodePoint(0x1D736+i)]=c});
const memoMat=new Map();
function tramos(s){
 let v=memoMat.get(s);if(v)return v;
 v=[];const a=[...s];let i=0,color='',hondo=0;
 const pon=(t,cl,niv=0)=>{const u=v.at(-1);if(u&&u.cl===cl&&u.niv===niv&&u.color===color)u.t+=t;else v.push({t,cl,niv,color})};
 const letra=(c,niv)=>{
  if(NEG[c])pon(NEG[c],'mv',niv);else if(CAL[c])pon(CAL[c],'mc',niv);else if(PIZ[c])pon(PIZ[c],'mb',niv);
  else if(/[A-Za-zÀ-ÿα-ωϕℓ]/.test(c))pon(c==='ϕ'?'ϕ':c,c==='ℓ'?'mr':'mi',niv);
  else if(c==="'")pon('′','mr',niv);
  else pon(c==='-'?'−':c==='*'?'∗':c,'mr',niv);
 };
 while(i<a.length){
  const c=a[i];
  if(c==='['&&a[i+2]===':'){color=a[i+1];hondo=0;i+=3;continue}
  if(color&&c==='[')hondo++;
  if(c===']'&&color){if(!hondo){color='';i++;continue}hondo--}
  if(c==='{'){let t='';i++;while(a[i]!=='}')t+=a[i++];i++;pon(t,'mr');continue}
  if(c==='_'||c==='^'){const niv=c==='_'?-1:1;i++;if(a[i]==='{'){i++;while(a[i]!=='}')letra(a[i++],niv);i++}else letra(a[i++],niv);continue}
  letra(c,0);i++;
 }
 if(memoMat.size>3000)memoMat.clear();
 memoMat.set(s,v);return v;
}
function mat(x,y,s,{color=C.tinta,t=22,ancla='middle',halo=false,extra=''}={}){
 let niv=0;const alza=n=>(n===-1?.22:n===1?-.38:0)*t;
 const cuerpo=q=>{niv=0;return tramos(s).map(p=>{const dy=alza(p.niv)-alza(niv);niv=p.niv;
  return `<tspan class="${p.cl}"${p.niv?' font-size=".7em"':''}${dy?` dy="${n2(dy)}"`:''}${p.color&&!q?` fill="${C[p.color+'t']}"`:''}>${xml(p.t)}</tspan>`}).join('')};
 const at=`x="${n2(x)}" y="${n2(y)}" text-anchor="${ancla}" ${talla(t)}`;
 return (halo?`<text ${at} aria-hidden="true" fill="${C.lamina}" stroke="${C.lamina}" stroke-width="6" stroke-linejoin="round" paint-order="stroke">${cuerpo(true)}</text>`:'')+`<text ${at} fill="${color}"${halo?' paint-order="stroke"':''}${extra?' '+extra:''}>${cuerpo(false)}</text>`;
}
// Ancho aproximado de una fórmula, para acomodar fondos.
const anchoMat=(s,t=22)=>tramos(s).reduce((w,p)=>w+[...p.t].reduce((q,c)=>q+(/[ilj.,()'′:|![\]]/.test(c)?.33:/[mwMW]/.test(c)?.82:/[A-Z−+=→×∘∇]/.test(c)?.74:/\s/.test(c)?.25:.54),0)*(p.niv?.7:1),0)*t;

// ---------- Formas ----------
const rect=(x,y,w,h,f=C.papel,s='none',g=1,r=0,extra='')=>w<=0||h<=0?'':`<rect x="${n2(x)}" y="${n2(y)}" width="${n2(w)}" height="${n2(h)}" rx="${n2(r)}" fill="${f}" stroke="${s}" stroke-width="${g}"${extra?' '+extra:''}/>`;
const punto=(x,y,r=5,f=C.tinta,s='none',g=1.5,extra='')=>r<=0?'':`<circle cx="${n2(x)}" cy="${n2(y)}" r="${n2(r)}" fill="${f}" stroke="${s}" stroke-width="${n2(g)}"${extra?' '+extra:''}/>`;
const ovalo=(x,y,a,b,f='none',s=C.tinta,g=1.5,extra='')=>a<=0||b<=0?'':`<ellipse cx="${n2(x)}" cy="${n2(y)}" rx="${n2(a)}" ry="${n2(b)}" fill="${f}" stroke="${s}" stroke-width="${g}"${extra?' '+extra:''}/>`;
const trazo=(d,s=C.tinta,g=1.6,f='none',extra='')=>`<path d="${d}" stroke="${s}" stroke-width="${n2(g)}" stroke-linejoin="round" stroke-linecap="round" fill="${f}"${extra?' '+extra:''}/>`;
const linea=(ps,s=C.tinta,g=1.6,f='none',extra='')=>ps.length<2?'':trazo('M'+ps.map(p=>n2(p[0])+' '+n2(p[1])).join('L')+(f==='none'?'':'Z'),s,g,f,extra);
const raya=(a,b,s=C.suave,g=1.4,guion='5 5')=>linea([a,b],s,g,'none',guion?`stroke-dasharray="${guion}"`:'');
// Aunque ya se vea del todo sigue en su grupo: así, al terminar de aparecer, sus piezas no se vuelven a hacer.
const op=(o,b)=>o<=.004||!b?'':o>=.996?`<g>${b}</g>`:`<g opacity="${n2(o)}">${b}</g>`;
const mover=(x,y,b,e=1,g=0)=>`<g transform="translate(${n2(x)} ${n2(y)})${e===1?'':` scale(${Math.round(e*1000)/1000})`}${g?` rotate(${n2(g)})`:''}">${b}</g>`;

// ---------- Caminos con esquinas redondas ----------
const memo=new Map();
function camino(ps,r=14){
 const k=r+'|'+ps.join(';');let v=memo.get(k);if(v)return v;
 const out=[ps[0]];
 for(let i=1;i<ps.length-1;i++){
  const a=ps[i-1],b=ps[i],c=ps[i+1],u=Math.hypot(b[0]-a[0],b[1]-a[1])||1,w=Math.hypot(c[0]-b[0],c[1]-b[1])||1,q=Math.min(r,u/2,w/2);
  const p=[b[0]+(a[0]-b[0])*q/u,b[1]+(a[1]-b[1])*q/u],z=[b[0]+(c[0]-b[0])*q/w,b[1]+(c[1]-b[1])*q/w];
  for(let j=0;j<=7;j++){const t=j/7,s=1-t;out.push([s*s*p[0]+2*s*t*b[0]+t*t*z[0],s*s*p[1]+2*s*t*b[1]+t*t*z[1]])}
 }
 out.push(ps.at(-1));
 const l=[0];for(let i=1;i<out.length;i++)l[i]=l[i-1]+Math.hypot(out[i][0]-out[i-1][0],out[i][1]-out[i-1][1]);
 v={ps:out,l,largo:l.at(-1)||1e-6};
 if(memo.size>900)memo.clear();
 memo.set(k,v);return v;
}
function sobre(c,u){
 const g=entre(u)*c.largo;let i=1;while(i<c.ps.length-1&&c.l[i]<g)i++;
 const d=c.l[i]-c.l[i-1],t=d?(g-c.l[i-1])/d:0,a=c.ps[i-1],b=c.ps[i];
 return [mezcla(a[0],b[0],t),mezcla(a[1],b[1],t),Math.atan2(b[1]-a[1],b[0]-a[0])];
}
function tramo(c,u,v){
 if(v<=u)return [];
 const a=u*c.largo,b=v*c.largo,p=sobre(c,u),q=sobre(c,v);
 return [[p[0],p[1]],...c.ps.filter((_,i)=>c.l[i]>a&&c.l[i]<b),[q[0],q[1]]];
}
// Punta de flecha con la forma de TikZ (Stealth).
function punta(x,y,a,color,k=12){
 const p=(d,h)=>[x+d*Math.cos(a)-h*Math.sin(a),y+d*Math.sin(a)+h*Math.cos(a)];
 return linea([[x,y],p(-k,k*.44),p(-k*.68,0),p(-k,-k*.44)],color,.6,color);
}
// Un cable de tipo T. u es la fracción encendida; el resto queda tenue.
function cable(T,ps,{u=1,tenue=.24,g=3,r=14,flecha=true,guion='',color}={}){
 const c=camino(ps,r),col=color||C[T],[x,y,a]=sobre(c,1),fin=flecha?Math.max(0,1-9/c.largo):1;
 const base=o=>op(o,linea(tramo(c,0,fin),col,g,'none',guion?`stroke-dasharray="${guion}"`:'')+(flecha?punta(x,y,a,col,4+g*2.8):''));
 return u>=1?base(1):base(tenue)+(u>0?linea(tramo(c,0,Math.min(u,fin)),col,g):'');
}
// Un vector: crece desde su origen. Si es muy corto no lleva punta.
function flecha(x,y,X,Y,color=C.grafito,g=1.8,guion=''){
 const L=Math.hypot(X-x,Y-y);if(L<1.5)return '';
 const a=Math.atan2(Y-y,X-x),k=Math.min(4+g*2.8,L*.55),f=1-k*.6/L;
 return linea([[x,y],[mezcla(x,X,f),mezcla(y,Y,f)]],color,g,'none',guion?`stroke-dasharray="${guion}"`:'')+punta(X,Y,a,color,k);
}
const vector=(p,q,T,g=3)=>flecha(p[0],p[1],q[0],q[1],C[T],g);
// Una flecha curva que sale de a y llega a b. c es la panza, positiva hacia la izquierda de quien camina.
const arco=(a,b,c,T,o={})=>{const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1,q=[(a[0]+b[0])/2+dy/L*2*c,(a[1]+b[1])/2-dx/L*2*c];return cable(T,veces(25,i=>{const t=i/24,s=1-t;return [s*s*a[0]+2*s*t*q[0]+t*t*b[0],s*s*a[1]+2*s*t*q[1]+t*t*b[1]]}),{r:0,g:2.2,...o})};

// ---------- Fichas: valores que viajan ----------
const clara=T=>T==='P'?'#14262b':C.sobre;
function ficha(x,y,s,T,{t=16,e=1}={}){
 const w=Math.max(t*1.75,ancho(s,t)+t*1.05),h=t*1.7;
 return mover(x,y,rect(-w/2-t*.42,-h/2-t*.42,w+t*.84,h+t*.84,C[T],'none',0,h/2+t*.42,'opacity=".18"')+rect(-w/2,-h/2,w,h,C[T],C.lamina,2,h/2)+fuerte(0,t*.35,s,clara(T),t),e);
}
// Etiqueta quieta con un valor.
function valor(x,y,s,T,{t=15,o=1}={}){
 const w=ancho(s,t)+t*.95,h=t*1.55;
 return op(o,rect(x-w/2,y-h/2,w,h,C[T+'s'],C[T],1.3,h/2)+fuerte(x,y+t*.35,s,C[T+'t'],t));
}
// Una lista de cables con horario. Cada uno: {T,ps,a,b,v}. La ficha viaja entre t=a y t=b.
function corriente(t,cables,{tenue=.24,g=3}={}){
 let abajo='',arriba='';
 for(const c of cables){
  if(!c)continue;
  const u=c.a===undefined?1:entre((t-c.a)/(c.b-c.a)),e=viaje(u),k=camino(c.ps,c.r??14);
  abajo+=cable(c.T,c.ps,{u:e,tenue:c.tenue??tenue,g:c.g??g,r:c.r??14,flecha:c.flecha??true,guion:c.guion});
  if(u>0&&u<1&&c.v!==undefined){
   const [x,y]=sobre(k,e),cola=Math.min(.3,70/k.largo),viva=suave(Math.min(u/.18,(1-u)/.19));
   arriba+=op(.34*viva,linea(tramo(k,Math.max(0,e-cola),e),C[c.T],(c.g??g)+7))+op(viva,ficha(x,y,c.v,c.T,{e:.7+.3*viva,t:c.t??16}));
  }
 }
 return abajo+arriba;
}
const marca=(x,y,n,o=1)=>op(o,punto(x,y,11,C.tinta)+fuerte(x,y+5,n,C.papel,14));

// ---------- Cajas, nodos y señales ----------
// Una operación del programa. brillo la enciende con el color de T.
function caja(x,y,w,h,s,{T='N',brillo=0,t=18,sub='',r=9,mates=false,guion='',f}={}){
 return (brillo>.01?op(brillo*.9,rect(x-6,y-6,w+12,h+12,C[T+'s'],C[T],1.2,r+6)):'')+rect(x,y,w,h,f||C.caja,T==='N'?C.borde:C[T],2,r,guion?`stroke-dasharray="${guion}"`:'')
  +(s?(mates?mat(x+w/2,y+h/2+t*.34-(sub?9:0),s,{t,color:T==='N'?C.tinta:C[T+'t']}):fuerte(x+w/2,y+h/2+t*.35-(sub?9:0),s,T==='N'?C.tinta:C[T+'t'],t)):'')+(sub?texto(x+w/2,y+h/2+17,sub,C.grafito,14):'');
}
const nodo=(x,y,r,s,{T='N',lleno=0,t=20,o=1,g=2}={})=>op(o,punto(x,y,r,C.caja,C[T],g)+(lleno>.004?op(lleno,punto(x,y,r-g/2,C[T+'s'])):'')+(s?mat(x,y+t*.32,s,{t,color:C[T+'t']}):''));
const marco=(x,y,w,h,{o=1,color=C.suave,r=12,g=1.7}={})=>op(o,rect(x,y,w,h,'none',color,g,r,'stroke-dasharray="6 5"'));
const si=(x,y,r=12,o=1)=>op(o,punto(x,y,r,C.S,C.lamina,2)+trazo(`M${n2(x-r*.44)} ${n2(y+r*.02)}l${n2(r*.33)} ${n2(r*.36)} ${n2(r*.56)} ${n2(-r*.7)}`,C.sobre,r*.21));
const no=(x,y,r=12,o=1)=>op(o,punto(x,y,r,C.Q,C.lamina,2)+trazo(`M${n2(x-r*.36)} ${n2(y-r*.36)}l${n2(r*.72)} ${n2(r*.72)}m0 ${n2(-r*.72)}l${n2(-r*.72)} ${n2(r*.72)}`,C.sobre,r*.21));
const llave=(x,X,y,h=7,color=C.suave)=>trazo(`M${n2(x)} ${n2(y)}v${h}H${n2((x+X)/2)}v${h}v${-h}H${n2(X)}v${-h}`,color,1.5);

// ---------- Láminas ----------
const lamina=(cuerpo,w=640,h=360,desc='',y=0)=>`<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${xml(desc)}" viewBox="0 ${y} ${w} ${h}">${cuerpo}</svg>`;

// ---------- Controles de una escena ----------
// tipo da el color del control, que es el papel de lo que mueve.
const barra=(clave,nombre,min,max,paso,tipo='N',ver=v=>cifra(v))=>({clase:'barra',clave,nombre,min,max,paso,tipo,ver,cuenta:Math.round((max-min)/paso)});
const elige=(clave,nombre,opciones,tipo='N')=>({clase:'elige',clave,nombre,opciones,tipo});
const valorEn=(p,i)=>Math.round((p.min+i*p.paso)*1e9)/1e9;
const indiceDe=(p,v)=>entre(Math.round((v-p.min)/p.paso),0,p.cuenta);
// Letras matemáticas en los textos que se leen junto a la figura.
const v=s=>{let a='';for(const p of tramos(s)){const t=xml(p.t),k=p.niv===-1?`<sub>${t}</sub>`:p.niv===1?`<sup>${t}</sup>`:t;a+=`<span class="${p.cl}${p.color?' t'+p.color:''}">${k}</span>`}return `<span class="fm">${a}</span>`};

return {C,pintar,TIPOS,n2,entre,mezcla,suave,sale,viaje,fase,pulso,cifra,fija,miles,veces,junta,uno,cual,pesa,xml,dado,normales,separa,texto,fuerte,rotulo,codigo,ancho,mat,anchoMat,rect,punto,ovalo,trazo,linea,raya,op,mover,camino,sobre,tramo,punta,cable,flecha,vector,arco,ficha,valor,corriente,marca,caja,nodo,marco,si,no,llave,lamina,barra,elige,valorEn,indiceDe,v};
})();
const m_planos_js=(()=>{
// Planos, curvas de nivel, matrices, barras y gráficas de cómputo. Es la caja de herramientas de las figuras.
const {C,n2,entre,mezcla,veces,junta,cifra,texto,fuerte,mat,rect,punto,linea,trazo,raya,op,flecha,corriente,xml}=m_dibujo_js;

// ---------- Un plano con ejes ----------
//   const p=plano({x:[-2,2],y:[0,4],en:[60,20,500,280]});
//   p.X(v), p.Y(v) pasan de números a lugares; p.arte son los ejes; p.curva(f,C.X) traza una función.
function plano({x=[0,1],y=[0,1],en=[56,24,520,280],xs=[],ys=[],nx='',ny='',fx=cifra,fy=cifra,rejilla=true,cruz=false,t=15}={}){
 const [l,u,w,h]=en,r=l+w,b=u+h,[x0,x1]=x,[y0,y1]=y,X=v=>l+(v-x0)*w/(x1-x0),Y=v=>b-(v-y0)*h/(y1-y0);
 let a='';
 for(const k of ys)a+=(rejilla?linea([[l,Y(k)],[r,Y(k)]],C.linea,1):'')+texto(l-9,Y(k)+5,fy(k),C.suave,t,'end');
 for(const k of xs)a+=(rejilla?linea([[X(k),u],[X(k),b]],C.linea,1):'')+texto(X(k),b+20,fx(k),C.suave,t);
 // Con cruz, los ejes pasan por el cero. Sin ella, van en la orilla.
 const ex=cruz?Y(entre(0,y0,y1)):b,ey=cruz?X(entre(0,x0,x1)):l;
 a+=linea([[l,ex],[r,ex]],C.raya,1.4)+linea([[ey,u],[ey,b]],C.raya,1.4);
 if(nx)a+=typeof nx==='string'?texto((l+r)/2,b+(xs.length?42:24),nx,C.grafito,15):nx;
 if(ny)a+=texto(l,u-9,ny,C.grafito,15,'start');
 // Corta una quebrada en la orilla del plano, para que nada se salga.
 const dentro=q=>q[1]>=u-.5&&q[1]<=b+.5,borde=(p,q)=>{const k=(q[1]<u?u:b),f=(k-p[1])/((q[1]-p[1])||1e-9);return [mezcla(p[0],q[0],f),k]};
 const recorta=ps=>{
  const v=[];let va=null;
  for(const [i,q] of ps.entries()){
   const p=ps[i-1],d=Number.isFinite(q[1])&&dentro(q);
   if(d){if(!va){va=p&&Number.isFinite(p[1])&&!dentro(p)?[borde(q,p)]:[];v.push(va)}va.push(q)}
   else{if(va&&Number.isFinite(q[1]))va.push(borde(p,q));va=null}
  }
  return v.filter(s=>s.length>1);
 };
 const muestra=(f,{de=x0,a:A=x1,n=120}={})=>veces(n+1,i=>{const v=de+(A-de)*i/n;return [X(v),Y(f(v))]});
 return {X,Y,l,u,r,b,arte:a,
  de:(px,py)=>[x0+(px-l)*(x1-x0)/w,y0+(b-py)*(y1-y0)/h],
  curva:(f,color=C.X,g=3,o={})=>recorta(muestra(f,o)).map(s=>linea(s,color,g,'none',o.guion?`stroke-dasharray="${o.guion}"`:'')).join(''),
  quebrada:(ps,color=C.X,g=3,extra='')=>recorta(ps.map(p=>[X(p[0]),Y(p[1])])).map(s=>linea(s,color,g,'none',extra)).join(''),
  // Una función escalonada: cada valor se queda hasta el siguiente punto.
  escalon:(ps,color=C.X,g=3)=>linea(ps.flatMap((p,i)=>i?[[X(p[0]),Y(ps[i-1][1])],[X(p[0]),Y(p[1])]]:[[X(p[0]),Y(p[1])]]),color,g),
  // Sombra entre una curva y otra. Sin la segunda, hasta el cero.
  sombra:(f,color=C.Xs,o={})=>{const g=o.hasta||(()=>entre(0,y0,y1)),A=muestra(s=>entre(f(s),y0,y1),o),B=muestra(s=>entre(g(s),y0,y1),o).reverse();return linea([...A,...B],'none',0,color,o.extra||'')},
  recta:(m,k,color=C.T,g=2.4,o={})=>recorta(muestra(v=>m*v+k,{de:o.de??x0,a:o.a??x1,n:48})).map(s=>linea([s[0],s.at(-1)],color,g,'none',o.guion?`stroke-dasharray="${o.guion}"`:'')).join(''),
  punto:(a,b,color=C.X,r=7)=>punto(X(a),Y(b),r,color,C.lamina,2.4),
  baja:(a,b,color=C.suave)=>raya([X(a),Y(entre(b,y0,y1))],[X(a),ex],color),
  lado:(a,b,color=C.suave)=>raya([X(a),Y(b)],[ey,Y(b)],color)};
}

// ---------- Curvas de nivel ----------
// La carta de una función de dos variables. Los cálculos se guardan, porque el terreno casi nunca cambia.
const cartas=new Map();
function relieve(clave,f,{x=[-2,2],y=[-2,2],en=[20,20,320,320],n=54}={}){
 const k=clave+'|'+x+'|'+y+'|'+en+'|'+n;let c=cartas.get(k);if(c)return c;
 const [l,u,w,h]=en,m=Math.max(8,Math.round(n*h/w)),z=[],X=v=>l+(v-x[0])*w/(x[1]-x[0]),Y=v=>u+h-(v-y[0])*h/(y[1]-y[0]);
 for(let j=0;j<=m;j++){z[j]=[];for(let i=0;i<=n;i++)z[j][i]=f(x[0]+(x[1]-x[0])*i/n,y[0]+(y[1]-y[0])*j/m)}
 const lugar=(i,j)=>[l+w*i/n,u+h-h*j/m],memoria=new Map();
 // Cuadros que marchan: cada celda aporta los pedazos de curva que la cruzan, y luego se unen por sus puntas.
 function junta2(nivel,cerrada){
  const v=(i,j)=>i<0||j<0||i>n||j>m?-1e9:z[j][i],segs=new Map(),pega=(a,b)=>{const s=segs.get(a.k);if(s)s.push(b);else segs.set(a.k,[b])};
  const corte=(i,j,I,J)=>{const a=v(i,j),b=v(I,J),t=a<-1e8||b<-1e8?(a<-1e8?1:0):(nivel-a)/(b-a);const p=lugar(mezcla(i,I,entre(t)),mezcla(j,J,entre(t)));p.k=i+','+j+','+I+','+J;return p};
  const d=cerrada?1:0;
  for(let j=-d;j<m+d;j++)for(let i=-d;i<n+d;i++){
   const a=v(i,j)>=nivel,b=v(i+1,j)>=nivel,c=v(i+1,j+1)>=nivel,e=v(i,j+1)>=nivel,q=a+2*b+4*c+8*e;
   if(!q||q===15)continue;
   const S=()=>corte(i,j,i+1,j),D=()=>corte(i+1,j,i+1,j+1),N=()=>corte(i,j+1,i+1,j+1),O=()=>corte(i,j,i,j+1);
   const une={1:[[O,S]],2:[[S,D]],3:[[O,D]],4:[[D,N]],5:[[O,N],[S,D]],6:[[S,N]],7:[[O,N]],8:[[N,O]],9:[[N,S]],10:[[O,S],[D,N]],11:[[N,D]],12:[[D,O]],13:[[D,S]],14:[[S,O]]}[q];
   for(const [A,B] of une){const p=A(),r=B();pega(p,r);pega(r,p)}
  }
  const puntos=new Map();for(const [,s] of segs)for(const p of s)puntos.set(p.k,p);
  const usados=new Set(),res=[];const llave2=(a,b)=>a<b?a+'>'+b:b+'>'+a;
  const camina=k0=>{const r=[puntos.get(k0)];let k1=k0;for(;;){const s=segs.get(k1).find(p=>!usados.has(llave2(k1,p.k)));if(!s)break;usados.add(llave2(k1,s.k));r.push(s);k1=s.k}return r};
  for(const [k1,s] of segs)if(s.length===1&&!usados.has(llave2(k1,s[0].k)))res.push(camina(k1));
  for(const k1 of segs.keys())if(segs.get(k1).some(p=>!usados.has(llave2(k1,p.k))))res.push(camina(k1));
  return res.filter(r=>r.length>2);
 }
 const d1=q=>q.map(p=>Math.round(p[0]*10)/10+' '+Math.round(p[1]*10)/10).join('L');
 const saca=(nv,c)=>{const q=nv+(c?'c':'');if(!memoria.has(q))memoria.set(q,junta2(nv,c).map(r=>'M'+d1(r)+(c?'Z':'')).join(''));return memoria.get(q)};
 c={X,Y,l,u,w,h,f,r:l+w,b:u+h,
  de:(px,py)=>[x[0]+(px-l)*(x[1]-x[0])/w,y[0]+(u+h-py)*(y[1]-y[0])/h],
  // Una curva por nivel. color puede ser una función del número de nivel.
  niveles:(v,color=C.cota,g=1.2)=>v.map((nv,i)=>trazo(saca(nv,false),typeof color==='function'?color(i,nv):color,typeof g==='function'?g(i):g)).join(''),
  // Terreno coloreado: cada tinta cubre lo que está arriba de su cota.
  tintas:(v,colores,fondo)=>rect(l,u,w,h,fondo)+v.map((nv,i)=>`<path d="${saca(nv,true)}" fill="${colores[i]}" fill-rule="evenodd" stroke="none"/>`).join(''),
  marco:(s=C.raya,g=1.4)=>rect(l,u,w,h,'none',s,g),
  curva:(ps,color=C.X,g=2.6,extra='')=>linea(ps.map(p=>[X(p[0]),Y(p[1])]),color,g,'none',extra),
  punto:(a,b,color=C.X,r=7)=>punto(X(a),Y(b),r,color,C.lamina,2.4),
  dentro:(a,b)=>[entre(a,...x),entre(b,...y)]};
 if(cartas.size>160)cartas.clear();cartas.set(k,c);return c;
}
// Los colores de una carta física: del agua a la nieve.
const FISICA=[[-1,[31,95,168]],[-.45,[79,154,214]],[-.04,[158,211,236]],[0,[233,224,178]],[.07,[176,211,140]],[.24,[122,186,116]],[.42,[196,212,122]],[.58,[242,220,130]],[.74,[226,170,90]],[.88,[190,114,66]],[1,[250,246,240]]];
function altura(v){let i=0;while(i<FISICA.length-2&&FISICA[i+1][0]<v)i++;const [a,p]=FISICA[i],[b,q]=FISICA[i+1],t=entre((v-a)/(b-a));return p.map((x,k)=>Math.round(mezcla(x,q[k],t)))}
// Tintas parejas entre dos colores, para las figuras: suaves de día y profundas de noche.
const hex=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));
const tinte=(a,b,t)=>{const p=hex(a),q=hex(b);return '#'+p.map((x,i)=>Math.round(mezcla(x,q[i],entre(t))).toString(16).padStart(2,'0')).join('')};
// Terreno de fondo en n tintas, de lo bajo a lo alto.
const terreno=(c,niveles,{bajo=C.Ss,alto=C.Ps,color=C.cota,g=1.1,o=.75}={})=>c.tintas(niveles,niveles.map((_,i)=>tinte(bajo,alto,(i+1)/niveles.length)),bajo)+op(o,c.niveles(niveles,color,i=>i%4===3?g*1.7:g));

// ---------- Matrices ----------
// Cada casilla lleva el color de su signo y la fuerza de su tamaño.
const casilla=(x,y,w,h,v,{mas='R',menos='T',tope=1,g=1.4,r=3,num=null,t=15,o=1,borde}={})=>{
 const f=entre(Math.abs(v)/tope),T=v>=0?mas:menos;
 return op(o,rect(x,y,w,h,C.caja,'none',0,r)+op(.1+.8*f,rect(x,y,w,h,Math.abs(v)<1e-9?C.niebla:C[T],'none',0,r))+rect(x,y,w,h,'none',borde||C.lamina,g,r)+(num===null?'':fuerte(x+w/2,y+h/2+t*.35,num,f>.52?C.sobre:C.tinta,t)));
};
const matriz=(x,y,M,{lado=26,ancho:w=lado,num=null,...o}={})=>M.map((f,i)=>f.map((v,j)=>casilla(x+j*w,y+i*lado,w,lado,v,{...o,num:num?num(v,i,j):null})).join('')).join('');
const corchetes=(x,y,w,h,color=C.tinta,g=1.8)=>linea([[x-1,y-4],[x-7,y-4],[x-7,y+h+4],[x-1,y+h+4]],color,g)+linea([[x+w+1,y-4],[x+w+7,y-4],[x+w+7,y+h+4],[x+w+1,y+h+4]],color,g);

// ---------- Barras ----------
// Una barra por valor, con su nombre abajo y su número arriba. Acepta negativos.
function barras(x,y,w,h,vs,{T='Z',tope=1,piso=0,nombres=[],num=v=>cifra(v),hueco=.26,t=15,color,arriba=true}={}){
 const n=vs.length,a=w/n,d=a*(1-hueco),Y=v=>y+h-(v-piso)/(tope-piso)*h,cero=Y(entre(0,piso,tope));
 return linea([[x,cero],[x+w,cero]],C.raya,1.4)+vs.map((v,i)=>{const X=x+a*i+(a-d)/2,alto=Y(entre(v,piso,tope)),c=color?color(i,v):C[T];return rect(X,Math.min(alto,cero),d,Math.max(Math.abs(cero-alto),.8),c,'none',0,3)+(arriba&&num?fuerte(X+d/2,Math.min(alto,cero)-7,num(v,i),C.tinta,t):'')+(nombres[i]!==undefined?texto(X+d/2,y+h+t+5,nombres[i],C.grafito,t):'')}).join('');
}

// ---------- Gráficas de cómputo ----------
// nodos: {id:{x,y,s,T,r}}. aristas: [[de,a],…]. Cada arista llega a la orilla del círculo.
const entreNodos=(a,b,ra=22,rb=24)=>{const L=Math.hypot(b.x-a.x,b.y-a.y)||1,p=[(b.x-a.x)/L,(b.y-a.y)/L];return [[a.x+p[0]*(a.r??ra),a.y+p[1]*(a.r??ra)],[b.x-p[0]*((b.r??ra)+rb-ra),b.y-p[1]*((b.r??ra)+rb-ra)]]};
function grafica(nodos,aristas,{color=C.raya,g=2,o=1}={}){
 return op(o,aristas.map(([a,b])=>{const [p,q]=entreNodos(nodos[a],nodos[b]);return flecha(...p,...q,color,g)}).join(''));
}
// Valores que recorren la gráfica. pulsos: [{de,a,ini,fin,T,v}]. Van por encima de la arista, corridos d puntos hacia un lado.
function pulsos(nodos,lista,t,{d=0,g=3,flechas=true}={}){
 return corriente(t,lista.map(({de,a,ini,fin,T,v,g:G})=>{let [p,q]=entreNodos(nodos[de],nodos[a]);const L=Math.hypot(q[0]-p[0],q[1]-p[1])||1,n=[-(q[1]-p[1])/L*d,(q[0]-p[0])/L*d];return {T,ps:[[p[0]+n[0],p[1]+n[1]],[q[0]+n[0],q[1]+n[1]]],a:ini,b:fin,v,tenue:0,g:G??g,flecha:flechas,r:0}}));
}
// Un renglón de programa: las líneas se encienden al ejecutarse.
const programa=(x,y,lineas,{activa=-1,t=16,alto=25,w=260,T='X',nums=true}={})=>rect(x,y,w,lineas.length*alto+18,'#17282c','none',0,9)+lineas.map((s,i)=>{const Y=y+9+alto*i,on=typeof activa==='function'?activa(i):i===activa?1:0;return op(on,rect(x+4,Y,w-8,alto,'#2c474d','none',0,5)+rect(x+4,Y+3,3.5,alto-6,C[T],'none',0,2))+(nums?`<text class="mt" x="${n2(x+26)}" y="${n2(Y+alto*.7)}" fill="#7d9498" text-anchor="end" font-size="${t-2}">${i+1}</text>`:'')+`<text class="mt" xml:space="preserve" x="${n2(x+(nums?38:16))}" y="${n2(Y+alto*.7)}" fill="#e8f0ee" font-size="${t}">${xml(s)}</text>`}).join('');


return {plano,relieve,FISICA,altura,tinte,terreno,casilla,matriz,corchetes,barras,entreNodos,grafica,pulsos,programa,junta};
})();
const m_guion_js=(()=>{
// Una escena es una función pura del estado: ningún cuadro depende del anterior.
// Los pasos dicen a qué estado se llega; el reproductor interpola. Así cada instante se puede imprimir y probar.
// Regla del movimiento: el tiempo nunca corre hacia atrás a la vista. Si un paso empieza en otro momento, el
// reproductor disuelve un dibujo en el otro. Por eso el valor con el que empieza una función de u es su punto de partida.
const {mezcla,entre,suave}=m_dibujo_js;

const mezclar=(a,b,t)=>Array.isArray(a)?a.map((x,i)=>mezcla(x,b[i],t)):mezcla(a,b,t);
const igual=(a,b)=>Array.isArray(a)?a.every((x,i)=>Math.abs(x-b[i])<1e-6):Math.abs(a-b)<1e-6;

function escena(def){
 const {inicio,pasos,cartel=pasos.length-1,ajuste={},libre={},controles=[],sueltos=[]}=def;
 const estados=[];let ultimo=inicio;
 for(const [i,p] of pasos.entries()){
  const sig={...ultimo};
  for(const [k,v] of Object.entries(p.a)){
   if(!(k in inicio))throw Error('Estado desconocido '+k+' en el paso '+i);
   sig[k]=typeof v==='function'?v(1):v;
  }
  estados.push(sig);ultimo=sig;
 }
 for(const k of [...Object.keys(ajuste),...Object.keys(libre),...controles.map(c=>c.clave),...sueltos])if(!(k in inicio))throw Error('Falta el valor inicial de '+k);
 const antes=i=>i>0?estados[i-1]:inicio;
 // Estado en la fracción u del paso i. Cada variable puede ocupar solo una ventana del paso.
 function en(i,u){
  if(u>=1)return estados[i];
  const {a,ventana={},parejo}=pasos[i],de=antes(i),s={...de};
  for(const [k,v] of Object.entries(a)){
   const [p,q]=ventana[k]||[0,1],t=entre((u-p)/(q-p));
   s[k]=typeof v==='function'?v(t):mezclar(de[k],v,parejo||k==='t'?t:suave(t));
  }
  return s;
 }
 const quieto=i=>pasos[i].quieto===undefined?estados[i]:en(i,pasos[i].quieto);
 const tocadas=new Set([...controles.map(c=>c.clave),...sueltos]);
 const base={...estados[cartel],...ajuste};
 // Al explorar, lo que no depende de un control pasa a la vista completa.
 const abierto={};
 for(const k of Object.keys(inicio))if(!tocadas.has(k))abierto[k]=k in libre?libre[k]:base[k];
 // En reposo se ve el primer cuadro de la explicación. Así, al pulsar ▶, el movimiento sale de lo que ya está en pantalla.
 const reposo=en(0,0);
 return {controles,sueltos,asas:[],forma:'una',...def,estados,antes,en,quieto,base,abierto,reposo};
}

return {mezclar,igual,escena};
})();
const m_cose_js=(()=>{
// Pasa un dibujo al siguiente tocando solo lo que cambió. Las figuras escriben su SVG completo en cada cuadro. Aquí se
// comparan los dos textos, pieza por pieza, y el navegador nada más se entera de lo que de veras se movió.
const ETIQUETA=/<(\/?)([\w:-]+)([^>]*?)(\/?)>/g,ATRIBUTO=/([\w:-]+)="([^"]*)"/g;
const arboles=new WeakMap();
let molde=null;

// Las piezas de primer nivel de un trozo de SVG. Lo escribe dibujo.js, así que siempre viene bien formado.
function trocea(s){
 const r=[],e=new RegExp(ETIQUETA);let hondo=0,ini=0,fin=0,dentro=0,q='',at='',m;
 while((m=e.exec(s))){
  if(m[1]){if(!--hondo){fin=e.lastIndex;r.push({q,at,todo:s.slice(ini,fin),dentro:s.slice(dentro,m.index),hijos:null,nodo:null})}continue}
  if(!hondo){
   if(m.index>fin)r.push({q:'',at:'',todo:s.slice(fin,m.index),dentro:'',hijos:null,nodo:null});
   ini=m.index;q=m[2];at=m[3];dentro=e.lastIndex;
   if(m[4]){fin=dentro;r.push({q,at,todo:m[0],dentro:'',hijos:null,nodo:null});continue}
  }
  if(!m[4])hondo++;
 }
 if(fin<s.length)r.push({q:'',at:'',todo:s.slice(fin),dentro:'',hijos:null,nodo:null});
 return r;
}
const llano=s=>s.includes('&')?s.replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&quot;','"').replaceAll('&amp;','&'):s;
const hijosDe=(v,caja)=>{if(!v.hijos){v.hijos=trocea(v.dentro);let n=caja.firstChild;for(const h of v.hijos){h.nodo=n;n=n?.nextSibling}}return v.hijos};
const crea=t=>{molde??=document.createElementNS('http://www.w3.org/2000/svg','svg');molde.innerHTML=t;return molde.firstChild};
// Dos piezas se parecen si solo cambian sus números.
const firma=p=>p.firma??=p.q+p.at.replace(/[-\d.]+/g,'')+p.dentro.slice(0,360).replace(/[-\d.]+/g,'');

function atributos(nodo,antes,ahora){
 const v=new Map(Array.from(antes.matchAll(ATRIBUTO),m=>[m[1],m[2]]));
 for(const [,k,x] of ahora.matchAll(ATRIBUTO)){if(v.get(k)!==x)nodo.setAttributeNS(k.startsWith('xml:')?'http://www.w3.org/XML/1998/namespace':null,k,llano(x));v.delete(k)}
 for(const k of v.keys())nodo.removeAttribute(k);
}
function pieza(v,n){
 const nodo=n.nodo=v.nodo;
 if(v.todo===n.todo){n.hijos=v.hijos;return}
 if(!n.q){nodo.data=llano(n.todo);return}
 if(v.at!==n.at)atributos(nodo,v.at,n.at);
 if(v.dentro!==n.dentro)hermanos(nodo,v,n);else n.hijos=v.hijos;
}
// Con quién va cada pieza nueva. Si apareció o se fue alguna, se busca el acomodo en el que más piezas se parecen.
function parejas(a,b){
 if(a.length===b.length&&a.every((x,i)=>x.q===b[i].q))return b.map((_,i)=>i);
 const A=a.length,B=b.length,t=Array.from({length:A+1},()=>new Int32Array(B+1));
 const vale=(i,j)=>a[i].q!==b[j].q?0:firma(a[i])===firma(b[j])?5:1;
 for(let i=A-1;i>=0;i--)for(let j=B-1;j>=0;j--){const w=vale(i,j);t[i][j]=Math.max(t[i+1][j],t[i][j+1],w?w+t[i+1][j+1]:0)}
 const r=new Array(B).fill(-1);
 for(let i=0,j=0;i<A&&j<B;){const w=vale(i,j);if(w&&t[i][j]===w+t[i+1][j+1]){r[j++]=i++}else if(t[i][j]===t[i+1][j])i++;else j++}
 return r;
}
function hermanos(caja,v,n){
 const a=hijosDe(v,caja),b=n.hijos=trocea(n.dentro);let i=0,x=a.length,y=b.length;
 while(i<x&&i<y&&a[i].todo===b[i].todo)pieza(a[i],b[i++]);
 while(x>i&&y>i&&a[x-1].todo===b[y-1].todo)pieza(a[--x],b[--y]);
 if(i===x&&i===y)return;
 const p=a.slice(i,x),q=b.slice(i,y),con=parejas(p,q);let sigue=x<a.length?a[x].nodo:null;
 const quedan=new Set(con);
 for(const [j,h] of p.entries())if(!quedan.has(j))h.nodo.remove();
 for(let j=q.length-1;j>=0;j--){
  const h=q[j];
  if(con[j]>=0)pieza(p[con[j]],h);else caja.insertBefore(h.nodo=crea(h.todo),sigue);
  sigue=h.nodo;
 }
}
// Pone en caja el dibujo svg. antes: el texto con el que se construyó lo que ya tiene adentro, si se sabe cuál fue.
function cose(caja,svg,antes){
 const n={q:'·',at:'',todo:svg,dentro:svg,hijos:null,nodo:caja},v=arboles.get(caja)||(antes===undefined?null:{q:'·',at:'',todo:antes,dentro:antes,hijos:null,nodo:caja});
 if(v)pieza(v,n);else caja.innerHTML=svg;
 arboles.set(caja,n);
}

return {trocea,cose};
})();
const m_voz_js=(()=>{
// La narración. Cada paso tiene su grabación en voz/<figura>-<paso>.mp3 y toda la página usa un solo reproductor,
// porque los teléfonos solo dejan sonar al que empezó con un toque. Si una grabación no llega, lee la voz del navegador.
// Las velocidades que se pueden elegir y la velocidad con la que empieza la página.
const RITMOS=[.6,1,1.5,2,3];
const RITMO=1.5;

function narrador(){
 const a=typeof Audio==='function'?new Audio():null,previa=a?new Audio():null,sinte=globalThis.speechSynthesis;
 let clave='',puesta='',texto='',estado='nada',reloj=0,ritmo=RITMO,leyendo=false;
 // Al acelerar, la voz va tan rápido como el dibujo. Al frenar se estira menos, porque muy alargada no se entiende.
 const paso=()=>Math.max(ritmo,.85),ruta=k=>'voz/'+k+'.mp3';
 const suelta=()=>{clearTimeout(reloj);if(leyendo){leyendo=false;sinte.cancel()}};
 function lee(){
  clearTimeout(reloj);if(estado!=='va')return;
  const orden=v=>/es[-_]MX/i.test(v.lang)?0:/es[-_](US|419)/i.test(v.lang)?1:2;
  const v=(sinte?.getVoices?.()||[]).filter(x=>/^es/i.test(x.lang)).sort((x,y)=>orden(x)-orden(y))[0];
  if(!v){estado='fin';return}
  const u=new SpeechSynthesisUtterance(texto);u.voice=v;u.lang=v.lang;u.rate=paso();
  u.onend=u.onerror=()=>{if(leyendo){leyendo=false;estado='fin'}};leyendo=true;sinte.cancel();sinte.speak(u);
 }
 function suena(desde){
  // Si la grabación sigue puesta, solo se mueve la aguja. Si no, se espera a que llegue para moverla.
  if(puesta!==clave||a.error){puesta=clave;a.src=ruta(clave);if(desde)a.addEventListener('loadedmetadata',()=>{if(puesta===clave)a.currentTime=desde},{once:true})}
  else if(Math.abs(a.currentTime-desde)>.05)a.currentTime=desde;
  a.playbackRate=a.defaultPlaybackRate=paso();
  const k=clave;a.play().catch(e=>{if(k===clave&&e.name!=='AbortError')lee()});
  reloj=setTimeout(()=>{if(k===clave&&estado==='va'&&a.currentTime<=(desde||0))lee()},6000);
 }
 if(a){
  a.preload=previa.preload='auto';
  a.addEventListener('ended',()=>{clearTimeout(reloj);estado='fin'});
  a.addEventListener('error',()=>{if(estado==='va')lee()});
 }
 return {
  paso,hablando:()=>estado==='va',
  di(k,t){suelta();clave=k;texto=t;estado='va';if(a)suena(0);else lee()},
  calla(){suelta();a?.pause();estado='nada'},
  // Al pausar se recuerda en qué segundo iba, por si mientras tanto suena otra figura.
  pausa(){if(estado!=='va')return null;const m={clave,texto,t:leyendo?0:a?.currentTime||0};suelta();a?.pause();estado='nada';return m},
  sigue(m){if(!m)return;suelta();({clave,texto}=m);estado='va';if(a)suena(m.t);else lee()},
  prepara(k){if(previa)previa.src=ruta(k)},
  ritmo(v){ritmo=v;if(a)a.playbackRate=a.defaultPlaybackRate=paso()}
 };
}

return {RITMOS,RITMO,narrador};
})();
const m_figuras_js=(()=>{
// Reproductor de escenas: explicación por pasos, controles que siempre responden y un reto que se comprueba solo.
//
// Dos reglas para que el movimiento se sienta natural:
//   1. El tiempo de una figura solo corre hacia adelante. Para volver a empezar no se rebobina: el dibujo de antes
//      se disuelve sobre el nuevo, como un corte suave de cine.
//   2. Lo que mueve la persona contesta de inmediato y se asienta despacio.
const {xml,entre,suave,sale,valorEn,indiceDe,cual,uno}=m_dibujo_js;
const {mezclar,igual}=m_guion_js;
const {cose}=m_cose_js;
const {narrador,RITMO}=m_voz_js;

// Abre una ventana y detiene la página de atrás. Al cerrarse la última, la página vuelve a correr.
function muestraDialogo(d){
 document.body.classList.add('con-dialogo');
 d.addEventListener('close',()=>{if(!document.querySelector('dialog[open]'))document.body.classList.remove('con-dialogo')},{once:true});
 d.showModal();
}

const quietud=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
const FUNDE=300,MANO=140;      // lo que tarda un fundido y lo que tarda el dibujo en alcanzar a un control
// Lo que un paso se queda quieto después de moverse. Va con la velocidad, pero nunca deja menos tiempo del que hace
// falta para leer su texto: unas 22 letras por segundo, contando lo que duró el movimiento.
const reposa=(letras,mueve,ritmo)=>Math.max(1700/ritmo,(900+42*letras)/ritmo,400+44*letras-mueve);
const elegida=w=>{const k=cual(w);return w[k]>.3?k:-1};
const toma=(o,claves)=>Object.fromEntries(claves.map(q=>[q,o[q]]));
// Ancho, alto y altura en la que empieza cada lámina.
const panelTam=(e,i)=>{const [w,h,y=0]=Array.isArray(e.tam[0])?e.tam[i]:e.tam;return [w,h,y]};

const mando=(nombre,p,S)=>{
 const id='mando-'+nombre+'-'+p.clave,color=`style="--c:var(--${p.tipo});--ct:var(--${p.tipo}t);--cs:var(--${p.tipo}s)`;
 if(p.clase==='barra'){
  const i=indiceDe(p,S[p.clave]);
  return `<div class="barra" ${color}"><label for="${id}">${p.nombre}</label><input id="${id}" data-clave="${p.clave}" type="range" min="0" max="${p.cuenta}" step="1" value="${i}" aria-valuetext="${xml(p.ver(S[p.clave]))}" style="--lleno:${100*i/p.cuenta}%"><output for="${id}">${xml(p.ver(S[p.clave]))}</output></div>`;
 }
 const k=elegida(S[p.clave]);
 return `<div class="elige" role="group" aria-label="${xml(p.nombre.replace(/<[^>]+>/g,''))}" ${color}"><span>${p.nombre}</span><div>${p.opciones.map((o,i)=>`<button type="button" data-clave="${p.clave}" data-i="${i}" aria-pressed="${i===k}">${o}</button>`).join('')}</div></div>`;
};

// HTML inicial: el primer cuadro de la explicación, con todo el relato escrito para quien lee sin JavaScript.
function panelInicial(nombre,e,{iconos,pregunta,relato,reto}){
 const S=e.reposo,n=relato.length;
 const arte=e.dibuja(S).map((p,i)=>{const [w,h]=panelTam(e,i);return p.startsWith('<svg')?`<div class="panel" style="--w:${w};--h:${h}"><div class="tinta" style="aspect-ratio:${w}/${h}">${p}</div></div>`:`<div class="panel texto"><div class="tinta libre">${p}</div></div>`}).join('');
 const marcas=relato.map(({titulo},i)=>`<button type="button" class="tramo" aria-label="Paso ${i+1} de ${n}. ${titulo.llano}" title="${titulo.llano}"><i></i></button>`).join('');
 const dicho=relato.map(({titulo,texto,voz,dura})=>`<li data-voz="${xml(voz)}"${dura?` data-dura="${dura}"`:''}><strong>${titulo.html}</strong><span>${texto}</span></li>`).join('');
 const mandos=e.controles.map(p=>mando(nombre,p,S)).join('');
 const accion=e.accion?`<button type="button" class="lanzar">${iconos.play}<span>${xml(e.accion.nombre)}</span></button>`:'';
 // Con el teléfono parado, las letras de una figura ancha quedan muy chicas.
 const gira=e.forma==='una'&&e.tam[0]>=620?'<p class="gira">Con el teléfono de lado se ve más grande.</p>':'';
 return `<div class="lab"><div class="arte ${e.forma}">${arte}</div>${gira}
<div class="guion"><div class="mando"><button type="button" class="redondo antes" aria-label="Paso anterior">${iconos.izq}</button><button type="button" class="toca" aria-label="Reproducir la explicación">${iconos.pausa}${iconos.play}${iconos.otra}</button><button type="button" class="redondo despues" aria-label="Paso siguiente">${iconos.der}</button></div>
<div class="relato"><div class="tramos" role="group" aria-label="Pasos de la explicación">${marcas}</div><ol aria-live="polite"><li class="pregunta activo"><strong>${pregunta}</strong><span>Pulsa ▶ para ver y oír la explicación en ${n} pasos, o avanza con las flechas a tu ritmo.</span></li>${dicho}</ol></div></div>
<div class="explora"><h4>Explora</h4><div class="mandos">${mandos}${accion}<p class="lee" aria-live="off">${e.lee(S)}</p></div></div>
<div class="reto"><h4>Reto</h4><p><span class="meta">${reto.texto}</span> <span class="logro" hidden>${iconos.check}${reto.listo}</span></p></div></div>`;
}

// Copia las clases de un árbol a otro con la misma forma. Dice si se pudo.
function retoca(a,b){
 const x=a.children,y=b.children;if(x.length!==y.length)return false;
 if(!y.length)return a.textContent===b.textContent;
 for(let i=0;i<y.length;i++){if(x[i].tagName!==y[i].tagName||!retoca(x[i],y[i]))return false;if(x[i].className!==y[i].className)x[i].className=y[i].className}
 return true;
}

function montar(catalogo,almacen,{alEmpezar=()=>{}}={}){
 const visor=document.getElementById('visor'),hueco=visor.querySelector('.visor-hueco');
 const jugadores=[],molde=document.createElement('template');
 let activo=null,abierto=null,dormido=null,ritmo=RITMO,habla=almacen.voz;
 const narra=narrador();
 const calma=()=>Boolean(quietud?.matches);

 function jugador(el){
  const nombre=el.dataset.lab,e=catalogo[nombre],{estados,pasos,controles,abierto:vista,accion,asas,zonas,meta}=e;
  const lab=el.querySelector('.lab'),n=pasos.length;
  const tintas=[...lab.querySelectorAll('.tinta')],paneles=[...lab.querySelectorAll('.panel')];
  const marcas=[...lab.querySelectorAll('.tramo')],dicho=[...lab.querySelectorAll('.relato li')];
  const boton=lab.querySelector('.toca'),antes=lab.querySelector('.antes'),despues=lab.querySelector('.despues');
  const lee=lab.querySelector('.lee'),lanza=lab.querySelector('.lanzar'),reto=lab.querySelector('.reto');
  const barras=controles.filter(p=>p.clase==='barra').map(p=>{const caja=lab.querySelector('input[data-clave="'+p.clave+'"]');return {p,caja,sale:caja.nextElementSibling,visto:null}});
  const eligen=controles.filter(p=>p.clase==='elige').map(p=>({p,botones:[...lab.querySelectorAll('button[data-clave="'+p.clave+'"]')],visto:null}));
  const vectores=Object.keys(e.reposo).filter(q=>Array.isArray(e.reposo[q]));
  const final=i=>calma()?e.quieto(i):estados[i];
  let S={...e.reposo},k=-1,modo='reposo',tarea=null,cuadro=0,pendiente=0,dicha=null,corrido=false;
  // destino: a dónde va lo que movió la persona. Los controles y la lectura lo enseñan desde el primer momento.
  let destino=null,huella=null,brinco=[],fresco=false;
  // inicial: el dibujo es todavía el que vino escrito en la página.
  const visto=tintas.map(()=>null);let leido=null,inicial=true;

  // Puntos que se arrastran y zonas que se pulsan: botones encima del dibujo.
  const agarres=asas.map(h=>{
   const b=document.createElement('button');b.type='button';b.className='asa';b.style.setProperty('--c',`var(--${h.tipo||'N'})`);
   b.setAttribute('aria-label',h.nombre+'. Arrástralo o usa las flechas del teclado');
   paneles[h.panel||0].append(b);
   const [W,H,Y]=panelTam(e,h.panel||0);let tomado=false;
   // Mientras se arrastra, el punto va pegado al dedo. Al soltarlo se acomoda en la rejilla.
   const lleva=ev=>{const r=paneles[h.panel||0].querySelector('.tinta').getBoundingClientRect();explorar(h.pon(S,(ev.clientX-r.left)/r.width*W,Y+(ev.clientY-r.top)/r.height*H),0)};
   b.addEventListener('pointerdown',ev=>{if(ev.button)return;tomado=true;b.setPointerCapture?.(ev.pointerId);b.classList.add('tomada');lleva(ev);ev.preventDefault();b.focus({preventScroll:true})});
   b.addEventListener('pointermove',ev=>{if(tomado)lleva(ev)});
   for(const t of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(t,()=>{if(!tomado)return;tomado=false;b.classList.remove('tomada');explorar(ajusta(toma(S,barras.map(q=>q.p.clave))))});
   b.addEventListener('keydown',ev=>{
    const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[ev.key];
    if(!d||ev.ctrlKey||ev.metaKey||ev.altKey)return;
    ev.preventDefault();ev.stopPropagation();explorar(ajusta(h.tecla({...S,...destino},...d)));
   });
   return {h,b};
  });
  const puestas=(zonas?zonas(S):[]).map((z,i)=>{
   const b=document.createElement('button');b.type='button';b.className='zona'+(z.w?' recta':'');
   b.addEventListener('click',()=>{const q=zonas({...S,...destino})[i];if(q.parche)explorar(q.parche,q.ms??480)});
   paneles[z.panel||0].append(b);return b;
  });
  const ajusta=p=>{const s={...p};for(const {p:q} of barras)if(q.clave in s)s[q.clave]=valorEn(q,indiceDe(q,s[q.clave]));return s};

  // Disuelve lo que está a la vista sobre lo que se va a pintar. Cada foto queda debajo de las anteriores,
  // así dos fundidos seguidos no brincan. Ir más rápido no los acorta: un fundido corto se ve como un parpadeo.
  const calmado=ms=>ms/Math.min(1,ritmo);
  function funde(ms=FUNDE,cuales=null){
   if(fresco||calma())return;fresco=true;
   for(const x of paneles){const v=x.querySelectorAll('.foto');if(v.length>3)v[v.length-1].remove()}
   for(const [i,x] of tintas.entries()){
    if(x.classList.contains('libre')||!x.firstElementChild||cuales&&!cuales.includes(i))continue;
    const f=document.createElement('div');f.className='foto';f.setAttribute('aria-hidden','true');
    f.append(x.firstElementChild.cloneNode(true));x.after(f);
    f.animate([{opacity:1},{opacity:0}],{duration:calmado(ms),easing:'ease-in-out',fill:'forwards'}).finished.then(()=>f.remove(),()=>f.remove());
   }
  }
  // Una opción distinta cambia letreros y colores de golpe. Se nota aquí y se disuelve. Las escenas con fluida:true
  // no lo necesitan, porque pasan de una opción a la otra poco a poco. Una escena puede avisar de otros cambios de
  // golpe con salto: da una clave por panel, y el panel cuya clave cambia también se disuelve.
  const lugares=()=>vectores.map(q=>{const w=S[q],i=cual(w);return w[i]>.02?i:-1}),salto=()=>e.salto?e.salto(S):[];
  const relee=()=>{const l=e.lee({...S,...destino});if(l!==leido){leido=l;lee.innerHTML=l}};
  function pinta(listo=false){
   const h=lugares(),j=salto();
   if(!listo){
    if(huella){if(!e.fluida&&h.some((x,i)=>x!==huella[i]&&x>=0&&huella[i]>=0))funde(240);else{const q=j.map((x,i)=>x!==brinco[i]?i:-1).filter(i=>i>=0);if(q.length)funde(220,q)}}
    const a=e.dibuja(S),escrito=inicial?e.dibuja(e.reposo):[];inicial=false;
    tintas.forEach((x,i)=>{
     if(a[i]===visto[i])return;visto[i]=a[i];
     // En las ventanas de código solo cambian las clases, para que el encendido sea gradual.
     if(x.classList.contains('libre')){molde.innerHTML=a[i];if(retoca(x,molde.content))return;x.innerHTML=a[i];return}
     cose(x,a[i],escrito[i]);
    });
    // Durante la explicación la lectura está oculta: no se toca hasta que haga falta.
    if(modo!=='guion')relee();
   }
   huella=h;brinco=j;fresco=false;
   for(const b of barras){
    const v=destino&&b.p.clave in destino?destino[b.p.clave]:S[b.p.clave],x=(v-b.p.min)/b.p.paso,i=indiceDe(b.p,v);
    if(b.visto!==x){
     // Durante la explicación el control se desliza en lugar de brincar de un número al siguiente.
     const suelto=Math.abs(x-i)>1e-6;b.visto=x;
     b.caja.step=suelto?'any':'1';if(Number(b.caja.value)!==(suelto?x:i))b.caja.value=String(suelto?x:i);
     b.caja.style.setProperty('--lleno',100*entre(x/b.p.cuenta)+'%');
     const t=b.p.ver(valorEn(b.p,i));if(b.sale.value!==t){b.sale.value=t;b.caja.setAttribute('aria-valuetext',t)}
    }
   }
   for(const q of eligen){const i=elegida(destino&&q.p.clave in destino?destino[q.p.clave]:S[q.p.clave]);if(q.visto!==i){q.visto=i;q.botones.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))}}
   for(const {h,b} of agarres){
    const p=h.donde(S),[W,H,Y]=panelTam(e,h.panel||0);b.hidden=!p;
    if(p){b.style.left=p[0]/W*100+'%';b.style.top=(p[1]-Y)/H*100+'%'}
   }
   if(zonas)zonas({...S,...destino}).forEach((z,i)=>{
    const b=puestas[i],[W,H,Y]=panelTam(e,z.panel||0),t=b.style;
    b.hidden=!!z.oculta;t.left=z.x/W*100+'%';t.top=(z.y-Y)/H*100+'%';
    if(z.w){t.width=z.w/W*100+'%';t.height=z.h/H*100+'%'}else t.width=2*z.r/W*100+'%';
    if(b.getAttribute('aria-label')!==z.nombre)b.setAttribute('aria-label',z.nombre);
    if('puesta' in z){const v=String(Boolean(z.puesta));if(b.getAttribute('aria-pressed')!==v)b.setAttribute('aria-pressed',v)}
   });
  }

  // Una tarea es una lista de tramos con duración. Solo hay una a la vez.
  function late(ahora){
   cuadro=0;if(!tarea)return;
   tarea.t+=Math.min(60,ahora-(tarea.ult??ahora));tarea.ult=ahora;
   while(tarea){
    const p=tarea.lista[tarea.i],dura=typeof p.ms==='function'?p.ms():p.ms;
    // Si cambió la velocidad a la mitad, se conserva la fracción que ya se había andado.
    if(p.duraba&&p.duraba!==dura)tarea.t*=dura/p.duraba;p.duraba=dura;
    if(p.aguarda&&p.aguarda())tarea.t=Math.min(tarea.t,dura-1);
    const u=dura<=0?1:entre(tarea.t/dura);
    p.paso?.(u);
    if(u<1)break;
    tarea.t-=Math.max(0,dura);tarea.i++;
    if(tarea.i>=tarea.lista.length){const f=tarea.fin;tarea=null;f?.();break}
   }
   if(tarea&&!cuadro)cuadro=requestAnimationFrame(late);
  }
  const corre=(lista,fin)=>{cancelAnimationFrame(cuadro);tarea={lista,i:0,t:0,fin};cuadro=requestAnimationFrame(late)};
  // Detiene lo que esté corriendo. Lo que la persona ya había pedido se da por hecho.
  function alto(){
   cancelAnimationFrame(cuadro);cuadro=0;tarea=null;lanza?.classList.remove('activo');
   if(destino){S={...S,...destino};destino=null}
  }
  function hacia(fin,claves,ms,curva=suave){
   let de=null;
   return {ms:calma()?0:ms,paso(u){de??=toma(S,claves);const v=curva(u),s={};for(const q of claves)s[q]=mezclar(de[q],fin[q],v);S={...S,...s};pinta()}};
  }
  const difieren=(fin,claves=Object.keys(fin))=>claves.filter(q=>!igual(S[q],fin[q]));
  // Pasa a otro momento de la figura con un fundido. Devuelve la pausa que conviene antes de seguir.
  function corta(fin){
   const falta=difieren(fin);if(!falta.length)return [];
   funde();S={...S,...toma(fin,falta)};pinta();
   return [{ms:()=>calma()?0:calmado(FUNDE*.55)}];
  }

  function muestra(i){
   dicho.forEach((x,j)=>x.classList.toggle('activo',j===i+1));
   marcas.forEach((x,j)=>{x.classList.toggle('hecho',j<i);if(j!==i)x.style.setProperty('--u',0);if(j===i)x.setAttribute('aria-current','step');else x.removeAttribute('aria-current')});
   antes.setAttribute('aria-disabled',String(i<=0));despues.setAttribute('aria-disabled',String(i===n-1));
  }
  const llena=(i,u)=>marcas[i].style.setProperty('--u',u);
  function luz(estado){
   boton.classList.toggle('fin',estado==='fin');boton.classList.toggle('tocando',estado==='si');lab.classList.toggle('andando',estado==='si');
   boton.setAttribute('aria-label',estado==='si'?'Pausar la explicación':estado==='fin'?'Repetir la explicación':'Reproducir la explicación');
  }
  function entra(i,solo){
   reclama();alto();modo='guion';k=i;lab.classList.add('en-guion');lab.classList.remove('libre');
   lee.setAttribute('aria-live','off');muestra(i);luz(solo?'si':'no');
   const b=pasos[i],li=dicho[i+1],letras=li.textContent.length,dura=habla?1000*(li.dataset.dura||0):0;corrido=solo;
   // Con narración, el movimiento se estira hasta donde alcanza la frase y el paso termina cuando la voz termina.
   const voz=()=>dura/narra.paso(),ms=()=>{const m=calma()?0:b.ms/ritmo;return dura?Math.min(m*1.9,Math.max(m,voz()*.6)):m};
   const pausa=()=>dura?Math.max(0,voz()-ms())+500/ritmo:reposa(letras,ms(),ritmo),lista=corta(e.en(i,0)),aguarda=()=>habla&&narra.hablando();
   // Se habla desde el propio toque, porque los teléfonos no dejan empezar el sonido después.
   dicha=null;if(habla){narra.di(nombre+'-'+(i+1),li.dataset.voz);if(i<n-1)narra.prepara(nombre+'-'+(i+2))}else narra.calla();
   lista.push({ms,paso(u){S={...(u<1?e.en(i,u):final(i))};pinta();llena(i,solo?u*ms()/(ms()+pausa()):u)}});
   if(solo)lista.push({ms:pausa,aguarda,paso:u=>llena(i,(ms()+u*pausa())/(ms()+pausa()))});
   else if(habla)lista.push({ms:300,aguarda}); // La figura sigue activa mientras se le oye, y se calla si se sale de la pantalla.
   corre(lista,()=>{llena(i,1);if(solo&&i<n-1)entra(i+1,true);else{luz(i===n-1?'fin':'no');acaba()}});
  }
  const repite=()=>{if(modo==='guion'&&k>=0)entra(k,corrido)};
  function pausa(){if(!tarea||tarea.quieta)return false;dicha=narra.pausa()||dicha;tarea.quieta=true;cancelAnimationFrame(cuadro);cuadro=0;luz('no');return true}
  function sigue(){if(!tarea?.quieta)return;const m=dicha;reclama();dicha=null;tarea.quieta=false;tarea.ult=undefined;if(modo==='guion'){luz('si');if(habla)narra.sigue(m)}cuadro=requestAnimationFrame(late)}
  function alterna(){
   if(modo==='guion'&&tarea){if(tarea.quieta)sigue();else pausa();return}
   entra(modo==='guion'&&k<n-1?k+1:modo==='libre'&&k>0&&k<n-1?k:0,true);
  }
  // Avanzar durante un movimiento lo completa. Otra pulsación pasa al paso siguiente.
  function paso(d){
   if(modo==='libre'){entra(Math.max(k,0),false);return}
   if(d>0&&k>=0&&tarea&&difieren(final(k)).length){
    const f=()=>{luz(k===n-1?'fin':'no');acaba()};
    alto();corta(final(k));llena(k,1);luz('no');
    if(habla&&narra.hablando())corre([{ms:300,aguarda:()=>narra.hablando()}],f);else f();return;
   }
   const a=k+d;if(a>=0&&a<n)entra(a,false);
  }
  function suelta(){
   reclama();narra.calla();dicha=null;
   if(modo==='libre')return;
   modo='libre';lab.classList.add('libre');lab.classList.remove('en-guion');lee.setAttribute('aria-live','polite');luz('no');
   if(k>=0)llena(k,1);
  }
  const acaba=()=>{if(activo===yo)activo=null};
  // Si alguien interrumpe un paso a la mitad, los controles que iban en camino se acomodan en el lugar más cercano.
  function asienta(){
   const s={};
   for(const {p:q} of barras){const v=valorEn(q,indiceDe(q,S[q.clave]));if(v!==S[q.clave])s[q.clave]=v}
   for(const q of [...eligen.map(x=>x.p.clave),...e.sueltos])if(Array.isArray(S[q])){const w=S[q],i=cual(w),z=uno(w[i]>.3?i:-1,w.length);if(!igual(w,z))s[q]=z}
   return s;
  }
  // Lo que cambió la persona se sigue con el dibujo. Lo que aún no se había mostrado aparece con un fundido.
  function explorar(parche,ms=MANO,luego=acaba){
   suelta();alto();clearTimeout(pendiente);pendiente=setTimeout(juzga,ms+460);
   parche={...asienta(),...parche};
   corta(toma(vista,Object.keys(vista).filter(q=>!(q in parche))));
   if(!ms||calma()){S={...S,...parche};pinta();luego();return}
   destino=parche;
   corre([hacia(parche,Object.keys(parche),ms,sale)],()=>{destino=null;pinta();luego()});
   pinta();
  }
  // Al soltar un control, la vuelta empieza cuando el dibujo ya alcanzó a la mano.
  function alSoltar(f){if(tarea&&destino)tarea.fin=()=>{destino=null;pinta();f()};else f()}
  function juzga(){if(modo!=='libre'||reto.classList.contains('logrado')||!meta({...S,...destino}))return;logra();almacen.reto(nombre)}
  function logra(){reto.classList.add('logrado');reto.querySelector('.logro').hidden=false}
  // El botón de la figura: todo desde el principio. Con un parche, primero se acomoda lo que se eligió.
  function lanzar(parche){
   suelta();alto();
   parche={...asienta(),...parche};if(!Object.keys(parche).length)parche=null;
   const {clave,ms,de=0,hasta=1}=accion,lista=corta({...vista,[clave]:de});
   if(parche&&!calma()){destino=parche;pinta();lista.push(hacia(parche,Object.keys(parche),460,sale))}else if(parche)S={...S,...parche};
   lista.push({ms:calma()?0:()=>ms/ritmo,paso(u){if(destino){destino=null}S={...S,[clave]:de+(hasta-de)*u};pinta()}});
   lanza.classList.add('activo');corre(lista,()=>{lanza.classList.remove('activo');acaba();juzga()});
  }
  function reinicia(){suelta();alto();funde();S={...e.reposo};k=-1;modo='reposo';lab.classList.remove('libre','en-guion');muestra(-1);marcas.forEach(x=>x.style.setProperty('--u',0));luz('no');acaba();pinta()}
  function reclama(){if(activo&&activo!==yo)activo.pausa();dormido=null;alEmpezar();activo=yo}
  // En papel no hay ▶: la figura que nadie ha tocado se imprime con su cuadro más completo.
  function imprime(si){if(modo==='reposo'&&k<0){S={...(si?e.base:e.reposo)};fresco=true;pinta()}if(si)relee()}

  boton.addEventListener('click',alterna);
  antes.addEventListener('click',()=>paso(-1));despues.addEventListener('click',()=>paso(1));
  marcas.forEach((x,i)=>{
   x.addEventListener('click',()=>entra(i,false));
   x.addEventListener('keydown',ev=>{
    if(ev.ctrlKey||ev.metaKey||ev.altKey)return;
    const a={ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:n-1}[ev.key];
    if(typeof a==='number'&&a>=0&&a<n){ev.preventDefault();ev.stopPropagation();entra(a,false);marcas[a].focus({preventScroll:true})}
   });
  });
  // sola: con true, la animación del botón se repite completa al cambiar un control.
  const vuelve=clave=>accion?.sola&&!calma()&&(!accion.con||accion.con.includes(clave));
  for(const b of barras){
   const {clave}=b.p,entera=()=>{b.caja.step='1'};
   b.caja.addEventListener('pointerdown',entera);b.caja.addEventListener('keydown',entera);
   b.caja.addEventListener('input',()=>{b.visto=null;explorar({[clave]:valorEn(b.p,Math.round(Number(b.caja.value)))})});
   b.caja.addEventListener('change',()=>{if(vuelve(clave))alSoltar(()=>lanzar())});
  }
  for(const q of eligen)q.botones.forEach((b,i)=>b.addEventListener('click',()=>{
   const parche={[q.p.clave]:uno(i,q.p.opciones.length)};
   if(vuelve(q.p.clave))lanzar(parche);else explorar(parche,620);
  }));
  lanza?.addEventListener('click',()=>lanzar());
  const yo={el,nombre,lab,pausa,sigue,alterna,paso,reinicia,repite,pinta,logra,imprime,colorea(){inicial=false;pinta()},estado:()=>S,explorar};
  muestra(-1);pinta(true);
  return yo;
 }

 // Si la figura sale de la pantalla se detiene, y al volver sigue donde iba.
 const duerme=()=>{const j=activo;if(j?.pausa())dormido=j};
 const despierta=()=>{const j=dormido;dormido=null;j?.sigue()};
 const mira=typeof IntersectionObserver==='function'?new IntersectionObserver(es=>{
  if(!visor.open)for(const x of es){if(!x.isIntersecting&&activo?.el===x.target)duerme();else if(x.isIntersecting&&dormido?.el===x.target)despierta()}
 }):null;
 const acerca=typeof IntersectionObserver==='function'?new IntersectionObserver(es=>{for(const x of es)jugadores.find(j=>j.el===x.target).lab.classList.toggle('cerca',x.isIntersecting)},{rootMargin:'60% 0px'}):null;
 for(const el of document.querySelectorAll('[data-lab]')){
  if(!catalogo[el.dataset.lab])continue;
  const j=jugador(el);jugadores.push(j);mira?.observe(el);acerca?.observe(el);
  if(almacen.retos.has(j.nombre))j.logra();
  el.querySelector('.ampliar').addEventListener('click',()=>abrir(j));
 }
 const listas=document.querySelectorAll('.ritmo');
 for(const b of listas)b.addEventListener('change',()=>{ritmo=Number(b.value);narra.ritmo(ritmo);for(const x of listas)x.value=b.value});
 const vozes=document.querySelectorAll('.voz'),muestraVoz=()=>{for(const x of vozes){x.setAttribute('aria-pressed',String(habla));x.title=habla?'Silenciar la narración':'Activar la narración'}};
 for(const b of vozes)b.addEventListener('click',()=>{habla=!habla;almacen.guardaVoz(habla);muestraVoz();if(habla)activo?.repite();else narra.calla()});
 muestraVoz();

 // El visor traslada la figura completa y la devuelve a su lugar.
 function abrir(j){
  if(visor.open)return;
  const vacio=document.createElement('div');vacio.className='vacio';vacio.style.height=j.lab.offsetHeight+'px';
  j.lab.replaceWith(vacio);hueco.replaceChildren(j.lab);
  visor.style.setProperty('--cap',getComputedStyle(j.el).getPropertyValue('--cap'));
  visor.querySelector('h2').textContent=j.el.getAttribute('aria-label');
  visor.querySelector('.visor-numero').textContent='Figura '+j.el.dataset.numero;
  abierto={j,vacio};muestraDialogo(visor);hueco.scrollTop=0;
 }
 function cerrar(){if(!abierto)return;const {j,vacio}=abierto;abierto=null;j.pausa();vacio.replaceWith(j.lab);hueco.replaceChildren()}
 visor.addEventListener('close',cerrar);
 visor.querySelector('.reinicia').addEventListener('click',()=>abierto?.j.reinicia());
 visor.addEventListener('keydown',ev=>{
  if(!abierto||ev.defaultPrevented||ev.ctrlKey||ev.metaKey||ev.altKey||ev.target.matches('input,textarea,a'))return;
  if(ev.key==='ArrowLeft'||ev.key==='ArrowRight'){ev.preventDefault();abierto.j.paso(ev.key==='ArrowLeft'?-1:1)}
  if(ev.key===' '&&!ev.target.matches('button')){ev.preventDefault();abierto.j.alterna()}
 });
 const pausarTodo=()=>{dormido=null;activo?.pausa()};
 document.addEventListener('visibilitychange',()=>{if(document.hidden)duerme();else despierta()});
 window.addEventListener('beforeprint',()=>{pausarTodo();if(visor.open)visor.close();jugadores.forEach(j=>j.imprime(true))});
 window.addEventListener('afterprint',()=>jugadores.forEach(j=>j.imprime(false)));
 quietud?.addEventListener('change',pausarTodo);
 return {pausarTodo,repinta:()=>jugadores.forEach(j=>j.colorea()),jugadores};
}

return {muestraDialogo,quietud,reposa,panelInicial,montar};
})();
const m_paisajes_js=(()=>{
// Cada capítulo tiene su pedazo de terreno: curvas de nivel de una función que cuenta de qué trata.
const {C,n2,veces,linea,punto,trazo,flecha}=m_dibujo_js;
const {relieve,tinte}=m_planos_js;
const g=(x,y,a,b,s)=>Math.exp(-((x-a)**2+(y-b)**2)/(2*s*s)),relu=v=>Math.max(0,v),huber=v=>Math.abs(v)<.35?v*v/.7:Math.abs(v)-.175;
// f es el terreno en el cuadrado de −1 a 1. camino, si lo hay, se dibuja encima.
const TERRENOS=[
 {f:(x,y)=>(x-.25)**2+1.4*(y+.15)**2,camino:[[-.85,.8],[-.5,.36],[-.22,.1],[.02,-.05],[.16,-.12],[.25,-.15]]},
 {f:(x,y)=>x*.9+y*.62+.12*x*x,vector:[[-.1,-.05],[.42,.31]]},
 {f:(x,y)=>1.1*g(x,y,-.35,.25,.38)+.8*g(x,y,.45,-.35,.3)},
 {f:(x,y)=>relu(x+.5*y+.2)+relu(-.6*x+y)-relu(x-y-.2)+.7*relu(-x-y-.3)},
 {f:(x,y)=>Math.tanh(7*(x+.25*Math.sin(3*y)+.35))+Math.tanh(7*(x+.25*Math.sin(3*y)-.4))},
 {f:(x,y)=>veces(9,i=>g(x,y,(i%3-1)*.62,(Math.floor(i/3)-1)*.62,.17)).reduce((a,b)=>a+b,0)},
 {f:(x,y)=>Math.max(Math.abs(Math.round(x*3.5)/3.5),Math.abs(Math.round(y*3.5)/3.5)),n:28},
 {f:(x,y)=>Math.sin(2.6*x+1.1*Math.sin(2.4*y+.9*Math.sin(2*x)))+.5*y},
 {f:(x,y)=>x*x-y*y},
 {f:(x,y)=>Math.cos(4.2*x)*Math.cos(4.2*y)},
 {f:(x,y)=>-((x*x+y*y-.42)**2)*3,anillo:.648},
 {f:(x,y)=>{const r=Math.hypot(x,y),a=Math.atan2(y,x);return Math.cos(a-6*r)*Math.min(1,r*3)}},
 {f:(x,y)=>huber(x)+huber(y)},
 {f:(x,y)=>g(x,y,-.4,-.3,.42)+.7*g(x,y,.5,.35,.36)-.5*g(x,y,.4,-.6,.3)-.35*g(x,y,-.5,.6,.26)},
 {f:(x,y)=>.55*x*x+2.1*y*y},
 {f:(x,y)=>.5*x*x+2.4*y*y,camino:[[-.9,.42],[-.66,-.34],[-.48,.27],[-.35,-.21],[-.25,.16],[-.18,-.12],[-.12,.08],[-.06,-.03],[0,0]]},
 {f:(x,y)=>{const u=.8*x+.6*y,v=-.6*x+.8*y;return .5*u*u+2.6*v*v},camino:[[-.72,.62],[0,0]]},
 {f:(x,y)=>Math.max(Math.abs(x),Math.abs(y))*(Math.max(Math.abs(x),Math.abs(y))>.5?1:0)+Math.max(0,.5-(Math.abs(x)+Math.abs(y))*.5)*-1}
];
function paisaje(k,T,{lado=120,niveles=8,id=''}={}){
 const {f,camino,vector,anillo,n=40}=TERRENOS[k],c=relieve('paisaje'+k+id,f,{x:[-1,1],y:[-1,1],en:[0,0,lado,lado],n});
 let lo=1e9,hi=-1e9;for(let i=0;i<=20;i++)for(let j=0;j<=20;j++){const z=f(i/10-1,j/10-1);lo=Math.min(lo,z);hi=Math.max(hi,z)}
 const nv=veces(niveles,i=>Math.round((lo+(hi-lo)*(i+.6)/niveles)*1e4)/1e4);
 let s=c.tintas(nv,nv.map((_,i)=>tinte(C[T+'s'],C[T],.08+.62*(i/(niveles-1))**1.25)),C[T+'s'])+c.niveles(nv,C[T+'t'],i=>i%4===1?1.6:.8);
 if(camino)s+=linea(camino.map(p=>[c.X(p[0]),c.Y(p[1])]),C.papel,4.6)+linea(camino.map(p=>[c.X(p[0]),c.Y(p[1])]),C.tinta,2)+punto(c.X(camino[0][0]),c.Y(camino[0][1]),5,C.papel,C.tinta,2)+punto(c.X(camino.at(-1)[0]),c.Y(camino.at(-1)[1]),5,C.tinta,C.papel,1.6);
 if(vector)s+=flecha(c.X(vector[0][0]),c.Y(vector[0][1]),c.X(vector[1][0]),c.Y(vector[1][1]),C.papel,6)+flecha(c.X(vector[0][0]),c.Y(vector[0][1]),c.X(vector[1][0]),c.Y(vector[1][1]),C.tinta,2.6);
 if(anillo)s+=trazo(`M${n2(c.X(anillo))} ${lado/2}A${n2(anillo*lado/2)} ${n2(anillo*lado/2)} 0 1 1 ${n2(c.X(anillo))} ${lado/2-.01}`,C.tinta,2.4);
 return `<svg class="paisaje" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${lado} ${lado}" aria-hidden="true">${s}</svg>`;
}

return {TERRENOS,paisaje};
})();
const m_colores_js=(()=>{
// Colores para el código de Python.
const limpia=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const CLAVES='and as assert break class continue def del elif else except False finally for from global if import in is lambda None nonlocal not or pass raise return True try while with yield'.split(' ');
const PIEZA=new RegExp(`(#[^\\n]*)|("""[\\s\\S]*?"""|f?"(?:[^"\\\\\\n]|\\\\.)*"|f?'(?:[^'\\\\\\n]|\\\\.)*')|\\b(${CLAVES.join('|')})\\b|\\b(?<=def |class )(\\w+)|\\b(\\d[\\d_]*(?:\\.\\d+)?(?:e-?\\d+)?j?)\\b|\\b(print|range|len|zip|enumerate|sum|max|min|abs|float|int|str|list|tuple|dict|set|reversed|sorted|isinstance|callable|round|map|any|all)(?=\\()`,'g');
function colorear(s){
 let r='',i=0;
 for(const m of s.matchAll(PIEZA)){
  r+=limpia(s.slice(i,m.index));i=m.index+m[0].length;
  const t=limpia(m[0]),c=m[1]?'i':m[2]?'s':m[3]?'em':m[4]?'b':m[5]?'u':'b';
  // Cada renglón de un texto largo cierra su etiqueta, para que los renglones se puedan separar.
  r+=t.split('\n').map(x=>`<${c}>${x}</${c}>`).join('\n');
 }
 return r+limpia(s.slice(i));
}

return {colorear};
})();
const m_python_js=(()=>{
// Programas de Python que corren en la página: editor con colores, Python y NumPy de verdad en el navegador (Pyodide)
// y una comprobación que compara la salida con la que se busca.
const {colorear}=m_colores_js;
const $=(q,e=document)=>e.querySelector(q);
const limpia=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const normal=s=>s.replace(/[ \t]+$/gm,'').replace(/\n+$/,'').trim();

// ---------- El intérprete vive en un obrero aparte, así un ciclo infinito nunca congela la página ----------
const LIMITE=30000;
let obrero=null,listo=null,turno=null;
function despierta(alAvanzar){
 if(!obrero){
  obrero=new Worker(new URL('python/obrero.mjs',document.baseURI),{type:'module'});
  listo=new Promise((bien,mal)=>{
   obrero.addEventListener('message',({data})=>{if(data.listo)bien();if(data.falla)mal(Error(data.falla));if(data.paso)turno?.paso(data.paso)});
   obrero.addEventListener('error',e=>{e.preventDefault?.();mal(Error('No se pudo cargar Python'))});
  });
  listo.catch(()=>{obrero?.terminate();obrero=null;listo=null});
 }
 return listo;
}
const mata=()=>{obrero?.terminate();obrero=null;listo=null};
async function corre(pedido,{alEscribir,alAvanzar}){
 turno?.acaba({estado:'otro',texto:''});
 return new Promise((bien,mal)=>{
  let texto='',reloj=0;const t={paso:alAvanzar,acaba};turno=t;
  function acaba(r){if(turno!==t)return;clearTimeout(reloj);turno=null;w?.removeEventListener('message',oye);if(r.estado==='tiempo'||r.estado==='alto')mata();bien(r)}
  let w=null;
  const oye=({data})=>{
   if(data.texto!==undefined){texto+=data.texto;if(texto.length>60000)acaba({estado:'tiempo',texto:texto.slice(0,4000)});else alEscribir(texto)}
   if(data.fin!==undefined)acaba({estado:data.fin,texto,error:data.error,linea:data.linea,valor:data.valor,ms:data.ms});
  };
  despierta().then(()=>{if(turno!==t)return;w=obrero;w.addEventListener('message',oye);reloj=setTimeout(()=>acaba({estado:'tiempo',texto}),LIMITE);w.postMessage(pedido)},e=>{if(turno===t)turno=null;mal(e)});
 });
}
// Los errores más comunes, explicados.
const CASOS=[
 [/^NameError: name '(.+?)' is not defined/,(_,n)=>`No conozco el nombre <code>${n}</code>. Revisa cómo está escrito o si falta definirlo.`],
 [/^TypeError: unsupported operand type\(s\) for (.+?): '(.+?)' and '(.+?)'/,(_,o,a,b)=>/ellipsis/.test(a+b)?'Aquí queda un hueco <code>...</code> por completar.':`No se puede usar <code>${o}</code> entre <code>${a}</code> y <code>${b}</code>.`],
 [/ellipsis/i,()=>'Aquí queda un hueco <code>...</code> por completar.'],
 [/^IndentationError|^TabError/,()=>'La sangría de este renglón no coincide con la de los demás.'],
 [/^SyntaxError/,()=>'No pude leer el programa a partir de aquí. Revisa paréntesis, comas, dos puntos y sangría.'],
 [/^ValueError: .*(?:shapes?|broadcast|mismatch)/,()=>'Los tamaños de los arreglos no coinciden.'],
 [/^ZeroDivisionError/,()=>'Se dividió entre cero.'],
 [/^AttributeError: '(.+?)' object has no attribute '(.+?)'/,(_,a,b)=>`Un valor de tipo <code>${a}</code> no tiene <code>${b}</code>.`],
 [/^IndexError/,()=>'Se pidió un lugar que no existe en una lista o en un arreglo.']
];
const explica=e=>{const u=limpia(e.trim().split('\n').at(-1));for(const [r,f] of CASOS){const m=r.exec(u);if(m)return f(...m)}return u};

function editor(caja,{alCambiar,alCorrer}){
 const area=$('textarea',caja),tinta=$('pre code',caja),raya=$('.raya',caja);
 // Los renglones por completar llevan una franja que se mueve con el texto.
 let huecos=[],renglones=area.value.split('\n').length;
 const franjas=()=>{caja.querySelectorAll('.falta').forEach(x=>x.remove());for(const [a,b] of huecos){const d=document.createElement('div');d.className='falta';d.style.setProperty('--l',a-1);d.style.setProperty('--n',b-a+1);caja.prepend(d)}};
 const marca=h=>{huecos=h.map(x=>[...x]);renglones=area.value.split('\n').length;franjas()};
 const sigue=()=>{const n=area.value.split('\n').length,d=n-renglones;renglones=n;if(!d||!huecos.length)return;const en=area.value.slice(0,area.selectionStart).split('\n').length-Math.max(d,0);huecos=huecos.map(([a,b])=>en<a?[a+d,b+d]:en<=b?[a,b+d]:[a,b]).filter(([a,b])=>b>=a);franjas()};
 const muestra=l=>{const alto=parseFloat(getComputedStyle(area).lineHeight)||24;caja.scrollTo({top:Math.max(0,(l-1)*alto-caja.clientHeight*.38),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})};
 const pinta=()=>{tinta.innerHTML=colorear(area.value)+'\n';area.style.height='auto';area.style.height=area.scrollHeight+'px'};
 const senala=l=>{raya.hidden=!l;if(l){raya.style.setProperty('--l',l-1);const y=raya.offsetTop;if(y<caja.scrollTop||y>caja.scrollTop+caja.clientHeight-40)muestra(l)}};
 const inserta=t=>{area.setRangeText(t,area.selectionStart,area.selectionEnd,'end');area.dispatchEvent(new Event('input'))};
 area.addEventListener('input',()=>{pinta();sigue();senala(0);alCambiar(area.value)});
 area.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();alCorrer();return}
  if(e.key==='Escape'){area.blur();return}
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key==='Tab'&&!e.shiftKey){e.preventDefault();inserta('    ')}
  if(e.key==='Enter'){const antes=area.value.slice(0,area.selectionStart),r=antes.slice(antes.lastIndexOf('\n')+1);e.preventDefault();inserta('\n'+/^\s*/.exec(r)[0]+(/:\s*$/.test(r)?'    ':''))}
 });
 area.addEventListener('scroll',()=>{tinta.parentElement.scrollLeft=area.scrollLeft});
 pinta();
 return {get valor(){return area.value},pon(t,h=[]){area.value=t;pinta();senala(0);marca(h)},senala,marca,muestra,area,get huecos(){return huecos}};
}
function talleres(datos,almacen){
 for(const t of document.querySelectorAll('[data-taller]')){
  const id=t.dataset.taller,d=datos[id],pantalla=$('.salida',t),boton=$('.correr',t),alto=$('.alto',t),consulta=$('.consulta input',t),logro=$('.logro',t),estado=$('.estado',t),guardado=almacen.codigo(id);
  const avisa=s=>{estado.textContent=s},escribe=(h,c='')=>{pantalla.innerHTML=h;pantalla.className='salida '+c};
  let inicio=null,ocupado=false;
  const ed=editor($('.editor',t),{alCambiar(v){almacen.guarda(id,v===inicio?null:v)},alCorrer:()=>lanza()});
  inicio=ed.valor;ed.marca(d.antes);
  if(guardado&&guardado!==inicio){ed.pon(guardado,guardado.split('\n').length===inicio.split('\n').length?d.antes:[]);avisa('Recuperé lo que escribiste la última vez.')}
  const libre=s=>{ocupado=s;boton.disabled=s;alto.hidden=!s};
  const logra=nuevo=>{t.classList.add('logrado');logro.hidden=false;if(nuevo)almacen.taller(id)};
  if(almacen.talleres.has(id))logra(false);
  async function lanza(expresion=null){
   if(ocupado)return;
   if(location.protocol==='file:'){escribe('Los navegadores no dejan cargar Python cuando la página se abre como archivo. Abre el curso en línea o usa <code>npm run ver</code>.','mal');return}
   libre(true);ed.senala(0);avisa('Preparando Python…');
   let r;
   try{r=await corre({programa:ed.valor,expresion},{alEscribir:x=>{if(expresion===null)escribe(limpia(x))},alAvanzar:p=>avisa(p)})}
   catch{libre(false);avisa('');escribe('No se pudo cargar Python. Revisa tu conexión y vuelve a intentar.','mal');return}
   libre(false);avisa('');
   if(r.estado==='otro')return;
   if(r.estado==='alto'){avisa('Detenido.');return}
   if(r.estado==='tiempo'){escribe(limpia(r.texto)+'\n<strong>Lo detuve.</strong> Tal vez hay un ciclo que nunca termina.','mal');return}
   if(r.estado==='mal'){if(r.linea)ed.senala(r.linea);escribe((r.texto&&expresion===null?limpia(r.texto)+'\n':'')+`<strong>${r.linea?`Línea ${r.linea}. `:''}</strong>${explica(r.error)}<details><summary>Mensaje original</summary>${limpia(r.error)}</details>`,'mal');return}
   if(expresion!==null){escribe(`<span class="pide">&gt;&gt;&gt; ${colorear(expresion)}</span>\n${limpia(r.valor??'')}`);return}
   escribe(limpia(r.texto)||'<span class="nada">El programa terminó sin escribir nada.</span>');
   if(normal(r.texto)===normal(d.esperado))logra(true);else avisa(`Corrió en ${(r.ms/1000).toFixed(1)} s. Compara con la salida que buscamos.`);
  }
  boton.addEventListener('click',()=>lanza());alto.addEventListener('click',()=>turno?.acaba({estado:'alto',texto:''}));
  consulta.addEventListener('keydown',e=>{if(e.key==='Enter'&&consulta.value.trim()){e.preventDefault();lanza(consulta.value.trim())}});
  $('.hueco',t)?.addEventListener('click',()=>{const l=ed.huecos[0]?.[0]||d.antes[0][0],ini=ed.valor.split('\n').slice(0,l-1).join('\n').length+(l>1?1:0),fin=ed.valor.indexOf('\n',ini);ed.area.focus({preventScroll:true});ed.area.setSelectionRange(fin<0?ed.valor.length:fin,fin<0?ed.valor.length:fin);ed.muestra(l)});
  $('.reinicia-codigo',t).addEventListener('click',()=>{ed.pon(inicio,d.antes);almacen.guarda(id,null);escribe('');avisa('Volviste al código inicial.')});
  $('.ver',t)?.addEventListener('click',({currentTarget:b})=>{
   if(b.getAttribute('aria-pressed')==='true'){ed.pon(b.dataset.mio,JSON.parse(b.dataset.huecos));b.setAttribute('aria-pressed','false');b.textContent='Ver solución'}
   else{b.dataset.mio=ed.valor;b.dataset.huecos=JSON.stringify(ed.huecos);ed.pon(d.solucion,d.despues);b.setAttribute('aria-pressed','true');b.textContent='Volver a lo mío'}
  });
  $('.copia',t).addEventListener('click',async({currentTarget:b})=>{try{await navigator.clipboard.writeText(ed.valor);b.textContent='Copiado'}catch{ed.area.select();b.textContent='Usa Ctrl+C'}setTimeout(()=>{b.textContent='Copiar'},1600)});
 }
}

return {talleres};
})();
const m_curso_js=(()=>{
// Lo que hace la página: avance, ejercicios, índice, búsqueda, modo noche y el encendido de figuras y programas.
const {pintar}=m_dibujo_js;
const {montar,muestraDialogo}=m_figuras_js;
const {talleres}=m_python_js;

const id=x=>document.getElementById(x),todos=(q,e=document)=>[...e.querySelectorAll(q)];
const CLAVE='diferenciable:';
const guarda=(k,v)=>{try{v===null?localStorage.removeItem(CLAVE+k):localStorage.setItem(CLAVE+k,v)}catch{}};
const lee=k=>{try{return localStorage.getItem(CLAVE+k)}catch{return null}};
const lista=k=>{try{const v=JSON.parse(lee(k));return Array.isArray(v)?v:[]}catch{return []}};

// alPintar: lo que hay que volver a dibujar al cambiar de modo. alAvanzar: a quién avisar cuando se resuelve algo.
function enciende(escenas={},{alPintar=()=>{},alAvanzar=()=>{}}={}){
const catalogo=Object.fromEntries(Object.entries(escenas).filter(([,e])=>e?.pasos));
const indice=id('indice'),buscar=id('buscar'),campo=id('q'),hallazgos=id('hallazgos');
const formas=todos('form.ejercicio'),aqui=document.body.dataset.pagina,[nEj,nFig,nProg]=document.body.dataset.totales.split(',').map(Number);
const metas=todos('.leccion,.hoja,.mapa'),marcas=todos('[data-leccion]').filter(a=>a.tagName==='A');
const resueltas=new Set(lista('ejercicios')),retos=new Set(lista('retos')),hechos=new Set(lista('talleres'));
let ultimo='',pedido=0;

// ---------- Avance ----------
function avance(){
 id('cuenta').textContent=`${resueltas.size} de ${nEj} ejercicios, ${retos.size} de ${nFig} retos y ${hechos.size} de ${nProg} programas`;
 for(const a of marcas)a.classList.toggle('resuelto',resueltas.has('ej-'+a.dataset.leccion));
 alAvanzar(resueltas);
}
const almacen={retos,talleres:hechos,voz:lee('voz')!=='no',guardaVoz(v){guarda('voz',v?null:'no')},
 reto(n){retos.add(n);guarda('retos',JSON.stringify([...retos]));avance()},
 taller(n){hechos.add(n);guarda('talleres',JSON.stringify([...hechos]));avance()},
 codigo:n=>lee('codigo:'+n),guarda:(n,v)=>guarda('codigo:'+n,v)};
function ejercicios(){
 for(const f of formas){
  const dice=f.querySelector('small'),bp=f.querySelector('.pide-pista'),bs=f.querySelector('.pide-solucion'),pista=f.querySelector('.pista'),por=f.querySelector('.porque');
  const verPista=v=>{pista.hidden=!v;bp.setAttribute('aria-expanded',String(v));bp.textContent=v?'Ocultar pista':'Pista'};
  const verSol=v=>{por.hidden=!v;bs.setAttribute('aria-expanded',String(v));bs.textContent=v?'Ocultar solución':'Ver solución';if(v)verPista(false)};
  const limpia=()=>{dice.textContent='';todos('.opciones label',f).forEach(x=>x.classList.remove('bien','mal'))};
  bp.addEventListener('click',()=>{if(pista.hidden)verSol(false);verPista(pista.hidden)});
  bs.addEventListener('click',()=>verSol(por.hidden));
  f.addEventListener('change',()=>{limpia();verSol(false)});
  f.addEventListener('submit',e=>{
   e.preventDefault();limpia();
   const x=f.querySelector('input:checked');
   if(!x){dice.textContent='Elige una opción antes de comprobar.';f.querySelector('input').focus();return}
   const bien=x.value===f.dataset.respuesta;
   x.closest('label').classList.add(bien?'bien':'mal');dice.textContent=bien?'Correcto.':'Todavía no. Vuelve a intentar.';
   if(bien){f.classList.add('resuelto');resueltas.add(f.id);guarda('ejercicios',JSON.stringify([...resueltas]));avance();verSol(true)}
  });
  if(resueltas.has(f.id))f.classList.add('resuelto');
 }
}
// ---------- Lugar en la página ----------
const enTemario=todos('.temario a[data-leccion]');
function lugar(){
 pedido=0;
 const max=document.documentElement.scrollHeight-innerHeight;
 document.querySelector('.avance').style.setProperty('--v',Math.min(1,Math.max(0,scrollY/Math.max(1,max))).toFixed(4));
 const corte=Math.min(innerHeight*.3,220);let k=-1;
 for(let j=0;j<metas.length;j++){if(metas[j].getBoundingClientRect().top>corte)break;k=j}
 const a=metas[k],nuevo=a?.id||'-';if(ultimo===nuevo)return;ultimo=nuevo;
 if(a?.matches('.leccion'))guarda('leccion',JSON.stringify([aqui+'.html#'+a.id,a.querySelector('h3').textContent.trim()]));
 for(const e of [...enTemario,...todos('.paradas-cap a')])if(e.dataset.leccion===nuevo)e.setAttribute('aria-current','location');else e.removeAttribute('aria-current');
}
const pide=()=>{if(!pedido)pedido=requestAnimationFrame(lugar)};
// Al pulsar un enlace, lo cercano se alcanza deslizando la página. A lo lejano se llega de un salto y solo se desliza
// el último tramo: se nota hacia dónde se fue sin recorrer todo el capítulo.
function lleva(hash=location.hash,foco=false,desliza=false){
 if(!hash||hash.length>90)return;
 const n=id(decodeURIComponent(hash.slice(1)));if(!n||n.closest('dialog'))return;
 for(let p=n;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;
 if(foco){const h=n.matches('section')?n.querySelector('h2,h3,h4')||n:n;h.setAttribute('tabindex','-1');h.focus({preventScroll:true})}
 const va=modo=>n.id==='inicio'?scrollTo({top:0,behavior:modo}):n.scrollIntoView({block:'start',behavior:modo});
 if(desliza&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  const d=n.id==='inicio'?-scrollY:n.getBoundingClientRect().top;
  if(Math.abs(d)>innerHeight*1.4)scrollBy({top:d-Math.sign(d)*innerHeight*.4,behavior:'instant'});
  va('smooth');
 }else va('instant');
 pide();
}
// ---------- Búsqueda ----------
let filtro='todo',cargando=null;
const normal=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim();
const trae=()=>cargando??=new Promise((bien,mal)=>{const s=document.createElement('script');s.src=document.body.dataset.busca;s.onload=()=>bien(globalThis.BUSCA);s.onerror=mal;document.head.append(s)});
async function halla(){
 let fichas;try{fichas=await trae()}catch{id('cuantos').textContent='No se pudo cargar el índice de búsqueda.';return}
 const t=normal(campo.value),ps=t.split(' '),v=fichas.filter(x=>(filtro==='todo'||filtro===x.k)&&ps.every(p=>x.x.includes(p)));
 const nota=x=>{const y=normal(x.t);return (y.startsWith(t)?4:0)+(y.includes(t)?2:0)+(x.k==='lecciones'?1:0)};
 if(t)v.sort((a,b)=>nota(b)-nota(a));
 id('cuantos').textContent=v.length===1?'1 resultado':v.length+' resultados';
 const f=document.createDocumentFragment();
 for(const x of v.slice(0,80)){const a=document.createElement('a'),s=document.createElement('small'),b=document.createElement('span');a.href=x.u.startsWith(aqui+'.html#')?x.u.slice(aqui.length+5):x.u;s.textContent=x.d;b.textContent=x.t;a.append(s,b);f.append(a)}
 if(!v.length){const p=document.createElement('p');p.textContent='Nada con esas palabras. Prueba con «adjunta», «Gumbel» o «Newton».';f.append(p)}
 hallazgos.replaceChildren(f);hallazgos.scrollTop=0;
}
const filtra=t=>{filtro=t;for(const b of todos('[data-filtro]'))b.setAttribute('aria-pressed',String(b.dataset.filtro===t));halla()};
function abreBuscar(){figuras.pausarTodo();if(indice.open)indice.close();if(!buscar.open)muestraDialogo(buscar);campo.focus();campo.select();filtra(filtro)}
function abreIndice(){
 figuras.pausarTodo();
 const r=id('continuar');let m=null;try{m=JSON.parse(lee('leccion'))}catch{}
 r.hidden=!(Array.isArray(m)&&/^[\w-]+\.html#[\w-]+$/.test(m[0]));if(!r.hidden){r.href=m[0];r.textContent='Seguir en la lección '+m[1]}
 muestraDialogo(indice);
 const c=indice.querySelector('.temario [aria-current]');
 if(c){const l=indice.querySelector('.temario'),a=c.getBoundingClientRect(),b=l.getBoundingClientRect();l.scrollTop+=a.top-b.top-(b.height-a.height)/2}
}
function navegacion(){
 id('menuBtn').addEventListener('click',abreIndice);document.querySelector('[data-menu]').addEventListener('click',abreIndice);
 id('buscarBtn').addEventListener('click',abreBuscar);
 for(const d of todos('dialog')){
  d.querySelector('.cierra').addEventListener('click',()=>d.close());
  d.addEventListener('click',e=>{if(e.target!==d)return;const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()});
 }
 campo.addEventListener('input',halla);
 campo.addEventListener('keydown',e=>{
  if(e.isComposing)return;
  if(e.key==='Enter'){e.preventDefault();hallazgos.querySelector('a')?.click()}
  if(e.key==='ArrowDown'){e.preventDefault();hallazgos.querySelector('a')?.focus()}
 });
 hallazgos.addEventListener('keydown',e=>{
  if(e.key==='ArrowDown'){e.preventDefault();e.target.nextElementSibling?.focus()}
  if(e.key==='ArrowUp'){e.preventDefault();(e.target.previousElementSibling||campo).focus()}
 });
 for(const b of todos('[data-filtro]'))b.addEventListener('click',()=>filtra(b.dataset.filtro));
 document.addEventListener('keydown',e=>{if(e.key==='/'&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!e.target.matches('input,textarea,select,[contenteditable=true]')&&!id('visor').open){e.preventDefault();abreBuscar()}});
 document.addEventListener('click',e=>{
  const a=e.target.closest('a[href]');if(!a||e.defaultPrevented||e.ctrlKey||e.shiftKey||e.metaKey||e.altKey||e.button)return;
  const d=a.closest('dialog');
  if(!a.getAttribute('href').startsWith('#')||!id(a.hash.slice(1))){if(d)d.close();return}
  e.preventDefault();if(d)d.close();
  if(location.hash!==a.hash){try{history.pushState(null,'',a.hash)}catch{location.hash=a.hash}}
  lleva(a.hash,Boolean(d)||e.detail===0,true);
 });
 addEventListener('hashchange',()=>lleva());addEventListener('popstate',()=>lleva());
 addEventListener('scroll',pide,{passive:true});addEventListener('resize',pide);
}
// ---------- Modo noche ----------
function tema(){
 const b=id('temaBtn'),raiz=document.documentElement;
 const aplica=primera=>{
  const n=raiz.dataset.tema==='noche';pintar(n);b.setAttribute('aria-pressed',String(n));b.title=n?'Modo claro':'Modo noche';
  if(!primera||n){figuras.repinta();alPintar(n);todos('[data-paisaje-de]').forEach(x=>x.dispatchEvent(new Event('repinta')))}
 };
 b.addEventListener('click',()=>{const n=raiz.dataset.tema!=='noche';if(n)raiz.dataset.tema='noche';else delete raiz.dataset.tema;guarda('tema',n?'noche':'claro');aplica()});
 aplica(true);
 let papel=false;
 addEventListener('beforeprint',()=>{if(raiz.dataset.tema==='noche'){papel=true;delete raiz.dataset.tema;aplica()}});
 addEventListener('afterprint',()=>{if(papel){papel=false;raiz.dataset.tema='noche';aplica()}});
}
const figuras=montar(catalogo,almacen);
const datos=id('datos-talleres');if(datos)talleres(JSON.parse(datos.textContent),almacen);
tema();navegacion();ejercicios();avance();
const llegada=location.hash;lleva();pide();
document.fonts.ready.then(()=>{pide();if(llegada&&location.hash===llegada&&performance.getEntriesByType('navigation')[0]?.type!=='back_forward')lleva()});
}

return {enciende};
})();
globalThis.CURSO={m_dibujo_js,m_planos_js,m_guion_js,m_cose_js,m_voz_js,m_figuras_js,m_paisajes_js,m_colores_js,m_python_js,m_curso_js};
})();
