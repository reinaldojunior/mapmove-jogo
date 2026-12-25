# asfalto (2 camadas empilhadas) e calçadas para as provas: cor e relevo (R,G = normal; B = aspereza no asfalto; normal inteira na calçada)
import numpy as np, os, sys
from PIL import Image, ImageEnhance
B, S = sys.argv[1], sys.argv[2]
def ab(n,m,l): return Image.open(B+f'/{n}_{m}.jpg').convert('RGB').resize((l,l),Image.LANCZOS)
def ajusta(a,claro=None,sat=1,tom=(1,1,1),cont=1):
    x=np.asarray(ImageEnhance.Color(a).enhance(sat)).astype(float)
    g=np.asarray(Image.fromarray(x.astype(np.uint8)).resize((8,8),Image.BOX).resize(a.size,Image.BICUBIC)).astype(float); md=x.mean((0,1)); x=x-(g-md)*.75
    if claro: x=(x-md)*cont+md*(claro/md.mean())
    return Image.fromarray(np.clip(x*np.array(tom),0,255).astype(np.uint8))
def salva(im,n,q): im.save(f'{S}/{n}.webp',quality=q,method=6); print(n,im.size,os.path.getsize(f'{S}/{n}.webp')//1024,'KB')
L=1024
asf=[('clean_asphalt',dict(claro=92,sat=.5,tom=(1.02,1,.98),cont=1.25)),('asphalt_02',dict(claro=88,sat=.45,cont=1.1))]
c=Image.new('RGB',(L,L*2)); r=Image.new('RGB',(L,L*2))
for i,(n,kw) in enumerate(asf):
    c.paste(ajusta(ab(n,'Diffuse',L),**kw),(0,i*L)); no=np.asarray(ab(n,'nor_gl',L)); ro=np.asarray(ab(n,'Rough',L)); r.paste(Image.fromarray(np.dstack([no[...,0],no[...,1],ro[...,0]])),(0,i*L))
salva(c,'asfalto',58); salva(r,'asfalto-r',52)
for nome,n,kw in [('calcada-placa','concrete_pavement',dict(claro=172,sat=.55)),('calcada-sextavada','hexagonal_concrete_paving',dict(claro=172,sat=.5))]:
    salva(ajusta(ab(n,'Diffuse',L),**kw),nome,58); salva(ab(n,'nor_gl',L//2),nome+'-n',60)
