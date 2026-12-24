# Licencias de terceros

Esto es lo que el repositorio incluye y no fue escrito para el curso.

| Qué | Dónde está | De quién es | Licencia |
| --- | --- | --- | --- |
| KaTeX | `docs/css/katex.min.css`, `docs/css/fonts/KaTeX_*`, `curso/herramientas/katex.mjs` | Khan Academy y colaboradores | [MIT](docs/css/LICENCIA-KATEX.txt) |
| Latin Modern | `docs/css/fonts/lmroman*` | GUST | [GUST Font License](docs/css/GUST-FONT-LICENSE.TXT) |
| Figtree | `docs/css/fonts/figtree.woff2` | The Figtree Project Authors | [SIL OFL 1.1](docs/css/OFL-Figtree.txt) |
| JetBrains Mono | `docs/css/fonts/jetbrains-mono-*` | The JetBrains Mono Project Authors | [SIL OFL 1.1](docs/css/OFL-JetBrains-Mono.txt) |
| Pyodide 314.0.8 | `docs/python/pyodide*` | The Pyodide Contributors | [MPL 2.0](docs/python/LICENCIA-Pyodide.txt). Está sin cambios. Su código está en [github.com/pyodide/pyodide](https://github.com/pyodide/pyodide) |
| CPython, compilado dentro de Pyodide, y su biblioteca | `docs/python/pyodide.asm.wasm`, `docs/python/python_stdlib.zip` | Python Software Foundation | [PSF License](docs/python/LICENCIA-Python.txt) |
| NumPy 2.6.0rc1 | `docs/python/numpy-*.whl` | NumPy Developers | BSD de 3 cláusulas. El texto viaja dentro del archivo, en `numpy-2.6.0rc1.dist-info/licenses` |

`docs/python/deriva.py` y `docs/python/obrero.mjs` sí son de este curso.

## Con qué se grabó la voz

Las grabaciones de `docs/voz` se generaron para este curso con modelos que no están en el repositorio. `curso/herramientas/narrar.py` los descarga si hacen falta.

| Qué | De quién es | Licencia |
| --- | --- | --- |
| [Supertonic 3](https://github.com/supertone-inc/supertonic), la voz | Supertone Inc. | Pesos con BigScience Open RAIL-M y código con MIT. Pide decir que la voz es generada por una máquina, y la página lo dice |
| [Parakeet TDT 0.6B v3](https://huggingface.co/nvidia/parakeet-tdt-0.6b-v3), el que transcribe para revisar | NVIDIA | CC BY 4.0 |
| [sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx), que hace funcionar los dos | k2-fsa | Apache 2.0 |

## Trabajo en el que se basa

Nada de lo siguiente está copiado aquí. Se tomaron ideas o palabras, y se cita la fuente en cada lugar.

| Obra | Qué se tomó |
| --- | --- |
| [*The Elements of Differentiable Programming*](https://arxiv.org/abs/2403.14606), de Mathieu Blondel y Vincent Roulet (arXiv 2403.14606, versión 4) | El orden de los temas y la notación. Cada lección enlaza las secciones que le corresponden |
| 17 tesis, notas y temarios de la UNAM, la UAM, el CIMAT, el INAOE, el ITAM, el IPN y la BUAP, enlistados en el [glosario](https://navanibautista.github.io/programacion-diferenciable-desde-cero/glosario.html#fuentes) | La terminología en español |

El motor de la página es el mismo de [Categorías desde cero](https://github.com/NavaniBautista/categorias-desde-cero), también de NeoCats.

Si encuentras algo mal atribuido, [abre un aviso](https://github.com/NavaniBautista/programacion-diferenciable-desde-cero/issues) y se corrige.
