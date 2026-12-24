import numpy as np
import deriva as d
from deriva import grad
azar = np.random.default_rng(4)

def gumbel(forma):
    u = azar.random(forma)
    return -np.log(-np.log(u)) - np.euler_gamma

mu = np.array([1.1, .5, 0., -.9])
pi = np.exp(mu) / np.exp(mu).sum()

# Una carrera: calificación más ruido, y gana la mayor.
u = mu + gumbel((200_000, 4))
veces = np.bincount(u.argmax(1), minlength=4) / len(u)
print("ganan     ", np.round(veces, 3))
print("softargmax", np.round(pi, 3))
print(f"media del máximo {u.max(1).mean():.3f}",
      f"  logsumexp {np.log(np.exp(mu).sum()):.3f}")

# Derivar el promedio de g(ganador), con g(t) = <a, t>^2.
a = np.array([1.8, -.4, .9, .3])
exacta = pi * (a**2 - pi @ a**2)

def promedio(mu, z, tau):
    v = (mu + z) / tau
    #? El ganador suave de cada renglón: el softargmax de v a lo largo del eje 1. => t = d.exp(v - d.reforma(d.logsumexp(v, 1), ...))
    t = d.exp(v - d.reforma(d.logsumexp(v, 1), (len(z), 1)))
    #/
    return d.promedio((t @ a)**2)

print("exacta     ", np.round(exacta, 3))
for tau in (2, 1, .5, .1):
    g = grad(lambda m: promedio(m, gumbel((40_000, 4)), tau))(mu)
    uno = [grad(lambda m: promedio(m, gumbel((1, 4)), tau))(mu)
           for _ in range(300)]
    ruido = np.sqrt(np.var(uno, axis=0).sum())
    print(f"tau {tau:3}    {np.round(g, 3)}   ruido {ruido:.2f}")
