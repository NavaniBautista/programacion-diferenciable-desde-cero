import numpy as np
azar = np.random.default_rng(0)

# 60 ejemplos de dos clases, con 5000 características cada uno.
N, P, lam = 60, 5000, 200.0
clase = azar.choice([-1.0, 1.0], size=N)
X = azar.normal(size=(N, P))
X[:, :40] += .8 * clase[:, None]

def primal(w):
    """Bisagra más norma al cuadrado. Son 5000 incógnitas."""
    bisagra = np.maximum(0, 1 - clase * (X @ w)).sum()
    return bisagra + lam / 2 * w @ w

def dual(a, w):
    """Solo 60 incógnitas, cada una entre 0 y 1."""
    return a.sum() - lam / 2 * w @ w

a, w = np.zeros(N), np.zeros(P)
largo = (X * X).sum(1)
print("vuelta      dual    primal      hueco")
for vuelta in range(11):
    if vuelta in (0, 1, 2, 4, 7, 10):
        arriba, abajo = primal(w), dual(a, w)
        print(f"{vuelta:6}  {abajo:8.4f}  {arriba:8.4f}",
              f"  {arriba - abajo:8.1e}")
    for i in azar.permutation(N):
        falta = 1 - clase[i] * (X[i] @ w)
        nueva = np.clip(a[i] + lam * falta / largo[i], 0, 1)
        #? El punto primal es w = suma de a[i] * clase[i] * X[i] / lam. Corrige solo lo que cambió. => w += (nueva - a[i]) * ... / lam
        w += (nueva - a[i]) * clase[i] * X[i] / lam
        #/
        a[i] = nueva

Y = azar.choice([-1.0, 1.0], size=500)
Z = azar.normal(size=(500, P))
Z[:, :40] += .8 * Y[:, None]
print(f"aciertos con 500 nuevos: {((Z @ w) * Y > 0).mean():.0%}")
