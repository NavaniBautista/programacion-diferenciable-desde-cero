// Construye el sitio en docs/.
//   npm run construir   escribe docs/
//   npm run comprobar   confirma que docs/ corresponde al contenido, sin dejar cambios
import {readFileSync,writeFileSync,existsSync,readdirSync,copyFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const hechos=()=>[...readdirSync('docs').filter(f=>f.endsWith('.html')).map(f=>'docs/'+f),...readdirSync('docs/js').map(f=>'docs/js/'+f),'docs/python/deriva.py'].filter(f=>existsSync(f));
const comprobar=process.argv.includes('--comprobar'),antes=new Map(hechos().map(f=>[f,readFileSync(f)]));
execFileSync(process.execPath,['curso/generar.mjs',...process.argv.filter(a=>a==='--borrador')],{stdio:'inherit'});
// La biblioteca de derivadas del curso viaja junto al intérprete, para que los programas de la página la puedan importar.
copyFileSync('codigo/deriva.py','docs/python/deriva.py');
if(comprobar){
 const mal=[...new Set([...hechos(),...antes.keys()])].filter(f=>!existsSync(f)||!antes.get(f)?.equals(readFileSync(f)));
 for(const f of mal)if(antes.get(f))writeFileSync(f,antes.get(f));
 if(mal.length){console.error('docs/ no está al día. Difiere '+mal.join(', ')+'. Ejecuta npm run construir.');process.exit(1)}
 console.log('docs/ corresponde al contenido actual.');
}
