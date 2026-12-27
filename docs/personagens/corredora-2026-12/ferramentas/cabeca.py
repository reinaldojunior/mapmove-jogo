# diminui a cabeça na imagem (fundo liso), do pescoço para cima: cabeca.py entrada saida escala y_pescoco cx [largura]
import sys,numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates
e,s,k,yp,cx,L=sys.argv[1],sys.argv[2],float(sys.argv[3]),float(sys.argv[4]),float(sys.argv[5]),float(sys.argv[6])
a=np.asarray(Image.open(e).convert('RGB')).astype(float); H,W,_=a.shape
Y,X=np.mgrid[0:H,0:W].astype(float); su=lambda u:(lambda t:t*t*(3-2*t))(np.clip(u,0,1))
# escala inversa: 1 abaixo do pescoço, 1/k na cabeça, passando aos poucos na altura do pescoço e longe do eixo
r=su((yp+14-Y)/34)*su((L+90-np.abs(X-cx))/90); f=1+(1/k-1)*r
x=cx+(X-cx)*f; y=np.where(Y<yp+14,yp+14+(Y-yp-14)*f,Y)
o=np.stack([map_coordinates(a[...,c],[y,x],order=3,mode='nearest') for c in range(3)],-1)
Image.fromarray(np.clip(o,0,255).astype('uint8')).save(s)
