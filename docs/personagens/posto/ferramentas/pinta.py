# pinta as três versões do posto (só cores, sem nome nem logotipo) a partir do mapa 3D da textura (mapa.py)
import numpy as np, sys
from PIL import Image
from scipy.ndimage import distance_transform_edt
D=sys.argv[1].rstrip('/')+'/'; m=np.load(D+'mapa.npz'); pos,nor=m['pos'],m['nor']; C=np.asarray(Image.open(D+'cor.png').convert('RGB')).astype(np.float32)
f=np.isfinite(pos[...,0]); x,y,z=[np.nan_to_num(pos[...,i],nan=-99) for i in range(3)]; ny=nor[...,1]; red=np.clip((C[...,0]-np.maximum(C[...,1],C[...,2])-25)/90,0,1); lum=C.mean(-1)/235
BRANCO,VERDE,AMARELO=(244,243,239),(6,134,68),(255,206,20)
cob=f&(z>-1.6)&(y>5.12)&((np.abs(ny)<0.6)|((ny>0.6)&(y>6.2))|((y>5.42)&(y<6.0)&(np.abs(ny)>=0.6)))
X1,Z1,Z0=x[cob].max(),z[cob].max(),z[cob].min(); X0=x[cob].min(); print('cobertura x',X0,X1,'z',Z0,Z1)
loja=f&(z<=-1.6)&(y>4.2)&(np.abs(ny)<0.6)&(y<6.0); b=f&(np.abs(np.abs(x)-3.7)<1.5)&(z>1.4)&(z<6.3)&(y>0.72)&(y<2.75); chao=f&(ny>0.8)&(y<0.42)
def mistura(t,passos): # cor por posição (0 a 1)
    t=np.clip(t,0,1); return np.stack([np.interp(t,[p for p,_ in passos],[c[i] for _,c in passos]) for i in range(3)],-1)
def faixas(lista): # lista de (y mínimo, cor), de baixo para cima
    o=np.zeros(C.shape,np.float32)
    for y0,c in lista: o[y>=y0]=c
    return o
frente=np.abs(z-Z1)<0.35; lado=np.abs(x-X1)<0.35; t=np.where(frente,(X1-x)/(X1-X0),np.where(lado,(Z1-z)/(Z1-Z0),1)) # da quina que o corredor vê primeiro para as pontas
T={ # testeira, faixa da loja, corpo da bomba, tampa da bomba, base da bomba
 'amarelo':(faixas([(0,BRANCO),(5.34,(221,30,34)),(5.56,(251,200,20)),(6.06,BRANCO)]),faixas([(0,(221,30,34)),(4.42,(251,200,20))]),(243,241,236),(251,200,20),(221,30,34)),
 'verde':(mistura(t,[(0,BRANCO),(0.34,BRANCO),(0.44,AMARELO),(0.62,AMARELO),(0.76,(110,175,50)),(0.86,VERDE),(1,VERDE)]),faixas([(0,AMARELO),(4.4,(74,79,83))]),(243,243,240),VERDE,(6,134,68)),
 'azul':(faixas([(0,(0,103,178)),(5.52,(241,122,44)),(5.63,(255,212,0))]),faixas([(0,(255,212,0)),(4.42,(24,78,152))]),(243,241,236),(255,212,0),(0,103,178))}
for n,(testa,saia,corpo,tampa,pe) in T.items():
    O=C.copy()
    def poe(M,cor,s): c=np.broadcast_to(np.asarray(cor,np.float32),C.shape); O[M]=c[M]*s[M][:,None]
    um=np.ones_like(lum); poe(cob,testa,um); poe(loja,saia,um)
    r=b&(red>0.35); sr=np.clip(C[...,0]/225,0.45,1.05); poe(r&(y>2.05),tampa,sr); poe(r&(y<=2.05),pe,sr); poe(b&~r&(C.min(-1)>150),corpo,np.clip(lum,0.6,1.05))
    poe(chao&((red>0.12)|((C.min(-1)>150)&(y<0.37)&(y>0.3)&(z>-3))),(104,105,106),um); poe(f&~cob&~loja&~b&(red>0.12),(226,225,221),um) # respingos do gerador
    i=distance_transform_edt(~f,return_distances=False,return_indices=True); Image.fromarray(np.clip(O[i[0],i[1]],0,255).astype(np.uint8)).save(D+f'cor-{n}.png')
