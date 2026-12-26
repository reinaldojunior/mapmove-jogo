# limpa a textura da corredora: cada pixel sabe em que ponto do corpo cai (posição na malha de repouso)
import json,struct,io,numpy as np,sys
from PIL import Image
from scipy.spatial import cKDTree
b=open('m2u.glb','rb').read(); L=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+L]); B=b[28+L:]
def acc(i):
    a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; t={5126:np.float32,5123:np.uint16,5125:np.uint32}[a['componentType']]; c={'SCALAR':1,'VEC2':2,'VEC3':3}[a['type']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); st=v.get('byteStride') or np.dtype(t).itemsize*c
    return np.lib.stride_tricks.as_strided(np.frombuffer(B,np.uint8,offset=o)[:st*(a['count']-1)+np.dtype(t).itemsize*c],(a['count'],np.dtype(t).itemsize*c),(st,1)).copy().view(t).reshape(-1,c)
p=j['meshes'][0]['primitives'][0]; P=acc(p['attributes']['POSITION']).astype(float); N=acc(p['attributes']['NORMAL']).astype(float); U=acc(p['attributes']['TEXCOORD_0']).astype(float); I=acc(p['indices']).reshape(-1,3).astype(int)
im=j['images'][0]; v=j['bufferViews'][im['bufferView']]; T=np.array(Image.open(io.BytesIO(B[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']])).convert('RGB')).astype(np.float32); n=T.shape[0]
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

from scipy.ndimage import binary_dilation as dil, binary_erosion as ero, gaussian_filter1d
R,G,Bz=T[...,0].copy(),T[...,1].copy(),T[...,2].copy(); z=pos[...,2]; nx=np.abs(nor[...,0])/np.maximum(1e-6,np.linalg.norm(nor,axis=-1)); rosa=(R>110)&(R>G*1.9)&(R>Bz*1.15); preto=(lum<58)&(sat<40)
orig=T.copy(); rosado=(G<R*.58)&(R>62)&(sat>30); pele&=~rosado
# canela: mancha branca acima da meia
mc=ok&(h>.29)&(h<.40)&(ax<.25)&dil(ok&(h>.294)&(h<.40)&(sat<62)&(lum>140),iterations=12); mc&=(h>.291); troca(mc,ok&pele&(h>.30)&(h<.44)&~mc,'mancha da canela')
# coxa: riscos escuros e rosa que escorrem da barra do short
cx=ok&(h>.55)&(h<.79)&(ax<.27); bar=cx&pele&~rosa; print('pele da coxa até',np.round(np.percentile(h[bar],[50,99,99.9]),3))
top=np.percentile(h[bar],99.5); cla=np.median(lum[ok&pele&(h>.55)&(h<.62)&(ax<.27)]); print('luz da pele',cla); br=cx&(h>.60)&(h<top)&~preto&(lum<cla*.90)&(R>Bz*1.12)&~(rosa&(R>150)&(G<70)); troca(dil(br,iterations=2)&cx&~preto,cx&pele&(lum>cla*.93)&(h<.70),'riscos da coxa')
# mãos: borrões escuros entre os dedos
mao=ok&(h<.97)&(h>.62)&(ax>.30); lm=np.median(lum[mao]); troca(dil(mao&(lum<lm*.70),iterations=2)&mao,mao&(lum>lm*.88),'borrões da mão')
# camiseta: o painel preto da lateral com borda reta (o gerador deixou riscos rosa por dentro dele)
P0=np.median(T[ok&preto&(h>1.0)&(h<1.15)&(ax>.08)],0); K0=np.median(T[ok&rosa&(h>1.0)&(h<1.2)&(nx<.3)],0); print('preto',P0,'rosa',K0)
tr=ok&(h>.957)&(h<1.29)&(ax>.055)&(ax<np.interp(h,[.957,1.0,1.08,1.17,1.22,1.29],[.198,.188,.155,.145,.158,.168]))
for lado in (-1,1):
    q=tr&(np.sign(pos[...,0])==lado); hs=np.arange(.96,1.285,.015); A=[]
    for k0 in hs:
        m=q&preto&(np.abs(h-k0)<.010)&(nx>.35); A.append(np.percentile(z[m],[4,96]) if m.sum()>30 else [np.nan]*2)
    A=np.array(A); v=~np.isnan(A[:,0]); A=np.array([np.interp(hs,hs[v],A[v,i]) for i in (0,1)]).T
    from scipy.ndimage import median_filter
    A=np.array([gaussian_filter1d(median_filter(A[:,i],7,mode='nearest'),2,mode='nearest') for i in (0,1)]).T; print('painel',lado,'trás',A[::5,0].round(3),'frente',A[::5,1].round(3)); a,b=np.interp(h,hs,A[:,0]),np.interp(h,hs,A[:,1])
    dentro=np.nan_to_num(np.clip(np.minimum(z-a,b-z)/.0025+.5,0,1)); perto=q&~pele&(np.minimum(np.abs(z-a),np.abs(z-b))<.035)|q&~pele&(dentro>0)
    perto&=~((h<.99)&(lum<70)&(sat<45)&((z<a-.001)|(z>b+.001)))
    limpo=q&rosa&(lum>95)&((z<a-.004)|(z>b+.004)); perto_fora=perto&(dentro<1); troca(perto_fora&~limpo,limpo,'rosa em volta',16,12000)
    w=(dentro*perto)[...,None]; pp=q&preto&(lum<45); base=T.copy(); r_=np.nonzero(perto&(dentro>0)); 
    cor=np.where((lum<50)[...,None]&(sat<30)[...,None],orig,P0); T[:]=T*(1-w)+cor*w
# short: faixa rosa reta na lateral, resto preto
rs=ok&(h>.70)&(h<.962)&(ax>.08)&(ax<.27)&~pele&(nx>.12); S0=np.median(T[ok&preto&(h>.75)&(h<.88)&(ax<.15)],0); qs=rs&rosa&(nx>.6)
# painel rosa inteiro, abrindo para a fenda da barra; a bainha preta (1 cm junto da pele) fica
zb,zf=np.interp(h,[.79,.83,.88,.95],[-.060,-.050,-.030,-.018]),np.interp(h,[.79,.83,.88,.95],[.074,.062,.052,.048]); dp,_=cKDTree(pos[cx&pele&~rosa][::5]).query(np.nan_to_num(pos[rs],nan=9)); jp=np.full(ok.shape,9.); jp[rs]=dp
w=np.nan_to_num(np.clip(np.minimum(z-zb,zf-z)/.0022+.5,0,1)*np.clip((jp-.011)/.002+.5,0,1))*(nx>.2); lat=rs&(ax>.10)&((w>0)|rosado|(sat>22)); T[:]=np.where(lat[...,None],S0*(1-w[...,None])+K0*.95*w[...,None],T)
# costas da camiseta: marquinhas atrás do rabo de cavalo
ct=ok&(h>1.05)&(h<1.45)&(z<.0)&(z>-.112)&(ax<.11)&(nor[...,2]<0); troca(dil(ct&~rosa&~pele&(lum<100),iterations=3)&ct&~pele,ct&rosa&(lum>90),'marcas das costas')
# cabelo: fios claros soltos e ponta avermelhada
cab=ok&(h>1.30)&(lum<80)&(R<120); fio=ok&(h>1.52)&(z<.06)&(lum>=80)&(sat<70)&dil(cab,iterations=10)&~(pele&(lum>120)&ero(pele,iterations=5)); T0=cKDTree(pos[cab][::7])
r,c_=np.nonzero(ok&(h>1.52)&(lum>=62)); d,_=T0.query(pos[r,c_],12); m=(d[:,-1]<.006)|((h[r,c_]>1.66)&(z[r,c_]<.045)); f2=np.zeros_like(ok); f2[r[m],c_[m]]=True; alto=(h>1.66)&(z<.045); f2&=~((ax<.075)&(z>.055))&~(pele&ero(pele,iterations=6)&~alto); f2|=ok&alto&(lum>85); print('fio',int(fio.sum()),int(f2.sum()))
troca(dil(f2,iterations=1)&ok&(h>1.52)&~((ax<.075)&(z>.055)),cab&(lum<62)&(h>1.52),'fios claros'); rt=ok&(h>1.30)&(h<1.60)&(z<-.085)&((R>Bz*2.0)&(sat>38)|(R>95)); troca(dil(rt,iterations=2)&ok&(h<1.60)&(z<-.095)&(ax<.06)&~rosa&~(pele&(lum>115)),cab&(z<-.095)&~rt&(h>1.35),'ponta do cabelo')
# fundo da imagem: cada pixel fora das peças repete a cor da peça mais perto (sem isso o branco vaza nas emendas quando a textura diminui)
from scipy.ndimage import distance_transform_edt
firme=ero(ok,iterations=1); _,ij=distance_transform_edt(~firme,return_indices=True); T=T[ij[0],ij[1]]
Image.fromarray(T.clip(0,255).astype(np.uint8)).save('cor.png'); np.savez_compressed('mapa.npz',pos=pos.astype(np.float16))
