"""deriva: una biblioteca pequeña de diferenciación automática sobre NumPy.

Se construye en la lección 8.6 del curso y la usan los programas de los demás capítulos. Tiene los dos modos.

    grad(f)(w)              gradiente, con el modo hacia atrás
    valor_y_grad(f)(w)      el valor y el gradiente
    vjp(f, w)               el valor y la función u -> VJP
    jvp(f, w, v)            el valor y el JVP, con el modo hacia adelante
    hvp(f, w, v)            hessiana por vector: el JVP del gradiente
    jacobiana(f)(w)         matriz jacobiana, una columna por JVP

Los programas se escriben con las funciones de este módulo (exp, tanh, suma, …) y con las operaciones de Python.
Los dos modos se pueden anidar, porque cada regla está escrita con las mismas operaciones que se derivan.
"""
import numpy as np

# ---------- Un valor que recuerda cómo se calculó ----------
class Nodo:
    """Valor de una operación, con sus entradas y las VJP que regresan una cotangente a cada una."""
    __array_priority__ = 100
    def __init__(self, valor, entradas=(), nivel=0):
        self.valor, self.entradas, self.nivel = valor, entradas, nivel
    forma = property(lambda s: forma(s)); shape = forma; T = property(lambda s: transpone(s))
    __add__ = __radd__ = lambda a, b: mas(a, b)
    __mul__ = __rmul__ = lambda a, b: por(a, b)
    __neg__ = lambda a: por(a, -1.0)
    __sub__ = lambda a, b: mas(a, por(b, -1.0)); __rsub__ = lambda a, b: mas(b, por(a, -1.0))
    __truediv__ = lambda a, b: por(a, potencia(b, -1.0)); __rtruediv__ = lambda a, b: por(b, potencia(a, -1.0))
    __pow__ = lambda a, n: potencia(a, n)
    __matmul__ = lambda a, b: matmul(a, b); __rmatmul__ = lambda a, b: matmul(b, a)
    __getitem__ = lambda a, i: toma(a, i)
    __lt__ = lambda a, b: crudo(a) < crudo(b); __gt__ = lambda a, b: crudo(a) > crudo(b)
    __le__ = lambda a, b: crudo(a) <= crudo(b); __ge__ = lambda a, b: crudo(a) >= crudo(b)
    __len__ = lambda s: forma(s)[0]
    __iter__ = lambda s: (s[i] for i in range(len(s)))
    __float__ = lambda s: float(crudo(s))
    __repr__ = lambda s: f"Nodo({s.valor!r})"

class Dual:
    """Un valor y su tangente: x + ε dx."""
    __array_priority__ = 101
    def __init__(self, valor, tangente, nivel):
        self.valor, self.tangente, self.nivel = valor, tangente, nivel
for _n in list(vars(Nodo)):
    if _n not in ('__init__', '__dict__', '__weakref__', '__module__', '__doc__', '__repr__', '__static_attributes__', '__firstlineno__', '__hash__', '__qualname__') and _n not in vars(Dual):
        setattr(Dual, _n, vars(Nodo)[_n])

NIVEL = [0]                                   # cuántas derivadas hay anidadas en este momento
nivel = lambda x: getattr(x, 'nivel', 0)
def crudo(x):
    """El número que está hasta adentro."""
    while isinstance(x, (Nodo, Dual)): x = x.valor
    return x
forma = lambda x: np.shape(crudo(x))

# ---------- Primitivas ----------
def primitiva(calcula, reglas):
    """calcula(*xs) da el valor. reglas(*xs, y) da, por cada entrada, su JVP y su VJP."""
    def f(*xs):
        k = max(nivel(x) for x in xs)
        if not k: return calcula(*xs)
        mios = [i for i, x in enumerate(xs) if nivel(x) == k]
        ys = [x.valor if i in mios else x for i, x in enumerate(xs)]
        y = f(*ys); r = reglas(*ys, y)
        if isinstance(xs[mios[0]], Dual):
            t = r[mios[0]][0](xs[mios[0]].tangente)
            for i in mios[1:]: t = mas(t, r[i][0](xs[i].tangente))
            return Dual(y, t, k)
        return Nodo(y, [(xs[i], r[i][1]) for i in mios], k)
    return f

def encoge(u, s):
    """La adjunta de repetir un arreglo para que las formas coincidan es sumar."""
    n = len(forma(u)) - len(s)
    ejes = tuple(range(n)) + tuple(i + n for i, m in enumerate(s) if m == 1 and forma(u)[i + n] != 1)
    return reforma(suma(u, ejes), s) if ejes or n else u
def extiende(x, s): return x if forma(x) == tuple(s) else _extiende(x, tuple(s))

mas = primitiva(lambda a, b: np.add(a, b), lambda a, b, y: [
    (lambda v: extiende(v, forma(y)), lambda u: encoge(u, forma(a))),
    (lambda v: extiende(v, forma(y)), lambda u: encoge(u, forma(b)))])
por = primitiva(lambda a, b: np.multiply(a, b), lambda a, b, y: [
    (lambda v: por(v, b), lambda u: encoge(por(u, b), forma(a))),
    (lambda v: por(a, v), lambda u: encoge(por(u, a), forma(b)))])

def _elemento(f, d):
    """Una función que se aplica entrada por entrada: su jacobiana es diagonal y es su propia adjunta."""
    def reglas(x, y):
        g = lambda t: por(t, d(x, y))
        return [(g, g)]
    return primitiva(f, reglas)
exp = _elemento(np.exp, lambda x, y: y)
log = _elemento(np.log, lambda x, y: potencia(x, -1.0))
sen = _elemento(np.sin, lambda x, y: cos(x))
cos = _elemento(np.cos, lambda x, y: por(sen(x), -1.0))
tanh = _elemento(np.tanh, lambda x, y: 1.0 - y * y)
relu = _elemento(lambda x: np.maximum(x, 0.0), lambda x, y: (crudo(x) > 0) * 1.0)
absoluto = _elemento(np.abs, lambda x, y: np.sign(crudo(x)))
logistica = _elemento(lambda x: .5 * (1 + np.tanh(.5 * x)), lambda x, y: y * (1.0 - y))
softplus = _elemento(lambda x: np.logaddexp(x, 0.0), lambda x, y: logistica(x))
def potencia(x, n):
    return _elemento(lambda x: np.power(np.asarray(x, float), n), lambda x, y: por(potencia(x, n - 1.0), float(n)))(x) if nivel(x) else np.power(np.asarray(x, float), n)
raiz = lambda x: potencia(x, .5)

def suma(x, eje=None):
    def reglas(x, y):
        s = forma(x)
        def jala(u):
            if eje is None: return extiende(u, s)
            ejes = {e % len(s) for e in (eje if isinstance(eje, tuple) else (eje,))}
            return extiende(reforma(u, tuple(1 if i in ejes else m for i, m in enumerate(s))), s)
        return [(lambda v: suma(v, eje), jala)]
    return primitiva(lambda x: np.sum(x, axis=eje), reglas)(x)
def promedio(x, eje=None): return suma(x, eje) * (np.size(suma(np.ones(forma(x)), eje)) / np.prod(forma(x)))
def reforma(x, s): return primitiva(lambda x: np.reshape(x, s), lambda x, y: [(lambda v: reforma(v, s), lambda u: reforma(u, forma(x)))])(x)
def _extiende(x, s): return primitiva(lambda x: np.broadcast_to(x, s) + 0.0, lambda x, y: [(lambda v: extiende(v, s), lambda u: encoge(u, forma(x)))])(x)
def transpone(x): return primitiva(np.transpose, lambda x, y: [(transpone, transpone)])(x)
def _producto(A, B):
    if len(forma(A)) == 1 and len(forma(B)) == 1: return suma(por(A, B))
    return primitiva(np.matmul, lambda A, B, y: [
        (lambda V: matmul(V, B), lambda U: exterior(U, B) if len(forma(B)) == 1 else matmul(U, transpone(B)) if len(forma(A)) == 2 else matmul(B, U)),
        (lambda V: matmul(A, V), lambda U: exterior(A, U) if len(forma(A)) == 1 else matmul(transpone(A), U))])(A, B)
matmul = _producto
def exterior(a, b): return por(reforma(a, forma(a) + (1,)), reforma(b, (1,) + forma(b)))
def toma(x, i):
    def pone(u, s):
        def calcula(u):
            z = np.zeros(s); np.add.at(z, i, u); return z
        return primitiva(calcula, lambda u, y: [(lambda v: pone(v, s), lambda w: toma(w, i))])(u)
    return primitiva(lambda x: x[i], lambda x, y: [(lambda v: toma(v, i), lambda u: pone(u, forma(x)))])(x)
def junta(xs, eje=0):
    """Pega una lista de valores a lo largo de un eje nuevo."""
    xs = list(xs)
    def regla(i): return (lambda v: junta([v if j == i else np.zeros(forma(xs[j])) for j in range(len(xs))], eje), lambda u: toma(u, (slice(None),) * eje + (i,)))
    return primitiva(lambda *a: np.stack([np.asarray(crudo(x), float) for x in a], eje), lambda *a: [regla(i) for i in range(len(xs))])(*xs)
def maximo(x, eje=None):
    def reglas(x, y):
        c = crudo(x); m = c == np.max(c, axis=eje, keepdims=True); m = m / m.sum(axis=eje, keepdims=True)
        def jala(u): return por(u if eje is None else reforma(u, tuple(1 if i == eje % len(forma(x)) else n for i, n in enumerate(forma(x)))), m)
        return [(lambda v: suma(por(v, m), eje), jala)]
    return primitiva(lambda x: np.max(x, axis=eje), reglas)(x)
def logsumexp(x, eje=None):
    c = np.max(crudo(x), axis=eje, keepdims=True); s = suma(exp(x - c), eje)
    return log(s) + (np.max(crudo(x)) if eje is None else np.squeeze(c, eje))
def softargmax(x, eje=-1):
    z = exp(x - np.max(crudo(x), axis=eje, keepdims=True)); s = suma(z, eje)
    return z / (s if len(forma(x)) == 1 else reforma(s, tuple(1 if i == eje % len(forma(x)) else n for i, n in enumerate(forma(x)))))

# ---------- Los dos modos ----------
def jvp(f, w, v):
    """Hacia adelante: cada valor viaja con su tangente."""
    NIVEL[0] += 1; k = NIVEL[0]
    try: y = f(Dual(w, v, k))
    finally: NIVEL[0] -= 1
    return (y.valor, y.tangente) if nivel(y) == k else (y, np.zeros(forma(y)))

def vjp(f, w):
    """Hacia atrás: se corre el programa, se guarda la gráfica y se regresa con una cotangente."""
    NIVEL[0] += 1; k = NIVEL[0]; raiz_ = Nodo(w, (), k)
    try: y = f(raiz_)
    finally: NIVEL[0] -= 1
    if nivel(y) != k: return y, lambda u: np.zeros(forma(w))
    orden, vistos = [], set()
    def visita(n):                            # orden topológico, sin recursión
        pila = [(n, False)]
        while pila:
            n, listo = pila.pop()
            if listo: orden.append(n); continue
            if id(n) in vistos: continue
            vistos.add(id(n)); pila.append((n, True)); pila.extend((e, False) for e, _ in n.entradas)
    visita(y)
    def regresa(u):
        cot = {id(y): u}
        for n in reversed(orden):
            c = cot.pop(id(n)) if n is not raiz_ else None
            for e, jala in n.entradas:
                p = jala(c); cot[id(e)] = mas(cot[id(e)], p) if id(e) in cot else p
        return cot.get(id(raiz_), np.zeros(forma(w)))
    return y.valor, regresa

def valor_y_grad(f):
    def g(w):
        y, regresa = vjp(f, w)
        if forma(y) != (): raise ValueError('El gradiente es para funciones que contestan un solo número')
        return y, regresa(1.0)
    return g
grad = lambda f: lambda w: valor_y_grad(f)(w)[1]
hvp = lambda f, w, v: jvp(grad(f), w, v)[1]
def jacobiana(f):
    def J(w):
        w = np.asarray(w, float); n = w.size
        return np.stack([np.ravel(crudo(jvp(f, w, e.reshape(w.shape))[1])) for e in np.eye(n)], axis=1)
    return J
hessiana = lambda f: lambda w: jacobiana(grad(f))(w)
