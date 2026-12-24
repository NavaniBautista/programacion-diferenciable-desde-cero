import numpy as np
from deriva import jacobiana, exp, cos
azar = np.random.default_rng(1)

# Un resorte que se va deteniendo, medido 40 veces con ruido.
t = np.linspace(0, 6, 40)
verdad = np.array([2.0, .35, 3.1, .6])
nombres = "tamaño, freno, rapidez, inicio"

def resorte(w):
    return w[0] * exp(-w[1] * t) * cos(w[2] * t + w[3])

datos = resorte(verdad) + .05 * azar.normal(size=40)

def error(w):
    return .5 * np.sum((resorte(w) - datos)**2)

w, eta = np.array([1.0, .1, 2.5, 0.0]), 1.0
print("vuelta     error    freno η")
for k in range(1, 13):
    r, J = resorte(w) - datos, jacobiana(resorte)(w)
    #? La matriz de Gauss y Newton con freno: J transpuesta por J, más eta por la identidad. => A = J.T @ ... + eta * ...
    A = J.T @ J + eta * np.eye(4)
    #/
    prueba = w - np.linalg.solve(A, J.T @ r)
    if error(prueba) < error(w):
        w, eta = prueba, eta / 5     # sirvió: menos freno
    else:
        eta = eta * 5                # empeoró: más freno
    if k % 2 == 0:
        print(f"{k:6}   {error(w):7.4f}   {eta:8.1e}")

print(nombres)
print("encontrado:", np.round(w, 2) + 0.0)
print("verdadero: ", verdad)
