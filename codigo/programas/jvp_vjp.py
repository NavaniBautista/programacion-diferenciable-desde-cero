import numpy as np
azar = np.random.default_rng(7)

A = azar.normal(size=(3, 5))
f = lambda w: np.tanh(A @ w)            # va de R^5 a R^3

# Empuja: primero A y luego la tangente hiperbólica.
def jvp(w, v):
    s = np.tanh(A @ w)
    return (1 - s**2) * (A @ v)

# Jala: las mismas piezas, en orden contrario.
def vjp(w, u):
    s = np.tanh(A @ w)
    #? Primero la adjunta de la función entrada por entrada, después la de A. => return A.T @ u
    return A.T @ ((1 - s**2) * u)
    #/

w = azar.normal(size=5)
print("  <u, df[v]>   <df*[u], v>")
for prueba in range(4):
    v, u = azar.normal(size=5), azar.normal(size=3)
    a, b = u @ jvp(w, v), vjp(w, u) @ v
    bien = "ok" if np.isclose(a, b) else "MAL"
    print(f"{a:12.6f}{b:14.6f}  {bien}")

# Las columnas salen con JVP y los renglones con VJP.
J1 = np.stack([jvp(w, e) for e in np.eye(5)], axis=1)
J2 = np.stack([vjp(w, e) for e in np.eye(3)], axis=0)
print("jacobiana de", J1.shape)
print("igual por los dos caminos:", np.allclose(J1, J2))
