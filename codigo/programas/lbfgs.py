import numpy as np
from deriva import valor_y_grad, suma

def L(w):
    """La energía de una cuerda de 30 puntos entre dos clavos."""
    d = w[1:] - w[:-1]
    clavos = w[0]**2 + w[-1]**2
    return suma(d**2 / 2 + d**4 / 4) + clavos / 2 + .05 * suma(w)

def multiplica(g, pares):
    """Lo aprendido, por g. Va y regresa sin formar la matriz."""
    q, a = g.copy(), []
    for s, y in reversed(pares):
        a.append(s @ q / (s @ y))
        q = q - a[-1] * y
    s, y = pares[-1]
    q = q * (s @ y) / (y @ y)
    for s, y in pares:
        q = q + (a.pop() - y @ q / (s @ y)) * s
    return q

def baja(memoria, w=np.zeros(30), usos=1):
    (f, g), pares = valor_y_grad(L)(w), []
    while np.abs(g).max() > 1e-4:
        d = multiplica(g, pares) if pares else g
        paso = 1.0
        while True:                  # acorta hasta que sí baje
            z = w - paso * d
            F, G = valor_y_grad(L)(z)
            usos += 1
            if F <= f - 1e-4 * paso * (g @ d):
                break
            paso /= 2
        #? El par nuevo: cuánto se movió y cuánto cambió el gradiente. => s, y = ..., ...
        s, y = z - w, G - g
        #/
        pares = (pares + [(s, y)])[-memoria:]
        w, f, g = z, F, G
    return w, usos, pares

print("gradientes que hacen falta")
for m in (1, 3, 10, 30):
    w, usos, pares = baja(m)
    print(f"  con {m:2} pares guardados: {usos}")
s, y = pares[-1]
print("cumple la secante:", np.allclose(multiplica(y, pares), s))

v, t = np.zeros(30), 0
while True:
    g, t = valor_y_grad(L)(v)[1], t + 1
    if np.abs(g).max() <= 1e-4:
        break
    v = v - .2 * g
print("  con descenso normal:", t)
print("la cuerda cuelga", round(-w.min(), 2),
      "y", round(-v.min(), 2))
