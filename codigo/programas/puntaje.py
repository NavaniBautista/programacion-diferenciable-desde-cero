import numpy as np
azar = np.random.default_rng(1)

# E(mu) es la media de g(Y), con Y ~ Normal(mu, sigma).
sigma, N = .9, 10
g = lambda u: .32 * (u - 1.1)**2 + .38 * np.sin(2.1 * u) + 3
dg = lambda u: .64 * (u - 1.1) + .798 * np.cos(2.1 * u)

def puntaje(y, r, mu, base):
    """r son las recompensas. Cada renglón es un experimento."""
    if base:
        #? Resta a cada recompensa el promedio de las demás. => r = r - (r.sum(1, keepdims=True) - r) / ...
        r = r - (r.sum(1, keepdims=True) - r) / (N - 1)
        #/
    return (r * (y - mu) / sigma**2).mean(1)

mu, z = -.6, azar.normal(size=(20000, N))
y = mu + sigma * z
exacta = dg(mu + sigma * azar.normal(size=2_000_000)).mean()
print(f"derivada exacta {exacta:.2f}. Con {N} muestras:")
casos = {"puntaje": puntaje(y, g(y), mu, False),
         "puntaje con base": puntaje(y, g(y), mu, True),
         "trayectoria": dg(y).mean(1)}
for nombre, d in casos.items():
    e = np.sqrt(((d - exacta)**2).mean())
    m = d.mean()
    print(f"{nombre:16} media {m:.2f}   error típico {e:.2f}")

# Una recompensa con escalones: solo sirve el puntaje.
def escalera(y):
    return (2 + .7 * (y > -1) + 1.4 * (y > .2)
            + 1.1 * (y > 1.3) - 1.6 * (y > 2.5))
mu = -1.5
for k in range(301):
    y = mu + sigma * azar.normal(size=(1, N))
    if k % 60 == 0:
        print(f"vuelta {k:3}   centro {mu:5.2f}")
    mu += .05 * puntaje(y, escalera(y), mu, True)[0]
