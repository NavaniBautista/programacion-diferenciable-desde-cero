import numpy as np

def softargmax(u):
    w = np.exp(u - u.max())
    return w / w.sum()

def sparseargmax(u):
    """La proyección de u sobre las probabilidades."""
    o = np.sort(u)[::-1]                      # de mayor a menor
    tau = (np.cumsum(o) - 1) / np.arange(1, len(u) + 1)
    j = np.sum(o > tau) - 1                   # cuántas sobreviven
    #? Lo que sobresale del nivel tau[j]. Lo demás vale cero. => return np.maximum(..., 0)
    return np.maximum(u - tau[j], 0)
    #/

def sparsemax(u):
    p = sparseargmax(u)
    return u @ p - .5 * (p @ p - 1)

u = np.array([1.2, .9, .1, -.4, -1.0])
print("calificaciones ", u)
for eps in (2, 1, .5):
    p, q = softargmax(u / eps), sparseargmax(u / eps)
    print(f"eps {eps:3}  softargmax   {np.round(p, 3)}")
    print(f"         sparseargmax {np.round(q, 3)}")

# Es el gradiente de sparsemax. Y nada queda más cerca de u.
h = 1e-6
num = [(sparsemax(u + h*e) - sparsemax(u - h*e)) / (2*h)
       for e in np.eye(5)]
print("gradiente numérico    ", np.round(num, 3))
azar = np.random.default_rng(0).dirichlet(np.ones(5), 100_000)
p = sparseargmax(u)
print(f"distancia de la proyección {np.linalg.norm(u - p):.3f}")
print(f"la mejor de 100 mil al azar "
      f"{np.linalg.norm(u - azar, axis=1).min():.3f}")
