import numpy as np
import deriva as d
from deriva import grad, primitiva

def resuelve(lam):
    """La única solución de w^5 + w^3 + w = lam, por bisección."""
    a, b = -10.0, 10.0
    for _ in range(60):
        m = (a + b) / 2
        if m**5 + m**3 + m < lam:
            a = m
        else:
            b = m
    return (a + b) / 2

def reglas(lam, w):
    # F(w, lam) = w^5 + w^3 + w - lam. Entonces dw = -d2F / d1F.
    #? La derivada de F respecto a w, con lam fija. => d1F = ...
    d1F = 5 * w**4 + 3 * w**2 + 1
    #/
    dw = 1 / d1F
    return [(lambda v: dw * v, lambda u: dw * u)]

# La biblioteca la usa como si fuera exp o sen.
solucion = primitiva(resuelve, reglas)

lam, h = 2.0, 1e-5
dw = grad(solucion)(lam)
num = (resuelve(lam + h) - resuelve(lam - h)) / (2 * h)
print(f"w = {solucion(lam):.6f}")
print(f"con el teorema: {dw:.6f}   numérica: {num:.6f}")

# Dentro de otro programa, y derivada dos veces.
f = lambda t: d.sen(solucion(t) * t)
num = (f(lam + h) - f(lam - h)) / (2 * h)
print(f"otra función:   {grad(f)(lam):.6f}  numérica: {num:.6f}")
print(f"segunda derivada: {grad(grad(solucion))(lam):.6f}")
