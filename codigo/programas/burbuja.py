import numpy as np
from deriva import grad, logistica, junta

def ordena(v, sigma=None):
    x = [v[i] for i in range(len(v))]
    for i in range(len(x) - 1):
        for j in range(len(x) - 1 - i):
            d = x[j] - x[j + 1]
            # ¿Hay que intercambiarlos? 1 es sí y 0 es no.
            if sigma is None:
                p = 1.0 if d >= 0 else 0.0
            else:
                p = logistica(d / sigma)
            #? Los dos lugares nuevos: el intercambio pesa p, y dejarlos igual pesa 1 - p. => a, b = ..., ...
            a, b = x[j] - p * d, x[j + 1] + p * d
            #/
            x[j], x[j + 1] = a, b
    return junta(x)

v = np.array([4.0, 1.4, 3.2, .6, 2.2])
print("duro: ", ordena(v))
for s in (.1, .5, 1.0):
    print(f"sigma {s}:", np.round(ordena(v, s), 2))

# ¿De quién depende el valor de en medio?
g = grad(lambda v: ordena(v)[2])(v)
print("derivada del tercero, duro: ", g)
g = grad(lambda v: ordena(v, .5)[2])(v)
print("derivada del tercero, suave:", np.round(g, 2))
print("sus entradas suman", round(g.sum(), 6))
