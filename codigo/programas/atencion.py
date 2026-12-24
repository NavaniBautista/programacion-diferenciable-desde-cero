import numpy as np
azar = np.random.default_rng(4)

L, D = 5, 6                     # 5 palabras, vectores de R^6
X = azar.normal(size=(L, D))
WQ, WK, WV = azar.normal(size=(3, D, D)) / np.sqrt(D)

def softargmax(U):              # renglón por renglón
    E = np.exp(U - U.max(axis=1, keepdims=True))
    return E / E.sum(axis=1, keepdims=True)

def atencion(X, causal=False):
    Q, K, V = X @ WQ, X @ WK, X @ WV
    M = np.zeros((len(X), len(X)))
    if causal:                  # prohibido ver lo que sigue
        M[np.triu_indices(len(X), k=1)] = -np.inf
    #? Los pesos: parecido entre preguntas y llaves, más la máscara, repartido por renglón. => A = softargmax(...)
    A = softargmax(Q @ K.T + M)
    #/
    return A @ V, A

U, A = atencion(X, causal=True)
print("pesos con máscara causal:")
print(np.round(A, 2))
print("cada renglón suma 1:", np.allclose(A.sum(axis=1), 1))

# Cambiar la última palabra no altera lo que ya se dijo.
X2 = X.copy(); X2[-1] = 0
U2, _ = atencion(X2, causal=True)
print("las otras cuatro no cambian:", np.allclose(U[:4], U2[:4]))

# Sin máscara, revolver las palabras solo revuelve las salidas.
P = np.eye(L)[azar.permutation(L)]
igual = np.allclose(atencion(P @ X)[0], P @ atencion(X)[0])
print("f(PX) = P f(X):", igual)
