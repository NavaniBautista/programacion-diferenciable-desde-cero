# Cómo contribuir

Sirve cualquier mejora: una explicación más clara, un error de cálculo, una figura que no se entiende, una traducción mejor.

## Avisar de un error

Abre un [aviso](https://github.com/NavaniBautista/programacion-diferenciable-desde-cero/issues/new/choose) y di en qué lección está. Si es un programa, pega lo que escribiste y lo que respondió. Si es una fórmula o un número, di de dónde sale el que debería ir.

## Cambiar algo

1. Haz una copia del repositorio y una rama.
2. Cambia el texto en `curso/contenido`, la figura en `curso/componentes/escenas` o el programa en `codigo/programas`. La [guía de la página](curso/LEEME.md) explica los formatos.
3. Si cambiaste lo que dice la voz, vuelve a grabar esos pasos con `python3 curso/herramientas/narrar.py`. Si no puedes, dilo en la propuesta y se graba aquí.
4. Corre `npm run construir` para actualizar `docs/`, y `npm test`.
5. Manda la propuesta. Explica qué cambió y por qué.

La carpeta `docs/` se confirma junto con el cambio. Así la página publicada siempre corresponde al código.

## Cómo escribimos

* Español de México, en frases cortas. Primero la idea y después su nombre.
* Un término técnico se explica la primera vez. El [glosario](curso/contenido/glosario.tsv) dice cómo se llama cada cosa y por qué.
* Toda afirmación lleva sus hipótesis. Si algo solo vale cerca del mínimo, o casi siempre, se dice.
* Los números del texto salen de un programa o de una cuenta que se pueda repetir.
* La notación es la del libro. Nada se copia de él: las explicaciones, los ejemplos y las figuras son propios.
