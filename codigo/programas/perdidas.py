import numpy as np
azar = np.random.default_rng(6)

def softargmax(s):
    e = np.exp(s - s.max(1, keepdims=True))
    return e / e.sum(1, keepdims=True)

def sparsemax(s):
    z = -np.sort(-s, 1)
    k = np.arange(1, s.shape[1] + 1)
    cortes = (z.cumsum(1) - 1) / k
    vivos = (z > cortes).sum(1, keepdims=True)
    tau = np.take_along_axis(cortes, vivos - 1, 1)
    return np.maximum(s - tau, 0)

def entropia(p):
    return (p * np.log(np.where(p > 0, p, 1))).sum(1)

def cuadrado(p):
    return (p * p).sum(1) / 2

def fenchel_young(predice, omega, s, t):
    """La pérdida y su gradiente respecto a los puntajes."""
    p = predice(s)
    conjugada = (s * p).sum(1) - omega(p)
    perdida = conjugada + omega(t) - (s * t).sum(1)
    #? El gradiente es la predicción menos la verdad. => return perdida, ... - ...
    return perdida, p - t
    #/

# Tres nubes de puntos. Los puntajes son X @ W.
clase = azar.integers(3, size=300)
centros = np.array([[0, 2.6], [-2.2, -1.2], [2.2, -1.2]])
X = np.ones((300, 3))
X[:, :2] = centros[clase] + azar.normal(size=(300, 2))
T = np.eye(3)[clase]

parejas = {"logística": (softargmax, entropia),
           "sparsemax": (sparsemax, cuadrado)}
for nombre, (predice, omega) in parejas.items():
    # ¿Coincide el gradiente con una diferencia?
    f = lambda s: fenchel_young(predice, omega, s, T[:1])
    s, d = azar.normal(size=(1, 3)), np.array([1e-6, 0, 0])
    cambio = (f(s + d)[0] - f(s - d)[0]) / 2e-6
    bien = np.allclose(cambio, f(s)[1][0, 0], atol=1e-6)
    print(nombre, "gradiente correcto:", bien)
    W = np.zeros((3, 3))
    for _ in range(3000):
        L, g = fenchel_young(predice, omega, X @ W, T)
        W -= .1 * X.T @ g / 300
    p = predice(X @ W)
    print(f"   pérdida {L.mean():.3f}, aciertos",
          f"{(p.argmax(1) == clase).mean():.0%}")
    print("   ejemplos con pérdida cero:", (L < 1e-12).sum())
    print(f"   probabilidades en cero: {(p == 0).mean():.0%}")
