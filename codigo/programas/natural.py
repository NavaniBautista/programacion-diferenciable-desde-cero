import numpy as np
from deriva import grad, jacobiana, junta, promedio
from deriva import exp, log, potencia
azar = np.random.default_rng(0)
datos = azar.normal(3, .5, size=500)

# Tres maneras de nombrar la misma distribución normal.
formas = {
    "sigma": (lambda u: u, 2.0),
    "log sigma": (lambda u: exp(u), np.log(2)),
    "1/sigma²": (lambda u: potencia(u, -.5), .25)}

def camino(forma, u0, natural, paso, vueltas):
    par = lambda w: junta([w[0], forma(w[1])])   # mu, sigma
    def L(w):
        mu, s = par(w)[0], par(w)[1]
        return promedio((datos - mu)**2) / (2 * s * s) + log(s)
    w = np.array([0.0, u0])
    for _ in range(vueltas):
        g = grad(L)(w)
        if natural:
            s, J = par(w)[1], jacobiana(par)(w)
            #? Fisher de (mu, sigma) es diag(1, 2)/s². En los parámetros w es J transpuesta, por eso, por J. => F = J.T @ ... @ J
            F = J.T @ np.diag([1 / s**2, 2 / s**2]) @ J
            #/
            g = np.linalg.solve(F, g)
        w = w - paso * g
    return par(w)

print("después de 60 pasos       gradiente      natural")
for nombre, (forma, u0) in formas.items():
    a = camino(forma, u0, False, .04, 60)
    b = camino(forma, u0, True, .04, 60)
    print(f"{nombre:12}   mu, sigma  {a[0]:5.2f}, {a[1]:4.2f}",
          f"  {b[0]:5.2f}, {b[1]:4.2f}")
print("lo mejor posible        ", round(datos.mean(), 2),
      round(datos.std(), 2))
