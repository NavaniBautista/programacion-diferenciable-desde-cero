// Colores para el código de Python.
const limpia=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const CLAVES='and as assert break class continue def del elif else except False finally for from global if import in is lambda None nonlocal not or pass raise return True try while with yield'.split(' ');
const PIEZA=new RegExp(`(#[^\\n]*)|("""[\\s\\S]*?"""|f?"(?:[^"\\\\\\n]|\\\\.)*"|f?'(?:[^'\\\\\\n]|\\\\.)*')|\\b(${CLAVES.join('|')})\\b|\\b(?<=def |class )(\\w+)|\\b(\\d[\\d_]*(?:\\.\\d+)?(?:e-?\\d+)?j?)\\b|\\b(print|range|len|zip|enumerate|sum|max|min|abs|float|int|str|list|tuple|dict|set|reversed|sorted|isinstance|callable|round|map|any|all)(?=\\()`,'g');
export function colorear(s){
 let r='',i=0;
 for(const m of s.matchAll(PIEZA)){
  r+=limpia(s.slice(i,m.index));i=m.index+m[0].length;
  const t=limpia(m[0]),c=m[1]?'i':m[2]?'s':m[3]?'em':m[4]?'b':m[5]?'u':'b';
  // Cada renglón de un texto largo cierra su etiqueta, para que los renglones se puedan separar.
  r+=t.split('\n').map(x=>`<${c}>${x}</${c}>`).join('\n');
 }
 return r+limpia(s.slice(i));
}
