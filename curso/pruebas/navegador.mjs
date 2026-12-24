// Corre cada programa con el mismo Python que usa la página (Pyodide) y compara la salida. También revisa que el
// código inicial, con el hueco sin llenar, no dé por accidente la respuesta correcta.
//   node curso/pruebas/navegador.mjs [programa]
import {readFileSync,readdirSync} from 'node:fs';
import {fileURLToPath,pathToFileURL} from 'node:url';
process.chdir(fileURLToPath(new URL('../../',import.meta.url)));
const {loadPyodide}=await import(pathToFileURL('docs/python/pyodide.mjs').href);
let salida='';const py=await loadPyodide({indexURL:fileURLToPath(new URL('../../docs/python/',import.meta.url)),stdout:t=>{salida+=t+'\n'},stderr(){}});
const rueda=readdirSync('docs/python').find(f=>f.endsWith('.whl'));
await py.loadPackage(fileURLToPath(new URL('../../docs/python/'+rueda,import.meta.url)),{messageCallback(){}});
py.FS.writeFile('/home/pyodide/deriva.py',readFileSync('codigo/deriva.py'));
const mal=[],lista=readdirSync('codigo/programas').filter(f=>f.endsWith('.py')&&(!process.argv[2]||f===process.argv[2]+'.py'));let lento=['',0];
const corre=c=>{salida='';const d=py.toPy({__name__:'__main__'}),t=performance.now();try{py.runPython(c,{globals:d});return [salida,performance.now()-t]}catch(e){return ['ERROR '+String(e).trim().split('\n').at(-1),0]}finally{d.destroy()}};
for(const f of lista){
 const t=readFileSync('codigo/programas/'+f,'utf8'),esperado=readFileSync('codigo/programas/'+f.replace('.py','.txt'),'utf8'),[s,ms]=corre(t);
 if(ms>lento[1])lento=[f,ms];
 if(s.trim()!==esperado.trim())mal.push(f+' da otra salida en el navegador:\n'+s);
 const hueco=t.replace(/^(\s*)#\? .+? => (.+)\n[\s\S]*?^\s*#\/$/gm,(_,a,b)=>b.split(' // ').map(x=>a+x).join('\n'));
 if(hueco!==t&&corre(hueco)[0].trim()===esperado.trim())mal.push(f+': el código con hueco ya da la respuesta');
}
if(mal.length){console.error(mal.join('\n'));process.exit(1)}
console.log(`${lista.length} programas en Pyodide ${py.version}. El más lento, ${lento[0]}, tarda ${(lento[1]/1000).toFixed(1)} s.`);
