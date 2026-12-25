import numpy as np, os, io
from PIL import Image
B='./trabalho/'; d=open(B+'ceu/kloo4k.hdr','rb').read(); i=d.index(b'\n\n')+2; j=d.index(b'\n',i); h,w=[int(x) for x in d[i:j].split()[1::2]]; p=d[j+1:]; k=0; H=int(h*.53); o=np.zeros((H,w,4),np.uint8)
for y in range(H):
    k+=4
    for c in range(4):
        x=0
        while x<w:
            n=p[k]; k+=1
            if n>128: n-=128; o[y,x:x+n,c]=p[k]; k+=1
            else: o[y,x:x+n,c]=np.frombuffer(p[k:k+n],np.uint8); k+=n
            x+=n
a=o[...,:3].astype(np.float32)*np.exp2(o[...,3].astype(int)-136)[...,None]
from PIL import Image
f=np.sqrt(np.clip(a,0,6)/6); W=3072; Hn=round(H*W/w); im=np.stack([np.asarray(Image.fromarray(f[...,c]).resize((W,Hn),Image.LANCZOS)) for c in range(3)],-1); im=Image.fromarray(np.clip(np.round(im*255),0,255).astype(np.uint8))
for q in (90,95,98): b=io.BytesIO(); im.save(b,'webp',quality=q,method=6); print('webp',q,len(b.getvalue())//1024)
for q in (85,92): b=io.BytesIO(); im.save(b,'jpeg',quality=q,subsampling=0,optimize=True,progressive=True); print('jpg',q,len(b.getvalue())//1024)
im.save(B+'fotos/ceu4k.png'); im.save(B+'sai/ceu.jpg',quality=88,subsampling=0,optimize=True,progressive=True); print(im.size,os.path.getsize(B+'sai/ceu.jpg')//1024)
S=512; s=Image.new('RGB',(S*4,S*2))
for i in range(8): s.paste(Image.open(B+f'salas/s{i}.png').convert('RGB').resize((S,S),Image.LANCZOS),((i%4)*S,(i//4)*S))
s.save(B+'sai/salas.webp',quality=86,method=6); print('salas',os.path.getsize(B+'sai/salas.webp')//1024)
