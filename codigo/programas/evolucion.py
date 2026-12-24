import numpy as np
azar = np.random.default_rng(0)

def f(w):
    """Un valle lleno de hoyos. Acepta un punto por renglón."""
    return (.4 * w**2 + .3 * (1 - np.cos(5 * w))).sum(-1)

def suavizada(mu, s):
    """El gradiente exacto de f promediada con ruido normal."""
    return .8 * mu + 1.5 * np.exp(-12.5 * s * s) * np.sin(5 * mu)

def estima(mu, s, N, modo):
    """Solo consulta valores de f."""
    z = azar.normal(size=(N, len(mu)))
    if modo == "directo":
        v = f(mu + s * z)
    elif modo == "con diferencia":
        v = f(mu + s * z) - f(mu)
    else:
        #? La mitad de la diferencia entre los dos lados, mu + s z y mu - s z. => v = (... - ...) / 2
        v = (f(mu + s * z) - f(mu - s * z)) / 2
        #/
    return (v[:, None] * z).mean(0) / s

mu = np.array([1.5, -1.0, .7])
print("error con 50 muestras   s=0.3   s=0.1  s=0.01")
for modo in ("directo", "con diferencia", "por parejas"):
    fila = []
    for s in (.3, .1, .01):
        e = [estima(mu, s, 50, modo) - suavizada(mu, s)
             for _ in range(400)]
        fila.append(np.sqrt((np.array(e)**2).sum(1).mean()))
    print(f"{modo:20}", " ".join(f"{x:7.2f}" for x in fila))

# Diez parámetros, y ni una sola derivada de f.
w = azar.uniform(-2, 2, size=10)
v = w.copy()
for k in range(301):
    if k % 60 == 0:
        print(f"vuelta {k:3}  con la nube {f(w):6.3f}",
              f"  con la pendiente {f(v):6.3f}")
    w = w - .08 * estima(w, .45, 30, "por parejas")
    v = v - .08 * (.8 * v + 1.5 * np.sin(5 * v))
