# La página del curso

El texto está en `contenido/`, las figuras en `componentes/escenas/`, los programas en `../codigo/programas/`, y `generar.mjs` arma con todo eso la carpeta `docs/`. Solo hace falta Node 22. No hay paquetes que instalar.

```sh
npm run construir     # arma docs/
npm run comprobar     # dice si docs/ corresponde al código
npm run ver           # la abre en http://127.0.0.1:8000/
npm test              # figuras, retos, programas y biblioteca (necesita Python con NumPy)
npm run publicar      # sube main, y docs/ a la rama gh-pages
```

`npm run borrador` construye aunque falten lecciones, enlaces o grabaciones, útil mientras se escribe.

## Escribir una lección

Cada capítulo es un archivo `.curso` de texto sencillo. Lo primero del renglón dice qué es. Lo demás es un párrafo. Los campos se separan con una barra entre espacios.

| Renglón | Qué hace |
| --- | --- |
| `=== Título \| texto` | Abre una parte del curso |
| `# archivo \| número \| título \| corto \| letra \| resumen` | Abre un capítulo, que será una página. La letra (P, X, T, Y, R, S, Z, Q o N) le da su color |
| `## id \| título \| corto \| secciones \| requisitos` | Abre una lección. Las secciones son las del libro, y los requisitos son los `id` de las lecciones que conviene haber visto. Con ellos se dibuja el mapa |
| `### título` | Un subtítulo |
| `~ texto` | Entrada del capítulo |
| `* texto` | Lista |
| `% figura \| nombre \| pie \| pregunta` | Una figura. Le siguen cinco renglones `- título \| texto \| voz` y un `+ reto \| qué se logra` |
| `$ programa \| título \| consigna` | Un programa de `codigo/programas` para completar |
| `? pregunta \| a \| b \| c \| correcta \| solución \| pista` | Un ejercicio. La correcta es 0, 1 o 2 |
| `?? pregunta \| respuesta` | Una pregunta para pensar, con la respuesta doblada |
| `= fórmula` | Una ecuación centrada |
| `@ Título. \| texto` … `@/` | Una definición o un teorema |
| `> título` … `>/` | Una demostración que se despliega. Cada paso empieza con `+ ` |
| `! título \| texto`, `!! título \| texto` | Una caja y una advertencia |
| `: título \| texto` | Una nota al margen |
| `\| a \| b \|` | Una tabla. El primer renglón es el encabezado |
| `& nombre \| fórmula \| nota` | Un renglón de la hoja con la que cierra el capítulo |

Dentro del texto sirven `**negritas**`, `*cursivas*`, `` `código` ``, `$fórmulas$` y `[enlaces](https://…)`. Un enlace como `[8.2](#modo-atras)` lleva a esa lección, y el generador se detiene si el número ya no le corresponde.

En las fórmulas, `\w` es una letra en negritas, `\X{…}` pinta de azul lo que va hacia adelante, `\Y{…}` de rosa lo que regresa, y así con cada color. La lista completa está al principio de `marcado.mjs`.

## Escribir un programa

Es un archivo de Python que corre solo, de no más de 66 letras por renglón. Lo que se le pide a quien lee va marcado así:

```python
#? Resta la tangente. => return f(u) - f(v) - ... @ (u - v)
return f(u) - f(v) - grad(f)(v) @ (u - v)
#/
```

En la página, el renglón de en medio se cambia por lo que sigue a `=>`. La salida esperada se anota con `python3 codigo/pruebas/programas.py --anotar nombre`, y `node curso/pruebas/navegador.mjs nombre` comprueba que en el navegador salga la misma.

## Escribir lo que dice la voz

El tercer campo de cada paso es para oírse, no para leerse.

* **Solo palabras.** Nada de cifras, símbolos ni fórmulas.
* **Frases cortas y completas.** Terminan en punto, signo de interrogación o de admiración.
* **Lo que se está viendo.** Primero dónde mirar, luego qué pasa y al final qué se concluye.

Después se graba. `narrar.py` solo vuelve a grabar los pasos cuyo texto cambió.

```sh
pip install sherpa-onnx numpy
python3 curso/herramientas/narrar.py
```

La primera vez descarga los modelos, unos 700 MB. Las grabaciones quedan en `docs/voz`, con su duración y la huella de su texto en `indice.json`. La figura estira cada movimiento para que dure lo que dura su frase.

## Hacer una figura

Una escena es una función del estado que devuelve SVG. No recuerda nada del cuadro anterior, así que cualquier instante se puede dibujar, filmar o probar por separado. Se exporta con el nombre que usa el renglón `%`, y la página la encuentra sola.

```js
export const ejemplo = escena({
  tam: [720, 390],
  controles: [barra('g', 'Paso γ', .05, 2, .05, 'P'), elige('k', 'Método', ['Uno', 'Otro'], 'Y')],
  sueltos: ['w'],                                  // lo que se mueve arrastrando
  asas: [{ nombre: 'Inicio', mueve: 'w', donde: ({ w }) => [x, y], suelta: ([x, y]) => ({ w: [a, b] }) }],
  inicio: { g: .4, k: [1, 0], w: [0, 0], t: 0 },   // el estado antes del primer paso
  libre: { t: 1 },                                 // cómo se ve lo que no tiene control al explorar
  ajuste: { g: .4 },                               // con qué valores empieza la exploración
  pasos: [{ ms: 1500, a: { t: 1 } }, { ms: 2000, a: { k: () => [0, 1], t: u => 2 * u } }],
  dibuja({ g, k, w, t }) { return [lamina(cuerpo, 720, 390, 'qué se ve')] },
  lee({ g }) { return `Con paso ${g}…` },
  meta: ({ g }) => g > 1,                          // cuándo está resuelto el reto
  solucion: { w: [1, 2] }                          // hace falta si se resuelve arrastrando
})
```

`componentes/dibujo.js` trae cables, cajas, fichas, flechas, texto y fórmulas. `componentes/planos.js` trae ejes, curvas, terrenos con curvas de nivel, matrices y gráficas.

* **El primer paso se mueve enseguida.** En reposo se ve su primer cuadro. Al pulsar ▶, todo sale de lo que ya está en pantalla.
* **El tiempo no retrocede.** Si un paso empieza en otro momento, su valor se escribe como función de `u`, que va de 0 a 1. El reproductor disuelve un dibujo en el otro.
* **Una opción cambia poco a poco.** `[1, 0]` pasa a `[0, 1]`, y sus pesos sirven para mezclar.
* **El color dice el papel.** X azul es lo que avanza, T naranja las tangentes, Y rosa las cotangentes, R morado lo lineal y la curvatura, P dorado los parámetros, S verde la meta y los datos, Z cian el azar y Q rojo lo que falla.

Al terminar conviene correr esto, con el número del capítulo y el nombre de su página:

```sh
node curso/pruebas/escenas.mjs 08                    # errores, pasos y retos
node curso/pruebas/hoja.mjs 08-automatica.js h.html  # todos los pasos en una hoja
python3 curso/herramientas/letreros.py automatica    # letreros que se tapan o se salen
python3 curso/pruebas/pagina.py automatica           # la página completa, como la usaría una persona
```
