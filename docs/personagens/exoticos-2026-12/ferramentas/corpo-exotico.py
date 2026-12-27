from base import *
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import glob
fonte=lambda n: ImageFont.truetype([x for x in glob.glob('/usr/share/fonts/**/*Bold*.ttf',recursive=True) if 'Obli' not in x and 'Ital' not in x][0],n)
# ================= RELÓGIO: no antebraço esquerdo, 3 cm acima do punho, mostrador nas costas do braço
re=Peca(); br_=malha(['LeftForeArm','LeftHand']); A=np.array(OS['LeftForeArm']['p']); B=np.array(OS['LeftHand']['p']); D=(B-A)/np.linalg.norm(B-A); C0=B-D*.030
N=np.array([1.,.75,.15]); N-=D*(N@D); N/=np.linalg.norm(N); T=np.cross(D,N); na=48; a=np.linspace(0,2*np.pi,na+1); lg=np.linspace(-.0105,.0105,5)
R=np.array([[raio(br_,C0+D*x,N*np.cos(g)+T*np.sin(g),.12) for x in lg] for g in a[:-1]]); ce=(np.nanmax(R*np.cos(a[:-1])[:,None])+np.nanmin(R*np.cos(a[:-1])[:,None]))/2
R=np.where(np.isnan(R),np.nanmedian(R),R).max(1); R=suave(np.maximum(R,(np.roll(R,1)+np.roll(R,-1))/2),3,0,True); R=np.r_[R,R[0]]; dirs=N[None]*np.cos(a)[:,None]+T[None]*np.sin(a)[:,None]
per=[(-.0100,.0004),(-.0098,.0026),(-.006,.0034),(.006,.0034),(.0098,.0026),(.0100,.0004)]; P=np.stack([C0+D*x+dirs*(R+o)[:,None] for x,o in per],1); U=np.stack(np.meshgrid(np.linspace(0,3,na+1),np.linspace(.56,.98,len(per)),indexing='ij'),-1); re.grade(P,U,'pulseira',inverte=False,roda=True)
topo=C0+N*(R[0]+.0015); g=np.linspace(0,2*np.pi,29); cir=lambda r,h: topo+N*h+(D[None]*np.cos(g)[:,None]+T[None]*np.sin(g)[:,None])*r
cai=[(.0172,-.004),(.0188,.000),(.0190,.0060),(.0178,.0082),(.0158,.0088)]; re.grade(np.stack([cir(*q) for q in cai],1),np.stack(np.meshgrid(np.linspace(0,1,29),np.linspace(.50,.54,len(cai)),indexing='ij'),-1),'pulseira',inverte=True,roda=True)
disco=np.stack([cir(r,.0088+.0006*(1-(r/.0158)**2)) for r in (.0158,.008,.0001)],1); cu=lambda r: np.stack([.25+.235*r/.0158*np.sin(g+np.pi/2)*1,.25-.235*r/.0158*np.cos(g+np.pi/2)],-1); re.grade(disco,np.stack([cu(r) for r in (.0158,.008,.0001)],1),'pulseira',inverte=True,roda=True)
for s in (-.6,.6): c=topo+N*.003+(D*np.sin(s)+T*np.cos(s))*.0186; e=(D*np.sin(s)+T*np.cos(s)); re.tubo(np.stack([c,c+e*.0035]),.0022,(.9,.50,.95,.53),'pulseira',lados=7)
im=Image.new('RGB',(1024,1024),(30,33,40)); d=ImageDraw.Draw(im); d.ellipse([0,0,512,512],fill=(12,16,26)); d.arc([26,26,486,486],-90,170,fill=(40,205,235),width=26); d.arc([62,62,450,450],-90,60,fill=(214,240,30),width=20); f=fonte(118); d.text((256,232),'10:08',font=f,fill='white',anchor='mm'); d.text((256,338),'5:30 /km',font=fonte(50),fill=(214,240,30),anchor='mm'); d.ellipse([232,120,280,168],fill=(240,70,80))
q=tecido(1024,464,(34,37,45),9,4); im.paste(Image.fromarray(q.astype('uint8')),(0,560)); d=ImageDraw.Draw(im); d.rectangle([0,505,1024,558],fill=(58,63,74)); [d.rounded_rectangle([x,750,x+34,830],14,fill=(14,16,20)) for x in range(20,1024,86)]; im.save(AQ+'t-relogio.png'); re.grava(AQ+'relogio.glb','LeftForeArm',im.resize((512,512),Image.LANCZOS),{'pulseira':(.55,0)})
# ================= POCHETE: cinta no contorno da cintura e bolsa na frente
# a cinta dobra junto com a camiseta: cada fatia (ângulo) leva os pesos do corpo naquele ponto da cintura, alisados em volta
def pele_da_cinta(Q):
    ids=[OS[k]['i'] for k in ('Hips','Spine02','Spine01','LeftUpLeg','RightUpLeg','Spine')]; k=np.isin(OSSO[I],ids).all(1); F=I[k]; bv=BVHTree.FromPolygons([Vector(v) for v in V],[tuple(int(x) for x in t) for t in F]); JS=np.array(corpo['JS']).astype(int); WS=np.array(corpo['WS']); nb=len(OS); W=np.zeros((na,nb))
    for i,g in enumerate(np.linspace(0,2*np.pi,na,endpoint=False)):
        for y in (-.012,0,.012):
            d=Vector((np.sin(g),0,np.cos(g))); q=bv.ray_cast(Vector((0,YC+y,cz))+d*.45,-d); tri=F[q[2]]; A,B_,C_=[V[j] for j in tri]; p=np.array(q[0]); M=np.stack([A-C_,B_-C_],1); w,_,_,_=np.linalg.lstsq(M,p-C_,rcond=None); bar=np.clip([w[0],w[1],1-w.sum()],0,1)
            for j,f in zip(tri,bar): np.add.at(W[i],JS[j],WS[j]*f)
    W=suave(W,4,0,True); W/=W.sum(1,keepdims=True); a_=np.arctan2(Q[:,0],Q[:,2]-cz)%(2*np.pi)/(2*np.pi)*na; i0=np.floor(a_).astype(int)%na; f=(a_-np.floor(a_))[:,None]; T=W[i0]*(1-f)+W[(i0+1)%na]*f; o=np.argsort(-T,1)[:,:4]; w=np.take_along_axis(T,o,1); return o,w/w.sum(1,keepdims=True)
po=Peca(); tr=malha(['Hips','Spine02','Spine01','LeftUpLeg','RightUpLeg','Spine']); YC=float(os.environ.get('YC',1.030)); cz=float(os.environ.get('CZ',.003)); na=80; a=np.linspace(0,2*np.pi,na+1); hs=np.linspace(-.016,.016,5)
R=np.array([[raio(tr,(0,YC+y,cz),(np.sin(g),0,np.cos(g))) for y in hs] for g in a[:-1]]); print('cintura',np.round(np.nanmax(R,1)[::8]*1000)); R=np.nanmax(R,1); R=np.maximum.reduce([R,np.roll(R,1),np.roll(R,-1)]); R=np.maximum(suave(R,5,0,True),R-.001); R=np.r_[R,R[0]]
pf=[(-.0145,.001),(-.0135,.0072),(0,.0080),(.0135,.0072),(.0145,.001)]; P=np.stack([np.stack([np.sin(a)*(R+o),np.full(na+1,YC+y),cz+np.cos(a)*(R+o)],-1) for y,o in pf],1); po.grade(P,np.stack(np.meshgrid(np.linspace(0,6,na+1),np.linspace(.86,.98,5),indexing='ij'),-1),inverte=True,roda=True)
ns,nc=41,25; s=np.linspace(-1,1,ns); ab=rad(47)*s; Ri=np.interp(ab,a-np.pi,np.roll(R[:-1],na//2)[np.r_[0:na,0]]); esp=.046*(1-np.abs(s)**3.2)**.5+.004; alt_=.054*(1-np.abs(s)**3.4)**.42*.80+.0125; an=np.linspace(0,2*np.pi,nc) # corte: superelipse, plana atrás
co,se=np.cos(an),np.sin(an); sup=lambda x,e: np.sign(x)*np.abs(x)**e; f=(sup(co,.62)[None]*.5+.5); fr=Ri[:,None]+.003+esp[:,None]*f; Y=YC-.006*(1-s[:,None]**2)+alt_[:,None]*sup(se,.62)[None]*(1-.10*f); fr-=.010*np.clip((Y-YC)/.05,0,1)*f*(1-s[:,None]**2)
P=np.stack([np.sin(ab)[:,None]*fr,Y,cz+np.cos(ab)[:,None]*fr],-1); po.grade(P,np.stack(np.meshgrid(.02+.96*(s+1)/2,.02+.70*an/2/np.pi,indexing='ij'),-1),inverte=False)
for i in (0,-1): c=P[i].mean(0); po.grade(np.stack([P[i],np.repeat(c[None],nc,0)],1),np.stack([np.full((nc,2),.03),np.full((nc,2),.30)],-1),inverte=(i==0))
iz=3; z=P[2:-2,iz]; po.tubo(z+(z-np.array([0,YC,cz]))/np.linalg.norm(z-np.array([0,YC,cz]),axis=1,keepdims=True)*.0008,.0030,(.05,.76,.95,.80),lados=6) # zíper
k=P[9,iz]; w=k+np.array([-.001,-.004,.006]); po.tubo(np.stack([w,w+[0,-.010,.003],w+[0,-.021,.004]]),np.array([.0022,.0034,.0030]),(.05,.76,.95,.80),lados=6,cima=(0,0,1),achata=1.3)
for l in (-1,1): # presilhas
    g=l*rad(62); r=np.interp(g%(2*np.pi),a,R)+.0098; c=np.array([np.sin(g)*r,YC,cz+np.cos(g)*r]); e=np.array([[np.cos(g),0,-np.sin(g)],[0,1,0],[np.sin(g),0,np.cos(g)]]); po.elipse(c,(.019,.019,.0045),(.3,.87,.5,.97),eixos=e,n=16,m=8)
AZ=(24,84,214); im=Image.new('RGB',(1024,1024),(214,240,30)); q=tecido(1024,740,AZ,11); yy,xx=np.mgrid[:740,:1024]; vv=yy/1024/.70; frente=.5+.5*np.cos(2*np.pi*(vv-.028)); q*=(.60+.42*np.clip(frente*1.5,0,1))[...,None]; c=Image.fromarray(q.clip(0,255).astype('uint8')); d=ImageDraw.Draw(c); cl=(92,142,244)
yz=int((.02+.70*iz/(nc-1))*1024)
for y in (yz-24,yz+24): [d.line([(x,y),(x+7,y)],fill=cl,width=2) for x in range(40,990,14)]
y=int((.02+.70*.93)*1024); [d.line([(x,y),(x+7,y)],fill=cl,width=2) for x in range(60,970,14)]
im.paste(c,(0,0)); d=ImageDraw.Draw(im); [d.line([(x,770),(x,835)],fill=(150,172,20),width=2) for x in range(0,1024,9)]; im.paste(Image.fromarray(tecido(1024,164,(30,33,40),12,5).astype('uint8')),(0,860)); d=ImageDraw.Draw(im); [d.line([(0,y),(1024,y)],fill=(44,48,58),width=2) for y in range(868,1024,14)]; im.save(AQ+'t-pochete.png'); po.grava(AQ+'pochete.glb','Hips',im.resize((512,512),Image.LANCZOS),{'tecido':(.85,0)},pele_da_cinta)
