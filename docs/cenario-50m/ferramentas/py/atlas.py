import numpy as np, colorsys
from PIL import Image, ImageFilter, ImageEnhance
B='./trabalho/'; M=B+'mod/'; rng=np.random.default_rng(4)
src=open(B+'py/moveis.py').read(); OP=eval(src.split('OP=')[1].split('\nVD=')[0]); VD=eval(src.split('VD=')[1].split('\n')[0])
import glob
def diff(k):
    for f in glob.glob(M+k+'/textures/'+k+'_diff_1k.*')+glob.glob(M+k+'/textures/*_01_diff*')+glob.glob(M+'*/textures/'+k+'_diff_1k.*')+glob.glob(M+'*/textures/'+k+'_diff*'): return Image.open(f).convert('RGB')
    raise Exception(k)
A=Image.new('RGB',(2048,1024),(90,90,90))
for k,(x,y,l) in OP.items():
    a=diff(k).resize((l,l),Image.LANCZOS)
    if k=='modular_electricity_poles': # poste de concreto, como no Brasil
        g=np.asarray(a.convert('L')).astype(float); g=(g-g.mean())*.55+158; a=Image.fromarray(np.clip(np.stack([g*1.0,g*.985,g*.95],2),0,255).astype(np.uint8))
    if k=='utility_box_01': a=ImageEnhance.Color(a).enhance(.7)
    if k in('modular_electricity_poles_pieces',): a=ImageEnhance.Brightness(ImageEnhance.Color(a).enhance(.6)).enhance(1.05)
    if k=='planter_box_03': a=ImageEnhance.Brightness(a).enhance(1.5)
    A.paste(a,(x,y))
A.save(B+'sai/objetos.webp',quality=84,method=6)
V=Image.new('RGBA',(1024,1024),(60,90,30,0))
# frondes recortadas da jacarandá
dj=diff('jacaranda_tree_leaves'); al=Image.open(M+'jacaranda_tree/alfa.img').convert('L').resize(dj.size); F=dj.copy(); F.putalpha(al); W=dj.size[0]
fr=[F.crop((int(W*a),int(W*b),int(W*c),int(W*d))) for a,b,c,d in ((.14,.0,1,.47),(.0,.31,.43,.70),(.24,.57,1,1))]
def cacho(tom,n,semente,flores):
    r=np.random.default_rng(semente); L=1012; im=Image.new('RGBA',(L,L),(0,0,0,0))
    for i in range(n):
        f=fr[r.integers(0,3)]; esc=r.uniform(.42,.62)*L/f.width; g=f.resize((int(f.width*esc),int(f.height*esc)),Image.LANCZOS)
        if r.random()<.5: g=g.transpose(Image.FLIP_TOP_BOTTOM)
        ang=r.uniform(0,360); s=.62+.5*i/n; e=np.asarray(g).astype(float); e[...,:3]=np.clip(e[...,:3]*s*np.array(tom),0,255); g=Image.fromarray(e.astype(np.uint8)).rotate(ang,expand=True,resample=Image.BICUBIC)
        d=r.uniform(.02,.3)*L*(1-i/n*.35); x=L/2+np.cos(-np.radians(ang))*d-g.width/2; y=L/2+np.sin(-np.radians(ang))*d-g.height/2; im.alpha_composite(g,(max(0,min(L-1,int(x))),max(0,min(L-1,int(y)))) if x>=0 and y>=0 else (max(0,int(x)),max(0,int(y))))
    if flores: # cachos de flores lilás em forma de sininho
        a=np.zeros((L,L,4),np.uint8); from PIL import ImageDraw
        for i in range(flores):
            q=r.uniform(0,2*np.pi); d=np.sqrt(r.random())*.40*L; cx,cy=L/2+np.cos(q)*d,L/2+np.sin(q)*d; nb=r.integers(9,18)
            for j in range(nb):
                f=Image.new('RGBA',(60,60)); dr=ImageDraw.Draw(f); b=r.uniform(.72,1.12); c=tuple(int(min(255,x*b)) for x in ((158,128,214) if r.random()<.75 else (190,166,232))); w=r.uniform(8,12); h=r.uniform(18,28)
                dr.ellipse((30-w,30-h/2,30+w,30+h/2),fill=c+(255,)); dr.ellipse((30-w*.55,30+h*.12,30+w*.55,30+h*.5),fill=tuple(int(x*.62) for x in c)+(255,)); dr.line((30-w*.4,30-h*.4,30-w*.5,30+h*.1),fill=tuple(min(255,int(x*1.18)) for x in c)+(255,),width=3)
                f=f.rotate(r.uniform(-70,70),resample=Image.BICUBIC); im.alpha_composite(f,(int(np.clip(cx+r.normal(0,34)-30,0,L-61)),int(np.clip(cy+r.normal(0,48)-30,0,L-61))))
    im=im.resize((506,506),Image.LANCZOS); return im
def poe(im,x,y):
    a=np.asarray(im).astype(float); w=(a[...,3:]>100).astype(float); rgb=a[...,:3]*w; W1=w.copy()
    for _ in range(14): # cor por baixo do recorte
        b=np.asarray(Image.fromarray(np.clip(rgb,0,255).astype(np.uint8)).filter(ImageFilter.BoxBlur(2))).astype(float); wb=np.asarray(Image.fromarray((W1[...,0]*255).astype(np.uint8)).filter(ImageFilter.BoxBlur(2))).astype(float)[...,None]/255; f=(W1<.5)&(wb>.02); rgb=np.where(f,b/np.maximum(wb,.02),rgb); W1=np.where(f,1,W1)
    m=rgb[W1[...,0]>.5].mean(0); rgb=np.where(W1>.5,rgb,m); a[...,:3]=rgb; V.paste(Image.fromarray(np.clip(a,0,255).astype(np.uint8)),(x,y))
poe(cacho((1.05,1.12,.8),40,1,0),3,3); poe(cacho((1.0,1.05,.85),16,2,64),3,515)
AL={'shrub_03':'shrub_03','fern_02':'fern_02','periwinkle_plant':'periwinkle_plant','potted_plant_02_leaves':'potted_plant_02'}
for k,(x,y,l) in VD.items():
    d=diff(k); a=Image.open(M+AL[k]+'/alfa.img').convert('L').resize(d.size); d.putalpha(a); poe(d.resize((l,l),Image.LANCZOS),x,y)
V.save(B+'sai/verde.webp',quality=84,alpha_quality=92,method=6,exact=True)
bg=Image.new('RGBA',(3072,1024),(120,160,200,255)); bg.paste(A,(0,0)); bg.alpha_composite(V,(2048,0)); bg.convert('RGB').resize((1536,512)).save(B+'fotos/atlas-obj.png')
import os; print([os.path.getsize(B+'sai/'+f)//1024 for f in('objetos.webp','verde.webp')],'KB')
