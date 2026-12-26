# posição 3D e normal de cada pixel da textura: python3 mapa.py PASTA (com malha.json e cor.png de tira.mjs)
import json, numpy as np, sys
from PIL import Image
D=sys.argv[1].rstrip('/')+'/'
def carrega():
    j=json.load(open(D+'malha.json')); P=np.array(j['P']).reshape(-1,3); U=np.array(j['U']).reshape(-1,2); I=np.array(j['I']).reshape(-1,3); E=18/1.861; P=(P-[(P[:,0].min()+P[:,0].max())/2,P[:,1].min(),(P[:,2].min()+P[:,2].max())/2])*E; return P,U,I
def assa(P,U,I,N=2048):
    """posição 3D e normal de cada pixel da textura"""
    pos=np.full((N,N,3),np.nan,np.float32); nor=np.zeros((N,N,3),np.float32)
    A=P[I]; n=np.cross(A[:,1]-A[:,0],A[:,2]-A[:,0]); n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12); T=U[I]*N-0.5
    for k in range(len(I)):
        t=T[k]; x0,y0=np.floor(t.min(0)).astype(int); x1,y1=np.ceil(t.max(0)).astype(int); x0,y0=max(x0,0),max(y0,0); x1,y1=min(x1,N-1),min(y1,N-1)
        if x1<x0 or y1<y0: continue
        X,Y=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1)); d=(t[1,1]-t[2,1])*(t[0,0]-t[2,0])+(t[2,0]-t[1,0])*(t[0,1]-t[2,1])
        if abs(d)<1e-9: continue
        a=((t[1,1]-t[2,1])*(X-t[2,0])+(t[2,0]-t[1,0])*(Y-t[2,1]))/d; b=((t[2,1]-t[0,1])*(X-t[2,0])+(t[0,0]-t[2,0])*(Y-t[2,1]))/d; c=1-a-b; m=(a>=-0.35)&(b>=-0.35)&(c>=-0.35)&((a>=0)&(b>=0)&(c>=0)|np.isnan(pos[y0:y1+1,x0:x1+1,0]))
        q=a[...,None]*A[k,0]+b[...,None]*A[k,1]+c[...,None]*A[k,2]; pos[y0:y1+1,x0:x1+1][m]=q[m]; nor[y0:y1+1,x0:x1+1][m]=n[k]
    return pos,nor
if __name__=='__main__':
    P,U,I=carrega(); print('caixa',P.min(0).round(2),P.max(0).round(2)); pos,nor=assa(P,U,I); np.savez_compressed(D+'mapa.npz',pos=pos,nor=nor); print('coberto',np.isfinite(pos[...,0]).mean().round(3))
    C=np.asarray(Image.open(D+'cor.png').convert('RGB')).astype(float); f=np.isfinite(pos[...,0]); red=(C[...,0]-np.maximum(C[...,1],C[...,2]))>70
    alto=f&(pos[...,1]>4.3); print('alto y',np.percentile(pos[alto][:,1],[0,5,25,50,75,95,100]).round(2))
    lat=alto&(abs(nor[...,1])<0.3); v=pos[lat]; 
    for e,nm in ((0,'x'),(2,'z')): h,b=np.histogram(v[:,e],40); print(nm,[(round(b[i],1),int(h[i])) for i in range(40) if h[i]>2000])
    r=lat&red; h,b=np.histogram(pos[r][:,1],30); print('faixa vermelha y',[(round(b[i],2),int(h[i])) for i in range(30) if h[i]>50])
    bx=f&(pos[...,1]>0.5)&(pos[...,1]<3)&red; v=pos[bx]; H,xe,ze=np.histogram2d(v[:,0],v[:,2],bins=[16,18],range=[[-8,8],[-9,9]]); print('bombas (x,z):',[(xe[i],ze[j],int(H[i,j])) for i in range(16) for j in range(18) if H[i,j]>60]); print('y bombas',np.percentile(v[:,1],[1,10,50,90,99]).round(2))
