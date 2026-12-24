import numpy as np
from deriva import grad, logistica

def raiz(x, tau, suave=None, T=8):
    """Raíz de x por Newton. Se detiene si (s^2 - x)^2 <= tau."""
    s, sigue, salida = x, 1.0, 0.0
    for i in range(T + 1):
        falta = tau - (s * s - x) ** 2
        if i == T:
            alto = 1.0             # la última vuelta siempre para
        elif suave is None:
            alto = 1.0 if falta >= 0 else 0.0
        else:
            alto = logistica(falta / suave)
        #? La probabilidad de llegar a esta vuelta y detenerse aquí. => peso = ...
        peso = sigue * alto
        #/
        salida = salida + peso * s
        sigue = sigue * (1.0 - alto)
        s = 0.5 * (s + x / s)
    return salida

for tau in (1e-6, 1.0, 100.0):
    print(f"tau {tau:g}: duro {raiz(9.0, tau):.5f}",
          f" suave {float(raiz(9.0, tau, 1.0)):.5f}")

g = grad(lambda x: raiz(x, 1e-6))(9.0)
print(f"derivada respecto a x, duro: {g:.5f}   exacta: {1/6:.5f}")
print("derivada respecto a tau, duro: ",
      grad(lambda t: raiz(9.0, t))(1.0))
g = grad(lambda t: raiz(9.0, t, 1.0))(1.0)
h = 1e-5
num = (raiz(9.0, 1 + h, 1.0) - raiz(9.0, 1 - h, 1.0)) / (2 * h)
print(f"derivada respecto a tau, suave: {g:.6f}")
print(f"con diferencias finitas:        {num:.6f}")
