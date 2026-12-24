import numpy as np
import deriva as d
from deriva import grad

q = .7
T = np.array([[q, 1 - q, 0],
              [(1 - q) / 2, q, (1 - q) / 2],
              [0, 1 - q, q]])
lodo = np.array([.25, .3, .8])
pista = [lodo if v else 1 - lodo for v in [0, 0, 1, 1, 1, 0]]

# theta[k][i, j]: el logaritmo del peso de pasar de i a j.
theta = np.log([T * p + 1e-30 for p in pista])
theta[0] = np.log([.5, .2, .3]) + np.log(pista[0])

def A(theta, eps=1.0):
    """El máximo suave de todas las historias."""
    a = theta[0][0]
    for k in range(1, 6):
        suma = theta[k] + d.reforma(a, (3, 1))
        #? Junta los tres climas de ayer (eje 0) con el máximo suave de temperatura eps. => a = eps * d.logsumexp(..., 0)
        a = eps * d.logsumexp(suma / eps, 0)
        #/
    return eps * d.logsumexp(a / eps)

print("log Z =", np.round(A(theta), 4))
mu = grad(A)(theta)
print("probabilidad de cada clima, cada día:")
print(np.round(mu.sum(axis=1), 3))

# Con temperatura chica, el gradiente encuentra la mejor historia.
frio = grad(lambda t: A(t, .02))(theta).sum(axis=1)
nombres = np.array(["sol", "nubes", "lluvia"])
print("la mejor:", " ".join(nombres[frio.argmax(axis=1)]))
