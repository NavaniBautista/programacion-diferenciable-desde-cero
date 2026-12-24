import numpy as np
azar = np.random.default_rng(7)

A = azar.normal(size=(3, 5))          # f va de R^5 a R^3
f = lambda w: np.tanh(A @ w)

def jvp(w, v):                        # empuja: primero A, luego la tangente hiperbólica
    s = np.tanh(A @ w)
    return (1 - s**2) * (A @ v)

def vjp(w, u):                        # jala: las mismas piezas, en orden contrario
    s = np.tanh(A @ w)
    #? Primero la adjunta de la función entrada por entrada, después la de A. => return A.T @ u
    return A.T @ ((1 - s**2) * u)
    #/

w = azar.normal(size=5)
for prueba in range(4):
    v, u = azar.normal(size=5), azar.normal(size=3)
    a, b = u @ jvp(w, v), vjp(w, u) @ v
    print(f"<u, df[v]> = {a:8.5f}   <df*[u], v> = {b:8.5f}   {'coinciden' if np.isclose(a, b) else 'NO coinciden'}")

# Las columnas salen con JVP y los renglones con VJP.
J1 = np.stack([jvp(w, e) for e in np.eye(5)], axis=1)
J2 = np.stack([vjp(w, e) for e in np.eye(3)], axis=0)
print("la misma jacobiana, de", J1.shape, "por los dos caminos:", np.allclose(J1, J2))
