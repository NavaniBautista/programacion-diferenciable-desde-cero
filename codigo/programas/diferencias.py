import numpy as np

f = lambda x: np.log(1 + np.exp(x))
exacta = 1 / (1 + np.exp(-1.0))         # derivada en w = 1
w = 1.0

def adelante(d): return (f(w + d) - f(w)) / d
def centrada(d): return (f(w + d) - f(w - d)) / (2 * d)
#? El paso complejo: la parte imaginaria de f evaluada en w + i d, dividida entre d. => def compleja(d): return ...
def compleja(d): return np.imag(f(w + 1j * d)) / d
#/

def orden(x):                           # 0.0007 -> 1e-03
    if x < 1e-15: return "0"
    return f"1e{int(np.round(np.log10(x))):+03d}"

print("  delta   adelante  centrada  compleja")
for k in range(1, 14, 2):
    d = 10.0**-k
    formas = (adelante, centrada, compleja)
    e = [orden(abs(g(d) - exacta)) for g in formas]
    print(f"  1e-{k:02d}  {e[0]:>8}  {e[1]:>8}  {e[2]:>8}")
