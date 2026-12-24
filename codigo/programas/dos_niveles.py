import numpy as np
import deriva as d
from deriva import grad, vjp

# Datos para ajustar (13) y para calificar (12).
azar = np.random.default_rng(6)
centros = np.linspace(0, 1, 11)
def rasgos(x):
    return np.exp(-(7.5 * (x[:, None] - centros))**2)
f = lambda x: np.sin(6 * x)
x, z = np.linspace(0, 1, 13), np.linspace(.05, .95, 12)
F, y = rasgos(x), f(x) + .3 * azar.normal(size=13)
Fz, yz = rasgos(z), f(z) + .1 * azar.normal(size=12)

# El problema de adentro. La regularización es exp(r).
def dentro(w, r):
    error = d.suma((F @ w - y)**2)
    return .5 * error + .5 * d.exp(r) * d.suma(w * w)
def fuera(w):
    return d.promedio((Fz @ w - yz)**2)

def hiper(r):
    """El error de afuera y su derivada respecto a r."""
    A = F.T @ F + np.exp(r) * np.eye(11)   # hessiana de adentro
    w = np.linalg.solve(A, F.T @ y)        # la solución
    s = np.linalg.solve(A, grad(fuera)(w))
    G = lambda r: grad(lambda w: dentro(w, r))(w)
    _, jala = vjp(G, r)
    #? Como B = -dG/dr, el VJP de la solución es menos el VJP de G. => derivada = ...
    derivada = -jala(s)
    #/
    return float(fuera(w)), float(derivada)

r, h = -4.0, 1e-4
num = (hiper(r + h)[0] - hiper(r - h)[0]) / (2 * h)
print(f"derivada {hiper(r)[1]:.6f}   numérica {num:.6f}")
for k in range(31):
    e, g = hiper(r)
    if k % 6 == 0:
        lam = np.exp(r)
        print(f"vuelta {k:2}   lambda {lam:.4f}   error {e:.5f}")
    r = r - 40 * g
