# pilhas de texturas (uma camada embaixo da outra): cor em webp; relevo (R,G) e aspereza (B) noutra
import numpy as np, os
from PIL import Image, ImageEnhance
B='./trabalho/'
def ab(n,m,l): return Image.open(B+f'tex/{n}_{m}.jpg').convert('RGB').resize((l,l),Image.LANCZOS)
def ajusta(a,claro=None,sat=1,tom=(1,1,1),cont=1):
    x=np.asarray(ImageEnhance.Color(a).enhance(sat)).astype(float)
    # tira a mancha grande (o que faz a repetição aparecer) e acerta o claro médio
    g=np.asarray(Image.fromarray(x.astype(np.uint8)).resize((8,8),Image.BOX).resize(a.size,Image.BICUBIC)).astype(float); md=x.mean((0,1)); x=x-(g-md)*.75
    if claro: x=(x-md)*cont+md*(claro/md.mean())
    return Image.fromarray(np.clip(x*np.array(tom),0,255).astype(np.uint8))
def pilha(nome,l,camadas,q):
    c=Image.new('RGB',(l,l*len(camadas))); r=Image.new('RGB',(l,l*len(camadas)))
    for i,(n,kw) in enumerate(camadas):
        c.paste(ajusta(ab(n,'Diffuse',l),**kw),(0,i*l)); no=np.asarray(ab(n,'nor_gl',l)); ro=np.asarray(ab(n,'Rough',l)); r.paste(Image.fromarray(np.dstack([no[...,0],no[...,1],ro[...,0]])),(0,i*l))
    c.save(B+f'sai/{nome}.webp',quality=q,method=6); r.save(B+f'sai/{nome}-r.webp',quality=q-4,method=6); print(nome,len(camadas),[os.path.getsize(B+f'sai/{nome}{s}.webp')//1024 for s in('','-r')],'KB')
pilha('chao',1024,[('clean_asphalt',dict(claro=92,sat=.5,tom=(1.02,1,.98),cont=1.25)),('asphalt_02',dict(claro=88,sat=.45,cont=1.1)),('hexagonal_concrete_paving',dict(claro=150,sat=.55)),('concrete_pavement',dict(claro=150,sat=.6)),('leafy_grass',dict(claro=98,sat=1.05,tom=(.86,1.06,.62))),('concrete_pavement_02',dict(claro=142,sat=.7))],80)
pilha('parede',512,[('yellow_plaster',dict(claro=176,sat=.0+.35)),('white_stucco_02',dict(claro=205,sat=.2)),('painted_plaster_wall',dict(claro=196,sat=.2)),('red_brick',dict(claro=122,sat=.85)),('white_plaster_02',dict(claro=176,sat=.4)),('painted_metal_shutter',dict(claro=178,sat=.25)),('clay_roof_tiles_03',dict(claro=128,sat=.9)),('wood_shutter',dict(claro=150,sat=.35)),('concrete_wall_008',dict(claro=168,sat=.3)),('blue_plaster_weathered',dict(claro=170,sat=.55))],82)
im=Image.new('RGB',(2048,512)); 
for i in range(8): im.paste(Image.open(B+f'salas/s{i}.png').convert('RGB').resize((512,512) if 0 else (256,256),Image.LANCZOS),((i%4)*256,(i//4)*256))
im=im.crop((0,0,1024,512)); im.save(B+'sai/salas.webp',quality=84,method=6); print('salas',os.path.getsize(B+'sai/salas.webp')//1024,'KB')
