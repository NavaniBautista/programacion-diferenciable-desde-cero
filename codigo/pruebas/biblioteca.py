"""Comprueba deriva.py contra diferencias finitas y, si está instalado, contra JAX."""
import sys
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import deriva as d

azar = np.random.default_rng(0); A, B = azar.normal(size=(4, 4)), azar.normal(size=(3, 4)); x0 = azar.normal(size=4)
def red(d, w): return d.suma(d.tanh(A @ w) * d.exp(d.sen(w)) + d.log(1.0 + w * w))
def mezclas(d, w): return d.logsumexp(B @ w) + d.suma(d.softplus(w) ** 2) / (1.0 + d.suma(w * w)) - d.promedio(d.logistica(w))
def matrices(d, w):
    W = d.reforma(w, (2, 2)); Y = d.tanh(W @ W.T) @ W
    return d.suma(Y * Y) + d.suma(d.transpone(W)[0] * w[1:3]) + d.suma(d.softargmax(Y, 1)[:, 0])
def ciclo(d, w):
    s = w
    for k in range(6): s = d.sen(A @ s) + .5 * s
    return d.suma(d.junta([s[0] * s[1], s[2] ** 3, d.raiz(1.0 + s[3] ** 2)]))
def picos(d, w): return d.maximo(B @ w) + d.suma(d.relu(w)) + d.suma(d.absoluto(w - .3))
casos = [red, mezclas, matrices, ciclo, picos]

def cerca(a, b, que, tol=1e-6):
    e = np.max(np.abs(np.asarray(a) - np.asarray(b))) / (1 + np.max(np.abs(b)))
    assert e < tol, f'{que}: error {e}'

for c in casos:
    f = lambda w: c(d, w); v = azar.normal(size=4); h = 1e-6; n = c.__name__
    g = d.grad(f)(x0); num = np.array([(f(x0 + h * e) - f(x0 - h * e)) / (2 * h) for e in np.eye(4)])
    cerca(g, num, n + ' gradiente'); cerca(d.jvp(f, x0, v)[1], g @ v, n + ' jvp', 1e-10)
    if c is picos: continue
    gn = lambda w: d.grad(f)(w); cerca(d.hvp(f, x0, v), (gn(x0 + h * v) - gn(x0 - h * v)) / (2 * h), n + ' hvp', 1e-5)
    H = d.hessiana(f)(x0); cerca(H, H.T, n + ' hessiana simétrica', 1e-10)
    cerca(d.grad(lambda w: d.suma(d.grad(f)(w) * v))(x0), H @ v, n + ' gradiente del gradiente', 1e-10)
    cerca(d.jvp(lambda w: d.jvp(f, w, v)[1], x0, v)[1], v @ H @ v, n + ' adelante sobre adelante', 1e-10)
    cerca(d.grad(lambda w: d.jvp(f, w, v)[1])(x0), H @ v, n + ' atrás sobre adelante', 1e-10)
print(len(casos), 'funciones contra diferencias finitas, en los dos modos y anidados.')

try:
    import jax, jax.numpy as jnp
except ImportError:
    print('JAX no está instalado: se omite esa comparación.')
else:
    jax.config.update('jax_enable_x64', True)
    class J:
        suma = staticmethod(lambda x, eje=None: jnp.sum(x, axis=eje)); promedio = staticmethod(lambda x, eje=None: jnp.mean(x, axis=eje))
        exp, log, sen, tanh, raiz = map(staticmethod, (jnp.exp, jnp.log, jnp.sin, jnp.tanh, jnp.sqrt)); absoluto = staticmethod(jnp.abs)
        relu, softplus, logistica = map(staticmethod, (jax.nn.relu, jax.nn.softplus, jax.nn.sigmoid))
        logsumexp = staticmethod(lambda x, eje=None: jax.nn.logsumexp(x, axis=eje)); softargmax = staticmethod(lambda x, eje=-1: jax.nn.softmax(x, axis=eje))
        reforma, transpone = staticmethod(jnp.reshape), staticmethod(jnp.transpose); junta = staticmethod(lambda xs, eje=0: jnp.stack(xs, eje)); maximo = staticmethod(lambda x, eje=None: jnp.max(x, axis=eje))
    for c in casos:
        f, fj = (lambda w: c(d, w)), (lambda w: c(J, w)); n = c.__name__
        cerca(f(x0), fj(x0), n + ' valor (JAX)', 1e-12); cerca(d.grad(f)(x0), jax.grad(fj)(x0), n + ' gradiente (JAX)', 1e-12)
        cerca(d.hessiana(f)(x0), jax.hessian(fj)(x0), n + ' hessiana (JAX)', 1e-10)
    print(len(casos), 'funciones contra JAX', jax.__version__ + ': valor, gradiente y hessiana.')
