import numpy as np
from deriva import grad, hessiana, logsumexp

# Una distribución cualquiera sobre 4 objetos.
# Cada objeto tiene un vector phi(y) y un peso h(y).
phi = np.array([[1., 0.], [0., 1.], [1., 1.], [-1., 2.]])
h = np.array([.4, .3, .2, .1])

def A(theta):                           # la log-partición
    return logsumexp(phi @ theta + np.log(h))

theta = np.array([.7, -.3])
#? La probabilidad de cada objeto es h(y) exp(<theta, phi(y)> - A(theta)). => p = ...
p = h * np.exp(phi @ theta - A(theta))
#/
media = p @ phi
covarianza = (phi - media).T @ (p[:, None] * (phi - media))

print("suma de las probabilidades:", round(p.sum(), 10))
print("media de phi:  ", np.round(media, 6))
print("gradiente de A:", np.round(grad(A)(theta), 6))
print("covarianza de phi:\n", np.round(covarianza, 6))
print("hessiana de A:\n", np.round(hessiana(A)(theta), 6))
