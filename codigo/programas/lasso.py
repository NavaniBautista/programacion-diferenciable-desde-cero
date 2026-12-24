import numpy as np
azar = np.random.default_rng(4)

# 60 datos y 200 parámetros. En realidad solo importan cuatro.
N, P = 60, 200
X = azar.normal(size=(N, P))
verdad = np.zeros(P)
verdad[[12, 57, 101, 160]] = [3, -2, 1.5, 2.5]
y = X @ verdad + .3 * azar.normal(size=N)

def encoge(w, t):
    """Cada número se acerca t al cero. Si no alcanza, vale 0."""
    #? El tamaño menos t, o cero si queda negativo, con el signo de antes. => return np.sign(w) * np.maximum(..., 0)
    return np.sign(w) * np.maximum(np.abs(w) - t, 0)
    #/

paso = 1 / np.linalg.norm(X, 2)**2

def lasso(lam, vueltas=3000):
    w = np.zeros(P)
    for _ in range(vueltas):
        g = X.T @ (X @ w - y)
        w = encoge(w - paso * g, paso * lam)
    return w

print("fuerza   distintos de 0   distancia a la verdad")
for lam in (100, 30, 10, 3, 1):
    w = lasso(lam)
    d = np.linalg.norm(w - verdad)
    print(f"{lam:6}   {np.count_nonzero(w):14}   {d:21.2f}")

w = lasso(30)
print("con fuerza 30 quedan:", np.flatnonzero(w))

# En la solución, el empuje de los datos nunca pasa de la fuerza.
empuje = X.T @ (y - X @ w)
vivos = w != 0
print("empuje sobre los vivos:", np.round(empuje[vivos], 3))
print("mayor empuje sobre los ceros:",
      round(np.abs(empuje[~vivos]).max(), 2))

w = np.linalg.lstsq(X, y, rcond=None)[0]
print("sin castigo:", np.count_nonzero(w), "distintos de 0,",
      "distancia", round(np.linalg.norm(w - verdad), 2))
