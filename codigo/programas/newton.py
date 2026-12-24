import numpy as np
from deriva import grad, hvp, softplus, promedio, suma
azar = np.random.default_rng(3)

# 300 ejemplos de dos clases y 20 parámetros de escalas distintas.
N, P = 300, 20
escala = np.geomspace(1, 10, P)
X = azar.normal(size=(N, P)) * escala
verdad = azar.normal(size=P) / escala
y = (X @ verdad + azar.logistic(size=N) > 0).astype(float)

def L(w):
    s = X @ w
    return promedio(softplus(s) - y * s) + .5e-3 * suma(w * w)

def resuelve(H, b):
    """Gradiente conjugado, del capítulo 9. H es una función."""
    x, r = np.zeros(P), b.copy()
    d, rr = r.copy(), r @ r
    for _ in range(3 * P):
        Hd = H(d)
        a = rr / (d @ Hd)
        x, r = x + a * d, r - a * Hd
        antes, rr = rr, r @ r
        if rr < 1e-28 * (b @ b):
            break
        d = r + rr / antes * d
    return x

tam = np.linalg.norm
w = np.zeros(P)
for t in range(8):
    g = grad(L)(w)
    print(f"salto {t}         gradiente {tam(g):.0e}")
    #? La dirección d resuelve H d = g. El producto de la hessiana por v es hvp(L, w, v). => d = resuelve(lambda v: ..., g)
    d = resuelve(lambda v: hvp(L, w, v), g)
    #/
    w = w - d

v, beta = np.zeros(P), np.linalg.norm(X, 2)**2 / N / 4 + 1e-3
for t in range(2001):
    g = grad(L)(v)
    if t in (10, 100, 1000, 2000):
        print(f"descenso {t:4}   gradiente {tam(g):.0e}")
    v = v - g / beta
