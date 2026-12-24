// Texto sencillo a HTML. Las fórmulas usan la notación del libro de Blondel y Roulet.
import katex from './herramientas/katex.mjs';

export const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
// Las letras de color: \X azul (lo que avanza), \T naranja (tangentes), \Y rosa (lo que regresa), \R morado (lo lineal),
// \P dorado (parámetros), \S verde (meta), \Z cian (azar), \Q rojo (lo que falla).
const macros={
 '\\RR':'\\mathbb{R}','\\NN':'\\mathbb{N}','\\CC':'\\mathbb{C}','\\EE':'\\mathbb{E}','\\VV':'\\mathbb{V}','\\PP':'\\mathbb{P}',
 '\\d':'\\partial','\\dd':'\\mathrm{d}','\\grad':'\\nabla','\\hess':'\\nabla^2','\\ad':'^{*}','\\tp':'^{\\top}','\\inv':'^{-1}',
 '\\ip':'\\langle #1,#2\\rangle','\\nrm':'\\lVert #1\\rVert','\\abs':'\\lvert #1\\rvert','\\set':'\\{#1\\}',
 '\\argmax':'\\operatorname*{arg\\,max}','\\argmin':'\\operatorname*{arg\\,min}','\\minz':'\\operatorname*{min}','\\maxz':'\\operatorname*{max}',
 '\\sm':'\\operatorname{softmax}','\\sam':'\\operatorname{softargmax}','\\spm':'\\operatorname{sparsemax}','\\spam':'\\operatorname{sparseargmax}','\\LSE':'\\operatorname{logsumexp}','\\relu':'\\operatorname{ReLU}','\\softplus':'\\operatorname{softplus}','\\sparseplus':'\\operatorname{sparseplus}','\\logistic':'\\operatorname{logistic}','\\logit':'\\operatorname{logit}','\\step':'\\operatorname{step}','\\sign':'\\operatorname{signo}',
 '\\KL':'\\operatorname{KL}','\\prox':'\\operatorname{prox}','\\env':'\\operatorname{env}','\\proj':'\\operatorname{proj}','\\conv':'\\operatorname{conv}','\\dom':'\\operatorname{dom}','\\diag':'\\operatorname{diag}','\\tr':'\\operatorname{tr}','\\rank':'\\operatorname{rango}','\\vecz':'\\operatorname{vec}','\\padres':'\\operatorname{pa}','\\hijos':'\\operatorname{hi}','\\Var':'\\operatorname{Var}','\\ip2':'',
 '\\Bern':'\\mathrm{Bernoulli}','\\Cat':'\\mathrm{Categorica}','\\Normal':'\\mathrm{Normal}','\\Poisson':'\\mathrm{Poisson}','\\Gumbel':'\\mathrm{Gumbel}','\\Logis':'\\mathrm{Logistica}','\\Unif':'\\mathrm{Uniforme}',
 '\\splx':'\\triangle','\\one':'\\boldsymbol 1','\\zero':'\\boldsymbol 0','\\inter':'\\operatorname{relint}','\\eps':'\\varepsilon'};
delete macros['\\ip2'];
for(const T of 'XYRTSPZQN')macros['\\'+T]=`\\htmlClass{t${T}}{#1}`;
// Vectores en negrita cursiva: \w, \v, \u… Matrices: \A, \B, \H… Espacios en caligráfica: \cW, \cS…
for(const c of 'abceghklmnopqrstuvwxyz')macros['\\'+c]=`\\boldsymbol{${c}}`;
for(const c of 'ABCDEFGHIJKLMOUVW')macros['\\'+c]=`\\boldsymbol{${c}}`;
for(const c of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ')macros['\\c'+c]=`\\mathcal{${c}}`;
for(const g of ['theta','lambda','mu','pi','sigma','phi','alpha','beta','delta','gamma','xi','zeta','psi','nu','omega','varepsilon','epsilon'])macros['\\b'+g]=`\\boldsymbol{\\${g}}`;
macros['\\bSigma']='\\boldsymbol{\\Sigma}';macros['\\bLambda']='\\boldsymbol{\\Lambda}';
for(const c of 'XYSTPRZQN')macros['\\b'+c]=`\\boldsymbol{${c}}`;
export const mates=(t,displayMode=false)=>{
 // Un color sin llaves pinta solo lo que sigue y se pierde la letra: \\X\\w no es una matriz por un vector.
 const suelto=t.match(/\\[XYRTSPZQN](?![A-Za-z{])/);if(suelto)throw Error(`Color sin llaves en la fórmula «${t}». Para la letra en negrita usa \\b${suelto[0][1]}.`);
 if(/\\d(?:\^\{?t\}?|\s*[=,)\]]|$)/.test(t))throw Error(`\\d es la derivada parcial y aquí parece un vector: «${t}». Usa \\boldsymbol d.`);
 try{return katex.renderToString(t,{throwOnError:true,displayMode,macros:{...macros},trust:x=>x.command==='\\htmlClass',strict:k=>k==='htmlExtension'||k==='unicodeTextInMathMode'?'ignore':'error',output:'htmlAndMathml'})}
 catch(e){console.error('Revisa la fórmula:',t);throw e}
};
const llano=s=>esc(s).replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/\*([^*]+)\*/g,'<em>$1</em>')
 .replace(/\[([^\]]+)\]\((#[\w.-]+|\.\/[\w./#=-]+|[\w-]+\.html(?:#[\w-]+)?|https:\/\/[^)\s]+)\)/g,(_,t,u)=>`<a href="${u}"${/^https/.test(u)?' rel="noopener"':''}>${t}</a>`)
 .replace(/\{\{(\w+)\}\}/g,(_,T)=>`<i class="muestra" style="--c:var(--${T})"></i>`);
// Las fórmulas y el código se apartan mientras se da formato al texto, para que unas negritas puedan abarcarlos.
// Una fórmula que no se puede partir se queda en el mismo renglón que el signo que la acompaña.
const parte=/=|<|>|\+|-|\\(?:to|cong|le|ge|in|neq|approx|circ|times|colon|mid|cap|cup|subseteq|Rightarrow|mapsto|sim|propto|cdot|dots)(?![a-z])/;
export const fmt=s=>{
 const v=[],hueco=s.replace(/\$[^$]+\$|`[^`]+`/g,p=>'\u0001'+(v.push(p)-1)+'\u0002');
 const pone=i=>{const p=v[i];return p[0]==='$'?mates(p.slice(1,-1)):`<code>${esc(p.slice(1,-1))}</code>`};
 return llano(hueco).replace(/([(«¿¡]?)\u0001(\d+)\u0002([.,;:?!)»]*)/g,(_,a,i,b)=>(a||b)&&!parte.test(v[i])?`<span class="junto">${a}${pone(i)}${b}</span>`:a+pone(i)+b);
};
export const ecuacion=s=>`<div class="ecuacion"><div class="formula">${mates(s,true)}</div></div>`;

// El mismo texto sin fórmulas, para títulos de ventana, lectores de pantalla y la búsqueda.
export const plano=s=>s.replace(/\{\{\w+\}\}/g,'').replace(/\$([^$]+)\$/g,(_,m)=>m.replace(/\\[XYRTSPZQN](?![a-zA-Z])/g,'').replace(/\\(?:boldsymbol|mathcal|text|operatorname)\b/g,'').replace(/\\b?(theta|lambda|mu|pi|sigma|phi|alpha|beta|gamma|delta|varepsilon|eps)\b/g,(_,g)=>({theta:'θ',lambda:'λ',mu:'μ',pi:'π',sigma:'σ',phi:'ϕ',alpha:'α',beta:'β',gamma:'γ',delta:'δ',varepsilon:'ε',eps:'ε'})[g]).replace(/\\d(?![a-z])/g,'∂').replace(/\\grad/g,'∇').replace(/\\hess/g,'∇²').replace(/\\RR/g,'ℝ').replace(/\\c([A-Z])/g,'$1').replace(/\\([a-zA-Z])(?![a-zA-Z])/g,'$1').replace(/\\[a-zA-Z]+/g,' ').replace(/[{}\\]/g,'')).replace(/`([^`]+)`/g,'$1').replace(/\*+/g,'').replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replace(/\s+([,.;:?!)])/g,'$1').replace(/\s+/g,' ').trim();
