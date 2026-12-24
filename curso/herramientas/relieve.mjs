// Pinta el relieve de la portada en docs/assets/relieve.webp y relieve-noche.webp. Necesita Python con Pillow.
//   node curso/herramientas/relieve.mjs
import {writeFileSync,unlinkSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {altura as f,pendiente,ANCHO,ALTO} from '../componentes/terreno.js';
import {altura as tinta} from '../componentes/planos.js';
const W=2000,H=900,sitio=fileURLToPath(new URL('../../docs/assets/',import.meta.url));
const paso=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
for(const noche of [false,true]){
 const b=Buffer.alloc(W*H*3),K=.08;
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
  const x=(i+.5)/W*ANCHO,y=(j+.5)/H*ALTO,z=f(x,y),[gx,gy]=pendiente(x,y);
  let c=tinta(Math.max(-1,Math.min(1,z)));
  // Luz desde el noroeste, como en las cartas impresas.
  const n=Math.hypot(gx,gy,1.35),luz=(gx*.62+gy*.62+1.35*.72)/n;
  const agua=z<-.02,s=agua?.94+.12*luz:.56+.6*luz;
  c=c.map(v=>v*s);
  // Curvas de nivel. Cada cinco, una más gruesa.
  const g=Math.hypot(gx,gy)*ANCHO/W/K+1e-6,q=z/K,k=Math.round(q),d=Math.abs(q-k)/g,mayor=k%5===0,grueso=mayor?1.55:.8;
  const a=(1-paso(grueso-.55,grueso+.75,d))*(mayor?.78:.5)*Math.min(1,.35+1.2/Math.max(.5,g*9));
  const l=agua?[18,70,128]:[92,52,30];
  c=c.map((v,r)=>v*(1-a)+l[r]*a);
  if(noche){const L=.3*c[0]+.59*c[1]+.11*c[2];c=c.map((v,r)=>(v*.62+L*.38)*.44+[10,26,32][r]*.62);if(a>.2)c=c.map((v,r)=>v+(agua?[40,110,160]:[150,120,80])[r]*a*.55)}
  for(let r=0;r<3;r++)b[(j*W+i)*3+r]=Math.max(0,Math.min(255,Math.round(c[r])));
 }
 const crudo=sitio+'r.raw',sale=sitio+(noche?'relieve-noche.webp':'relieve.webp');writeFileSync(crudo,b);
 execFileSync('python3',['-c',`from PIL import Image;Image.frombytes('RGB',(${W},${H}),open('${crudo}','rb').read()).save('${sale}',quality=82,method=6)`]);unlinkSync(crudo);
}
console.log('listo');
