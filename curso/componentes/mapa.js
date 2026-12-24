// El mapa del curso es una gráfica de cómputo: cada lección depende de otras. Al escoger un destino se recorre hacia
// atrás, como en el modo hacia atrás de la diferenciación automática, y se enciende solo lo que hace falta.
import {paisaje} from './paisajes.js';
export const RUTAS=[
 {id:'autodiff',nombre:'Diferenciación automática',texto:'Lo justo para entender y programar tu propia biblioteca de derivadas.',paradas:['derivada','gradiente','jacobiana','jvp-vjp','cadena','graficas','modo-adelante','modo-atras','costo','retropropagacion','grafica-atras','biblioteca','recordar']},
 {id:'redes',nombre:'Redes y transformers',texto:'De la capa más simple a la atención, y cómo se entrena todo eso.',paradas:['perillas','gradiente','predecir','graficas','capas','softargmax','normalizar','recurrentes','atencion','posicion','transformer','modo-atras','retropropagacion','descenso','impulso','estocastico']},
 {id:'azar',nombre:'Gradientes con azar',texto:'Cómo se deriva un promedio, una muestra o un programa que tira dados.',paradas:['verosimilitud','predecir','exponencial','bajo-integral','puntaje','trayectoria','empujar','estocasticas','caja-negra','gumbel','gumbel-softargmax']},
 {id:'suave',nombre:'Suavizar lo que no se deriva',texto:'Si, si no, máximos, ordenamientos y ciclos, convertidos en funciones con gradiente útil.',paradas:['esquinas','softargmax','comparar','iguales','logica','si-no','ramas','for','while','listas','diccionarios','moreau','legendre','dual','entropias','maximos','argmax','convolucion','gumbel']},
 {id:'optimizacion',nombre:'Optimización',texto:'Con el gradiente, con la curvatura y con la pareja dual del problema.',paradas:['gradiente','hessiana','moreau','legendre','oraculos','clases','garantias','descenso','impulso','estocastico','proyectar','proximal','newton','metodo-gn','natural','bfgs','normas','fenchel','bregman','fenchel-young']}
];
export function mapa(){
 const el=document.getElementById('mapa'),plano=el.querySelector('.plano'),nota=el.querySelector('.mapa-nota'),base=nota.textContent,destino=document.getElementById('destino');
 const paradas=[...plano.querySelectorAll('[data-req]')],de=new Map(paradas.map(p=>[p.dataset.leccion,p])),botones=[...el.querySelectorAll('[data-ruta]')];
 let relojes=[];
 const limpia=()=>{relojes.forEach(clearTimeout);relojes=[];plano.classList.remove('con-ruta');for(const p of paradas)p.classList.remove('en-ruta','meta')};
 // Todo lo que hace falta para llegar, con la distancia más larga hasta el destino: así nadie se enciende antes que lo que depende de él.
 function atras(fin){
  const d=new Map([[fin,0]]),pila=[fin];
  while(pila.length){const x=pila.pop();for(const r of de.get(x).dataset.req.split(' ').filter(Boolean))if((d.get(r)??-1)<d.get(x)+1){d.set(r,d.get(x)+1);pila.push(r)}}
  return d;
 }
 const dice=(texto,ids)=>{
  const orden=paradas.filter(p=>ids.has(p.dataset.leccion)),p=orden.find(x=>!x.classList.contains('resuelto'))||orden[0];
  nota.textContent=texto+' ';const a=document.createElement('a');a.href=p.getAttribute('href');a.textContent='Empieza en '+p.getAttribute('aria-label');nota.append(a);
 };
 for(const b of botones)b.addEventListener('click',()=>{
  const ya=b.getAttribute('aria-pressed')==='true',r=RUTAS.find(x=>x.id===b.dataset.ruta);
  limpia();destino.value='';botones.forEach(x=>x.setAttribute('aria-pressed',String(!ya&&x===b)));
  if(ya){nota.textContent=base;return}
  plano.classList.add('con-ruta');const ids=new Set(r.paradas);for(const p of paradas)p.classList.toggle('en-ruta',ids.has(p.dataset.leccion));
  dice(`${r.texto} Son ${ids.size} lecciones.`,ids);
 });
 destino.addEventListener('change',()=>{
  limpia();botones.forEach(x=>x.setAttribute('aria-pressed','false'));if(!destino.value){nota.textContent=base;return}
  const d=atras(destino.value),quieto=matchMedia('(prefers-reduced-motion: reduce)').matches;
  plano.classList.add('con-ruta');de.get(destino.value).classList.add('meta');
  for(const [x,k] of d)relojes.push(setTimeout(()=>de.get(x).classList.add('en-ruta'),quieto?0:k*170));
  const n=d.size-1;dice(n?`Para llegar ahí necesitas ${n===1?'una lección':n+' lecciones'} antes.`:'Esa lección no necesita ninguna otra antes.',new Set(d.keys()));
 });
 return {avanza(){},repinta(){for(const a of plano.querySelectorAll('[data-paisaje]'))a.innerHTML=paisaje(Number(a.dataset.paisaje),a.dataset.color,{lado:88,niveles:7,id:'m'})}};
}
