"""Conservative continuous margin for the frozen Proteus box; Python + mpmath 1.3."""
from mpmath import iv
from itertools import product
import math

iv.dps = 30
I = iv.mpf
g0, g1 = I('.04'), I('.06')
natural = iv.sqrt((iv.pi/2)**2 + I('.05')**2)
noise = I('.02') * I('1.5522414956406942')
theta = I('1.192782905408122')

def cells(lo, hi, n):
    return [I([(lo+(hi-lo)*i/n).a,(lo+(hi-lo)*(i+1)/n).b]) for i in range(n)]

def bounds(width, causal):
    w = I(width)
    worst = float('inf')
    for g, factor, read in product(cells(g0,g1,2),cells(I('.99'),I('1.01'),4),
                                    cells(I('4.48'),I('4.52'),2)):
        omega = natural * factor
        damped = iv.sqrt(omega**2-g**2)
        reset = I('.005') * iv.sqrt(1 + 1/omega**2)
        weights = []
        for i in range(4):
            delay = read - i - I(['-.02','.02'])
            start = I(0) if causal else -w/2
            h = I(0)
            for shift in cells(start,start+w,12):
                age = delay-shift
                h += iv.exp(-g*age) * iv.sin(damped*age)/damped
            weights.append(h/12)
        for signs in product((1,-1),repeat=4):
            score = sum(a*b for a,b in zip(signs,weights))
            margin = score-theta if signs==(1,-1,-1,1) else theta-score
            worst = min(worst,math.nextafter(float((margin-reset-noise).a),-math.inf))
    return worst

if __name__ == '__main__':
    for w in ('.02','.04','.08','.10','.20','.40'):
        print(w, *(f'{bounds(w,c):.7f}' for c in (False,True)),flush=True)
