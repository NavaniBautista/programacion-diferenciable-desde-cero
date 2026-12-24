import numpy as np
azar = np.random.default_rng(5)

# Un diccionario de 4 llaves en R^3 con valores en R^2.
K = azar.normal(size=(4, 3))
K /= np.linalg.norm(K, axis=1, keepdims=True)   # norma 1
V = np.array([[1., 0.], [0., 1.], [2., 2.], [-1., 3.]])

def consulta(k, sigma):
    d2 = np.sum((K - k) ** 2, axis=1)
    #? Pesos: el núcleo gaussiano de cada distancia, dividido entre la suma. => w = ... // w = w / w.sum()
    w = np.exp(-d2 / (2 * sigma**2))
    w = w / w.sum()
    #/
    return w @ V, w

def atencion(q, sigma):
    s = K @ q / sigma**2
    w = np.exp(s - s.max())
    return (w / w.sum()) @ V

q = K[1] + .8 * K[2]
q /= np.linalg.norm(q)
for sigma in (.1, .5, 1.0, 10.0):
    r, w = consulta(q, sigma)
    print("sigma", sigma, " pesos", np.round(w, 2),
          " contesta", np.round(r, 2) + 0.0)

iguales = [np.allclose(consulta(q, s)[0], atencion(q, s))
           for s in (.5, 1.0, 10.0)]
print("coincide con la atención:", all(iguales))
