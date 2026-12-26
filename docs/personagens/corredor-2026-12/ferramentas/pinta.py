# limpa a textura do corredor: cada pixel sabe em que ponto do corpo cai (posição na malha de repouso)
import json,struct,io,numpy as np,sys
from PIL import Image
from scipy.spatial import cKDTree
b=open('m2.glb','rb').read(); L=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+L]); B=b[28+L:]
def acc(i):
    a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; t={5126:np.float32,5123:np.uint16,5125:np.uint32}[a['componentType']]; c={'SCALAR':1,'VEC2':2,'VEC3':3}[a['type']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); return np.frombuffer(B,t,a['count']*c,o).reshape(-1,c)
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
ok=~np.isnan(pos[...,0]); y0=P[:,1].min(); h=pos[...,1]-y0; ax=np.abs(pos[...,0]); lum=T.mean(-1); sat=T.max(-1)-T.min(-1); pele=(T[...,0]>T[...,2]*1.35)&(lum>95)&(T[...,0]<235)
def troca(ruim,bom,rot,k=24,m=6000):
    """pinta `ruim` com a média dos vizinhos no corpo (3D) entre os pixels `bom`"""
    r,c=np.nonzero(ruim); a,d=np.nonzero(bom); s=np.random.default_rng(1).permutation(len(a))[:m]; q=cKDTree(pos[a[s],d[s]]); di,i=q.query(pos[r,c],k); w=1/(di+0.004); w/=w.sum(1,keepdims=True); T[r,c]=(T[a[s],d[s]][i]*w[...,None]).sum(1); print(rot,len(r),'px')

R,G,Bz=T[...,0].copy(),T[...,1].copy(),T[...,2].copy(); laranja=(R>150)&(sat>95)&(R>G*1.55); verde=(Bz>R*1.25)&(G>R*1.2)&(sat>25); z=pos[...,2]
from scipy.ndimage import binary_dilation as dil
mc=ok&(h>.283)&(h<.36)&dil(ok&(h>.29)&(h<.36)&(sat<60)&(lum>140),iterations=14); troca(mc,ok&pele&(h>.29)&(h<.36)&~mc,'mancha da canela')
troca(ok&(h>.64)&(h<.692)&~laranja&(sat>28)&(R>Bz*1.3)&(lum>48),ok&pele&~laranja&(h>.585)&(h<.645),'riscos da coxa')
# lateral da camiseta: tira laranja reta (um pouco mais larga embaixo) e o resto verde, sem as costuras borradas
nx=np.abs(nor[...,0])/np.maximum(1e-6,np.linalg.norm(nor,axis=-1)); reg=ok&(h>.932)&(h<1.185)&(ax>.08)&(ax<.24)&(lum>45); lado=reg&(nx>.30)
q=lado&(nx>.9); hs=np.arange(.94,1.18,.02); zc=np.interp(h,hs,np.convolve(np.pad([np.median(z[q&(np.abs(h-k)<.012)]) for k in hs],2,mode='edge'),np.ones(5)/5,'valid')); larg=np.interp(h,[.93,1.19],[.05,.034])
O=np.median(T[lado&laranja],0); print('laranja',O,'lado',int(lado.sum())); troca(lado,reg&verde&(nx<.45),'lateral verde',40,9000)
w=np.nan_to_num(np.clip((larg-np.abs(z-zc))/.0025+.5,0,1))[...,None]*lado[...,None]; T[:]=T*(1-w)+O*w
# lateral do short: a mesma tira laranja, reta, sobre o preto
pele2=(T[...,0]>T[...,2]*1.35)&(lum>95)&~laranja; rs=ok&(h>.685)&(h<.945)&(ax>.09)&(ax<.26)&(nx>.25)&(nor[...,1]>-.75*np.linalg.norm(nor,axis=-1)); escuro=ok&(h>.70)&(h<.93)&(lum<45); preto=np.median(T[escuro],0)
rs&=~(dil(ok&(h<.70)&pele2,iterations=2)&(h<.70)); qs=rs&laranja&(nx>.8); hs2=np.arange(.70,.94,.03); zs=np.interp(h,hs2,np.convolve(np.pad([np.median(z[qs&(np.abs(h-k)<.02)]) for k in hs2],1,mode='edge'),np.ones(3)/3,'valid')); print('preto',preto,'short',int(rs.sum()),'z',np.round([np.median(z[qs&(np.abs(h-k)<.02)]) for k in hs2],3),'camiseta',np.round(zc[ok&(np.abs(h-.94)<.004)].mean(),3))
w=np.nan_to_num(np.clip((np.interp(h,[.69,.94],[.026,.030])-np.abs(z-zs))/.0025+.5,0,1))[...,None]; T[:]=np.where(rs[...,None],preto*(1-w)+O*w,T)
Image.fromarray(T.clip(0,255).astype(np.uint8)).save('cor.png')
