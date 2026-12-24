import itertools
import numpy as np

# De un día al siguiente: sol, nubes, lluvia.
q = .7
T = np.array([[q, 1 - q, 0],
              [(1 - q) / 2, q, (1 - q) / 2],
              [0, 1 - q, q]])
inicial = np.array([.5, .2, .3])
lodo = np.array([.25, .3, .8])          # P(lodo | clima)
visto = [0, 0, 1, 1, 1, 0]
pista = [lodo if v else 1 - lodo for v in visto]

# De ida: el peso de todo lo que pudo pasar hasta cada día.
alfa = [inicial * pista[0]]
for k in range(1, 6):
    alfa.append((alfa[-1] @ T) * pista[k])
Z = alfa[-1].sum()

# De vuelta: el peso de todo lo que puede pasar después.
beta = [np.ones(3)]
for k in range(5, 0, -1):
    #? Multiplica el mensaje que llegó por la pista del día k y pásalo por T. => nuevo = T @ ...
    nuevo = T @ (pista[k] * beta[0])
    #/
    beta.insert(0, nuevo)

P = np.array(alfa) * np.array(beta) / Z
print("con mensajes:")
print(np.round(P, 3))

# Para comparar, las historias una por una.
cuenta = np.zeros((6, 3))
for h in itertools.product(range(3), repeat=6):
    p = inicial[h[0]] * pista[0][h[0]]
    for k in range(1, 6):
        p *= T[h[k - 1], h[k]] * pista[k][h[k]]
    for k in range(6):
        cuenta[k, h[k]] += p
print("a mano, con", 3**6, "historias:")
print(np.round(cuenta / cuenta[0].sum(), 3))
