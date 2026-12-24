'use strict';
(()=>{
const m_escenas_10_inferencia_js=(()=>{
// Capítulo 10. Modelos gráficos: historias posibles, mensajes que van y vienen, y derivadas que resultan ser probabilidades.
const {C,n2,lamina,texto,fuerte,mat,rotulo,rect,punto,linea,raya,trazo,op,fase,entre,mezcla,cifra,fija,miles,barra,elige,veces,uno,cual,valor,flecha,cable,mover,suave,dado,llave,si,no}=CURSO.m_dibujo_js;
const {plano}=CURSO.m_planos_js;
const {escena}=CURSO.m_guion_js;
const suma=v=>v.reduce((a,b)=>a+b,0);

// El mismo ejemplo en todo el capítulo: el clima de cada noche y el lodo que aparece, o no, en la entrada.
const CLIMA=['sol','nubes','lluvia'],INI=[.5,.2,.3],LODO=[.25,.3,.8],VEC=[[0,1],[0,1,2],[1,2]];
const TR=q=>[[q,1-q,0],[(1-q)/2,q,(1-q)/2],[0,1-q,q]];
const modelo=(q,o)=>{const T=TR(q),e=(k,j)=>mezcla(1-LODO[j],LODO[j],o[k]);return (k,i,j)=>(k?T[i][j]:INI[j])*e(k,j)};
const ida=(q,o)=>{const p=modelo(q,o),a=[veces(3,j=>p(0,0,j))];for(let k=1;k<o.length;k++)a.push(veces(3,j=>suma(veces(3,i=>a[k-1][i]*p(k,i,j)))));return a};
const vuelta=(q,o)=>{const p=modelo(q,o),K=o.length,b=[];b[K-1]=[1,1,1];for(let k=K-2;k>=0;k--)b[k]=veces(3,i=>suma(veces(3,j=>p(k+1,i,j)*b[k+1][j])));return b};
const porDia=(q,o)=>{const a=ida(q,o),b=vuelta(q,o),Z=suma(a.at(-1));return a.map((r,k)=>r.map((v,i)=>v*b[k][i]/Z))};
const peso=(q,o,h)=>{const p=modelo(q,o);return h.reduce((s,j,k)=>s*p(k,k?h[k-1]:0,j),1)};
// Máximo suave con temperatura: con eps chica es el máximo de siempre.
const mas=(v,e)=>{const m=Math.max(...v);return m===-Infinity?m:e<1e-3?m:m+e*Math.log(suma(v.map(x=>Math.exp((x-m)/e))))};
const reparte=(v,e)=>{const m=Math.max(...v),w=e<1e-3?v.map(x=>x===m?1:0):v.map(x=>Math.exp((x-m)/e)),s=suma(w);return w.map(x=>x/s)};
function sube(q,o,e){const p=modelo(q,o),l=(k,i,j)=>Math.log(p(k,i,j)),a=[veces(3,j=>l(0,0,j))],r=[null];for(let k=1;k<o.length;k++){const v=veces(3,j=>veces(3,i=>l(k,i,j)+a[k-1][i]));a.push(v.map(x=>mas(x,e)));r.push(v.map(x=>reparte(x,e)))}
 const A=mas(a.at(-1),e),n=[];n[o.length-1]=reparte(a.at(-1),e);const mu=[];for(let k=o.length-1;k>0;k--){mu[k]=veces(3,i=>veces(3,j=>n[k][j]*r[k][j][i]));n[k-1]=mu[k].map(suma)}return {a,r,A,n,mu}}
function viterbi(q,o){const {a,r}=sube(q,o,0),h=[];h[o.length-1]=cual(a.at(-1));for(let k=o.length-1;k>0;k--)h[k-1]=cual(r[k][h[k]]);return h}

// Dibujos del clima y de la entrada con lodo.
function cielo(i,x,y,e=1){
 const nube=(dy,c)=>trazo(`M-10 ${7+dy}a6 6 0 0 1 -.5 -12a9 9 0 0 1 17 -1.5a6.8 6.8 0 0 1 3.5 13.5z`,c,1,c);
 return mover(x,y,i===0?punto(0,0,7.4,C.P)+veces(8,k=>{const a=k*Math.PI/4;return linea([[10.6*Math.cos(a),10.6*Math.sin(a)],[14*Math.cos(a),14*Math.sin(a)]],C.P,2.4)}).join(''):i===1?nube(2,C.N):nube(-4,C.N)+[-6,1,8].map(d=>linea([[d,7],[d-3,13]],C.X,2.6)).join(''),e);
}
const huella=(x,y,g)=>`<g transform="translate(${n2(x)} ${n2(y)}) rotate(${g})">`+`<ellipse cx="0" cy="-4" rx="3.6" ry="5.4" fill="${C.cota}"/><ellipse cx="0" cy="5" rx="2.7" ry="2.8" fill="${C.cota}"/></g>`;
const entrada=(x,y,o,w=50)=>rect(x-w/2,y-13,w,26,C.niebla,C.raya,1.6,4)+linea([[x-w/2+5,y-8],[x-w/2+5,y+8]],C.raya,1.4)+linea([[x+w/2-5,y-8],[x+w/2-5,y+8]],C.raya,1.4)+op(o,huella(x-8,y+1,78)+huella(x+8,y-3,96));

// ---------- 10.1 Un día después de otro ----------
const MARCADA=[0,0,0,1,2,2,2],US=(()=>{const r=dado(4021);return veces(60,()=>veces(7,()=>r()))})();
// La altura de una historia sorteada: 0 es sol y 2 es lluvia. La orilla se difumina para que cambie sin brincos al mover q.
const sortea=(q,u)=>{const T=TR(q);let p=INI;return u.map((x,k)=>{const d=k?veces(3,j=>suma(veces(3,i=>p[i]*T[i][j]))):INI,a=suave(entre((x-d[0])/.03+.5)),b=suave(entre((x-d[0]-d[1])/.03+.5));p=[1-a,a-b,b];return a+b})};
const historias=escena({
 tam:[720,392],
 controles:[barra('q','Permanencia <i>q</i>',.3,.97,.01,'P'),barra('n','Historias al azar',0,60,1,'Z',v=>cifra(v,0))],
 inicio:{q:.8,n:0,t:.2,p:0},libre:{t:7,p:1},ajuste:{q:.8,n:20},
 pasos:[{ms:1800,parejo:true,a:{t:2}},{ms:3400,parejo:true,a:{t:7}},{ms:1500,a:{p:1}},{ms:2400,parejo:true,a:{n:60}},{ms:2600,a:{q:.94}}],
 dibuja({q,n,t,p}){
  const T=TR(q),X=k=>290+k*64,Y=i=>76+i*88,xA=112;let s='';
  // Las reglas: de cada clima, a dónde se puede pasar.
  const k0=Math.ceil(t-1e-6)-1,viva=(i,j)=>t<7&&k0>0&&MARCADA[k0-1]===i&&MARCADA[k0]===j?1:0;
  const via=(ps,v,on)=>cable('Z',ps,{g:1.4+4.6*v,r:26,color:on?C.Z:C.raya});
  for(let i=0;i<3;i++){s+=via([[xA-19,Y(i)-15],[xA-62,Y(i)-17],[xA-62,Y(i)+17],[xA-24,Y(i)+14]],q,viva(i,i))+fuerte(xA-70,Y(i)+6,fija(q),viva(i,i)?C.Zt:C.Pt,16,'end');
   if(i<2){const a=T[i][i+1],b=T[i+1][i];s+=via([[xA+9,Y(i)+26],[xA+9,Y(i+1)-30]],a,viva(i,i+1))+fuerte(xA+20,Y(i)+50,fija(a),viva(i,i+1)?C.Zt:C.Pt,16,'start')+via([[xA-9,Y(i+1)-26],[xA-9,Y(i)+30]],b,viva(i+1,i))+fuerte(xA-20,Y(i)+50,fija(b),viva(i+1,i)?C.Zt:C.Pt,16,'end')}}
  s+=veces(3,i=>punto(xA,Y(i),24,C.caja,C.raya,1.8)+cielo(i,xA,Y(i),1.15)).join('')+texto(xA,24,'de un día al siguiente',C.grafito,16);
  // La semana.
  s+=veces(7,k=>texto(X(k),24,k?String(k+1):'día 1',C.suave,15)).join('');
  const N=Math.floor(n);for(let j=0;j<Math.min(60,N+1);j++){const h=sortea(q,US[j]),d=((j*37)%60/59-.5)*30;s+=op(.34*entre(n-j),linea(h.map((v,k)=>[X(k),Y(v)+d]),C.Z,1.8))}
  s+=veces(7,k=>veces(3,i=>{const on=MARCADA[k]===i?entre((t-k)*3):0;return punto(X(k),Y(i),19,C.caja,C.raya,1.4)+(on?op(on,punto(X(k),Y(i),19,C.Zs,C.Z,2.8)):'')}).join('')).join('');
  const u=entre(t-1,0,6),f=Math.floor(u),ps=MARCADA.slice(0,f+1).map((i,k)=>[X(k),Y(i)]);if(u>f)ps.push([mezcla(X(f),X(f+1),u-f),mezcla(Y(MARCADA[f]),Y(MARCADA[f+1]),u-f)]);
  s+=linea(ps,C.Z,4.5)+veces(7,k=>veces(3,i=>MARCADA[k]===i&&t>k+.02?op(entre((t-k)*3),punto(X(k),Y(i),19,C.Zs,C.Z,2.8)):'').join('')).join('')+veces(7,k=>veces(3,i=>op(MARCADA[k]===i&&t>k?1:.5,cielo(i,X(k),Y(i),.86))).join('')).join('');
  const fac=MARCADA.map((j,k)=>k?T[MARCADA[k-1]][j]:INI[j]);
  s+=op(p,fac.map((v,k)=>fuerte(X(k),322,(k?'× ':'')+fija(v),C.Pt,15.5)).join('')+llave(X(0)-20,X(6)+20,332,6)+fuerte(X(3),370,'probabilidad de esta historia: '+fija(fac.reduce((a,b)=>a*b,1),4),C.Zt,18));
  return [lamina(s,720,392,'Las reglas para pasar de un clima a otro y una semana sorteada con ellas')];
 },
 lee({q}){const v=.25*q**4*(1-q)**2;return `En la historia marcada, el clima se repitió 4 veces y cambió 2. Con q = ${fija(q)} su probabilidad es <b class="tZ">${fija(v,4)}</b>.`},
 solucion:{q:.67},
 meta:({q})=>Math.abs(q-2/3)<.02
});

// ---------- 10.2 Todas las historias ----------
const OT=[0,0,1,1,1,0],QT=.7,RUTAS=new Map();
function rutas(K){let r=RUTAS.get(K);if(r)return r;let h=[[0],[1],[2]];for(let k=1;k<K;k++)h=h.flatMap(p=>VEC[p.at(-1)].map(j=>[...p,j]));const w=h.map(p=>peso(QT,OT.slice(0,K),p)),Z=suma(w);r={h,p:w.map(x=>x/Z)};r.mejor=cual(r.p);RUTAS.set(K,r);return r}
const XR=k=>58+k*78,YR=i=>84+i*88,HACES=new Map();
// Las historias se juntan en ocho gruesos, de la menos a la más probable. pasa filtra las que cruzan un punto.
function haces(K,pasa=-1){const c=K+'|'+pasa;let v=HACES.get(c);if(v)return v;const {h,p}=rutas(K),M=Math.max(...p),n=h.length;v=veces(8,()=>'');
 h.forEach((r,j)=>{if(pasa>=0&&r[Math.floor(pasa/3)]!==pasa%3)return;const d=((j+.5)/n-.5)*30,y=k=>n2(YR(r[k])+d);let q=`M${XR(0)-14} ${y(0)}H${XR(0)}`;for(let k=1;k<K;k++)q+=`C${XR(k)-39} ${y(k-1)} ${XR(k)-39} ${y(k)} ${XR(k)} ${y(k)}`;v[Math.min(7,Math.floor(Math.sqrt(p[j]/M)*7.99))]+=q+'h14'});
 HACES.set(c,v);return v}
const CUANTAS=(()=>{const c=[0n,3n,7n];for(let k=3;k<=60;k++)c.push(2n*c[k-1]+c[k-2]);return c.map(Number)})();
const PREG=['Cuánto suman todas','La más probable','Las que pasan por un punto'];
const todas=escena({
 tam:[720,392],
 controles:[barra('K','Días',2,6,1,'N',v=>cifra(v,0)),elige('m','Pregunta',PREG,'Z')],sueltos:['c'],
 zonas:({K,m,c})=>veces(18,j=>({x:XR(Math.floor(j/3)),y:YR(j%3),r:24,oculta:m[2]<.5||j>=Math.round(K)*3,nombre:`${CLIMA[j%3]}, día ${Math.floor(j/3)+1}`,puesta:Math.round(c)===j,parche:{c:j}})),
 inicio:{K:2,e:0,m:[1,0,0],c:8},libre:{e:1},ajuste:{K:5,m:[1,0,0],c:8},
 pasos:[{ms:1700,parejo:true,a:{K:4}},{ms:2200,parejo:true,a:{K:6}},{ms:1800,a:{e:1}},{ms:1500,a:{m:()=>[0,1,0]}},{ms:1500,a:{m:()=>[0,0,1]}}],
 dibuja({K,e,m,c}){
  const f=Math.floor(K+1e-6),z=K-f,j=Math.round(c);let s='';
  const pon=(k,o,pasa,T,tenue)=>op(o,haces(k,pasa).map((d,i)=>{const v=((i+.5)/8)**2;return d&&trazo(d,C[T],mezcla(1.1,.7+8*v,e),'none',`opacity="${n2(mezcla(.42,.1+.75*Math.sqrt(v),e)*tenue)}"`)}).join(''));
  const baja=1-.72*(m[1]+m[2]);
  for(const [k,o] of [[f,1-z],[f+1,z]])if(o>.01&&k<=6)s+=pon(k,o,-1,m[1]+m[2]>.5?'N':'Z',baja);
  const R=rutas(Math.min(6,Math.round(K))),k6=Math.min(6,Math.round(K)),jj=Math.min(j,k6*3-1);
  s+=op(m[2],pon(k6,1,jj,'Z',1))+op(m[1],trazo((()=>{const r=R.h[R.mejor];let q=`M${XR(0)-14} ${YR(r[0])}H${XR(0)}`;for(let k=1;k<k6;k++)q+=`C${XR(k)-39} ${YR(r[k-1])} ${XR(k)-39} ${YR(r[k])} ${XR(k)} ${YR(r[k])}`;return q+'h14'})(),C.S,8));
  s+=veces(6,k=>op(entre(K-k),texto(XR(k),32,k?String(k+1):'día 1',C.suave,15)+veces(3,i=>{const el=m[2]>.5&&jj===k*3+i,me=m[1]>.5&&R.h[R.mejor][k]===i;return punto(XR(k),YR(i),19,C.caja,el?C.Z:me?C.S:C.raya,el||me?3.4:1.5)+cielo(i,XR(k),YR(i),.86)}).join('')+op(e,entrada(XR(k),324,OT[k])))).join('')+op(e,texto(XR(2.5),366,'lo único que se vio: lodo, o nada',C.cota,15.5));
  const pa=suma(R.p.filter((_,i)=>R.h[i][Math.floor(jj/3)]===jj%3));
  s+=texto(606,64,'historias posibles',C.grafito,16)+fuerte(606,104,miles(CUANTAS[Math.round(K)]),C.Zt,34)+texto(606,132,'con '+Math.round(K)+' días',C.grafito,16);
  s+=op(m[0]*e,texto(606,190,'todas juntas suman',C.grafito,16)+fuerte(606,220,'1',C.Zt,24))+op(m[1],texto(606,190,'la más probable',C.St,16)+fuerte(606,220,fija(R.p[R.mejor],3),C.St,24))+op(m[2],texto(606,190,`${CLIMA[jj%3]} el día ${Math.floor(jj/3)+1}`,C.Zt,16)+fuerte(606,220,fija(pa,3),C.Zt,24));
  s+=op(e,rect(520,250,176,92,C.Qs,'none',0,10)+texto(608,277,'con 60 días serían',C.Qt,15.5)+mat(608,306,'1.1 × 10^{23}',{t:22,color:C.Qt})+texto(608,330,'no se pueden recorrer',C.Qt,15));
  return [lamina(s,720,392,'Todas las historias posibles como un haz de caminos, más gruesos los más probables')];
 },
 lee({K,m,c}){const k=Math.round(K),R=rutas(k),j=Math.min(Math.round(c),k*3-1),q=cual(m);return q===0?`Con ${k} días hay <b class="tZ">${miles(CUANTAS[k])}</b> historias. Cada una es el producto de ${k} factores.`:q===1?`La historia más probable tiene probabilidad <b class="tS">${fija(R.p[R.mejor],3)}</b>.`:`La probabilidad de ${CLIMA[j%3]} el día ${Math.floor(j/3)+1} es la suma de todo lo que pasa por ese punto: <b class="tZ">${fija(suma(R.p.filter((_,i)=>R.h[i][Math.floor(j/3)]===j%3)),3)}</b>. Pulsa otro punto.`},
 solucion:{m:[0,0,1],K:5,c:14},
 meta:({K,m,c})=>{if(m[2]<.5)return false;const k=Math.round(K),R=rutas(k),v=veces(k*3,j=>suma(R.p.filter((_,i)=>R.h[i][Math.floor(j/3)]===j%3)));return Math.round(c)===cual(v)}
});

// ---------- 10.3 Vecinos que se parecen ----------
const NV=26,BIEN=veces(NV*NV,k=>{const i=Math.floor(k/NV),j=k%NV,c=Math.min(9+Math.abs(j-7)*.95,14+Math.abs(j-19)*.8);return i>=c||(i-5.5)**2+(j-19.5)**2<=17?1:0}),RU=(()=>{const r=dado(77);return veces(NV*NV,()=>r())})(),RG=(()=>{const r=dado(505);return veces(NV*NV*31,()=>r())})(),memoV=new Map();
const visto=r=>BIEN.map((b,k)=>RU[k]<r?1-b:b);
// Muestreo de Gibbs: se recorre la cuadrícula y cada cuadro se sortea según sus vecinos y su dato.
function gibbs(J,h,r,B){const k=[J.toFixed(2),h.toFixed(2),r.toFixed(2),B].join('|');if(memoV.has(k))return memoV.get(k);const d=visto(r),L=Math.log((1-r)/r),y=veces(NV*NV,i=>h>.01?d[i]:RG[i]<.5?1:0);
 for(let b=1;b<=B;b++)for(let i=0;i<NV;i++)for(let j=0;j<NV;j++){const q=i*NV+j;let v=0;if(i)v+=2*y[q-NV]-1;if(i<NV-1)v+=2*y[q+NV]-1;if(j)v+=2*y[q-1]-1;if(j<NV-1)v+=2*y[q+1]-1;y[q]=RG[b*NV*NV+q]<1/(1+Math.exp(-J*v-h*L*(2*d[q]-1)))?1:0}
 if(memoV.size>300)memoV.clear();memoV.set(k,y);return y}
const cuadros=(x,y,l,v,f,col)=>{let d='';for(let i=0;i<NV;i++){let j=0;while(j<NV){if(f(v,i*NV+j)){let a=j;while(j<NV&&f(v,i*NV+j))j++;d+=`M${n2(x+a*l)} ${n2(y+i*l)}h${n2((j-a)*l)}v${n2(l)}h${n2(-(j-a)*l)}z`}else j++}}return d?`<path d="${d}" fill="${col}"/>`:''};
const malos=v=>v.reduce((s,y,k)=>s+(y!==BIEN[k]?1:0),0);
const vecinos=escena({
 tam:[720,392],
 controles:[barra('J','Parecido entre vecinos',0,2.4,.1,'P'),barra('r','Ruido',.05,.4,.05,'Q',v=>cifra(v*100,0)+'%')],
 inicio:{J:0,r:.25,h:0,b:30,v:0},libre:{h:1,v:1},ajuste:{J:.3,r:.25},
 pasos:[{ms:2600,a:{J:.7}},{ms:2200,a:{J:1.3}},{ms:1600,a:{v:1}},{ms:1800,a:{h:1,J:.2}},{ms:2800,a:{J:1.1}}],
 dibuja({J,r,h,b,v}){
  const l=10.8,W=NV*l,xA=30,xB=720-30-W,y0=44,y=gibbs(J,h,r,30),d=visto(r);let s='';
  // A la izquierda, primero la regla y después lo que se vio.
  const par=(yy,a,c,t,k,T)=>rect(xA+24,yy,34,34,a?C.Zt:C.caja,C.raya,1.6,3)+rect(xA+58,yy,34,34,c?C.Zt:C.caja,C.raya,1.6,3)+texto(xA+112,yy+15,t,C.grafito,16,'start')+fuerte(xA+112,yy+36,k,T,17,'start');
  s+=op(1-v,texto(xA+W/2,28,'la regla entre vecinos',C.Pt,16)+par(82,1,1,'iguales','pesa '+fija(Math.exp(J)),C.Pt)+par(146,0,0,'iguales','pesa '+fija(Math.exp(J)),C.Pt)+par(210,1,0,'distintos','pesa 1.00',C.grafito)+texto(xA+W/2,292,'el peso de una imagen es',C.grafito,16)+texto(xA+W/2,314,'el producto de sus 1300 parejas',C.grafito,16));
  s+=op(v,texto(xA+W/2,28,'lo que se vio',C.grafito,16)+rect(xA,y0,W,W,C.caja,C.raya,1.4)+cuadros(xA,y0,l,d,(q,k)=>q[k]&&BIEN[k],C.grafito)+cuadros(xA,y0,l,d,(q,k)=>q[k]!==BIEN[k],C.Q)+fuerte(xA+W/2,y0+W+28,malos(d)+' cuadros cambiados por el ruido',C.Qt,16));
  s+=texto(xB+W/2,28,h>.5?'una muestra, dado lo que se vio':'una muestra del modelo',C.Zt,16)+rect(xB,y0,W,W,C.caja,C.raya,1.4)+cuadros(xB,y0,l,y,(q,k)=>q[k]&&(h<.5||BIEN[k]),C.Zt)+op(h,cuadros(xB,y0,l,y,(q,k)=>q[k]!==BIEN[k],C.Q));
  s+=op(1-h,texto(xB+W/2,y0+W+28,'se empieza al azar y se da la vuelta 30 veces',C.grafito,15.5))+op(h,fuerte(xB+W/2,y0+W+28,malos(y)+' cuadros equivocados',malos(y)<60?C.St:C.Qt,16));
  s+=op(v,flecha(xA+W+12,y0+W/2,xB-12,y0+W/2,C.Z,4));
  return [lamina(s,720,392,'Una imagen con ruido y la que propone un modelo en el que los vecinos se parecen')];
 },
 lee({J,r}){const m=malos(gibbs(J,1,r,30));return `El ruido cambió ${malos(visto(r))} de ${NV*NV} cuadros. En la muestra quedan mal <b class="t${m<60?'S':'Q'}">${m}</b>.`},
 meta:({J,r})=>r>.24&&malos(gibbs(J,1,r,30))<60
});

// ---------- 10.4 Mensajes en los dos sentidos ----------
const XM=k=>66+k*117.6,YM=i=>66+i*92;
const pistas=(o,y)=>({zonas:o.map((v,k)=>({x:XM(k)-34,y:y-20,w:68,h:40,nombre:`Entrada del día ${k+1}: ${v>.5?'con lodo':'limpia'}`,puesta:v>.5,parche:{o:o.map((x,i)=>i===k?(x>.5?0:1):x)}}))});
// Las siete vías entre un día y el siguiente. f da grueso, color y opacidad.
const vias=(f,ancho=34)=>veces(5,k=>veces(3,i=>VEC[i].map(j=>{const v=f(k+1,i,j);return v&&v.o>.01?op(v.o,linea([[XM(k)+ancho,YM(i)],[XM(k+1)-ancho,YM(j)]],v.c,v.g)):''}).join('')).join('')).join('');
const mensajes=escena({
 tam:[720,398],
 controles:[barra('q','Permanencia <i>q</i>',.4,.95,.05,'P')],sueltos:['o'],zonas:({o})=>pistas(o,340).zonas,
 inicio:{q:.7,o:[0,0,1,0,1,0],a:.3,b:0,m:0},libre:{a:6,b:6,m:1},ajuste:{q:.7,o:[0,0,1,0,1,0]},
 pasos:[{ms:1700,parejo:true,a:{a:2}},{ms:3000,parejo:true,a:{a:6}},{ms:3600,parejo:true,a:{b:6}},{ms:1500,a:{m:1}},{ms:2200,a:{o:u=>[0,0,1,suave(u),1,0]}}],
 dibuja({q,o,a,b,m}){
  const A=ida(q,o),B=vuelta(q,o),P=porDia(q,o),Z=suma(A[5]),p=modelo(q,o);let s='';
  const oa=k=>entre((a-k)*2.2),ob=k=>entre((b-(5-k))*2.2);
  s+=vias(()=>({c:C.linea,g:2,o:1}));
  // La ola que va y la que regresa: cada vía pesa lo que lleva.
  s+=vias((k,i,j)=>{const u=entre(a-k+.4)*(1-entre(a-k-.9)),w=entre(b-(5-k)-.55)*(1-entre(b-(5-k)-1.9)),f=A[k-1][i]*p(k,i,j)/Math.max(...A[k]),g=p(k,i,j)*B[k][j]/Math.max(...B[k-1]);return u>w?{c:C.X,g:1.5+11*f,o:u*(1-m)}:{c:C.Y,g:1.5+11*g,o:w*(1-m)}});
  s+=op(m,vias((k,i,j)=>({c:C.Z,g:.6+13*A[k-1][i]*p(k,i,j)*B[k][j]/Z,o:.75})));
  for(let k=0;k<6;k++){s+=texto(XM(k),24,k?String(k+1):'día 1',C.suave,15);const sa=suma(A[k]),sb=Math.max(...B[k]);
   for(let i=0;i<3;i++){const x=XM(k),y=YM(i),v=P[k][i],w=k===5?0:1;
    s+=rect(x-34,y-28,68,56,C.caja,C.raya,1.5,9)+op(m,`<g>${rect(x-34,y+28-56*v,68,56*v,C.Zs,'none',0,v>.96?9:3)}${rect(x-34,y-28,68,56,'none',C.Z,1.2+2.2*v,9)}</g>`);
    const hA=46*A[k][i]/sa,hB=46*B[k][i]/sb;s+=op(oa(k),rect(x-29,y+23-hA,7,Math.max(1.5,hA),C.X,'none',0,2))+op(ob(k),rect(x+22,y+23-hB,7,Math.max(1.5,hB),C.Y,'none',0,2));
    s+=cielo(i,x,mezcla(y,y-8,m),mezcla(1,.82,m))+op(m,fuerte(x,y+22,cifra(100*v,0)+'%',C.Zt,15))}
   s+=entrada(XM(k),340,o[k],58)}
  s+=op(fase(a,5.2,6)*(1-m),fuerte(360,388,'todo lo que llegó al último día: Z = '+fija(Z,4),C.Xt,17))+op(m,texto(360,388,'azul × rosa, entre Z: la probabilidad de cada clima, cada día',C.Zt,16.5));
  return [lamina(s,720,398,'Seis días con tres climas posibles y los mensajes que viajan entre ellos')];
 },
 lee({q,o}){const P=porDia(q,o);return `Lluvia el día 3: <b class="tZ">${cifra(100*P[2][2],0)}%</b>. Pulsa las entradas para ponerles o quitarles el lodo.`},
 solucion:{o:[1,1,1,1,1,1],q:.8},
 meta:({q,o})=>o[2]>.5&&porDia(q,o)[2][2]>.9
});

// ---------- 10.5 La mejor historia ----------
const O5=[0,0,1,1,0,0],distintos=(a,b)=>a.filter((x,k)=>x!==b[k]).length,saltos=D=>D.map((j,k)=>k&&Math.abs(j-D[k-1])>1?k:0).filter(Boolean);
const mejor=escena({
 tam:[720,408],
 controles:[barra('q','Permanencia <i>q</i>',.4,.95,.05,'P')],sueltos:['o'],zonas:({o})=>pistas(o,330).zonas,
 inicio:{q:.7,o:[0,1,1,0,1,1],t:.3,r:0,d:0},libre:{t:6,r:6,d:1},ajuste:{q:.7,o:O5},
 pasos:[{ms:1800,parejo:true,a:{t:2}},{ms:3000,parejo:true,a:{t:6}},{ms:3000,parejo:true,a:{r:6}},{ms:1500,a:{d:1}},{ms:2600,a:{q:.9}}],
 dibuja({q,o,t,r,d}){
  const {a,r:R}=sube(q,o,0),h=viterbi(q,o),P=porDia(q,o),D=P.map(cual),Z=suma(ida(q,o)[5]);let s='';
  s+=vias(()=>({c:C.linea,g:1.6,o:1}))+vias((k,i,j)=>cual(R[k][j])===i?{c:C.X,g:3.2,o:entre((t-k)*1.6)*(1-.62*entre(r/2))}:null);
  const en=k=>entre(r-(5-k));
  s+=vias((k,i,j)=>h[k-1]===i&&h[k]===j?{c:C.S,g:9,o:en(k-1)}:null);
  for(const k of saltos(D)){const A=[XM(k-1)+34,YM(D[k-1])+18],B=[XM(k)-34,YM(D[k])-18];s+=op(d,raya(A,B,C.Q,3,'7 6')+no((A[0]+B[0])/2,(A[1]+B[1])/2,12))}
  for(let k=0;k<6;k++){s+=texto(XM(k),24,k?String(k+1):'día 1',C.suave,15);const M=Math.max(...a[k]);
   for(let i=0;i<3;i++){const x=XM(k),y=YM(i),v=Math.exp(a[k][i]-M),el=h[k]===i,b=rect(x-29,y+22-44*v,7,Math.max(1.5,44*v),C.X,'none',0,2);
    s+=rect(x-34,y-28,68,56,C.caja,C.raya,1.5,9)+op(entre((t-k)*2.2),b)+(el?op(en(k),rect(x-34,y-28,68,56,C.Ss,C.S,3.2,9)+b):'')+cielo(i,x+3,y,1)+(D[k]===i?op(d,punto(x+31,y-26,10,C.Z,C.lamina,2.4)):'')}
   s+=entrada(XM(k),330,o[k],58)}
  const pd=peso(q,o,D)/Z,ph=peso(q,o,h)/Z,igual=!distintos(D,h);
  s+=op(entre(r-5),rect(60,374,15,15,C.Ss,C.S,3,3)+texto(86,387,'la mejor historia: '+fija(ph,3),C.St,16.5,'start'))+op(d,punto(392,381,8,C.Z)+texto(408,387,igual?'día por día: la misma':pd<1e-12?'día por día: 0, es imposible':'día por día: '+fija(pd,3),pd<1e-12?C.Qt:C.Zt,16.5,'start'));
  return [lamina(s,720,408,'La historia más probable, encontrada guardando en cada punto de dónde conviene venir')];
 },
 lee({q,o}){const h=viterbi(q,o),D=porDia(q,o).map(cual),n=distintos(h,viterbi(.7,O5));return (saltos(D).length?'Escoger el clima más probable de cada día da una historia <b class="tQ">imposible</b>: pasa de sol a lluvia de un día a otro.':distintos(D,h)?'El clima más probable de cada día no forma la mejor historia.':'Aquí, el clima más probable de cada día coincide con la mejor historia.')+(n?` La mejor historia cambió en ${n} ${n===1?'día':'días'}.`:'')},
 solucion:{q:.7,o:[0,1,1,1,0,0]},
 meta:({q,o})=>Math.abs(q-.7)<.01&&distintos(o.map(Math.round),O5)===1&&distintos(viterbi(q,o),viterbi(.7,O5))===6
});

// ---------- 10.6 La misma receta con otras operaciones ----------
const SEMI=['Contar','Sumar','El mejor','Máximo suave'],OSEM=[0,0,1,1,1],QS=.7,XS=k=>74+k*92,YS=i=>150+i*84;
const RECETA=[['a + b','a × b','0','1'],['a + b','a × b','0','1'],['{máx}(a, b)','a + b','−∞','0'],['ε {log}(e^{a/ε} + e^{b/ε})','a + b','−∞','0']];
function receta(m,e){if(m===0){const a=[[1,1,1]];for(let k=1;k<5;k++)a.push(veces(3,j=>suma(VEC[j].map(i=>a[k-1][i]))));return {a,Z:suma(a[4])}}if(m===1){const a=ida(QS,OSEM);return {a,Z:suma(a[4])}}const {a,A}=sube(QS,OSEM,m===2?0:e);return {a,Z:A}}
const dice=(m,v)=>m===0?cifra(v,0):m===1?fija(v,3):fija(v,2);
const semianillos=escena({
 tam:[720,400],
 controles:[elige('m','Operaciones',SEMI,'X'),barra('e','Temperatura ε',.05,1.5,.05,'Z')],
 inicio:{m:[1,0,0,0],e:1,t:.3},libre:{t:5},ajuste:{m:[0,0,0,1],e:1},
 pasos:[{ms:3800,parejo:true,a:{t:5}},{ms:3600,parejo:true,a:{m:()=>[0,1,0,0],t:u=>.3+4.7*u}},{ms:3600,parejo:true,a:{m:()=>[0,0,1,0],t:u=>.3+4.7*u}},{ms:1500,a:{m:()=>[0,0,0,1]}},{ms:2800,a:{e:.05}}],
 dibuja({m,e,t}){
  const M=cual(m),{a,Z}=receta(M,e),T=['N','X','S','Z'][M],log=M>1;let s='';
  // Las dos operaciones, arriba.
  s+=rect(24,18,440,74,C.caja,C.raya,1.5,10)+mat(48,48,'a ⊕ b  =',{t:20,ancla:'start'})+mat(136,48,RECETA[M][0],{t:20,color:C[T+'t'],ancla:'start'})+mat(48,79,'a ⊗ b  =',{t:20,ancla:'start'})+mat(136,79,RECETA[M][1],{t:20,color:C[T+'t'],ancla:'start'})+texto(446,79,`neutros: ${RECETA[M][2]} y ${RECETA[M][3]}`,C.grafito,15,'end');
  for(let k=1;k<5;k++)for(let i=0;i<3;i++)for(const j of VEC[i]){const on=entre((t-k)*1.7)*(1-.7*entre(t-k-1));s+=linea([[XS(k-1)+36,YS(i)],[XS(k)-36,YS(j)]],C.linea,1.8)+op(on,linea([[XS(k-1)+36,YS(i)],[XS(k)-36,YS(j)]],C[T],2.8))}
  for(let k=0;k<5;k++)for(let i=0;i<3;i++){const x=XS(k),y=YS(i),o=entre((t-k)*2.2);s+=rect(x-35,y-26,70,52,C.caja,o>.5?C[T]:C.raya,o>.5?2.2:1.5,9)+cielo(i,x,mezcla(y,y-10,o),mezcla(.95,.66,o))+op(o,fuerte(x,y+19,dice(M,a[k][i]),C[T+'t'],15.5))}
  // Se juntan los tres últimos.
  const z=entre(t*2.5-11.5);for(let i=0;i<3;i++)s+=op(.2+.8*z,flecha(XS(4)+38,YS(i),540,YS(1)+(i-1)*13,C[T],2.6));
  s+=op(.14+.86*z,rect(544,YS(1)-52,160,104,C[T+'s'],C[T],2.4,12)+texto(624,YS(1)-26,['historias en total','todo junto: Z','la mejor','máximo suave'][M],C[T+'t'],15.5)+fuerte(624,YS(1)+16,dice(M,Z),C[T+'t'],27)+(log?texto(624,YS(1)+40,M===2?'en logaritmos':'el máximo es '+fija(receta(2,0).Z),C.grafito,14.5):''));
  s+=texto(XS(2),378,'cada punto junta con ⊕ lo que le llega, después de aplicar ⊗ en cada vía',C.grafito,15.5);
  return [lamina(s,720,400,'Una misma receta que recorre la malla de izquierda a derecha con distintas operaciones')];
 },
 lee({m,e}){const M=cual(m),z=receta(M,e).Z,b=receta(2,0).Z;return M===0?`Con todas las vías en 1, la receta cuenta: hay <b>${z}</b> historias de 5 días.`:M===1?`Suma el peso de todas las historias: <b class="tX">${fija(z,4)}</b>.`:M===2?`Se queda con el peso de la mejor, en logaritmos: <b class="tS">${fija(z)}</b>.`:`El máximo suave da <b class="tZ">${fija(z)}</b>. Está ${fija(z-b)} arriba del máximo.`},
 meta:({m,e})=>m[3]>.5&&receta(3,e).Z-receta(2,0).Z<.05
});

// ---------- 10.7 Las probabilidades son derivadas ----------
const OF=[0,0,1,1,1,0],QF=.65,VIA=[4,2,2];
const conEmpujon=(e,d)=>{const p=modelo(QF,OF),l=(k,i,j)=>Math.log(p(k,i,j))+(k===VIA[0]&&i===VIA[1]&&j===VIA[2]?d:0);let a=veces(3,j=>l(0,0,j));for(let k=1;k<6;k++)a=veces(3,j=>mas(veces(3,i=>l(k,i,j)+a[i]),e));return mas(a,e)};
const flujo=escena({
 tam:[720,408],
 controles:[barra('e','Temperatura ε',.05,2,.05,'Z'),barra('d','Empujón a una vía',-1,1,.1,'P')],
 inicio:{a:.3,b:0,e:1,d:0,z:0},libre:{a:6,b:6.4,z:1},ajuste:{e:1,d:0},
 pasos:[{ms:3200,parejo:true,a:{a:6}},{ms:3800,parejo:true,a:{b:6.4}},{ms:2000,a:{z:1,d:.5}},{ms:1500,a:{d:0}},{ms:3200,a:{e:.05}}],
 dibuja({a,b,e,d,z}){
  const {n,mu,A,a:val}=sube(QF,OF,e);let s='';const [k0,i0,j0]=VIA;
  s+=vias(()=>({c:C.linea,g:1.8,o:1}))+vias((k,i,j)=>({c:C.X,g:2.6,o:entre((a-k)*1.7)*(1-entre(a-k-1.1))*(1-entre(b))}));
  // Lo que regresa: cada punto reparte lo que recibió entre las vías que llegan a él.
  const en=k=>entre((b-(6-k))*1.6);
  s+=vias((k,i,j)=>({c:C.Y,g:.5+22*mu[k][i][j],o:en(k)}));
  for(let k=0;k<6;k++){s+=texto(XM(k),24,k?String(k+1):'día 1',C.suave,15);
   for(let i=0;i<3;i++){const x=XM(k),y=YM(i),o=entre((a-k)*2.2),w=entre((b-(5-k)*1)*1.8);
    s+=rect(x-34,y-28,68,56,C.caja,o>.5&&w<.5?C.X:C.raya,1.6,9)+op(w,rect(x-34,y+28-56*n[k][i],68,56*n[k][i],C.Ys,'none',0,n[k][i]>.96?9:3)+rect(x-34,y-28,68,56,'none',C.Y,1.2+2.4*n[k][i],9))+cielo(i,x,mezcla(y,y-9,Math.max(o,w)),mezcla(1,.76,Math.max(o,w)))+op(o*(1-w),fuerte(x,y+20,fija(val[k][i],1),C.Xt,15))+op(w,fuerte(x,y+20,cifra(100*n[k][i],0)+'%',C.Yt,15))}
   s+=entrada(XM(k),324,OF[k],58)}
  // La vía que se empuja.
  const xm=(XM(k0-1)+XM(k0))/2,ym=YM(i0),A1=conEmpujon(e,d),m0=mu[k0][i0][j0];
  s+=op(z,linea([[xm,ym],[xm,ym+36]],C.P,2)+punto(xm,ym,8,C.P,C.lamina,2.4)+rotulo(xm,ym+52,'θ '+(d<0?'− ':'+ ')+fija(Math.abs(d),1),C.Pt,16));
  s+=op(z,fuerte(36,378,'A cambia '+(A1-A<-5e-4?'−':'')+fija(Math.abs(A1-A),3),C.Xt,17,'start')+texto(210,378,'y la vía lleva '+fija(m0,3)+(d?' × '+fija(d,1)+' = '+fija(m0*d,3):''),C.Yt,16.5,'start'));
  s+=op(fase(a,5.4,6)*(1-z),fuerte(36,378,'A = log Z = '+fija(A),C.Xt,17,'start'));
  return [lamina(s,720,408,'Malla de seis días en la que el gradiente se reparte de regreso por las vías')];
 },
 lee({e,d}){const {A,mu,n}=sube(QF,OF,e),M=Math.min(...n.map(r=>Math.max(...r)));return `Por cada punto pasa <b class="tY">∂A</b> repartido, y cada día suma 100%. ${M>.9?`Con ε = ${fija(e)} casi todo va por una sola historia: la de Viterbi.`:`Con ε = ${fija(e)} el día más repartido tiene ${cifra(100*M,0)}% en su clima favorito.`}`},
 meta:({e})=>{const {n}=sube(QF,OF,e);return Math.min(...n.map(r=>Math.max(...r)))>.95}
});

return {historias,todas,vecinos,mensajes,mejor,semianillos,flujo};
})();
CURSO.m_curso_js.enciende(m_escenas_10_inferencia_js);
})();
