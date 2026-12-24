import numpy as np
azar = np.random.default_rng(0)

def problema(P):
    """Una parábola con curvaturas entre 1 y 10."""
    h = np.linspace(1, 10, P)
    def L(w):
        return .5 * h @ (w * w)
    return L, (lambda w: h * w), azar.normal(size=P) / np.sqrt(P)

def con_gradiente(P):
    L, g, w = problema(P)
    meta, costo = L(w) * 1e-4, 0
    while L(w) > meta:
        w = w - .1 * g(w)
        costo += 4        # un gradiente cuesta unas 4 corridas
    return costo

def solo_valores(P):
    L, _, w = problema(P)
    meta, costo, s = L(w) * 1e-4, 0, 1e-6
    while L(w) > meta:
        z = azar.normal(size=P)
        #? Qué tanto cambia L en la dirección z, con una resta. => cambio = (L(w + s * z) - ...) / s
        cambio = (L(w + s * z) - L(w)) / s
        #/
        w = w - .1 / (P + 2) * cambio * z
        costo += 2
    return costo

print("parámetros   con gradiente   solo valores")
for P in (10, 100, 1000):
    a, b = con_gradiente(P), solo_valores(P)
    print(f"{P:10}   {a:13}   {b:12}")
