# casas em cima do asfalto das ruas: Ribeirão contra Americana, Campinas e Indaiatuba (mesma conta)
import json,math,glob
from shapely.geometry import Polygon,LineString
from shapely import STRtree
for f in sorted(glob.glob('public/urbano/*/percurso.json')):
    U=json.load(open(f))
    if len(U['casas'])<500: continue
    r=[LineString(x[1]).buffer(x[0]/2) for x in U['ruas'] if len(x[1])>1]; t=STRtree(r); sv=[x[2] for x in U['ruas'] if len(x[1])>1]; n1=n10=c0=nserv=0
    for c in U['casas']:
        g,l,p=c[3],c[4],c[5];ux,uz,fx,fz=math.cos(g),-math.sin(g),math.sin(g),math.cos(g)
        h=Polygon([(c[1]+ux*a*l/2+fx*b*p/2,c[2]+uz*a*l/2+fz*b*p/2) for a,b in((-1,-1),(1,-1),(1,1),(-1,1))]); k=[(h.intersection(r[j]).area,sv[j]) for j in t.query(h)]; v=sum(a for a,_ in k); w=sum(a for a,s in k if s!='service')
        n1+=v>1; n10+=v>10; nserv+=w>10
    N=len(U['casas']); print(f.split('/')[-2][-34:],'casas',N,'| >1 m²: %d (%.1f%%) | >10 m²: %d (%.1f%%) | >10 m² sem contar service: %d (%.1f%%)'%(n1,100*n1/N,n10,100*n10/N,nserv,100*nserv/N))
