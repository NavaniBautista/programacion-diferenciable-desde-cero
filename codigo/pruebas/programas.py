"""Corre los programas del curso y compara su salida con la que promete la página.

    python3 codigo/pruebas/programas.py            compara
    python3 codigo/pruebas/programas.py --anotar   guarda la salida nueva
"""
import subprocess, sys
from pathlib import Path
CODIGO = Path(__file__).resolve().parents[1]
anota = '--anotar' in sys.argv; pide = [a for a in sys.argv[1:] if a[0] != '-']; mal = []
programas = [p for p in sorted((CODIGO / 'programas').glob('*.py')) if not pide or p.stem in pide]
for p in programas:
    r = subprocess.run([sys.executable, str(p)], capture_output=True, text=True, env={'PYTHONPATH': str(CODIGO), 'PATH': '/usr/bin:/bin', 'PYTHONIOENCODING': 'utf-8'})
    esperado = p.with_suffix('.txt')
    if r.returncode: mal.append(f'{p.name} falló\n{r.stderr}')
    elif anota: esperado.write_text(r.stdout, encoding='utf8')
    elif not esperado.exists() or esperado.read_text(encoding='utf8') != r.stdout: mal.append(f'{p.name} escribe otra cosa\n{r.stdout}')
if mal: print('\n'.join(mal)); sys.exit(1)
print(len(programas), 'programas', 'anotados.' if anota else 'con la salida esperada.')
