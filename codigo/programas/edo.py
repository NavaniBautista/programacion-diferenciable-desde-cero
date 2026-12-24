import numpy as np
import deriva as d
from deriva import valor_y_grad, vjp

# Presas y depredadores: s' = h(s, w).
def h(s, w):
    x, y = s[0], s[1]
    return d.junta([x * (w[0] - w[1] * y), y * (w[2] * x - w[3])])
x0, T = np.array([1.7, .8]), 4.0
meta = np.array([1.0, 1.2])

def error(w, K):
    """K pasos de Euler y la distancia a la meta."""
    s = x0
    for k in range(K):
        s = s + T / K * h(s, w)
    return .5 * d.suma((s - meta)**2)

def adjunto(w, K):
    """La ecuación adjunta, de regreso y sin guardar nada."""
    s, dt = x0, T / K
    for k in range(K):
        s = s + dt * h(s, w)
    r, g = s - meta, np.zeros(4)
    for k in range(K):
        _, por_s = vjp(lambda s: h(s, w), s)
        _, por_w = vjp(lambda w: h(s, w), w)
        g = g + dt * por_w(r)
        #? Un paso hacia atrás: el estado y el adjunto. El adjunto cumple r' = -(dh/ds)* r. => s, r = s - dt * h(s, w), r + ...
        s, r = s - dt * h(s, w), r + dt * por_s(r)
        #/
    return g

w = np.array([1.15, 1.0, .9, .9])
print("pasos   derivar el programa        ecuación adjunta")
for K in (50, 200, 800):
    a = np.round(valor_y_grad(lambda w: error(w, K))(w)[1], 3)
    print(f"{K:4}   {a}  {np.round(adjunto(w, K), 3)}")

for k in range(81):
    e, g = valor_y_grad(lambda w: error(w, 40))(w)
    if k % 16 == 0:
        print(f"vuelta {k:3}   error {float(e):.6f}")
    w = w - .02 * g
