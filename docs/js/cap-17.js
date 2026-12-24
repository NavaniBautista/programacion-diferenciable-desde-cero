'use strict';
(()=>{
const m_escenas_17_segundo_orden_js=(()=>{
// Capítulo 17. Usar la curvatura para saltar, no solo para caminar.
const {C,n2,lamina,texto,fuerte,mat,rotulo,codigo,rect,punto,linea,raya,trazo,op,fase,entre,mezcla,cifra,fija,miles,barra,elige,veces,uno,cual,flecha,mover,suave}=CURSO.m_dibujo_js;
const {plano,relieve,terreno}=CURSO.m_planos_js;
const {escena}=CURSO.m_guion_js;
const suma=v=>v.reduce((a,b)=>a+b,0),pt=(a,b)=>a[0]*b[0]+a[1]*b[1],inv=([a,b,c])=>{const d=a*c-b*b;return [c/d,-b/d,a/d]},por=([a,b,c],[x,y])=>[a*x+b*y,b*x+c*y];
const memo=(tope=200)=>{const m=new Map();return (k,f)=>{if(m.has(k))return m.get(k);const v=f();if(m.size>tope)m.clear();m.set(k,v);return v}};
// Los puntos d con ½ dᵀ Q d = c, alrededor de un centro.
const elipse=(c,Q,n,centro,color,g=3,extra='',f='none')=>{const [a,b,d]=Q,t=a+d,r=Math.sqrt(Math.max(0,(a-d)**2/4+b*b)),l=[t/2+r,t/2-r],an=.5*Math.atan2(2*b,a-d);if(l[1]<=1e-9)return '';const R=l.map(x=>Math.sqrt(2*n/x)),co=Math.cos(an),se=Math.sin(an);return linea(veces(61,i=>{const u=i/60*2*Math.PI,x=R[0]*Math.cos(u),y=R[1]*Math.sin(u);return [c.X(centro[0]+co*x-se*y),c.Y(centro[1]+se*x+co*y)]}),color,g,f,extra)};
const dentro=(c,p)=>p[0]>c.l&&p[0]<c.r&&p[1]>c.u&&p[1]<c.b,recorre=(c,ps)=>{const q=[];for(const p of ps){const a=[c.X(p[0]),c.Y(p[1])];if(!dentro(c,a)){const u=q.at(-1);if(u){let k=1;for(const [v,lo,hi,i] of [[a[0],c.l+2,c.r-2,0],[a[1],c.u+2,c.b-2,1]])if(v<lo||v>hi)k=Math.min(k,((v<lo?lo:hi)-u[i])/(v-u[i]));q.push([mezcla(u[0],a[0],k),mezcla(u[1],a[1],k)])}break}q.push(a)}return q};
const recorta=(c,b)=>`<clipPath id="r17${n2(c.l)}"><rect x="${n2(c.l)}" y="${n2(c.u)}" width="${n2(c.r-c.l)}" height="${n2(c.b-c.u)}"/></clipPath><g clip-path="url(#r17${n2(c.l)})">${b}</g>`;

// ---------- 17.1 Saltar al fondo de la parábola ----------
const FN=w=>.11*(w-.5)**2+.8*(1-Math.cos(w)),DN=w=>.22*(w-.5)+.8*Math.sin(w),HN=w=>.22+.8*Math.cos(w),WN=(()=>{let w=.1;for(let i=0;i<40;i++)w-=DN(w)/HN(w);return w})();
const saltosN=(w,e)=>{const v=[w];for(let i=0;i<6;i++){w=entre(w-DN(w)/(HN(w)+e/5**i),-99,99);v.push(w)}return v};
const digitos=w=>(w<0?'−':' ')+Math.abs(w).toFixed(10),iguales=(a,b)=>{let n=0;while(n<a.length&&a[n]===b[n])n++;return n};
const salta=escena({
 tam:[720,396],
 controles:[barra('w','Empezar en <i>w</i>',-1.5,4.2,.1,'X'),barra('e','Freno η',0,2,.1,'P'),barra('t','Saltos',0,5,1,'N',v=>cifra(v,0))],
 inicio:{w:1.2,e:0,t:0,b:0},libre:{b:1},ajuste:{w:1.2,e:0,t:0},
 pasos:[{ms:2400,a:{b:1}},{ms:2000,parejo:true,a:{t:1}},{ms:4200,parejo:true,a:{t:4}},{ms:3000,parejo:true,a:{w:()=>2.6,t:u=>.6*fase(u,.3,1)}},{ms:4600,parejo:true,a:{w:()=>2.6,e:u=>fase(u,0,.25),t:u=>4*entre((u-.3)/.7)}}],
 dibuja({w,e,t,b}){
  const p=plano({x:[-2.7,5.3],y:[-.5,3.4],en:[26,18,440,340],xs:[-2,0,2,4]}),v=saltosN(w,e),f=Math.min(5,Math.floor(t+1e-6)),z=t-f,x=v[f],d=DN(x),h=HN(x),et=e/5**f,H=h+et,mod=u=>FN(x)+d*(u-x)+b*.5*H*(u-x)**2;let s=p.arte+p.curva(FN,C.X,4.6),r='';const sirve=Math.abs(x)<5.2;
  // El freno levanta la parábola cuando el original se curva al revés.
  if(sirve){const cl=u=>{const y=mod(u);return y};r+=op(et>.02&&z<.98?.5*b:0,p.curva(u=>FN(x)+d*(u-x)+.5*h*(u-x)**2,C.R,2.2,{guion:'5 6'}));r+=op(1-fase(z,.85,1),p.curva(cl,b<.02?C.T:C.R,3.4,{n:200}));
   const sig=v[f+1],mv=mod(sig),en=Math.abs(sig)<9;if(b>.98&&en&&Math.abs(H)>.01)r+=p.punto(sig,mv,C.P,6.5)+raya([p.X(sig),p.Y(mv)],[p.X(sig),p.Y(FN(sig))],C.P,2,'4 4')}
  r+=veces(f,i=>op(.45,p.punto(v[i],FN(v[i]),C.X,4.6))).join('');
  // El salto: primero por la parábola, después cae a la función.
  if(z>.001){const a=fase(z,0,.62),q=fase(z,.62,1),u=mezcla(x,v[f+1],a);r+=p.punto(u,mezcla(mod(u),FN(u),q),C.X,8.5)}else r+=p.punto(x,FN(x),C.X,8.5);s+=recorta(p,r);
  s+=raya([p.X(WN),p.Y(FN(WN))+8],[p.X(WN),p.b],C.S,2,'3 4')+op(sirve?0:1,rotulo(246,60,'se fue de la figura',C.Qt,17));
  const x0=494,meta=digitos(WN);s+=texto(x0,42,'saltos y cifras correctas',C.grafito,16,'start');
  s+=veces(f+1,i=>{const c=digitos(v[i]),n=iguales(c,meta),y=74+28*i;return texto(x0,y,String(i),C.suave,15,'start')+codigo(x0+22,y,'@',C.suave,17,'start').replace('@',()=>`<tspan fill="${C.St}" font-weight="700">${c.slice(0,n)}</tspan>${c.slice(n)}`)}).join('');
  s+=linea([[x0,246],[700,246]],C.linea,1.3)+texto(x0,270,'el mínimo',C.St,15.5,'start')+codigo(x0+22,294,meta,C.St,17,'start');
  s+=op(b,mat(x0,330,'f^{′′} = '+fija(h)+(et>.005?'  +  η = '+fija(et):''),{t:18,color:h<0?C.Qt:C.Rt,ancla:'start'})+texto(x0,356,H<.0?'curva hacia abajo: el salto sube':h<0?'el freno la endereza':'curva hacia arriba: el salto baja',H<0?C.Qt:C.St,15.5,'start'));
  return [lamina(s,720,396,'Una función, la parábola que la imita en un punto y el salto hacia el fondo de esa parábola')];
 },
 lee({w,e}){const v=saltosN(w,e),k=v.findIndex((_,i)=>v.slice(i).every(x=>Math.abs(x-WN)<1e-6));return k<0?'Desde aquí, seis saltos no bastan para acercarse al mínimo.':`Desde aquí, <b class="tS">${k}</b> ${k===1?'salto deja':'saltos dejan'} seis cifras correctas.`},
 meta:({w,e})=>{const v=saltosN(w,e);return w>=2.95&&Math.abs(v[6]-WN)<1e-6}
});

// ---------- 17.2 Enderezar solo una parte ----------
const XG=[.5,1.6,2.7,3.8,4.9,6,7.1,8.2,9.3],SG=(a,b,x)=>1/(1+Math.exp(-a*(x-b))),YG=[.03,-.04,.05,-.05,.06,-.03,-.05,.04,-.02].map((r,i)=>SG(1.25,5.4,XG[i])+r),LG=(a,b)=>.5*suma(XG.map((x,i)=>(SG(a,b,x)-YG[i])**2)),MODG=['Gauss y Newton','Newton'];
const infoG=([a,b])=>{const g=[0,0],G=[0,0,0],H=[0,0,0];XG.forEach((x,i)=>{const s=SG(a,b,x),q=s*(1-s),r=s-YG[i],j=[q*(x-b),-a*q],k=q*(1-2*s);g[0]+=r*j[0];g[1]+=r*j[1];G[0]+=j[0]**2;G[1]+=j[0]*j[1];G[2]+=j[1]**2;H[0]+=r*k*(x-b)**2;H[1]+=r*(-a*k*(x-b)-q);H[2]+=r*a*a*k});return {g,G,H:H.map((h,i)=>h+G[i])}};
const memoG=memo(),pasosG=(w,e,k)=>memoG([...w.map(x=>x.toFixed(3)),e.toFixed(2),k].join(),()=>{const v=[w];for(let i=0;i<8;i++){const I=infoG(w),Q=k?I.H:I.G,B=[Q[0]+e/5**i,Q[1],Q[2]+e/5**i],d=por(inv(B),I.g);w=[entre(w[0]-d[0],-60,60),entre(w[1]-d[1],-60,60)];v.push(w)}return v}),OG=pasosG([1.2,5.4],0,0)[8],MG=()=>relieve('ese17',LG,{x:[-.7,2.7],y:[0,10],en:[388,26,312,300],n:60}),NG=[.02,.06,.13,.24,.4,.6,.85,1.15,1.5,1.9,2.4,3];
const linealiza=escena({
 tam:[720,404],
 controles:[elige('k','Método',MODG,'R'),barra('e','Freno η',0,1,.05,'P'),barra('t','Vueltas',0,8,1,'N',v=>cifra(v,0))],sueltos:['w'],
 asas:[{nombre:'Inicio',mueve:'w',donde:({w})=>[388+(w[0]+.7)/3.4*312,326-w[1]*30],suelta:([x,y])=>({w:[entre((x-388)/312*3.4-.7,-.6,2.6),entre((326-y)/30,.3,9.7)]})}],
 inicio:{k:[1,0],e:0,t:0,w:[1.1,3.9],l:0,o:0},libre:{o:1,l:0},ajuste:{k:[1,0],e:0,t:0,w:[.5,3]},
 pasos:[{ms:2000,parejo:true,a:{w:[.5,3]}},{ms:2600,a:{l:1}},{ms:1800,a:{o:1}},{ms:4200,parejo:true,a:{l:()=>0,t:4}},{ms:3000,parejo:true,a:{k:()=>[0,1],t:u=>u}}],
 dibuja({k,e,t,w,l,o}){
  const K=cual(k),q=plano({x:[0,10],y:[-.35,1.35],en:[34,26,324,300],xs:[0,5,10],ys:[0,1],nx:'x'}),c=MG(),v=pasosG(w,e,K),f=Math.min(7,Math.floor(t+1e-6)),z=t-f,a=v[f],b=v[f+1],y=[mezcla(a[0],b[0],z),mezcla(a[1],b[1],z)],I=infoG(a),lin=x=>{const s=SG(...a,x),u=s*(1-s);return s+l*(u*(x-a[1])*(b[0]-a[0])-a[0]*u*(b[1]-a[1]))};
  let s=q.arte+XG.map((x,i)=>{const h=l>.01?lin(x):SG(...y,x);return linea([[q.X(x),q.Y(YG[i])],[q.X(x),q.Y(entre(h,-.35,1.35))]],C.Y,2.2,'none','opacity=".75"')}).join('')+recorta(q,q.curva(x=>SG(...y,x),C.X,4.2)+op(l,q.curva(lin,C.R,3.4,{guion:'8 6'})))+XG.map((x,i)=>q.punto(x,YG[i],C.S,5.5)).join('');
  s+=terreno(c,NG)+recorta(c,op(o*(1-fase(z,.7,1)),(()=>{const e1=e/5**f,Q0=K?I.H:I.G,Q=[Q0[0]+e1,Q0[1],Q0[2]+e1],m=.5*pt(Q0.length?[a[0]-b[0],a[1]-b[1]]:[0,0],por(Q,[a[0]-b[0],a[1]-b[1]]));return Q[0]*Q[2]-Q[1]**2>1e-6&&Q[0]>0?[1,.45,.12].map(r=>elipse(c,Q,Math.max(m,1e-7)*r,b,C.R,r===1?3.2:2)).join(''):''})()))+c.marco();
  const pts=v.slice(0,f+1);if(z>.001)pts.push(y);const cam=recorre(c,pts);s+=linea(cam,C.lamina,5.4)+linea(cam,C.X,3.2)+cam.slice(0,-1).map(r=>punto(...r,4,C.X)).join('');
  if(o>.5&&dentro(c,[c.X(b[0]),c.Y(b[1])])&&z<.01&&f<7)s+=op(o,c.punto(...b,C.R,6));if(l>.01&&o<.99)s+=op(l*(1-o),flecha(c.X(a[0]),c.Y(a[1]),mezcla(c.X(a[0]),c.X(b[0]),l),mezcla(c.Y(a[1]),c.Y(b[1]),l),C.R,3.2));
  s+=c.punto(...OG,C.S,8)+(dentro(c,[c.X(y[0]),c.Y(y[1])])?c.punto(...y,C.X,8):rotulo(544,50,'se salió del mapa',C.Qt,16));
  s+=texto(544,350,'inclinación  a',C.grafito,16)+mover(376,176,texto(0,0,'centro  b',C.grafito,16),1,-90);
  s+=linea([[34,376],[60,376]],C.X,4)+texto(68,382,'la curva',C.Xt,15.5,'start')+op(l,linea([[150,376],[178,376]],C.R,3.4,'none','stroke-dasharray="8 6"')+texto(186,382,'la curva enderezada',C.Rt,15.5,'start'))+texto(544,382,'error '+(LG(...y)<9?fija(LG(...y),4):'enorme'),C.Yt,17);
  return [lamina(s,720,404,'Datos con una curva en forma de S y el mapa del error según sus dos parámetros')];
 },
 lee({k,e,w}){const v=pasosG(w,e,cual(k)),n=v.findIndex((_,i)=>v.slice(i).every(p=>Math.hypot(p[0]-OG[0],(p[1]-OG[1])/3)<.02));return n<0?'Desde aquí no llega al mínimo en 8 vueltas. Arrastra el inicio o cambia el freno.':`Llega al mínimo en <b class="tS">${n}</b> vueltas.`},
 solucion:{k:[1,0],e:.2,w:[2.2,3.6]},
 meta:({k,e,w})=>{if(w[0]<2)return false;const p=pasosG(w,e,cual(k))[8];return Math.hypot(p[0]-OG[0],(p[1]-OG[1])/3)<.02}
});

// ---------- 17.3 Medir distancias entre distribuciones ----------
const MT=[1.3,.5],NOMB=['σ','log σ','1/σ²'],normal=(m,s)=>x=>Math.exp(-(((x-m)/s)**2)/2)/s/2.5066;
// La velocidad con la que baja el error, escrita siempre en el plano (μ, σ).
const baja=([m,s],k)=>{const D=(m-MT[0])**2+MT[1]**2,r=D/s**2-1;return k===3?[MT[0]-m,s*r/2]:[(MT[0]-m)/s**2,[r/s,s*r,s**5*r/4*1][k]]};
const memoF=memo(),flujoF=(w,k)=>memoF([...w.map(x=>x.toFixed(3)),k].join(),()=>{const v=[w];let p=w,largo=0;for(let i=0;i<6000;i++){const a=baja(p,k),L=Math.hypot(...a);if(Math.hypot(p[0]-MT[0],p[1]-MT[1])<.012||L<1e-9)break;const h=.006/L,q=[p[0]+a[0]*h/2,p[1]+a[1]*h/2],b=baja(q,k),M=Math.hypot(...b);p=[p[0]+b[0]*.006/M,Math.max(.05,p[1]+b[1]*.006/M)];largo+=.006;if(i%5===0)v.push(p)}v.push(p);return v}),angulo=(a,b)=>Math.acos(entre(pt(a,b)/Math.hypot(...a)/Math.hypot(...b),-1,1))*180/Math.PI;
const metrica=escena({
 tam:[720,404],
 controles:[elige('k','El segundo parámetro es',NOMB,'P'),barra('s','Corrimiento',0,1.5,.05,'X'),barra('t','Avance',0,1,.02,'N',v=>cifra(100*v,0)+'%')],sueltos:['w'],
 asas:[{nombre:'Inicio',mueve:'w',donde:({w})=>[552+w[0]*49,336-w[1]*96],suelta:([x,y])=>({w:[entre((x-552)/49,-2.9,2.9),entre((336-y)/96,.35,3.1)]}),cuando:({a})=>a>.5}],
 inicio:{k:[1,0,0],s:0,t:0,w:[-1.6,.9],b:0,a:0},libre:{b:1,a:1},ajuste:{k:[1,0,0],s:.9,t:0},
 pasos:[{ms:2600,a:{s:.9}},{ms:2000,a:{b:1}},{ms:1700,a:{a:1}},{ms:3600,parejo:true,a:{t:1}},{ms:3600,parejo:true,a:{k:()=>[0,1,0],t:u=>u}}],
 dibuja({k,s,t,w,b,a}){
  const K=cual(k),q=(y,h,x)=>plano({x,y:[0,h],en:[24,y,318,112],xs:[]});let z='';
  // Dos parejas que se corren lo mismo.
  const A=q(56,1.62,[-3.2,3.9]),B=q(238,.27,[-3.2,3.9]);
  for(const [p,sg,y,T] of [[A,.28,56,'Q'],[B,1.7,238,'S']]){z+=rect(24,y,318,112,C.lamina,C.raya,1.2,6)+p.sombra(normal(0,sg),C.Xs)+p.sombra(normal(s,sg),C[T+'s'],{extra:'fill-opacity=".7"'})+p.curva(normal(0,sg),C.X,3,{n:220})+p.curva(normal(s,sg),C[T],3,{n:220});const d=s*s/2/sg/sg;z+=texto(24,y+136,'σ = '+fija(sg),C.grafito,15.5,'start')+fuerte(342,y+136,'divergencia '+fija(d),C[T+'t'],16,'end')}
  z+=texto(183,34,'la media se corre '+fija(s)+' en las dos',C.Xt,16.5);
  // El mapa de todas las normales.
  const M=plano({x:[-3,3],y:[0,3.2],en:[405,29,294,307],xs:[-2,0,2],nx:'media μ'}),O=[M.X(w[0]),M.Y(w[1])];let m=rect(M.l,M.u,M.r-M.l,M.b-M.u,C.lamina,C.raya,1.2,4)+M.arte;
  let r=op(b,[.4,.95,1.6,2.35].map((sg,i)=>veces(5,j=>{const mu=-2.3+1.15*j;return ovalo17(M.X(mu),M.Y(sg),49*sg*Math.sqrt(.06),96*sg*Math.sqrt(.03))}).join('')).join(''));
  const nat=baja(w,3),com=baja(w,K),fl=(d,T,L)=>{const n=Math.hypot(d[0]*49,d[1]*96)||1;return flecha(...O,O[0]+d[0]*49/n*L,O[1]-d[1]*96/n*L,C[T],4.4)};
  const cam=(j,T,g)=>{const v=flujoF(w,j),n=Math.max(2,Math.round(t*(v.length-1))+1),ps=v.slice(0,n).map(([x,y])=>[M.X(x),M.Y(y)]);return t<.005?'':linea(ps,C.lamina,g+2.6)+linea(ps,C[T],g)+punto(...ps.at(-1),6,C[T],C.lamina,1.6)};
  m+=recorta(M,r+op(a,cam(K,'Y',3.4)+cam(3,'R',3.4)+(t<.02?fl(com,'Y',62)+fl(nat,'R',62):'')))+punto(M.X(MT[0]),M.Y(MT[1]),8,C.S,C.lamina,2)+op(a,punto(...O,8,C.P,C.lamina,2.2));
  m+=mover(392,182,texto(0,0,'desviación σ',C.grafito,15.5),1,-90)+op(a,linea([[404,392],[430,392]],C.Y,3.6)+texto(438,397,'gradiente',C.Yt,15.5,'start')+linea([[540,392],[566,392]],C.R,3.6)+texto(574,397,'gradiente natural',C.Rt,15.5,'start'));
  z+=op(.12+.88*Math.max(b,a),m);
  return [lamina(z,720,404,'Dos parejas de distribuciones normales y el mapa de todas las normales según su media y su desviación')];
 },
 lee({w,k}){const g=angulo(baja(w,cual(k)),baja(w,3));return `En el inicio, las dos flechas se separan <b class="tR">${cifra(g,0)}°</b>.`},
 solucion:{k:[1,0,0],w:[1.3,2.2]},
 meta:({w,k})=>Math.hypot(w[0]-MT[0],w[1]-MT[1])>.5&&angulo(baja(w,cual(k)),baja(w,3))<2.5
});
const ovalo17=(x,y,a,b)=>`<ellipse cx="${n2(x)}" cy="${n2(y)}" rx="${n2(a)}" ry="${n2(b)}" fill="${C.Rs}" stroke="${C.R}" stroke-width="1.6"/>`;

// ---------- 17.4 Aprender la curvatura en el camino ----------
const GI=.5,CG=[.35,-.1],giro=(x,y)=>{const a=x-CG[0],b=y-CG[1];return [Math.cos(GI)*a+Math.sin(GI)*b,-Math.sin(GI)*a+Math.cos(GI)*b]},regresa=(p,r)=>[Math.cos(GI)*p-Math.sin(GI)*r,Math.sin(GI)*p+Math.cos(GI)*r];
const LV=(x,y)=>{const [u,v]=giro(x,y);return .04*u*u+.5*v*v+.012*u**4},GV=([x,y])=>{const [u,v]=giro(x,y);return regresa(.08*u+.048*u**3,v)},HV=([x,y])=>{const [u]=giro(x,y),p=.08+.144*u*u,c=Math.cos(GI),s=Math.sin(GI);return [c*c*p+s*s,c*s*(p-1),s*s*p+c*c]};
const memoV=memo(),caminoV=(w,k)=>memoV([...w.map(x=>x.toFixed(3)),k].join(),()=>{let B=[1,0,1],g=GV(w);const v=[{w,Q:inv(B),g}];for(let i=0;i<14;i++){const d=k===2?por(inv(HV(w)),g).map(x=>-x):k?por(B,g).map(x=>-x):g.map(x=>-x);let p=1;while(LV(w[0]+p*d[0],w[1]+p*d[1])>LV(...w)+1e-4*p*pt(g,d)&&p>1e-9)p/=2;const z=[w[0]+p*d[0],w[1]+p*d[1]],G=GV(z),s=[z[0]-w[0],z[1]-w[1]],y=[G[0]-g[0],G[1]-g[1]],sy=pt(s,y);
 if(k===1&&sy>1e-16){const By=por(B,y),r=1/sy,j=(1+r*pt(y,By))*r;B=[B[0]+j*s[0]*s[0]-2*r*By[0]*s[0],B[1]+j*s[0]*s[1]-r*(By[0]*s[1]+By[1]*s[0]),B[2]+j*s[1]*s[1]-2*r*By[1]*s[1]]}w=z;g=G;v.push({w,Q:inv(B),g})}return v}),MV=()=>relieve('bfgs17',LV,{x:[-2.6,2.2],y:[-1.75,1.75],en:[16,16,432,315],n:64}),NV=veces(12,i=>.012+.013*i*i);
const aprende=escena({
 tam:[720,404],
 controles:[barra('t','Vueltas',0,12,1,'N',v=>cifra(v,0))],sueltos:['w'],
 asas:[{nombre:'Inicio',mueve:'w',donde:({w})=>[16+(w[0]+2.6)*90,331-(w[1]+1.75)*90],suelta:([x,y])=>({w:[entre((x-16)/90-2.6,-2.5,2.1),entre((331-y)/90-1.75,-1.65,1.65)]})}],
 inicio:{t:0,w:[-1.9,1],c:0,e:0,m:0},libre:{c:1,e:1,m:0},ajuste:{t:3,w:[-1.9,1]},
 pasos:[{ms:2000,parejo:true,a:{t:.5}},{ms:2200,parejo:true,a:{t:1}},{ms:4600,parejo:true,a:{t:6}},{ms:2400,a:{c:1,e:1}},{ms:1600,a:{m:1}}],
 dibuja({t,w,c,e,m}){
  const M=MV(),v=caminoV(w,1),f=Math.min(13,Math.floor(t+1e-6)),z=t-f,a=v[f],b=v[f+1],u=fase(z,0,.5),h=fase(z,.5,1),p=[mezcla(a.w[0],b.w[0],u),mezcla(a.w[1],b.w[1],u)],Q=a.Q.map((x,i)=>mezcla(x,b.Q[i],h)),X=M.X,Y=M.Y;let s=terreno(M,NV);
  const cam=v.slice(0,f+1).map(r=>r.w);if(z>0)cam.push(p);const ps=recorre(M,cam);s+=linea(ps,C.lamina,5.6)+linea(ps,C.X,3.2)+v.slice(0,f+1).map(r=>dentro(M,[X(r.w[0]),Y(r.w[1])])?M.punto(...r.w,C.X,4):'').join('');
  // La forma aprendida y la verdadera, alrededor del punto.
  s+=recorta(M,op(c,elipse(M,HV(p),.12,p,C.S,3.4,'stroke-dasharray="7 6"'))+elipse(M,Q,.12,p,C.R,3.8,'fill-opacity=".16"',C.R));
  // Las dos pendientes que se comparan.
  if(f===0||(f===1&&z<.01)){const o=f===0?1:1-c,fl=(r,g,k)=>{const q=[X(r[0]),Y(r[1])];return flecha(q[0],q[1],q[0]-g[0]*58*k,q[1]+g[1]*58*k,C.Y,3.8)};s+=op(o,fl(v[0].w,v[0].g,1)+op(f===0?u:1,fl(v[1].w,v[1].g,1)))}
  s+=M.punto(...CG,C.S,7)+M.punto(...p,C.X,8)+M.marco();
  const x0=466,num=(k,n)=>LV(...caminoV(w,k)[n].w)/LV(...w),q=plano({x:[0,12],y:[-12,.5],en:[506,48,194,186],xs:[0,6,12],nx:'vueltas'});let g=texto(584,30,'error respecto al inicio',C.grafito,16)+q.arte;for(let y=-12;y<=0;y+=4)g+=linea([[q.l,q.Y(y)],[q.r,q.Y(y)]],C.linea,1)+mat(q.l-7,q.Y(y)+6,y?`10^{${y}}`:'1',{t:14.5,color:C.suave,ancla:'end'});
  g+=[[0,'X',3],[2,'S',3],[1,'R',4]].map(([k,T,gr])=>{const y=veces(13,i=>Math.log10(Math.max(num(k,i),1e-13))),n=y.findIndex(v=>v<=-12);return q.quebrada((n<0?y:y.slice(0,n+1)).map((v,i)=>[i,entre(v,-12,.5)]),C[T],gr)}).join('')+q.punto(Math.min(12,f),entre(Math.log10(Math.max(num(1,Math.min(12,f)),1e-13)),-12,.5),C.R,6);
  s+=op(.1+.9*e,g);const L=(y,T,n,o)=>op(o,linea([[x0+6,y-5],[x0+34,y-5]],C[T],T==='R'?4:3.2)+texto(x0+44,y,n,C[T+'t'],15.5,'start'));
  s+=op(1-m,L(292,'X','descenso de gradiente',e)+L(316,'R','BFGS',e)+L(340,'S','Newton',e));
  s+=op(m,rect(x0-2,278,240,112,C.Rs,'none',0,10)+texto(x0+10,302,'con un millón de parámetros',C.Rt,15.5,'start')+texto(x0+10,330,'la matriz completa',C.grafito,15.5,'start')+mat(x0+228,330,'10^{12}',{t:19,color:C.Qt,ancla:'end'})+texto(x0+10,352,'los últimos 10 pares',C.grafito,15.5,'start')+mat(x0+228,352,'2 × 10^7',{t:19,color:C.St,ancla:'end'})+texto(x0+10,376,'números que hay que guardar',C.suave,15,'start'));
  s+=linea([[24,358],[52,358]],C.R,3.8)+texto(60,364,'forma aprendida hasta ahora',C.Rt,15.5,'start')+op(c,linea([[24,384],[52,384]],C.S,3.4,'none','stroke-dasharray="7 6"')+texto(60,390,'forma verdadera en este punto',C.St,15.5,'start'));
  return [lamina(s,720,404,'Un valle inclinado, el camino del método y la elipse con la forma que ha aprendido')];
 },
 lee({t,w}){const n=Math.min(12,Math.round(t)),r=k=>LV(...caminoV(w,k)[n].w)/LV(...w);return `Después de ${n} ${n===1?'vuelta':'vueltas'}, el descenso de gradiente deja el ${cifra(100*r(0),2)}% del error. Con lo aprendido queda <b class="tR">${r(1)<1e-4?'menos del 0.01':cifra(100*r(1),2)}%</b>.`},
 solucion:{w:[1.2,-1.6]},
 meta:({w})=>LV(...w)>.4&&LV(...caminoV(w,1)[4].w)/LV(...w)<1e-6
});

return {salta,linealiza,metrica,aprende};
})();
CURSO.m_curso_js.enciende(m_escenas_17_segundo_orden_js);
})();
