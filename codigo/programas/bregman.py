import numpy as np
from deriva import grad, log, logsumexp, suma
azar = np.random.default_rng(1)

funciones = {
    "cuadrado": lambda u: suma(u * u) / 2,
    "entropía": lambda u: suma(u * log(u)),
    "logaritmo": lambda u: -suma(log(u))}

def bregman(f, u, v):
    """Lo que hay entre f(u) y la tangente de f en v."""
    #? Resta el valor de la tangente: f(v) más el gradiente en v por (u - v). => return f(u) - f(v) - ... @ (u - v)
    return f(u) - f(v) - grad(f)(v) @ (u - v)
    #/

u, v = np.array([.2, 1.0, 2.0]), np.array([1.0, .8, .5])
print("             ida  regreso")
for nombre, f in funciones.items():
    ida, regreso = bregman(f, u, v), bregman(f, v, u)
    print(f"{nombre:10}{ida:6.2f}{regreso:9.2f}")

# ¿Qué punto está más cerca de todos? Se busca bajando a ciegas.
datos = azar.gamma(2, .5, size=(40, 3))
print("promedio   ", np.round(datos.mean(0), 2))
for nombre, f in funciones.items():
    total = lambda c: sum(bregman(f, x, c) for x in datos)
    c, paso = np.ones(3), .3
    while paso > 1e-3:
        prueba = [c * np.exp(paso * s * e)
                  for e in np.eye(3) for s in (-1, 1)]
        mejor = min(prueba, key=total)
        if total(mejor) < total(c):
            c = mejor
        else:
            paso /= 2
    print(f"{nombre:11}", np.round(c, 2))

# La softargmax es la probabilidad más cercana a exp(s).
s = np.array([2.0, .5, -1.0])
p = np.exp(s - logsumexp(s))
otras = azar.dirichlet(np.ones(3), size=20000)
kl = lambda u: (u * (np.log(u) - s) - u).sum(-1)
print("softargmax gana a otras 20000:", kl(p) < kl(otras).min())
