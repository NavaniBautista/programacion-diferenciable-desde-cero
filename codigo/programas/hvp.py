import numpy as np
import deriva as d
from deriva import grad, jvp, vjp

azar = np.random.default_rng(2)
A = azar.normal(size=(6, 5))
def f(w):
    return d.suma(d.tanh(A @ w) * d.exp(.3 * w[0])) + d.suma(w**4)

w, v = azar.normal(size=5), azar.normal(size=5)

def atras_sobre_atras(w, v):            # VJP del gradiente
    _, jala = vjp(grad(f), w)
    return jala(v)

def adelante_sobre_atras(w, v):         # JVP del gradiente
    #? Un solo JVP de la función grad(f). Recuerda que jvp contesta el valor y la tangente. => return jvp(...)[1]
    return jvp(grad(f), w, v)[1]
    #/

def atras_sobre_adelante(w, v):         # gradiente del JVP
    return grad(lambda w: jvp(f, w, v)[1])(w)

def adelante_sobre_adelante(w, v):      # una entrada a la vez
    cada = lambda w: jvp(f, w, v)[1]
    return np.array([jvp(cada, w, e)[1] for e in np.eye(5)])

for metodo in (atras_sobre_atras, adelante_sobre_atras,
               atras_sobre_adelante, adelante_sobre_adelante):
    print(f"{metodo.__name__:24}", np.round(metodo(w, v), 4))

h = 1e-5
num = (grad(f)(w + h * v) - grad(f)(w - h * v)) / (2 * h)
print(f"{'diferencias finitas':24}", np.round(num, 4))
