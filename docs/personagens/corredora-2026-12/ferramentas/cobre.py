import numpy as np
from PIL import Image
PX=11.4; out={}
for n in ('frente','lado','costas'):
    im=Image.open(n+'-c.png').convert('RGB'); a=np.asarray(im).astype(float); bg=a[:,300:330].mean(1)[:,None,:]; d=np.abs(a-bg).max(2)>30
    ys=np.where(d[:, 700:1050].sum(1)>8)[0]; y0=ys[0]; f=d[y0+int(3*PX):y0+int(9*PX), 600:1200]; xs=np.where(f.any(0))[0]; x0,x1=600+xs[0],600+xs[-1]
    out[n]=(im,(x0+x1)/2,y0); print(n,'topo',y0,'largura cm (3 a 9 cm abaixo do topo)',round((x1-x0)/PX,1))
m=Image.new('RGB',(4*520,3*560),'white')
for j,n in enumerate(('frente','lado','costas')):
    im,cx,y0=out[n]
    for k,i in enumerate((None,'bone','bandana','oculos')):
        t=im.copy()
        if i: it=Image.open(f'it-{i}-{n}.png'); t.paste(it,(int(cx-300),int(y0-210)),it)
        m.paste(t.crop((int(cx-260),int(y0-150),int(cx+260),int(y0+410))),(520*k,560*j))
m.save('cobre.png')
