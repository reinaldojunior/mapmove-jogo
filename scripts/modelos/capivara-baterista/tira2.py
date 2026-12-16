import numpy as np
from PIL import Image
P=np.fromfile('pos.f32',np.float32).reshape(-1,3); U=np.fromfile('uv.f32',np.float32).reshape(-1,2); I=np.fromfile('idx.u32',np.uint32).reshape(-1,3)
tl=np.load('trilab.npy')
tex=np.asarray(Image.open('tex-1.webp').convert('RGB')).astype(np.float32); H,W,_=tex.shape
cen=P[I].mean(1); uvc=U[I].mean(1)
col=tex[np.clip((uvc[:,1]%1)*H,0,H-1).astype(int),np.clip((uvc[:,0]%1)*W,0,W-1).astype(int)]; r,g,b=col.T
lar=(r>140)&(g>70)&(g<200)&(b<120)&(r-b>70)
cinza=(np.abs(r-g)<18)&(np.abs(g-b)<22)&(r>45)&(r<205)
ax=np.abs(cen[:,0]); x,y,z=cen.T
col_perna=(ax>0.27)&(ax<0.63)
m1=(tl==1)&col_perna&(z>-0.52)&(z<0.0)&(y>0.137)&(y<0.66)&lar          # pelo laranja da perna
m2=(tl==1)&col_perna&(z>-0.52)&(z<0.32)&(y>0.137)&(y<0.37)&~cinza       # tênis (sem o metal cinza)
m=m1|m2; print('laranja',m1.sum(),'tênis',m2.sum())
t2=tl.copy(); t2[m]=0; t2.astype(np.uint8).tofile('trilab.lab')
