# pinta.py nome : tira riscos e fiapos das roupas. Cada pixel da textura sabe em que ponto do corpo cai; se a cor dele destoa dos vizinhos (em 3D) e eles são quase todos do mesmo tecido, assume a cor deles
import json,struct,io,numpy as np,sys
from PIL import Image
from scipy.spatial import cKDTree
from scipy.ndimage import binary_erosion as ero, binary_dilation as dil, distance_transform_edt
n_=sys.argv[1]; cfg=json.load(open('tecidos.json'))[n_]
b=open(n_+'/m2.glb','rb').read(); L=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+L]); B=b[28+L:]
def acc(i):
    a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; t={5126:np.float32,5123:np.uint16,5125:np.uint32}[a['componentType']]; c={'SCALAR':1,'VEC2':2,'VEC3':3}[a['type']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); st=v.get('byteStride') or np.dtype(t).itemsize*c
    return np.lib.stride_tricks.as_strided(np.frombuffer(B,np.uint8,offset=o)[:st*(a['count']-1)+np.dtype(t).itemsize*c],(a['count'],np.dtype(t).itemsize*c),(st,1)).copy().view(t).reshape(-1,c)
p=j['meshes'][0]['primitives'][0]; P=acc(p['attributes']['POSITION']).astype(float); N=acc(p['attributes']['NORMAL']).astype(float); U=acc(p['attributes']['TEXCOORD_0']).astype(float); I=acc(p['indices']).reshape(-1,3).astype(int)
im=j['images'][0]; v=j['bufferViews'][im['bufferView']]; T=np.array(Image.open(io.BytesIO(B[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']])).convert('RGB')).astype(np.float32); n=T.shape[0]; T0=T.copy()
pos=np.full((n,n,3),np.nan,np.float32); nor=np.zeros((n,n,3),np.float32)
for t in I:
    u=U[t]*n-0.5; x0,y0=np.floor(u.min(0)).astype(int)-1; x1,y1=np.ceil(u.max(0)).astype(int)+1; x0,y0=max(x0,0),max(y0,0); x1,y1=min(x1,n-1),min(y1,n-1)
    if x1<x0 or y1<y0: continue
    X,Y=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1)); d=(u[1,0]-u[0,0])*(u[2,1]-u[0,1])-(u[2,0]-u[0,0])*(u[1,1]-u[0,1])
    if abs(d)<1e-9: continue
    w1=((X-u[0,0])*(u[2,1]-u[0,1])-(u[2,0]-u[0,0])*(Y-u[0,1]))/d; w2=((u[1,0]-u[0,0])*(Y-u[0,1])-(X-u[0,0])*(u[1,1]-u[0,1]))/d; w0=1-w1-w2; m=(w0>-.05)&(w1>-.05)&(w2>-.05)
    pos[Y[m],X[m]]=(w0[m,None]*P[t[0]]+w1[m,None]*P[t[1]]+w2[m,None]*P[t[2]]); nor[Y[m],X[m]]=(w0[m,None]*N[t[0]]+w1[m,None]*N[t[1]]+w2[m,None]*N[t[2]])
import os; f=1.75/np.ptp(P[:,1])/(float(open(n_+'/corpo.txt').read()) if os.path.exists(n_+'/corpo.txt') else 1); y0=P[:,1].min()*f; pos*=f; ok=~np.isnan(pos[...,0]); h=np.nan_to_num(pos[...,1]-y0,nan=-1); ax=np.abs(np.nan_to_num(pos[...,0],nan=9)); z=np.nan_to_num(pos[...,2])
np.savez_compressed(n_+'/mapa.npz',pos=pos,nor=nor)
def classes():
    C=np.full((n,n),-1,int); best=np.full((n,n),1e9)
    for k,(nome,cor,raio,cond) in enumerate(cfg['tecidos']):
        d=np.sqrt(((T-np.array(cor,np.float32))**2).sum(-1)); m=ok&(d<raio)&(d/raio<best)&eval(cond or 'True'); C[m]=k; best[m]=(d/raio)[m]
    return C
rng=np.random.default_rng(1); Z=ok&eval(cfg['zona'])
for volta in range(cfg.get('voltas',2)):
    C=classes(); miolo=ok&ero(ok,iterations=3); r,c=np.nonzero(miolo&(h>.3)); s=rng.permutation(len(r))[:420000]; r,c=r[s],c[s]; Q=pos[r,c]; q=cKDTree(Q); cl=C[r,c]; col=T[r,c]
    rr,cc=np.nonzero(Z); K=cfg.get('k',40); di,i=q.query(pos[rr,cc],K,workers=4); V=cl[i]; nt=len(cfg['tecidos']); F=np.stack([(V==k).mean(1) for k in range(nt)],1); mk=F.argmax(1); mf=F.max(1); own=C[rr,cc]; fo=np.where(own>=0,F[np.arange(len(rr)),np.maximum(own,0)],(V==-1).mean(1))
    sai=(mf>.5)&(own!=mk)&(fo<cfg.get('proprio',.4)); a=np.nonzero(sai)[0]; w=(V[a]==mk[a][:,None])/(di[a]+.003); w/=w.sum(1,keepdims=True); T[rr[a],cc[a]]=(col[i[a]]*w[...,None]).sum(1); print(n_,'volta',volta,'zona',len(rr),'trocados',len(a),[ (cfg['tecidos'][k][0],int((own==k).sum())) for k in range(nt)],'outros',int((own==-1).sum()))
from scipy.ndimage import gaussian_filter1d as g1, median_filter as med
def vizinhos(m,bom,k=16,lim=60000):
    """cor média dos pixels `bom` mais perto (em 3D) de cada pixel de `m`"""
    r,c=np.nonzero(bom); s=rng.permutation(len(r))[:lim]; r,c=r[s],c[s]; a,b_=np.nonzero(m); d,i=cKDTree(pos[r,c]).query(pos[a,b_],k,workers=4); w=1/(d+.003); w/=w.sum(1,keepdims=True); return (T[r,c][i]*w[...,None]).sum(1)
C=classes(); nx=np.abs(nor[...,0])/np.maximum(1e-6,np.linalg.norm(nor,axis=-1)); nomes=[t[0] for t in cfg['tecidos']]; K=lambda nome: C==nomes.index(nome); firme=lambda m: m&~dil(ok&~m,iterations=2)
if cfg.get('forca'): # dentro desta zona só existe tecido: marquinha solta some
    m=ok&eval(cfg['forca'])&(C==-1); m=dil(m,iterations=2)&ok&eval(cfg['forca']); T[m]=vizinhos(m,firme(C>=0)&~m); print(n_,'força',int(m.sum())); C=classes()
for A_,B_,h0,h1,folga in cfg.get('faixas',[]): # painel lateral B_ na camiseta A_: bordas da frente e de trás retas
    for lado in (-1,1):
        q=ok&(np.sign(np.nan_to_num(pos[...,0]))==lado)&(h>h0-.02)&(h<h1+.02)&(ax<.23)&(K(A_)|K(B_)|(C==-1))&(np.nan_to_num(pos[...,0])*nor[...,0]>0)&(nx>.05); hs=np.arange(h0,h1,.01); E=[]
        for k0 in hs: m=q&K(B_)&(np.abs(h-k0)<.007); E.append(np.percentile(z[m],[2,98]) if m.sum()>40 else [np.nan]*2)
        E=np.array(E); v_=~np.isnan(E[:,0]); E=np.array([g1(med(np.interp(hs,hs[v_],E[v_,i]),11,mode='nearest'),4,mode='nearest') for i in (0,1)]).T; a,b2=np.interp(h,hs,E[:,0]),np.interp(h,hs,E[:,1]); w=np.nan_to_num(np.clip(np.minimum(z-a,b2-z)/.002+.5,0,1)); perto=q&(h<hs[v_][-1])&(np.minimum(np.abs(z-a),np.abs(z-b2))<folga)
        ca,cb=vizinhos(perto,firme(K(A_))&q),vizinhos(perto,firme(K(B_))&q); wp=w[perto][:,None]; T[perto]=cb*wp+ca*(1-wp); print(n_,'faixa',lado,int(perto.sum()),E[::12].round(3).tolist())
    C=classes()
if cfg.get('barra'): # barra da camiseta em volta da cintura, sem dentes
    cima,baixo,h0,h1,axm=cfg['barra']; up=np.isin(C,[nomes.index(k) for k in cima]); lo=K(baixo); th=np.arctan2(np.nan_to_num(pos[...,0]),z-np.median(z[ok&(h>h0)&(h<h1)&(ax<axm)])); q=ok&(h>h0)&(h<h1)&(ax<axm)&(up|lo|(C==-1)); bs=np.linspace(-np.pi,np.pi,91); E=[]
    for k in range(90):
        m=q&(th>=bs[k])&(th<bs[k+1]); u_,l_=h[m&up],h[m&lo]; hh=np.arange(h0,h1,.002); E.append(hh[np.argmin([(u_<t).mean()+(l_>t).mean() for t in hh])] if len(u_)>30 and len(l_)>30 else np.nan)
    E=np.array(E); v_=~np.isnan(E); E=np.interp(np.arange(90),np.nonzero(v_)[0],E[v_],period=90); E=g1(med(E,9,mode='wrap'),2,mode='wrap'); b_=np.interp(th,(bs[1:]+bs[:-1])/2,E,period=2*np.pi); print(n_,'barra',E[::9].round(3).tolist())
    m=q&(np.abs(h-b_)<.03)&(((h>b_)&~up)|((h<=b_)&~lo)); m=dil(m,iterations=2)&q&(np.abs(h-b_)<.03); mc=m&(h>b_); mb=m&(h<=b_); T[mc]=vizinhos(mc,firme(up)&(h>b_)); T[mb]=vizinhos(mb,firme(lo)&(h<b_)); print(n_,'barra trocou',int(mc.sum()),int(mb.sum())); C=classes()
for A_,B_,h0,h1,axm,folga in cfg.get('tiras',[]): # tira A_ (gravata) na frente do pano B_: bordas da esquerda e da direita sem dentes
    X_=np.nan_to_num(pos[...,0]); q=ok&(h>h0-.01)&(h<h1+.01)&(ax<axm)&(z>0); fr=q&(nor[...,2]>.6*np.linalg.norm(nor,axis=-1)); hs=np.arange(h0,h1,.004); E=[]
    for k0 in hs: m=fr&K(A_)&(np.abs(h-k0)<.004); E.append(np.percentile(X_[m],[3,97])+np.array([-.0015,.0015]) if m.sum()>40 else [np.nan]*2)
    E=np.array(E); v_=~np.isnan(E[:,0]); E=np.array([g1(med(np.interp(hs,hs[v_],E[v_,i]),21,mode='nearest'),5,mode='nearest') for i in (0,1)]).T; a,b2=np.interp(h,hs,E[:,0]),np.interp(h,hs,E[:,1]); dentro=np.minimum(X_-a,b2-X_)+.004*(nx>.45); w=np.nan_to_num(np.clip(dentro/.0012+.5,0,1)); perto=q&(h>h0)&(h<h1)&(np.abs(dentro)<folga)
    ca,cb=vizinhos(perto,firme(K(A_))&q),vizinhos(perto,firme(K(B_))&q); wp=w[perto][:,None]; T[perto]=ca*wp+cb*(1-wp); print(n_,'tira',int(perto.sum()),E[::12].round(3).tolist()); C=classes()
if cfg.get('gola'): # gola A_ em volta do pescoço sobre a camiseta B_: borda de fora sem dentes, na distância ao eixo do pescoço por ângulo
    A_,B_,h0,h1,rm,zc,onde=cfg['gola']; onde=eval(onde); X_=np.nan_to_num(pos[...,0]); r_=np.hypot(X_,z-zc)+np.maximum(0,1.40-h)*.55; th=np.arctan2(X_,z-zc); q=ok&onde&(h>h0)&(h<h1)&(r_<rm)&(K(A_)|K(B_)|((C==-1)&(T.max(-1)>150))); bs=np.linspace(-np.pi,np.pi,73); E=[]; rr_=np.arange(.05,rm,.002)
    for k in range(72):
        m=q&(th>=bs[k])&(th<bs[k+1]); u_,l_=r_[m&K(A_)],r_[m&K(B_)]; E.append(rr_[np.argmin([(u_>t).mean()+(l_<t).mean() for t in rr_])] if len(u_)>40 and len(l_)>40 else np.nan)
    E=np.array(E); v_=~np.isnan(E); E=np.interp(np.arange(72),np.nonzero(v_)[0],E[v_],period=72); E=g1(med(E,7,mode='wrap'),1.6,mode='wrap'); b_=np.interp(th,(bs[1:]+bs[:-1])/2,E,period=2*np.pi); w=np.clip((b_-r_)/.0015+.5,0,1); perto=q&(np.abs(r_-b_)<.022); perto=dil(perto,iterations=1)&ok&onde&(np.abs(r_-b_)<.022)&(T.max(-1)>150)
    ca,cb=vizinhos(perto,firme(K(A_))&(r_<b_)&(h>h0)&(h<h1)),vizinhos(perto,firme(K(B_))&(r_>b_)&(h>h0)&(h<h1)); wp=w[perto][:,None]; T[perto]=ca*wp+cb*(1-wp); print(n_,'gola',int(perto.sum()),E[::8].round(3).tolist()); C=classes()
if cfg.get('neon'): # linhas acesas: apaga as falhadas e pinta contínuas, ciano -> magenta como na imagem aprovada
    azul=ok&(T[...,2]>T[...,0]*1.12)&(T[...,2]>48)&(h>.2)&(h<1.44)&(ax<.36); velho=dil(azul,iterations=4)&ok&~(T[...,0]>T[...,2]*1.3); T[velho]=vizinhos(velho,firme(K('preto'))&~dil(velho,iterations=2)); print('apagou',int(velho.sum()))
    ci,ma=np.array([70,235,255.]),np.array([255,70,235.])
    for L in cfg['neon']:
        zl=np.interp(h,L['h'],L['z'],left=np.nan,right=np.nan); sx=np.nan_to_num(pos[...,0])*nor[...,0]; d=np.abs(z-zl); incl=np.sqrt(np.clip(1-(nor[...,2]/np.maximum(1e-6,np.linalg.norm(nor,axis=-1)))**2,.15,1)); d=d/np.maximum(incl,.35); m=ok&~np.isnan(zl)&(d<.012)&(sx>0)&(ax<L.get('ax',.24))&(ax>.05)&~(T[...,0]>T[...,2]*1.3)
        t=np.interp(h,L['cor'][0],L['cor'][1])[...,None]; cor=ci*(1-t)+ma*t; nuc=np.clip((L.get('larg',.0032)-d)/.0012+.5,0,1)[...,None]; brilho=(np.exp(-(d/.005)**2)*.32)[...,None]; pt=np.interp(h,[L['h'][0],L['h'][0]+.01,L['h'][-1]-.01,L['h'][-1]],[0,1,1,0])[...,None]; X=T+(cor-T)*np.maximum(nuc,brilho)*pt; T[m]=X[m]; print('linha',int(m.sum()))
if cfg.get('linha'): # risco fino da roupa: apaga os falhados e borrados e pinta um só, contínuo, na altura z dada ou seguindo o que já existe ("auto")
    lc=cfg['linha']; base=nomes.index(lc['base']); velho0=ok&eval(lc['velho']); nl=np.maximum(1e-6,np.linalg.norm(nor,axis=-1)); sx=np.nan_to_num(pos[...,0])*nor[...,0]; plano=[]
    for L in lc['L']:
        for lado in (-1,1):
            q=ok&(np.sign(np.nan_to_num(pos[...,0]))==lado)&(sx>0); hs=np.arange(L['h'][0],L['h'][-1]+.001,.01)
            if L.get('auto'):
                m0=velho0&q&eval(L['auto']); zs=np.array([np.median(z[m]) if (m:=m0&(np.abs(h-k0)<.008)).sum()>12 else np.nan for k0 in hs]); v_=~np.isnan(zs); zs=g1(med(np.interp(hs,hs[v_],zs[v_]),13,mode='nearest'),5,mode='nearest')
            else: zs=np.interp(hs,L['h'],L['z'])
            plano.append((q,hs,zs,L))
    velho=dil(velho0,iterations=4)&ok&eval(lc['limpa']); T[velho]=vizinhos(velho,firme(C==base)&~dil(velho,iterations=2)); print('apagou',int(velho.sum()))
    for q,hs,zs,L in plano:
        zl=np.interp(h,hs,zs,left=np.nan,right=np.nan); incl=np.sqrt(np.clip(1-(nor[...,2]/nl)**2,.15,1)); d=np.abs(z-zl)/np.maximum(incl,.35); m=q&~np.isnan(zl)&(d<.009)&(ax<L.get('ax',.26))&eval(lc['limpa'])&~(T[...,0]>T[...,2]*1.12)
        w=(np.clip((L.get('larg',.0028)-d)/.0012+.5,0,1)*np.interp(h,[hs[0],hs[0]+.006,hs[-1]-.006,hs[-1]],[0,1,1,0]))[...,None]; T[m]=(T+(np.array(lc['cor'],float)-T)*w)[m]; print('linha',int(m.sum()),zs[::10].round(3).tolist())
if cfg.get('tira'): # cor que não é daquela parte (resto do painel amarelo na manga): fica com a cor de quem está em volta
    m=ok&eval(cfg['tira']); m=dil(m,iterations=3)&ok&(ax>.17)&(h>1.0)&(h<1.45); T[m]=vizinhos(m,ok&~dil(m,iterations=1)&(ax>.15)&(T[...,0]<T[...,2]*1.05),k=10); print('tirou',int(m.sum()))
for alvo_,fonte_ in cfg.get('apaga',[]): # mancha solta (pingo da meia na canela): cor de quem está em volta
    m=dil(ok&eval(alvo_),iterations=5)&ok&eval(fonte_); T[m]=vizinhos(m,ok&eval(fonte_)&~dil(m,iterations=2),k=24); print('apagou mancha',int(m.sum()))
i=distance_transform_edt(~ero(ok,iterations=3),return_distances=False,return_indices=True); perto_=~(ok&(np.linalg.norm(np.nan_to_num(pos-pos[i[0],i[1]],nan=0),axis=-1)>.012))  # tira estreita demais fica com a própria cor, não com a da peça vizinha
perto_&=np.abs(T-T0).sum(-1)[i[0],i[1]]>4  # só estica a cor que foi trocada: o resto já tem a borda certa do Meshy (senão a barra da camiseta do Roqueiro ganhava pontinhos de pele)
i=np.where(perto_[None],i,np.indices(perto_.shape)); T=T[i[0],i[1]]
i,d_=(lambda r:(r[1],r[0]))(distance_transform_edt(~ero(ok,iterations=1),return_distances=True,return_indices=True)); f_=~ok&(d_<9); T[f_]=T[i[0][f_],i[1][f_]]  # fora da ilha da textura: cor de dentro, senão a emenda vira um fio claro no short escuro
Image.fromarray(np.clip(T,0,255).astype(np.uint8)).save(n_+'/cor.png'); print(n_,'pronto')
