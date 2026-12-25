import numpy as np, sys, os
from PIL import Image
B='./trabalho/'
def hdr(f):
    d=open(f,'rb').read(); i=d.index(b'\n\n')+2; j=d.index(b'\n',i); h,w=[int(x) for x in d[i:j].split()[1::2]]; p=np.frombuffer(d,np.uint8,offset=j+1); k=0; o=np.zeros((h,w,4),np.uint8); p=p.tobytes()
    for y in range(h):
        k+=4
        for c in range(4):
            x=0
            while x<w:
                n=p[k]; k+=1
                if n>128: n-=128; o[y,x:x+n,c]=p[k]; k+=1
                else: o[y,x:x+n,c]=np.frombuffer(p[k:k+n],np.uint8); k+=n
                x+=n
    e=o[...,3].astype(int)-136; return o[...,:3].astype(np.float32)*np.exp2(e)[...,None]*(o[...,3:]>0)
for n in ('kloofendal_48d_partly_cloudy_puresky','qwantani_mid_morning_puresky'):
    a=hdr(B+f'ceu/{n}_2k.hdr'); np.save(B+f'ceu/{n}.npy',a); l=a@np.array([.2126,.7152,.0722]); y,x=np.unravel_index(l.argmax(),l.shape); h,w=l.shape
    print(n,a.shape,'sol: elevação',round(90-180*(y+.5)/h,1),'azimute(u)',round((x+.5)/w,4),'máx',l.max(),'mediana',np.median(l[:h//2]),'horizonte',a[int(h*.49),:].mean(0).round(3))
    t=np.clip(a*1.0/(1+a*.35),0,1)**(1/2.2); Image.fromarray((t*255).astype(np.uint8)).resize((1400,700)).crop((0,0,1400,400)).save(B+f'fotos/ceu-{n[:6]}.png')
