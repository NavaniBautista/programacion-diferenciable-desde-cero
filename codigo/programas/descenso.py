import numpy as np

def valle(k):
    """Curvaturas entre 1 y k, en 50 direcciones."""
    return np.geomspace(1, k, 50)

def descenso(h, k):
    w, paso = np.ones(50), 2 / (1 + k)
    while True:
        yield w
        w = w - paso * h * w

def bola(h, k):
    r = np.sqrt(k)
    paso, nu = 4 / (1 + r)**2, ((r - 1) / (r + 1))**2
    w, v = np.ones(50), np.zeros(50)
    while True:
        yield w
        #? Conserva parte de la velocidad y réstale paso por gradiente. El gradiente es h * w. => v = nu * ... - paso * ...
        v = nu * v - paso * h * w
        #/
        w = w + v

def nesterov(h, k):
    r = np.sqrt(k)
    paso, nu = 1 / k, (r - 1) / (r + 1)
    w, v = np.ones(50), np.zeros(50)
    while True:
        yield w
        adelante = w + nu * v        # primero avanza, luego mira
        v = nu * v - paso * h * adelante
        w = w + v

def vueltas(metodo, k):
    """Las que bastan para dividir el error entre un millón."""
    h = valle(k)
    inicio, ultima = h.sum(), 0
    for t, w in enumerate(metodo(h, k)):
        if h @ (w * w) > 1e-6 * inicio:
            ultima = t
        elif t > 1.3 * ultima + 5:   # ya no vuelve a subir
            return ultima + 1

print("condición   descenso   con inercia   Nesterov")
for k in (10, 100, 1000, 10000):
    a, b, c = [vueltas(m, k) for m in (descenso, bola, nesterov)]
    print(f"{k:9}   {a:8}   {b:11}   {c:8}")
