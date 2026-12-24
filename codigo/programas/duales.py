import math

class Dual:
    """Un valor s junto con su tangente t."""
    def __init__(self, s, t=0.0):
        self.s, self.t = s, t
    def __add__(self, o):
        o = o if isinstance(o, Dual) else Dual(o)
        return Dual(self.s + o.s, self.t + o.t)
    def __mul__(self, o):
        o = o if isinstance(o, Dual) else Dual(o)
        #? La tangente de un producto: la regla de (s1 * s2)'. => return Dual(self.s * o.s, ...)
        return Dual(self.s * o.s, self.t * o.s + self.s * o.t)
        #/
    __radd__, __rmul__ = __add__, __mul__

def sen(x): return Dual(math.sin(x.s), math.cos(x.s) * x.t)
def exp(x): return Dual(math.exp(x.s), math.exp(x.s) * x.t)

# Cualquier programa escrito con esas operaciones se deriva solo.
def cadena(w):
    return exp(sen(w * w))

y = cadena(Dual(0.8, 1.0))
print(f"valor {y.s:.6f}   derivada {y.t:.6f}")
mano = math.exp(math.sin(.64)) * math.cos(.64) * 1.6
print(f"a mano: {mano:.6f}")

# Con ciclos y condiciones también funciona.
def con_ciclo(w):
    s = Dual(0.0)
    for k in range(1, 6):
        s = s + (k * w * w if s.s < 5 else sen(w))
    return s

y, h = con_ciclo(Dual(1.1, 1.0)), 1e-6
mas, menos = con_ciclo(Dual(1.1 + h)), con_ciclo(Dual(1.1 - h))
num = (mas.s - menos.s) / (2 * h)
print(f"derivada {y.t:.6f}   con diferencias {num:.6f}")
