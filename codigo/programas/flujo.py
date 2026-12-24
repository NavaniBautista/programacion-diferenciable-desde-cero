import numpy as np
import deriva as d
from deriva import jacobiana

def T(z):
    """Dos capas invertibles: cada una mueve una coordenada."""
    x, y = z[0], z[1]
    y = y * d.exp(.6 * d.tanh(1.3 * x)) + .5 * x * x - .75
    x = x * d.exp(.5 * d.sen(1.5 * y)) + .9 * d.tanh(y)
    return d.junta([x, y])

def densidad_z(z):
    return np.exp(-(z @ z) / 2) / (2 * np.pi)

def densidad_u(z):
    """La densidad de U = T(Z) en el punto u = T(z)."""
    #? Entre el valor absoluto del determinante de la jacobiana. => return densidad_z(z) / ...
    return densidad_z(z) / abs(np.linalg.det(jacobiana(T)(z)))
    #/

# Comparar con un conteo: muestras que caen cerca de cada punto.
azar = np.random.default_rng(0)
N, r = 1_000_000, .05
zs = azar.normal(size=(2, N))
us = np.asarray(T(zs))
print("   z              det    densidad   contando")
for z in ([0., 0.], [.8, -.4], [-1.2, .1], [1.5, .5]):
    z = np.array(z)
    u = np.asarray(T(z))
    cerca = ((us - u[:, None])**2).sum(0) < r * r
    contada = cerca.mean() / (np.pi * r * r)
    det = np.linalg.det(jacobiana(T)(z))
    print(f"{str(z):12}  {det:6.3f}  {densidad_u(z):8.4f}",
          f"  {contada:8.4f}")
