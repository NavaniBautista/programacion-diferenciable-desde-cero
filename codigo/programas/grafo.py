from math import exp, sqrt

# Cada operación tiene una función y la lista de sus padres.
# Están revueltas a propósito.
programa = {
    "s7": (lambda s4, s6: s4 * s6, ["s4", "s6"]),
    "s5": (lambda x1, s4: x1 + s4, ["x1", "s4"]),
    "s3": (lambda x1: exp(x1),     ["x1"]),
    "s6": (lambda s5: sqrt(s5),    ["s5"]),
    "s4": (lambda x2, s3: x2 * s3, ["x2", "s3"]),
}

def ejecuta(programa, entradas):
    valores = dict(entradas)
    faltan = list(programa)
    while faltan:
        #? ¿Cuáles operaciones ya tienen calculados a todos sus padres? => listas = [n for n in faltan if ...]
        listas = [n for n in faltan
                  if all(p in valores for p in programa[n][1])]
        #/
        if not listas:
            raise ValueError("hay un ciclo: " + ", ".join(faltan))
        for n in listas:
            f, padres = programa[n]
            valores[n] = f(*(valores[p] for p in padres))
            print(f"{n} = {valores[n]:.4f}   usa", *padres)
        faltan = [n for n in faltan if n not in valores]
    return valores

v = ejecuta(programa, {"x1": 0.5, "x2": 1.0})
print("salida:", round(v["s7"], 6))
