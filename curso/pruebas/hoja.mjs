// Una hoja de contacto con todos los pasos de las figuras de un capítulo, para revisarlas de un vistazo.
//   node curso/pruebas/hoja.mjs 02-derivar.js salida.html [figura,otra] [noche] [columnas]
import {writeFileSync} from 'node:fs';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {pintar} from '../componentes/dibujo.js';
const [archivo,salida,cuales='',modo='',columnas='']=process.argv.slice(2),css=pathToFileURL(fileURLToPath(new URL('../../docs/css/',import.meta.url))).href;
const m=await import('../componentes/escenas/'+archivo),noche=modo==='noche';pintar(noche);
let h='';const pide=cuales.split(',').filter(Boolean);
for(const [n,e] of Object.entries(m)){
 if(!e?.pasos||pide.length&&!pide.includes(n))continue;
 const cuadros=e.estados.map((S,i)=>['paso '+(i+1),S]).concat([['al explorar',{...e.base,...e.abierto}]]);
 h+=cuadros.map(([t,S])=>`<div><small>${n}, ${t}</small>${e.dibuja(S).map(s=>`<div class="tinta libre">${s}</div>`).join('')}${t==='al explorar'?`<p>${e.lee(S)}</p>`:''}</div>`).join('');
}
const N=Number(columnas)||3;
writeFileSync(salida,`<!doctype html><html${noche?' data-tema="noche"':''}><head><meta charset="utf-8"><link rel="stylesheet" href="${css}katex.min.css"><link rel="stylesheet" href="${css}curso.css"><style>body{display:grid;grid-template-columns:repeat(${N},1fr);gap:10px;padding:10px}body>div{border:1px solid #ccc8;background:var(--lamina);padding:4px}small{color:#888;font-size:13px}p{font-size:14px;margin:4px}svg{font-family:var(--sf);display:block;width:100%;height:auto}</style></head><body>${h}</body></html>`);
