// El terreno de la portada: una suma de cerros y hondonadas sobre un rectángulo de 20 por 9. Los valores van de −1 a 1.
export const ANCHO=20;
export const ALTO=9;
//            x     y    alto   sx   sy   giro
const CERROS=[[11.7,2.6,.98,1.35,1.05,.4],[16.6,5.0,1.04,1.25,1.5,-.5],[7.2,6.6,.62,1.6,1.2,.2],[19.6,1.0,.55,1.7,1.4,0],[3.2,2.2,.72,2.0,1.6,.5],[13.6,8.6,.5,1.7,.9,.1],[.4,7.6,.5,1.8,1.6,0],[8.6,.2,.4,1.4,.9,0],
 [14.3,4.4,-.86,1.05,1.15,.3],[9.6,4.6,-.74,1.25,1.0,-.4],[18.4,8.0,-.8,1.3,1.0,.2],[15.4,.7,-.62,1.35,.8,.1],[5.2,4.4,-.52,1.3,1.2,.3],[10.4,8.0,-.62,1.1,.85,0],[1.3,5.0,-.5,1.3,1.2,0],[5.6,.3,-.45,1.2,.9,0]].map(([x,y,h,a,b,g])=>[x,y,h,a,b,Math.cos(g),Math.sin(g)]);
const onda=(x,y)=>.1+.06*Math.sin(1.7*x+.8*Math.sin(1.3*y))+.05*Math.cos(1.9*y-.6*x);
export function altura(x,y){
 let z=onda(x,y);
 for(const [cx,cy,h,a,b,c,s] of CERROS){const dx=x-cx,dy=y-cy,u=(c*dx+s*dy)/a,v=(-s*dx+c*dy)/b;z+=h*Math.exp(-.5*(u*u+v*v))}
 return z;
}
// La derivada exacta, escrita a mano con la regla de la cadena. En el capítulo 8 aprenderás a no tener que hacerlo.
export function pendiente(x,y){
 const i=1.7*x+.8*Math.sin(1.3*y),j=1.9*y-.6*x;
 let gx=.06*Math.cos(i)*1.7+.05*Math.sin(j)*.6,gy=.06*Math.cos(i)*1.04*Math.cos(1.3*y)-.05*Math.sin(j)*1.9;
 for(const [cx,cy,h,a,b,c,s] of CERROS){const dx=x-cx,dy=y-cy,u=(c*dx+s*dy)/a,v=(-s*dx+c*dy)/b,e=-h*Math.exp(-.5*(u*u+v*v));gx+=e*(u*c/a-v*s/b);gy+=e*(u*s/a+v*c/b)}
 return [gx,gy];
}
