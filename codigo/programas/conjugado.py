import numpy as np
import deriva as d
from deriva import grad, hvp

# Regresión logística con 200 datos y 40 parámetros.
azar = np.random.default_rng(0)
X = azar.normal(size=(200, 40))
y = (X @ azar.normal(size=40) + azar.normal(size=200) > 0) * 1.0
def L(w):
    t = X @ w
    error = d.promedio(d.softplus(t) - y * t)
    return error + .005 * d.suma(w * w)

def conjugado(H, u, tolerancia=1e-5):
    """Resuelve H[v] = u usando solo productos con H."""
    v, r = np.zeros_like(u), u.copy()
    p, rr, pasos = r.copy(), r @ r, 0
    while np.sqrt(rr) > tolerancia * np.linalg.norm(u):
        Hp = H(p); pasos += 1
        a = rr / (p @ Hp)
        v, r = v + a * p, r - a * Hp
        nuevo = r @ r
        #? La dirección nueva: el residuo más una parte de la anterior. => p = r + ... * p
        p = r + (nuevo / rr) * p
        #/
        rr = nuevo
    return v, pasos

# Método de Newton sin construir nunca la hessiana de 40 x 40.
w = np.zeros(40)
for k in range(6):
    g = grad(L)(w)
    v, pasos = conjugado(lambda p: hvp(L, w, p), g)
    largo = np.linalg.norm(g)
    print(f"paso {k}   pérdida {float(L(w)):.7f}",
          f"  gradiente {largo:.0e}   {pasos} productos")
    w = w - v
