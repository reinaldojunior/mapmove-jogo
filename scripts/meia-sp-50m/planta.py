# planta em metros (x = direita do corredor, f = para a frente) a partir do print do Mini World; só consulta
import sys,json,math,glob,xml.etree.ElementTree as ET
import os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); os.chdir(os.environ['PASTA_MEIA_SP']+'/mini')
import numpy as np; from PIL import Image,ImageDraw,ImageFont; from scipy.ndimage import map_coordinates
from proj import ll2c; from terreno import elev
HT=lambda la,lo: elev(la,lo)-760
S=__import__('os').environ['PASTA_MEIA_SP']
v=json.load(open('src/views.json'))['perto']['view']; im=np.asarray(Image.open('largada-meia-sp-perto.png').convert('RGB')).astype(float); H,W=im.shape[:2]
la0,lo0=-23.58519,-46.65561; kx=111320*math.cos(math.radians(la0)); ky=110850
A,B=(-23.585046,-46.655777),(-23.58388,-46.656468); R=math.atan2((B[1]-A[1])*kx,(B[0]-A[0])*ky); print('rumo',math.degrees(R),'elev',HT(la0,lo0))
def loc2ll(x,f): E=x*math.cos(R)+f*math.sin(R); N=-x*math.sin(R)+f*math.cos(R); return la0+N/ky,lo0+E/kx
def ll2loc(la,lo): E=(lo-lo0)*kx; N=(la-la0)*ky; return E*math.cos(R)-N*math.sin(R),E*math.sin(R)+N*math.cos(R)
h0=HT(la0,lo0)
def px(la,lo,h=0): c=ll2c(la,lo,h0+h); return (c[0]-v['x'])*v['z']*2+W/2,(c[1]-v['y'])*v['z']*2+H/2
if __name__=='__main__':
    x0,x1,f0,f1,k=[float(a) for a in sys.argv[1:6]]; out=sys.argv[6]; osm=len(sys.argv)>7
    w,h=int((x1-x0)*k),int((f1-f0)*k); p0=np.array(px(*loc2ll(0,0))); ex=np.array(px(*loc2ll(1,0)))-p0; ef=np.array(px(*loc2ll(0,1)))-p0
    X,F=np.meshgrid(x0+(np.arange(w)+.5)/k,f1-(np.arange(h)+.5)/k); u=p0[0]+X*ex[0]+F*ef[0]; t=p0[1]+X*ex[1]+F*ef[1]
    o=Image.fromarray(np.stack([map_coordinates(im[...,c],[t,u],order=1,cval=0) for c in range(3)],-1).clip(0,255).astype('uint8')); d=ImageDraw.Draw(o); ft=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13)
    P=lambda x,f:((x-x0)*k,(f1-f)*k)
    for g in range(int(x0//10)*10,int(x1)+1,10): d.line([P(g,f0),P(g,f1)],fill=(255,255,255) if g%50==0 else (200,200,255),width=1); d.text((P(g,f1)[0]+2,2),str(g),font=ft,fill='yellow')
    for g in range(int(f0//10)*10,int(f1)+1,10): d.line([P(x0,g),P(x1,g)],fill=(255,255,255) if g%50==0 else (200,200,255),width=1); d.text((2,P(0,g)[1]+1),str(g),font=ft,fill='yellow')
    d.line([P(*ll2loc(*q)) for q in[(la0,lo0),A,B]],fill=(255,0,0),width=2)
    if osm:
        N={};WW={}
        for f in glob.glob(S+'/osm/-39*.xml'):
            try: r=ET.parse(f).getroot()
            except Exception: continue
            for e in r:
                if e.tag=='node': N[e.get('id')]=ll2loc(float(e.get('lat')),float(e.get('lon')))
                elif e.tag=='way': WW[e.get('id')]=([q.get('ref') for q in e.findall('nd')],{q.get('k'):q.get('v') for q in e.findall('tag')})
        for i,(nd,tg) in WW.items():
            q=[N[n] for n in nd if n in N]
            if len(q)<2 or not any(x0-20<a<x1+20 and f0-20<b<f1+20 for a,b in q): continue
            c='cyan' if 'highway' in tg else 'magenta' if 'building' in tg else (255,140,0) if tg.get('natural')=='water' else None
            if c: d.line([P(*a) for a in q],fill=c,width=1)
    o.save(out)
