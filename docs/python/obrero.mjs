// Carga Python y NumPy una sola vez y corre los programas que le manda la página. Todo sale de esta misma carpeta.
import {loadPyodide} from './pyodide.mjs';
const NUMPY='numpy-2.6.0rc1-cp314-cp314-pyemscripten_2026_0_wasm32.whl',aqui=new URL('./',import.meta.url).href;
let py=null;
const PREPARA=`
import sys, time, traceback, ast
def _corre(programa, expresion):
    espacio = {'__name__': '__main__'}
    t = time.perf_counter()
    try:
        exec(compile(programa, 'programa.py', 'exec'), espacio)
        valor = None
        if expresion is not None:
            try: valor = repr(eval(compile(expresion, 'consulta', 'eval'), espacio))
            except SyntaxError:
                exec(compile(expresion, 'consulta', 'exec'), espacio); valor = ''
        return ['bien', valor, '', 0, (time.perf_counter() - t) * 1000]
    except BaseException as e:
        linea = 0
        if isinstance(e, SyntaxError) and e.filename == 'programa.py': linea = e.lineno or 0
        else:
            for f in traceback.extract_tb(e.__traceback__):
                if f.filename == 'programa.py': linea = f.lineno
        return ['mal', None, ''.join(traceback.format_exception_only(type(e), e)), linea, 0]
`;
try{
 postMessage({paso:'Descargando Python. Solo pasa la primera vez…'});
 py=await loadPyodide({indexURL:aqui,stdout:t=>postMessage({texto:t+'\n'}),stderr:()=>{}});
 postMessage({paso:'Descargando NumPy…'});
 await py.loadPackage(aqui+NUMPY,{messageCallback(){},errorCallback(){}});
 const deriva=await(await fetch(aqui+'deriva.py')).text();
 py.FS.writeFile('/home/pyodide/deriva.py',deriva);
 py.runPython(PREPARA);py.runPython('import numpy');
 postMessage({listo:true});
}catch(e){postMessage({falla:String(e)})}
onmessage=({data})=>{
 postMessage({paso:'Corriendo…'});
 const f=py.globals.get('_corre'),r=f(data.programa,data.expresion??undefined),[fin,valor,error,linea,ms]=r.toJs();
 f.destroy();r.destroy();postMessage({fin,valor,error,linea,ms});
};
