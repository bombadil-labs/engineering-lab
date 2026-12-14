"""Tighter enclosure for the same frozen causal width .40, with adaptive cells."""
from envelope import I, iv, cells, natural, noise, theta
from itertools import product
import math

def certify(g,f,read,level=0):
    global count
    count += 1
    omega = natural*f
    d = iv.sqrt(omega**2-g**2)
    width = I('.40')
    # Bound each average by a composite midpoint enclosure with uniform curvature.
    # On the box, |h''| <= d + g^2/d + 2g < 1.72.
    weights=[]
    n=8
    error=I('1.72')*(width/n)**2/24
    for i in range(4):
        ages=read-i-I(['-.02','.02'])
        weight=I(0)
        for j in range(n):
            age=ages-width*(2*j+1)/(2*n)
            weight+=iv.exp(-g*age)*iv.sin(d*age)/d
        weights.append(weight/n + I([-error.b,error.b]))
    # Worst possible homogeneous displacement over the original independent reset box.
    t=read+I('.25')
    reset=I('.005')*iv.exp(-g*t)*(abs(iv.cos(d*t)+g*iv.sin(d*t)/d)+abs(iv.sin(d*t)/d))
    vals=[]
    for signs in product((1,-1),repeat=4):
        score=sum(a*w for a,w in zip(signs,weights))
        margin=score-theta if signs==(1,-1,-1,1) else theta-score
        vals.append(math.nextafter(float((margin-noise-reset).a),-math.inf))
    low=min(vals)
    if low>0.005 or level>=15:
        return low
    axis=(1,0,2)[level%3]
    args=[g,f,read]
    bounds=[]
    for child in cells(args[axis].a,args[axis].b,2):
        sub=args[:]; sub[axis]=child
        bounds.append(certify(*sub,level+1))
    return min(bounds)

if __name__ == '__main__':
    count=0
    result=certify(I(['.04','.06']),I(['.99','1.01']),I(['4.48','4.52']))
    print('causal .40 lower bound',result,'boxes evaluated',count)
