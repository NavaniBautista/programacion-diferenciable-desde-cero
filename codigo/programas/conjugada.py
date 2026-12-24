import numpy as np

# Una rejilla para u y otra para las pendientes v.
u = np.linspace(-3, 3, 601)
v = np.linspace(-8, 8, 1601)

def conjuga(f, x, y):
    """f*(y) = máx de x y - f(x), con x sobre la rejilla."""
    #? Una matriz con un renglón por cada x y una columna por cada y. => return (np.outer(x, y) - ...).max(axis=0)
    return (np.outer(x, y) - f[:, None]).max(axis=0)
    #/

# Dos valles: no es convexa. Al conjugar dos veces se rellena.
f = .6 * (u**2 - 1)**2 + .1 * u
ff = conjuga(conjuga(f, u, v), v, u)
print("   u      f     f**")
for x in (-1.5, -1, -.5, 0, .5, 1, 1.5):
    i = np.argmin(abs(u - x))
    print(f"{x:5.1f}  {f[i]:5.2f}  {ff[i]:5.2f}")

# Suavizar el valor absoluto por los dos caminos, con eps = 0.5.
eps, g = .5, abs(u)
cerca = conjuga(g, u, v)
cerca[abs(v) > 1 + 1e-9] = 1e9        # su conjugada tiene paredes
dual = conjuga(cerca + eps * v**2 / 2, v, u)
D = (u[:, None] - u[None, :])**2
primal = (g[:, None] + D / (2 * eps)).min(axis=0)
dentro = abs(u) < 2
print("diferencia entre los dos caminos:",
      f"{abs(dual - primal)[dentro].max():.0e}")
print("mayor separación de |u|:",
      f"{(g - dual)[dentro].max():.3f}  (eps/2 = {eps/2})")
