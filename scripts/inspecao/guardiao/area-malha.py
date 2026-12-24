# área de verdade dos triângulos de cada superfície da malha x área que devia ter (perda = buraco na rua ou calçada do jogo)
import json,sys,glob,numpy as np
from shapely.geometry import LineString
from shapely.ops import unary_union
def marca(l):   # marca d'água: 0 = vértice novo; k = maior - k
    out=[]; m=0
    for v in l:
        i=m-v; out.append(i)
        if v==0: m+=1
    return np.array(out)
for f in sys.argv[1:]:
    m=json.load(open(f)); print(f.split('/')[-2][-34:],f.split('/')[-1])
    for cam,cl in m['camadas'].items():
        for n,d in cl.items():
            x=np.cumsum(d['x'])/1000; z=np.cumsum(d['z'])/1000; t=marca(d['t']).reshape(-1,3)
            assert t.min()>=0 and t.max()<len(x),(t.min(),t.max(),len(x))
            a=np.abs((x[t[:,1]]-x[t[:,0]])*(z[t[:,2]]-z[t[:,0]])-(z[t[:,1]]-z[t[:,0]])*(x[t[:,2]]-x[t[:,0]]))/2
            print('   %-6s %-8s triângulos %6d  área desenhada %8.0f m²  maior triângulo %.1f m²'%(cam,n,len(t),a.sum(),a.max()))
