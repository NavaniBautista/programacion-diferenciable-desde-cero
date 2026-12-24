import numpy as np

# Diez datos que siguen, más o menos, la recta y = 2 + 0.5 x.
x = np.arange(10.0)
ruido = np.array([.3, -.2, .1, .4, -.5, .2, -.1, -.3, .2, -.1])
y = 2 + 0.5 * x + ruido

def error(a, b):
    return np.mean((a + b * x - y) ** 2)

a, b = 0.0, 0.0
for paso in range(2001):
    falta = a + b * x - y          # lo que sobra o falta en cada dato
    da = np.mean(2 * falta)        # derivada del error respecto a la altura
    #? La derivada respecto a la pendiente. ¿Qué multiplica a b en cada dato? => db = np.mean(2 * falta)
    db = np.mean(2 * falta * x)
    #/
    if paso % 500 == 0:
        print(f"paso {paso:4d}  a={a:6.3f}  b={b:6.3f}  error={error(a, b):.4f}")
    a, b = a - 0.02 * da, b - 0.02 * db
