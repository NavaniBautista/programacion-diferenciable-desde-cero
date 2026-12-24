<p align="center">
  <a href="https://navanibautista.github.io/programacion-diferenciable-desde-cero/"><img src="imagenes/portada.webp" width="100%" alt="Un mapa de relieve con cerros y lagos. Varias canicas bajan por donde el terreno baja más rápido."></a>
</p>

# Programación diferenciable desde cero

**[Abrir el curso](https://navanibautista.github.io/programacion-diferenciable-desde-cero/)** &nbsp;·&nbsp; [Mapa y rutas](https://navanibautista.github.io/programacion-diferenciable-desde-cero/#mapa) &nbsp;·&nbsp; [Glosario](https://navanibautista.github.io/programacion-diferenciable-desde-cero/glosario.html) &nbsp;·&nbsp; [Erratas del libro](https://navanibautista.github.io/programacion-diferenciable-desde-cero/glosario.html#erratas)

Un curso animado y riguroso de programación diferenciable, en español de México. Empieza con un programa que tiene tres perillas. Termina con redes que atienden, ecuaciones diferenciales, programas que deciden al azar y los métodos con los que todo eso se entrena.

Sigue los temas y la notación de [*The Elements of Differentiable Programming*](https://arxiv.org/abs/2403.14606), de Mathieu Blondel y Vincent Roulet. Las explicaciones, las figuras, los programas y los ejercicios son propios.

<table>
  <tr>
    <td width="50%"><a href="https://navanibautista.github.io/programacion-diferenciable-desde-cero/derivar.html#gradiente"><picture><source media="(prefers-color-scheme: dark)" srcset="imagenes/laderas-noche.gif"><img src="imagenes/laderas-dia.gif" alt="Lección 2.3. Una flecha gira sobre un mapa de curvas de nivel. La pendiente en cada dirección dibuja un coseno, y la mayor está en la dirección del gradiente."></picture></a></td>
    <td width="50%"><a href="https://navanibautista.github.io/programacion-diferenciable-desde-cero/automatica.html#modo-atras"><picture><source media="(prefers-color-scheme: dark)" srcset="imagenes/regreso-noche.gif"><img src="imagenes/regreso-dia.gif" alt="Lección 8.2. A la ida, cada operación guarda el valor que recibió. Al regreso, cada una lo usa para multiplicar la derivada."></picture></a></td>
  </tr>
  <tr>
    <td><a href="https://navanibautista.github.io/programacion-diferenciable-desde-cero/integrales.html#empujar"><picture><source media="(prefers-color-scheme: dark)" srcset="imagenes/deforma-noche.gif"><img src="imagenes/deforma-dia.gif" alt="Lección 12.4. Una nube de puntos al azar se deforma en dos capas. Donde el espacio se aprieta, la densidad sube."></picture></a></td>
    <td><a href="https://navanibautista.github.io/programacion-diferenciable-desde-cero/primer-orden.html#impulso"><picture><source media="(prefers-color-scheme: dark)" srcset="imagenes/inercia-noche.gif"><img src="imagenes/inercia-dia.gif" alt="Lección 16.2. Una bola baja por un valle alargado con distintas cantidades de inercia. Con la justa llega mucho antes."></picture></a></td>
  </tr>
</table>

## Qué hay en el curso

Son 97 lecciones en 18 capítulos. Cada lección trae

* una figura que se explica en cinco pasos, con voz, y que se puede tocar,
* un reto que se comprueba solo,
* la definición completa, y la demostración cuando hace falta. Son 92, dobladas para que no estorben,
* un ejercicio con pista y solución,
* las palabras nuevas en inglés y en español.

Las explicaciones con voz suman una hora. Hay también 38 programas en Python que corren dentro de la página, sin instalar nada. En cada uno falta un renglón, que es el que importa.

Cada sección del libro tiene su lección, y arriba de cada lección hay un enlace a la página exacta del libro. Solo quedan fuera la introducción editorial y los resúmenes.

| Parte | Capítulos | De qué trata |
| --- | --- | --- |
| Los cimientos | 1 a 3 | La derivada como transformación lineal, JVP y VJP, Taylor, subgradientes, verosimilitud y familias exponenciales |
| Programas que se pueden derivar | 4 a 6 | Redes, atención y transformers, comparaciones y ciclos suaves, listas y diccionarios |
| Derivar a través de los programas | 7 a 12 | Diferencias finitas, modo hacia adelante y hacia atrás, segundas derivadas, inferencia, funciones implícitas, integrales, flujos y ecuaciones diferenciales |
| Suavizar programas | 13 y 14 | Envolvente de Moreau, conjugadas, softmax y sparsemax, convolución, Gumbel |
| Optimizar programas | 15 a 18 | Garantías, descenso, inercia, Adam, gradiente proximal, Newton, gradiente natural, BFGS y dualidad |

## Una biblioteca que se puede leer completa

[`codigo/deriva.py`](codigo/deriva.py) hace diferenciación automática en menos de 200 renglones, solo con NumPy. Tiene modo hacia adelante y hacia atrás, y se puede derivar lo derivado. El capítulo 8 la explica y los demás la usan.

```python
from deriva import grad, hvp, jvp, softplus, promedio

perdida = lambda w: promedio(softplus(X @ w) - y * (X @ w))

grad(perdida)(w)        # hacia atrás
jvp(perdida, w, v)      # hacia adelante
hvp(perdida, w, v)      # hacia adelante sobre hacia atrás
```

## Correrlo en tu computadora

Hace falta [Node](https://nodejs.org) 22 o más nuevo. No hay paquetes que instalar.

```sh
git clone https://github.com/NavaniBautista/programacion-diferenciable-desde-cero
cd programacion-diferenciable-desde-cero
npm run ver           # abre la página en http://127.0.0.1:8000/
npm run construir     # vuelve a armarla después de cambiar algo
npm test              # figuras, retos, programas y biblioteca. Necesita Python y NumPy
```

Los programas también corren solos, desde la carpeta principal:

```sh
PYTHONPATH=codigo python3 codigo/programas/atencion.py
```

| Carpeta | Contenido |
| --- | --- |
| [`curso/contenido`](curso/contenido) | El texto de las lecciones, el glosario, las fuentes y las erratas |
| [`curso/componentes`](curso/componentes) | Las figuras y el comportamiento de la página |
| [`codigo`](codigo) | La biblioteca de derivadas y los 38 programas, cada uno con la salida que debe dar |
| [`docs`](docs) | La página ya construida |
| [`imagenes`](imagenes) | Las animaciones de este archivo |

La [guía de la página](curso/LEEME.md) explica cómo escribir una lección y cómo hacer una figura. Para corregir algo, lee [cómo contribuir](CONTRIBUIR.md). Lo que ha cambiado está en [CAMBIOS.md](CAMBIOS.md).

## Cómo se comprueba

* **Las figuras.** Se dibujan más de diez mil cuadros en busca de errores y se encuentra una solución para cada uno de los 97 retos.
* **Los programas.** Cada uno da la misma salida en CPython y en el Python que lleva la página. La biblioteca se compara con diferencias finitas y con el paso complejo.
* **La página.** `pagina.py` la usa como una persona: avanza todas las figuras, contesta los ejercicios, completa los programas y revisa las fórmulas en una computadora y en un teléfono.
* **Los letreros.** `letreros.py` recorre cada figura y avisa si un letrero tapa a otro.
* **La voz.** `narrar.py` transcribe cada grabación y la compara con el guion. La página no se arma si a un paso le falta su voz.

Al rehacer las cuentas del libro aparecieron algunas erratas en su versión 4. Están en una [lista](https://navanibautista.github.io/programacion-diferenciable-desde-cero/glosario.html#erratas) con la página, lo que dice y lo que debería decir.

## Citar

GitHub arma la cita con el botón **Cite this repository**, a partir de [CITATION.cff](CITATION.cff). Si usas la notación o el orden de los temas, cita también el libro de Blondel y Roulet.

## Créditos

El curso es de **NeoCats**. Los programas corren con [Pyodide](https://pyodide.org) y [NumPy](https://numpy.org), las fórmulas se componen con [KaTeX](https://katex.org), las letras son Latin Modern, Figtree y JetBrains Mono, y la voz se generó con [Supertonic 3](https://github.com/supertone-inc/supertonic). Sus licencias están en [LICENCIAS-DE-TERCEROS.md](LICENCIAS-DE-TERCEROS.md).

De la misma casa: [Categorías desde cero](https://github.com/NavaniBautista/categorias-desde-cero), [Juegos abiertos desde cero](https://github.com/NavaniBautista/juegos-abiertos-desde-cero) y [Topología de la información](https://github.com/NavaniBautista/Topologia-de-la-informacion).
