import numpy as np
from deriva import valor_y_grad, tanh, softplus, promedio, reforma
azar = np.random.default_rng(2)

# 400 puntos. Los de la clase 1 están adentro de un anillo.
X = azar.uniform(-2, 2, size=(400, 2))
r = np.hypot(X[:, 0], X[:, 1]) + .1 * azar.normal(size=400)
clase = ((r > .7) & (r < 1.5)).astype(float)

N = 12
def red(w, X):
    W1, b1 = reforma(w[:2 * N], (2, N)), w[2 * N:3 * N]
    W2 = reforma(w[3 * N:3 * N + N * N], (N, N))
    c = w[-N - 1:-1]
    return tanh(tanh(X @ W1 + b1) @ W2) @ c + w[-1]

def perdida(w, X, y):
    s = red(w, X)
    return promedio(softplus(s) - y * s)

inicio = .7 * azar.normal(size=4 * N + N * N + 1)

def entrena(lote, paso, adam=False, epocas=30):
    w, orden = inicio.copy(), np.random.default_rng(5)
    m, v, t, vistas = 0 * w, 0 * w, 0, []
    for e in range(epocas):
        #? Un orden nuevo para los 400 ejemplos en cada época. => baraja = orden.permutation(...)
        baraja = orden.permutation(400)
        #/
        for i in range(0, 400, lote):
            b, t = baraja[i:i + lote], t + 1
            f = lambda w: perdida(w, X[b], clase[b])
            g = valor_y_grad(f)(w)[1]
            if adam:
                m, v = .9 * m + .1 * g, .99 * v + .01 * g * g
                g = m / (1 - .9**t)
                g = g / (np.sqrt(v / (1 - .99**t)) + 1e-8)
            w = w - paso * g
        if e + 1 in (1, 5, 30):
            vistas.append(perdida(w, X, clase))
    bien = ((red(w, X) > 0) == clase).mean()
    return vistas, bien, t

print("pérdida en la época     1      5     30   aciertos")
for nombre, *como in [("todos juntos", 400, 1.0),
                      ("lotes de 20", 20, .5),
                      ("lotes de 20, Adam", 20, .02, True)]:
    v, bien, t = entrena(*como)
    print(f"{nombre:19}", *(f"{x:6.3f}" for x in v),
          f"  {bien:7.0%}   en {t} pasos")
