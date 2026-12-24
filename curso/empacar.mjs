// Une los módulos de componentes/ en guiones clásicos, para que la página también abra desde el disco.
// motor.js lleva lo que usan todas las páginas y lo deja en globalThis.CURSO. Cada capítulo agrega solo sus figuras.
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname,resolve,relative} from 'node:path';
import {Script} from 'node:vm';
const raiz=fileURLToPath(new URL('./componentes/',import.meta.url));
const nombre=f=>'m_'+relative(raiz,f).replace(/\W/g,'_');
export const COMUNES=['dibujo.js','planos.js','guion.js','cose.js','voz.js','figuras.js','paisajes.js','colores.js','python.js','curso.js'];
function une(entradas,ajenos){
 const orden=[],visto=new Map();
 const exporta=f=>[...readFileSync(f,'utf8').matchAll(/^export (?:async )?(?:function|const|let) (\w+)/gm)].map(m=>m[1]).concat([...readFileSync(f,'utf8').matchAll(/^export \{([^}]+)\};$/gm)].flatMap(m=>m[1].split(',').map(x=>x.trim())));
 function visita(f){
  if(visto.has(f)){if(visto.get(f)==='abierto')throw Error('Ciclo de módulos en '+f);return}
  if(ajenos.has(f)){visto.set(f,exporta(f));return}
  visto.set(f,'abierto');
  const salen=exporta(f);
  let s=readFileSync(f,'utf8');
  s=s.replace(/^import \{([^}]+)\} from '(\.[^']+)';$/gm,(_,ns,r)=>{
   const g=resolve(dirname(f),r);visita(g);
   for(const n of ns.split(',').map(x=>x.trim().split(' as ')[0]).filter(Boolean))if(!visto.get(g).includes(n))throw Error(`${r} no exporta ${n}, que usa ${f}`);
   return `const {${ns.replaceAll(' as ',':')}}=${ajenos.has(g)?'CURSO.':''}${nombre(g)};`;
  }).replace(/^export \{[^}]+\};$/gm,'').replace(/^export /gm,'');
  if(/^(?:import|export) /m.test(s))throw Error('Import que no entiendo en '+f);
  visto.set(f,salen);
  orden.push(`const ${nombre(f)}=(()=>{\n${s}\nreturn {${salen.join(',')}};\n})();`);
 }
 for(const e of entradas)visita(resolve(raiz,e));
 return {orden,visto};
}
const cierra=(cuerpo,archivo)=>{const js="'use strict';\n(()=>{\n"+cuerpo+'\n})();\n';new Script(js,{filename:archivo});return js};
export function motor(){
 const {orden}=une(COMUNES,new Set());
 return cierra(orden.join('\n')+`\nglobalThis.CURSO={${COMUNES.map(f=>nombre(resolve(raiz,f))).join(',')}};`,'motor.js');
}
const ajenos=new Set(COMUNES.map(f=>resolve(raiz,f)));
// Las figuras de un capítulo: todo lo que exporta su archivo de escenas.
export function capitulo(archivo){
 const f=resolve(raiz,archivo),{orden,visto}=une([archivo],ajenos);
 return cierra(orden.join('\n')+`\nCURSO.m_curso_js.enciende(${nombre(f)});`,archivo);
}
// Una página sin figuras propias: su módulo se encarga de encenderla.
export const pagina=archivo=>cierra(une([archivo],ajenos).orden.join('\n'),archivo);
