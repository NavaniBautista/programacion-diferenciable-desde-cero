// Cada capítulo tiene su pedazo de terreno: curvas de nivel de una función que cuenta de qué trata.
import {C,n2,veces,linea,punto,trazo,flecha} from './dibujo.js';
import {relieve,tinte} from './planos.js';
const g=(x,y,a,b,s)=>Math.exp(-((x-a)**2+(y-b)**2)/(2*s*s)),relu=v=>Math.max(0,v),huber=v=>Math.abs(v)<.35?v*v/.7:Math.abs(v)-.175;
// f es el terreno en el cuadrado de −1 a 1. camino, si lo hay, se dibuja encima.
export const TERRENOS=[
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
export function paisaje(k,T,{lado=120,niveles=8,id=''}={}){
 const {f,camino,vector,anillo,n=40}=TERRENOS[k],c=relieve('paisaje'+k+id,f,{x:[-1,1],y:[-1,1],en:[0,0,lado,lado],n});
 let lo=1e9,hi=-1e9;for(let i=0;i<=20;i++)for(let j=0;j<=20;j++){const z=f(i/10-1,j/10-1);lo=Math.min(lo,z);hi=Math.max(hi,z)}
 const nv=veces(niveles,i=>Math.round((lo+(hi-lo)*(i+.6)/niveles)*1e4)/1e4);
 let s=c.tintas(nv,nv.map((_,i)=>tinte(C[T+'s'],C[T],.08+.62*(i/(niveles-1))**1.25)),C[T+'s'])+c.niveles(nv,C[T+'t'],i=>i%4===1?1.6:.8);
 if(camino)s+=linea(camino.map(p=>[c.X(p[0]),c.Y(p[1])]),C.papel,4.6)+linea(camino.map(p=>[c.X(p[0]),c.Y(p[1])]),C.tinta,2)+punto(c.X(camino[0][0]),c.Y(camino[0][1]),5,C.papel,C.tinta,2)+punto(c.X(camino.at(-1)[0]),c.Y(camino.at(-1)[1]),5,C.tinta,C.papel,1.6);
 if(vector)s+=flecha(c.X(vector[0][0]),c.Y(vector[0][1]),c.X(vector[1][0]),c.Y(vector[1][1]),C.papel,6)+flecha(c.X(vector[0][0]),c.Y(vector[0][1]),c.X(vector[1][0]),c.Y(vector[1][1]),C.tinta,2.6);
 if(anillo)s+=trazo(`M${n2(c.X(anillo))} ${lado/2}A${n2(anillo*lado/2)} ${n2(anillo*lado/2)} 0 1 1 ${n2(c.X(anillo))} ${lado/2-.01}`,C.tinta,2.4);
 return `<svg class="paisaje" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${lado} ${lado}" aria-hidden="true">${s}</svg>`;
}
