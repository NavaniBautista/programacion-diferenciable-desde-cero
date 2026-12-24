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
export const C={...dia};
export const pintar=oscuro=>Object.assign(C,oscuro?noche:dia);
export const TIPOS=['X','Y','R','S','P','T','Z','Q'];

// ---------- Números y tiempo ----------
export const n2=x=>Math.round(x*100)/100;
export const entre=(x,a=0,b=1)=>x<a?a:x>b?b:x;
export const mezcla=(a,b,t)=>a+(b-a)*t;
// Arranca y frena sin tirones: la velocidad mayor es vez y media la promedio.
export const suave=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
// Contesta de inmediato y se asienta despacio. Es la curva de lo que sigue a la mano de quien explora.
export const sale=t=>t<=0?0:t>=1?1:1-(1-t)**3;
// Lo que viaja por un cable toma velocidad pronto, va parejo y frena al llegar.
export const viaje=t=>{
 if(t<=0)return 0;if(t>=1)return 1;
 const a=.2,b=.34,v=1/(1-a/2-b/2);
 return t<a?v*t*t/(2*a):t<=1-b?v*(t-a/2):1-v*(1-t)**2/(2*b);
};
export const fase=(t,a,b)=>suave((t-a)/(b-a));
// Un destello: se enciende desde a, se queda, y se apaga despacio alrededor de b.
export const pulso=(t,a,b,k=.16)=>Math.min(fase(t,a,a+1.4*k),1-fase(t,b-.6*k,b+1.5*k));
export const cifra=(v,n=2)=>{const r=Math.round(v*10**n)/10**n;return String(Object.is(r,-0)?0:r).replace('-','−')};
// Siempre con los mismos decimales, para que un número que cambia no brinque de ancho.
export const fija=(v,n=2)=>{const s=v.toFixed(n);return (Number(s)===0?s.replace('-',''):s).replace('-','−')};
// Con separador de miles, como se escribe en México.
export const miles=v=>String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g,' ');
export const veces=(n,f)=>Array.from({length:n},(_,i)=>f(i));
export const junta=(n,f)=>veces(n,f).join('');
export const uno=(k,n)=>veces(n,i=>i===k?1:0);
export const cual=w=>w.reduce((k,x,i)=>x>w[k]?i:k,0);
// Mezcla los resultados de cada opción según los pesos w. Sirve para pasar de una opción a otra poco a poco.
export const pesa=(w,f)=>w.reduce((s,x,i)=>Math.abs(x)<1e-9?s:s+x*f(i),0);
export const xml=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
// Azar repetible: con la misma semilla salen siempre los mismos números.
export const dado=s=>()=>(s=Math.imul(s^s>>>15,2246822519)^Math.imul(s^s>>>13,3266489917),((s^=s>>>16)>>>0)/4294967296);
export const normales=(n,semilla)=>{const r=dado(semilla);return veces(n,()=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r()))};

// Separa etiquetas que quedarían encimadas: conserva su orden y las aparta lo menos posible.
export function separa(ys,d){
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
export const texto=(x,y,s,color=C.tinta,t=16,ancla='middle',extra='')=>`<text x="${n2(x)}" y="${n2(y)}" fill="${color}" text-anchor="${ancla}" ${talla(t)}${extra?' '+extra:''}>${xml(s)}</text>`;
export const fuerte=(x,y,s,color=C.tinta,t=16,ancla='middle',extra='')=>texto(x,y,s,color,t,ancla,'font-weight="650"'+(extra?' '+extra:''));
// Encima de una línea: con borde del color del papel.
export const rotulo=(x,y,s,color=C.tinta,t=15,ancla='middle')=>texto(x,y,s,color,t,ancla,`font-weight="600" stroke="${C.lamina}" stroke-width="5" stroke-linejoin="round" paint-order="stroke"`);
export const codigo=(x,y,s,color=C.tinta,t=15,ancla='start',extra='')=>`<text class="mt" xml:space="preserve" x="${n2(x)}" y="${n2(y)}" fill="${color}" text-anchor="${ancla}" ${talla(t)}${extra?' '+extra:''}>${xml(s)}</text>`;
export const ancho=(s,t)=>[...String(s)].reduce((w,c)=>w+(/[ilj.,()'′:|!]/.test(c)?.3:/[mwMW]/.test(c)?.86:/[A-ZÑ−+=$→]/.test(c)?.68:.56),0)*t;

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
export function mat(x,y,s,{color=C.tinta,t=22,ancla='middle',halo=false,extra=''}={}){
 let niv=0;const alza=n=>(n===-1?.22:n===1?-.38:0)*t;
 const cuerpo=q=>{niv=0;return tramos(s).map(p=>{const dy=alza(p.niv)-alza(niv);niv=p.niv;
  return `<tspan class="${p.cl}"${p.niv?' font-size=".7em"':''}${dy?` dy="${n2(dy)}"`:''}${p.color&&!q?` fill="${C[p.color+'t']}"`:''}>${xml(p.t)}</tspan>`}).join('')};
 const at=`x="${n2(x)}" y="${n2(y)}" text-anchor="${ancla}" ${talla(t)}`;
 return (halo?`<text ${at} aria-hidden="true" fill="${C.lamina}" stroke="${C.lamina}" stroke-width="6" stroke-linejoin="round" paint-order="stroke">${cuerpo(true)}</text>`:'')+`<text ${at} fill="${color}"${halo?' paint-order="stroke"':''}${extra?' '+extra:''}>${cuerpo(false)}</text>`;
}
// Ancho aproximado de una fórmula, para acomodar fondos.
export const anchoMat=(s,t=22)=>tramos(s).reduce((w,p)=>w+[...p.t].reduce((q,c)=>q+(/[ilj.,()'′:|![\]]/.test(c)?.33:/[mwMW]/.test(c)?.82:/[A-Z−+=→×∘∇]/.test(c)?.74:/\s/.test(c)?.25:.54),0)*(p.niv?.7:1),0)*t;

// ---------- Formas ----------
export const rect=(x,y,w,h,f=C.papel,s='none',g=1,r=0,extra='')=>w<=0||h<=0?'':`<rect x="${n2(x)}" y="${n2(y)}" width="${n2(w)}" height="${n2(h)}" rx="${n2(r)}" fill="${f}" stroke="${s}" stroke-width="${g}"${extra?' '+extra:''}/>`;
export const punto=(x,y,r=5,f=C.tinta,s='none',g=1.5,extra='')=>r<=0?'':`<circle cx="${n2(x)}" cy="${n2(y)}" r="${n2(r)}" fill="${f}" stroke="${s}" stroke-width="${n2(g)}"${extra?' '+extra:''}/>`;
export const ovalo=(x,y,a,b,f='none',s=C.tinta,g=1.5,extra='')=>a<=0||b<=0?'':`<ellipse cx="${n2(x)}" cy="${n2(y)}" rx="${n2(a)}" ry="${n2(b)}" fill="${f}" stroke="${s}" stroke-width="${g}"${extra?' '+extra:''}/>`;
export const trazo=(d,s=C.tinta,g=1.6,f='none',extra='')=>`<path d="${d}" stroke="${s}" stroke-width="${n2(g)}" stroke-linejoin="round" stroke-linecap="round" fill="${f}"${extra?' '+extra:''}/>`;
export const linea=(ps,s=C.tinta,g=1.6,f='none',extra='')=>ps.length<2?'':trazo('M'+ps.map(p=>n2(p[0])+' '+n2(p[1])).join('L')+(f==='none'?'':'Z'),s,g,f,extra);
export const raya=(a,b,s=C.suave,g=1.4,guion='5 5')=>linea([a,b],s,g,'none',guion?`stroke-dasharray="${guion}"`:'');
// Aunque ya se vea del todo sigue en su grupo: así, al terminar de aparecer, sus piezas no se vuelven a hacer.
export const op=(o,b)=>o<=.004||!b?'':o>=.996?`<g>${b}</g>`:`<g opacity="${n2(o)}">${b}</g>`;
export const mover=(x,y,b,e=1,g=0)=>`<g transform="translate(${n2(x)} ${n2(y)})${e===1?'':` scale(${Math.round(e*1000)/1000})`}${g?` rotate(${n2(g)})`:''}">${b}</g>`;

// ---------- Caminos con esquinas redondas ----------
const memo=new Map();
export function camino(ps,r=14){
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
export function sobre(c,u){
 const g=entre(u)*c.largo;let i=1;while(i<c.ps.length-1&&c.l[i]<g)i++;
 const d=c.l[i]-c.l[i-1],t=d?(g-c.l[i-1])/d:0,a=c.ps[i-1],b=c.ps[i];
 return [mezcla(a[0],b[0],t),mezcla(a[1],b[1],t),Math.atan2(b[1]-a[1],b[0]-a[0])];
}
export function tramo(c,u,v){
 if(v<=u)return [];
 const a=u*c.largo,b=v*c.largo,p=sobre(c,u),q=sobre(c,v);
 return [[p[0],p[1]],...c.ps.filter((_,i)=>c.l[i]>a&&c.l[i]<b),[q[0],q[1]]];
}
// Punta de flecha con la forma de TikZ (Stealth).
export function punta(x,y,a,color,k=12){
 const p=(d,h)=>[x+d*Math.cos(a)-h*Math.sin(a),y+d*Math.sin(a)+h*Math.cos(a)];
 return linea([[x,y],p(-k,k*.44),p(-k*.68,0),p(-k,-k*.44)],color,.6,color);
}
// Un cable de tipo T. u es la fracción encendida; el resto queda tenue.
export function cable(T,ps,{u=1,tenue=.24,g=3,r=14,flecha=true,guion='',color}={}){
 const c=camino(ps,r),col=color||C[T],[x,y,a]=sobre(c,1),fin=flecha?Math.max(0,1-9/c.largo):1;
 const base=o=>op(o,linea(tramo(c,0,fin),col,g,'none',guion?`stroke-dasharray="${guion}"`:'')+(flecha?punta(x,y,a,col,4+g*2.8):''));
 return u>=1?base(1):base(tenue)+(u>0?linea(tramo(c,0,Math.min(u,fin)),col,g):'');
}
// Un vector: crece desde su origen. Si es muy corto no lleva punta.
export function flecha(x,y,X,Y,color=C.grafito,g=1.8,guion=''){
 const L=Math.hypot(X-x,Y-y);if(L<1.5)return '';
 const a=Math.atan2(Y-y,X-x),k=Math.min(4+g*2.8,L*.55),f=1-k*.6/L;
 return linea([[x,y],[mezcla(x,X,f),mezcla(y,Y,f)]],color,g,'none',guion?`stroke-dasharray="${guion}"`:'')+punta(X,Y,a,color,k);
}
export const vector=(p,q,T,g=3)=>flecha(p[0],p[1],q[0],q[1],C[T],g);
// Una flecha curva que sale de a y llega a b. c es la panza, positiva hacia la izquierda de quien camina.
export const arco=(a,b,c,T,o={})=>{const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1,q=[(a[0]+b[0])/2+dy/L*2*c,(a[1]+b[1])/2-dx/L*2*c];return cable(T,veces(25,i=>{const t=i/24,s=1-t;return [s*s*a[0]+2*s*t*q[0]+t*t*b[0],s*s*a[1]+2*s*t*q[1]+t*t*b[1]]}),{r:0,g:2.2,...o})};

// ---------- Fichas: valores que viajan ----------
const clara=T=>T==='P'?'#14262b':C.sobre;
export function ficha(x,y,s,T,{t=16,e=1}={}){
 const w=Math.max(t*1.75,ancho(s,t)+t*1.05),h=t*1.7;
 return mover(x,y,rect(-w/2-t*.42,-h/2-t*.42,w+t*.84,h+t*.84,C[T],'none',0,h/2+t*.42,'opacity=".18"')+rect(-w/2,-h/2,w,h,C[T],C.lamina,2,h/2)+fuerte(0,t*.35,s,clara(T),t),e);
}
// Etiqueta quieta con un valor.
export function valor(x,y,s,T,{t=15,o=1}={}){
 const w=ancho(s,t)+t*.95,h=t*1.55;
 return op(o,rect(x-w/2,y-h/2,w,h,C[T+'s'],C[T],1.3,h/2)+fuerte(x,y+t*.35,s,C[T+'t'],t));
}
// Una lista de cables con horario. Cada uno: {T,ps,a,b,v}. La ficha viaja entre t=a y t=b.
export function corriente(t,cables,{tenue=.24,g=3}={}){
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
export const marca=(x,y,n,o=1)=>op(o,punto(x,y,11,C.tinta)+fuerte(x,y+5,n,C.papel,14));

// ---------- Cajas, nodos y señales ----------
// Una operación del programa. brillo la enciende con el color de T.
export function caja(x,y,w,h,s,{T='N',brillo=0,t=18,sub='',r=9,mates=false,guion='',f}={}){
 return (brillo>.01?op(brillo*.9,rect(x-6,y-6,w+12,h+12,C[T+'s'],C[T],1.2,r+6)):'')+rect(x,y,w,h,f||C.caja,T==='N'?C.borde:C[T],2,r,guion?`stroke-dasharray="${guion}"`:'')
  +(s?(mates?mat(x+w/2,y+h/2+t*.34-(sub?9:0),s,{t,color:T==='N'?C.tinta:C[T+'t']}):fuerte(x+w/2,y+h/2+t*.35-(sub?9:0),s,T==='N'?C.tinta:C[T+'t'],t)):'')+(sub?texto(x+w/2,y+h/2+17,sub,C.grafito,14):'');
}
export const nodo=(x,y,r,s,{T='N',lleno=0,t=20,o=1,g=2}={})=>op(o,punto(x,y,r,C.caja,C[T],g)+(lleno>.004?op(lleno,punto(x,y,r-g/2,C[T+'s'])):'')+(s?mat(x,y+t*.32,s,{t,color:C[T+'t']}):''));
export const marco=(x,y,w,h,{o=1,color=C.suave,r=12,g=1.7}={})=>op(o,rect(x,y,w,h,'none',color,g,r,'stroke-dasharray="6 5"'));
export const si=(x,y,r=12,o=1)=>op(o,punto(x,y,r,C.S,C.lamina,2)+trazo(`M${n2(x-r*.44)} ${n2(y+r*.02)}l${n2(r*.33)} ${n2(r*.36)} ${n2(r*.56)} ${n2(-r*.7)}`,C.sobre,r*.21));
export const no=(x,y,r=12,o=1)=>op(o,punto(x,y,r,C.Q,C.lamina,2)+trazo(`M${n2(x-r*.36)} ${n2(y-r*.36)}l${n2(r*.72)} ${n2(r*.72)}m0 ${n2(-r*.72)}l${n2(-r*.72)} ${n2(r*.72)}`,C.sobre,r*.21));
export const llave=(x,X,y,h=7,color=C.suave)=>trazo(`M${n2(x)} ${n2(y)}v${h}H${n2((x+X)/2)}v${h}v${-h}H${n2(X)}v${-h}`,color,1.5);

// ---------- Láminas ----------
export const lamina=(cuerpo,w=640,h=360,desc='',y=0)=>`<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${xml(desc)}" viewBox="0 ${y} ${w} ${h}">${cuerpo}</svg>`;

// ---------- Controles de una escena ----------
// tipo da el color del control, que es el papel de lo que mueve.
export const barra=(clave,nombre,min,max,paso,tipo='N',ver=v=>cifra(v))=>({clase:'barra',clave,nombre,min,max,paso,tipo,ver,cuenta:Math.round((max-min)/paso)});
export const elige=(clave,nombre,opciones,tipo='N')=>({clase:'elige',clave,nombre,opciones,tipo});
export const valorEn=(p,i)=>Math.round((p.min+i*p.paso)*1e9)/1e9;
export const indiceDe=(p,v)=>entre(Math.round((v-p.min)/p.paso),0,p.cuenta);
// Letras matemáticas en los textos que se leen junto a la figura.
export const v=s=>{let a='';for(const p of tramos(s)){const t=xml(p.t),k=p.niv===-1?`<sub>${t}</sub>`:p.niv===1?`<sup>${t}</sup>`:t;a+=`<span class="${p.cl}${p.color?' t'+p.color:''}">${k}</span>`}return `<span class="fm">${a}</span>`};
