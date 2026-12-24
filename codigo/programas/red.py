import numpy as np
from deriva import valor_y_grad, tanh, promedio, reforma

# Lo que la red debe aprender: una curva con 60 ejemplos.
x = np.linspace(-3, 3, 60)[:, None]
y = np.sin(2 * x) + 0.3 * x

N = 16                              # neuronas escondidas
azar = np.random.default_rng(1)
w = azar.normal(size=3 * N + 1)     # los parámetros, en fila
w[2 * N:] *= .3

def red(w):
    W1, b1 = reforma(w[:N], (1, N)), w[N:2 * N]
    W2, b2 = reforma(w[2 * N:3 * N], (N, 1)), w[3 * N]
    #? Primera capa: una función afín y luego tanh. => s1 = tanh(...)
    s1 = tanh(x @ W1 + b1)
    #/
    return s1 @ W2 + b2

def perdida(w):
    return promedio((red(w) - y) ** 2)

# Descenso de gradiente con memoria. Se explica en el capítulo 16.
m, v = np.zeros_like(w), np.zeros_like(w)
for paso in range(1, 1001):
    L, g = valor_y_grad(perdida)(w)
    m, v = .9 * m + .1 * g, .999 * v + .001 * g**2
    escala = np.sqrt(v / (1 - .999**paso)) + 1e-8
    w = w - .05 * m / (1 - .9**paso) / escala
    if paso in (1, 10, 100, 1000):
        print(f"paso {paso:4d}   pérdida {L:.4f}")

print("parámetros:", w.size)
peor = np.abs(red(w) - y).max()
print("mayor error en los 60 datos:", round(peor, 2))
