import numpy as np
azar = np.random.default_rng(3)

# Dos nubes de puntos: la clase 0 y la clase 1.
N = 80
y = np.repeat([0, 1], N // 2)
centro = np.array([[-1.0, -.6], [1.2, .8]])
X = azar.normal(size=(N, 2)) + centro[y]
X = np.column_stack([np.ones(N), X])    # unos: término constante

logistica = lambda t: 1 / (1 + np.exp(-t))
softplus = lambda t: np.logaddexp(0, t)

w = np.zeros(3)
for paso in range(401):
    theta = X @ w                      # lo que contesta el modelo
    error = np.mean(softplus(theta) - y * theta)
    media = logistica(theta)           # probabilidad de clase 1
    #? El gradiente es el residuo, media menos dato, jalado por la adjunta de X. => g = X.T @ (...) / N
    g = X.T @ (media - y) / N
    #/
    if paso % 100 == 0:
        n = np.linalg.norm(g)
        print(f"paso {paso} error {error:.4f} gradiente {n:.4f}")
    w -= 1.0 * g

media = logistica(X @ w)
print("aciertos:", np.sum((media > .5) == (y == 1)), "de", N)
print("promedio de las probabilidades:", round(media.mean(), 4))
print("promedio de los datos:         ", y.mean())
