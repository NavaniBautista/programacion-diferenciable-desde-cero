import math

class Var:
    """Un valor que recuerda de quién salió y con qué derivada."""
    def __init__(self, valor, padres=()):
        self.valor, self.padres, self.grad = valor, padres, 0.0
    def __add__(self, o):
        return Var(self.valor + o.valor, [(self, 1.0), (o, 1.0)])
    def __mul__(self, o):
        #? Los dos padres de un producto, cada uno con su derivada. => padres = [(self, ...), (o, ...)]
        padres = [(self, o.valor), (o, self.valor)]
        #/
        return Var(self.valor * o.valor, padres)

def exp(x):
    y = math.exp(x.valor)
    return Var(y, [(x, y)])
def raiz(x):
    y = math.sqrt(x.valor)
    return Var(y, [(x, .5 / y)])

def regresa(y):
    orden, vistos = [], set()
    def visita(n):                      # primero los padres
        if n not in vistos:
            vistos.add(n)
            for p, _ in n.padres: visita(p)
            orden.append(n)
    visita(y)
    y.grad = 1.0
    for n in reversed(orden):           # del final al principio
        for p, derivada in n.padres:
            #? Se acumula: si un valor se usó varias veces, le llega de varios lados. => p.grad = ...
            p.grad += n.grad * derivada
            #/

x1, x2 = Var(0.5), Var(1.0)
s4 = x2 * exp(x1)
y = s4 * raiz(x1 + s4)
regresa(y)
print(f"f(x1, x2)  = {y.valor:.6f}")
print(f"df/dx1     = {x1.grad:.6f}")
print(f"df/dx2     = {x2.grad:.6f}")

f = lambda a, b: b*math.exp(a) * math.sqrt(a + b*math.exp(a))
h = 1e-6
print(f"numérica 1 = {(f(.5 + h, 1) - f(.5 - h, 1)) / (2*h):.6f}")
print(f"numérica 2 = {(f(.5, 1 + h) - f(.5, 1 - h)) / (2*h):.6f}")
