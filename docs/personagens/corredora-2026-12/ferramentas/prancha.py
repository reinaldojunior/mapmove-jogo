import numpy as np, subprocess, sys
from PIL import Image, ImageFilter
K=.83; Z=2
for n in ('frente','lado','costas'):
    i=Image.open(n+'.png').convert('RGB'); i.resize((i.width*Z,i.height*Z),Image.LANCZOS).save(n+'-2x.png')
# lateral: tira o rabo de cavalo, encolhe a cabeça e devolve o rabo (menor) preso no elástico novo
a=np.asarray(Image.open('lado-2x.png')).astype(float); H,W,_=a.shape
Y,X=np.mgrid[0:H,0:W]; esc=(a.sum(2)<430)&((a.max(2)-a.min(2)>12)|(a.sum(2)<250))
# região do rabo: à esquerda de uma linha que vai do elástico à ponta
ex,ey=366*Z,188*Z; lim=np.interp(Y,[176*Z,196*Z,215*Z,240*Z,262*Z,300*Z,322*Z],[372*Z,376*Z,376*Z,374*Z,371*Z,366*Z,364*Z])
m=(X<lim)&(Y>180*Z)&(Y<322*Z)&(X>322*Z)
bgm=np.asarray(Image.fromarray(((esc&m)*255).astype('uint8')).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1.6))).astype(float)/255*m
pele=np.zeros_like(bgm)
bg=np.repeat(a[:,300*Z:316*Z].mean(1)[:,None,:],W,1); fundo=(X<lim-6*Z*(Y>205*Z))&(Y>180*Z)&(Y<326*Z)&(X>316*Z); fm=np.asarray(Image.fromarray((fundo*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.2))).astype(float)/255; fm=np.maximum(fm,bgm); base=a*(1-fm[...,None])+bg*fm[...,None]
Image.fromarray(np.clip(base,0,255).astype('uint8')).save('lado-sem.png')
rgba=np.dstack([a,bgm*255]).clip(0,255).astype('uint8'); tail=Image.fromarray(rgba,'RGBA')
y0=(238+14)*Z; cx=432*Z
subprocess.run([sys.executable,'cabeca.py','lado-sem.png','lado-c.png',str(K),str(y0-14),str(cx),str(110*Z)],check=True)
nx,ny=cx-(cx-ex)*K, y0-(y0-ey)*K
import math
g=math.radians(5); c,s=math.cos(g)/K,math.sin(g)/K
t=tail.transform(tail.size,Image.AFFINE,(c,s,ex-c*nx-s*ny,-s,c,ey+s*nx-c*ny),Image.BICUBIC)
o=Image.open('lado-c.png').convert('RGBA'); o.alpha_composite(t); o.convert('RGB').save('lado-c.png')
for n,cx in (('frente',432),('costas',432)): subprocess.run([sys.executable,'cabeca.py',n+'-2x.png',n+'-c.png',str(K),str(238*Z),str(cx*Z),str(70*Z)],check=True)
