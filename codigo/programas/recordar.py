import numpy as np

K = 64                                  # largo de la cadena
a = np.linspace(.5, 1.5, K)
cuenta = {"llamadas": 0, "guardados": 0, "pico": 0}

def f(k, s):                            # un paso hacia adelante
    cuenta["llamadas"] += 1
    return s + .1 * np.sin(a[k] * s + k)
def jala(k, s, r):                      # su VJP
    return r * (1 + .1 * a[k] * np.cos(a[k] * s + k))

def guarda(n):
    cuenta["guardados"] += n
    cuenta["pico"] = max(cuenta["pico"], cuenta["guardados"])

def todo(s, r):
    estados = []
    for k in range(K):
        estados.append(s); guarda(1)
        if k < K - 1: s = f(k, s)
    for k in reversed(range(K)):
        r = jala(k, estados.pop(), r); guarda(-1)
    return r

def mitades(s, r, i=0, j=K):
    if j - i == 1:
        return jala(i, s, r)
    m = (i + j) // 2
    guarda(1)                           # s se usa dos veces
    t = s
    for k in range(i, m):
        t = f(k, t)
    #? Primero la segunda mitad, desde t. Luego la primera, desde s, con lo que regresó. => r = mitades(...)
    r = mitades(t, r, m, j)
    #/
    guarda(-1)
    return mitades(s, r, i, m)

for nombre, metodo in (("todo", todo), ("mitades", mitades)):
    cuenta.update(llamadas=0, guardados=0, pico=0)
    r = metodo(.3, 1.0)
    print(f"{nombre:8} derivada {r:.6f}", cuenta["llamadas"],
          "llamadas,", cuenta["pico"], "guardados")
print("K/2 log2 K =", K // 2 * int(np.log2(K)))
