import sys,math,json; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from planta import *; from scipy import ndimage as nd
x0,x1,f0,f1,k=-150,165,-85,205,5
w,h=int((x1-x0)*k),int((f1-f0)*k); p0=np.array(px(*loc2ll(0,0))); ex=np.array(px(*loc2ll(1,0)))-p0; ef=np.array(px(*loc2ll(0,1)))-p0
X,F=np.meshgrid(x0+(np.arange(w)+.5)/k,f1-(np.arange(h)+.5)/k); u=p0[0]+X*ex[0]+F*ef[0]; t=p0[1]+X*ex[1]+F*ef[1]
A=np.stack([nd.map_coordinates(im[...,c],[t,u],order=1,cval=0) for c in range(3)],-1); ok=(t>75)&(t<H-120)&(u>5)&(u<W-5)
r,g,b=[A[...,i] for i in range(3)]; L=A.mean(-1); m=nd.gaussian_filter(L,3); dv=np.sqrt(np.maximum(0,nd.gaussian_filter(L*L,3)-m*m))
G=nd.gaussian_filter(A,(2.5,2.5,0)); verde=(G[...,1]>G[...,0]*1.02)&(G[...,1]>G[...,2]*1.12)
# gramado: claro e liso; copa: verde mais escuro ou com textura forte
copa=ok&verde&((nd.gaussian_filter(L,4)<92)|(dv>17))
copa=nd.binary_opening(nd.binary_closing(copa,iterations=3),iterations=4)
# pico de copa: dentro da máscara, ponderado pela luz (o topo é mais claro)
D=nd.distance_transform_edt(copa)/k; Lz=nd.gaussian_filter(np.where(copa,L,60),7); Q=nd.gaussian_filter(np.minimum(D,5.5),4)+Lz*0.035
pk=(Q==nd.maximum_filter(Q,size=int(4.4*k)))&copa&(D>1.1); ys,xs=np.nonzero(pk); T=[]
for y,x in zip(ys,xs):
    X_,F_=X[y,x],F[y,x]; T.append([X_,F_,float(D[y,x])])
# raio: metade da distância ao vizinho, limitado pela borda da copa
P=np.array(T); 
for i,q in enumerate(T):
    d=np.sort(np.hypot(P[:,0]-q[0],P[:,1]-q[1]))[1:4].mean(); q[2]=float(np.clip(max(q[2]*1.05,min(d*0.62,6.5)),1.6,7))
# mata fechada: onde sobra copa sem árvore, põe outra no ponto mais fundo da sobra
YY,XX=np.mgrid[0:h,0:w]; falta=copa.copy()
def tira(x,f,q):
    cx,cy=(x-x0)*k,(f1-f)*k; a,b,c,d=max(0,int(cy-q*k)),int(cy+q*k)+1,max(0,int(cx-q*k)),int(cx+q*k)+1; s=np.s_[a:b,c:d]; falta[s]&=((XX[s]-cx)**2+(YY[s]-cy)**2)>(q*k)**2
for a,c,q in T: tira(a,c,q*.92)
n0=len(T)
for _ in range(400):
    d=nd.distance_transform_edt(falta[::2,::2])*2/k; i=np.unravel_index(d.argmax(),d.shape); v=float(d[i])
    if v<1.5: break
    q=min(6,max(2.6,v*1.5)); a,c=float(X[i[0]*2,i[1]*2]),float(F[i[0]*2,i[1]*2]); T.append([a,c,q]); tira(a,c,q*.92)
json.dump(T,open(S+'/t50/arv0.json','w')); print(n0,len(T))
o=Image.fromarray(A.clip(0,255).astype('uint8')); d=ImageDraw.Draw(o)
for a,c,q in T: X_,Y_=(a-x0)*k,(f1-c)*k; d.ellipse([X_-q*k,Y_-q*k,X_+q*k,Y_+q*k],outline=(255,0,60),width=2)
o.save(S+'/t50/arv.png')
