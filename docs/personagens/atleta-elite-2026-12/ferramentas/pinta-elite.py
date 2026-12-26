# limpa a textura do atleta de elite: cada pixel sabe em que ponto do corpo cai (posição na malha de repouso)
import json,struct,io,numpy as np,sys
from PIL import Image
from scipy.spatial import cKDTree
b=open('m2.glb','rb').read(); L=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+L]); B=b[28+L:]
def acc(i):
    a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; t={5126:np.float32,5123:np.uint16,5125:np.uint32}[a['componentType']]; c={'SCALAR':1,'VEC2':2,'VEC3':3}[a['type']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); st=v.get('byteStride') or np.dtype(t).itemsize*c
    return np.lib.stride_tricks.as_strided(np.frombuffer(B,np.uint8,offset=o)[:st*(a['count']-1)+np.dtype(t).itemsize*c],(a['count'],np.dtype(t).itemsize*c),(st,1)).copy().view(t).reshape(-1,c)
p=j['meshes'][0]['primitives'][0]; P=acc(p['attributes']['POSITION']).astype(float); N=acc(p['attributes']['NORMAL']).astype(float); U=acc(p['attributes']['TEXCOORD_0']).astype(float); I=acc(p['indices']).reshape(-1,3).astype(int)
im=j['images'][0]; v=j['bufferViews'][im['bufferView']]; BARRA=.8815; T=np.array(Image.open(io.BytesIO(B[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']])).convert('RGB')).astype(np.float32); n=T.shape[0]
pos=np.full((n,n,3),np.nan,np.float32); nor=np.zeros((n,n,3),np.float32)
for t in I:
    u=U[t]*n-0.5; x0,y0=np.floor(u.min(0)).astype(int)-1; x1,y1=np.ceil(u.max(0)).astype(int)+1; x0,y0=max(x0,0),max(y0,0); x1,y1=min(x1,n-1),min(y1,n-1)
    if x1<x0 or y1<y0: continue
    X,Y=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1)); d=(u[1,0]-u[0,0])*(u[2,1]-u[0,1])-(u[2,0]-u[0,0])*(u[1,1]-u[0,1])
    if abs(d)<1e-9: continue
    w1=((X-u[0,0])*(u[2,1]-u[0,1])-(u[2,0]-u[0,0])*(Y-u[0,1]))/d; w2=((u[1,0]-u[0,0])*(Y-u[0,1])-(X-u[0,0])*(u[1,1]-u[0,1]))/d; w0=1-w1-w2; m=(w0>-.05)&(w1>-.05)&(w2>-.05)
    pos[Y[m],X[m]]=(w0[m,None]*P[t[0]]+w1[m,None]*P[t[1]]+w2[m,None]*P[t[2]]); nor[Y[m],X[m]]=(w0[m,None]*N[t[0]]+w1[m,None]*N[t[1]]+w2[m,None]*N[t[2]])
f=1.75/np.ptp(P[:,1]); P=P*f; pos*=f; ok=~np.isnan(pos[...,0]); y0=P[:,1].min(); h=pos[...,1]-y0; ax=np.abs(pos[...,0]); lum=T.mean(-1); sat=T.max(-1)-T.min(-1); pele=(T[...,0]>T[...,2]*1.35)&(lum>95)&(T[...,0]<235)
def troca(ruim,bom,rot,k=24,m=6000):
    """pinta `ruim` com a média dos vizinhos no corpo (3D) entre os pixels `bom`"""
    r,c=np.nonzero(ruim); a,d=np.nonzero(bom); s=np.random.default_rng(1).permutation(len(a))[:m]; q=cKDTree(pos[a[s],d[s]]); di,i=q.query(pos[r,c],k); w=1/(di+0.004); w/=w.sum(1,keepdims=True); T[r,c]=(T[a[s],d[s]][i]*w[...,None]).sum(1); print(rot,len(r),'px')

from scipy.ndimage import binary_dilation as dil, gaussian_filter1d, median_filter, distance_transform_edt
R,G,Bz=T[...,0].copy(),T[...,1].copy(),T[...,2].copy(); z=pos[...,2]; nx=np.abs(nor[...,0])/np.maximum(1e-6,np.linalg.norm(nor,axis=-1)); coral=(R>140)&(R>G*1.55)&(R>Bz*1.55); azul=(lum<75)&(Bz>R*1.12); pele=ok&~coral&(R>Bz*1.35)&(R<G*1.62)&(lum>55)&(lum<185); preto=(lum<30)&(sat<13)&(h<.912)
# canela: mancha branca acima da meia (a barra da meia fica como está)
topo=[np.percentile(h[ok&(sat<30)&(lum>185)&(h>.15)&(h<.275)&(np.sign(pos[...,0])==l)],99.5) for l in (-1,1)]; print('topo da meia',np.round(topo,3)); tm=max(topo)
mc=ok&(h>tm-.002)&(h<.36)&(ax<.25)&dil(ok&(h>tm+.004)&(h<.36)&(ax<.25)&((lum>118)&(sat<75)|(lum>150)),iterations=14)&(h>tm+.002); troca(mc,ok&pele&(h>tm+.006)&(h<.40)&(ax<.25)&~dil(mc,iterations=6),'mancha da canela')
# camiseta: faixa azul da lateral com borda reta
K0=np.median(T[ok&coral&(h>1.0)&(h<1.2)&(nx<.3)],0); A0=np.median(T[ok&azul&(h>.95)&(h<1.2)&(nx>.5)],0); print('coral',K0,'azul',A0); tr=ok&(h>.880)&(h<1.32)&(ax>.06)&(ax<.215)&~pele&~preto
for lado in (-1,1):
    q=tr&(np.sign(pos[...,0])==lado); hs=np.arange(.895,1.30,.012); A=[]
    for k0 in hs:
        m=q&azul&(np.abs(h-k0)<.009)&(nx>.3); A.append(np.percentile(z[m],[1.5,98.5]) if m.sum()>40 else [np.nan]*2)
    A=np.array(A); v=~np.isnan(A[:,0]); print('lado',lado,'azul de',hs[v][0].round(3),'a',hs[v][-1].round(3)); cima=hs[v][-1]
    A=np.array([gaussian_filter1d(median_filter(np.interp(hs,hs[v],A[v,i]),9,mode='nearest'),3,mode='nearest') for i in (0,1)]).T; print('  trás',A[::6,0].round(3),'frente',A[::6,1].round(3)); a,b=np.interp(h,hs,A[:,0]),np.interp(h,hs,A[:,1])
    w=np.nan_to_num(np.clip(np.minimum(z-a,b-z)/.002+.5,0,1)); perto=q&(h<cima+.001)&(nx>.12)&((np.minimum(np.abs(z-a),np.abs(z-b))<.037)|((w>0)&~azul)|((w<=0)&~coral))
    # luz (dobras) de cada lado vem dos vizinhos da mesma cor
    r,c=np.nonzero(perto); cols=[]
    for lim in (coral&q&~dil(~coral&ok,iterations=3),azul&q&~dil(coral,iterations=3)):
        y,x=np.nonzero(lim); s_=np.random.default_rng(2).permutation(len(y))[:9000]; t=cKDTree(pos[y[s_],x[s_]]); d,i=t.query(pos[r,c],16); g=1/(d+.004); g/=g.sum(1,keepdims=True); cols.append((T[y[s_],x[s_]][i]*g[...,None]).sum(1))
    wp=w[r,c][:,None]; T[r,c]=cols[1]*wp+cols[0]*(1-wp); print('  faixa',lado,len(r),'px')
# bermuda: riscos claros e avermelhados
be=ok&(h>.60)&(h<.872)&(ax<.24); pr=be&(lum<48); lb=np.median(lum[pr]); barra=np.percentile(h[be&pr],.5); print('bermuda luz',lb,'barra em',barra.round(3)); troca(dil(be&(h>barra+.012)&((lum>lb+22)|((R>Bz*1.25)&(R>34))),iterations=2)&be&(h>barra+.012),pr&(np.abs(lum-lb)<10),'riscos da bermuda')
# costas: retalho coral na cintura da bermuda, logo abaixo da barra da camiseta
ct=ok&coral&(z<-.05)&(ax<.10)&(h>.86)&(h<.93); bh=np.histogram(h[ct],np.arange(.86,.93,.004)); print('coral atrás por altura',list(zip(bh[1].round(3),bh[0]))); nz=nor[...,2]/np.maximum(1e-6,np.linalg.norm(nor,axis=-1))
rp=ok&(z<-.05)&(ax<.10)&(h>.86)&(h<BARRA)&((lum>26)|coral); troca(rp,pr&(z<-.03)&(h>.80),'retalho atrás')
# fora das ilhas: a cor da borda se espalha (sem isso o branco vaza nas emendas)
from scipy.ndimage import binary_erosion as ero
i=distance_transform_edt(~ero(ok,iterations=2),return_distances=False,return_indices=True); T=T[i[0],i[1]]
Image.fromarray(np.clip(T,0,255).astype(np.uint8)).save('cor.png'); print('pronto')
