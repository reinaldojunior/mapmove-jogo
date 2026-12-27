from base import *
from PIL import Image, ImageDraw, ImageFilter
AZ=(24,84,214); AM=(214,240,30)
# ---- raio da copa numa grade (ângulo, subida), alisado: nada do cabelo fura
NA,NT=60,14; an=np.linspace(0,2*np.pi,NA+1); E=np.array([CX,Y0+.004,CZ]); RE=np.array(CB['copa'])
def copa():
    R=np.zeros((NA+1,NT)); F=np.zeros((NA+1,NT))
    for i,a in enumerate(an):
        y=borda(a); r0=crista(a,y); f0=np.arctan2(y-E[1],r0)
        for j,t in enumerate(np.linspace(0,1,NT)): f=f0+(np.pi/2-f0)*t; F[i,j]=f; d_=np.array((np.sin(a)*np.cos(f),np.sin(f),np.cos(a)*np.cos(f))); R[i,j]=np.fmax(raio_ok(cab,E,d_),1/np.sqrt(((d_/RE)**2).sum()))  # pelo menos a copa mínima
    R[-1]=R[0]; return R,F
R0,F0=copa(); A2=an[:,None]; t=np.linspace(0,1,NT)[None]
def liso(R,n=5):
    q=R[:-1]; M=np.maximum.reduce([q,np.roll(q,1,0),np.roll(q,-1,0)]); M=suave(suave(M,n,0,True),2,1,False); M=np.maximum(M,q+.001); M=suave(M,2,0,True); return np.concatenate([M,M[:1]])
def aba(p,uv_c,uv_b,desloc,comp=.070,ab=62,off=.006,raio_=None):
    """aba curva presa na linha da testa: cima, baixo e filete da ponta"""
    n,m=31,8; u=np.linspace(-1,1,n); a=u*rad(ab); y=borda(a); r=np.array([crista(x,z) for x,z in zip(a,y)]); r=suave(np.maximum(r,np.convolve(np.pad(r,2,mode='edge'),np.ones(5)/5,'valid')),4,0,False)+off
    if raio_ is not None: r=np.interp(a,np.linspace(-np.pi,np.pi,NA+1),np.roll(raio_[:-1],NA//2)[np.r_[0:NA,0]])-.0012
    IN=np.stack([CX+np.sin(a)*r,y,CZ+np.cos(a)*r],-1); L=comp*(1-np.abs(u)**2.7)**.55; v=np.linspace(0,1,m)[None,:,None]
    fora=IN+np.stack([np.sin(a)*.10*L*(np.abs(u)<1),np.zeros(n),L],-1); X=IN[:,None]*(1-v)+fora[:,None]*v; q=v[...,0]; X[...,1]+=desloc-(q*.010+q*q*.006)*(L/comp)[:,None]-.017*(u**2)[:,None]*q**1.8*(L/comp)[:,None]+.006*np.sin(q*np.pi)*(1-u[:,None]**2)
    B=X.copy(); B[...,1]-=.0034; g=lambda k: np.stack(np.meshgrid(np.linspace(k[0],k[2],n),np.linspace(k[1],k[3],m),indexing='ij'),-1)
    p.grade(X,g(uv_c),inverte=True,pontas=True); p.grade(B,g(uv_b),pontas=True); p.tubo((X[:,-1]+B[:,-1])/2,(.0026*np.clip((1-np.abs(u))*9+.25,0,1)),(uv_b[0],uv_b[3]-.01,uv_b[2],uv_b[3]-.002),lados=6)
    return X
def arte_aba(cor,sem):
    a=tecido(256,150,cor,sem); im=Image.fromarray(a.astype('uint8')); d=ImageDraw.Draw(im); esc=tuple(int(c*.72) for c in cor)
    for k in range(1,6): y=int(150*k/6); d.line([(0,y),(256,y)],fill=tuple(int(c*.86) for c in cor),width=1)
    g=np.array(im).astype(float); g[:14]*=np.linspace(.62,1,14)[:,None,None]; return Image.fromarray(g.clip(0,255).astype('uint8'))
# ================= BONÉ
R=liso(R0); cost=[0,60,120,180,240,300]; am=np.min([np.abs((an-rad(c)+np.pi)%(2*np.pi)-np.pi) for c in cost],0)[:,None]
off=.0048+.0062*np.sin(np.pi*np.clip(t*1.15,0,1))**.8*(.72+.28*np.cos(A2))+.0032*t; C=R+off-.0011*np.exp(-(am/.045)**2)*(1-t**3)
C[:,-1]=C[:-1,-1].mean(); P=E+np.stack([np.sin(A2)*np.cos(F0)*C,np.sin(F0)*C,np.cos(A2)*np.cos(F0)*C],-1); P[:,-1]=P[:-1,-1].mean(0)
bone=Peca(); bone.grade(P,np.stack(np.broadcast_arrays(A2/2/np.pi,t*.56),-1),inverte=True,roda=True)
# faixa interna: fecha a borda por dentro
q=np.stack([P[:,0],np.stack([CX+np.sin(an)*(R[:,0]*np.cos(F0[:,0])-.004),P[:,0,1]-.001,CZ+np.cos(an)*(R[:,0]*np.cos(F0[:,0])-.004)],-1)],1); bone.grade(q,np.stack(np.broadcast_arrays(A2/2/np.pi,np.array([[.0,.01]])),-1),inverte=False,roda=True)
topo=P[0,-1]; bone.elipse(topo+[0,.0005,0],(.0085,.0042,.0085),(.02,.5,.1,.53)); aba(bone,(0,.58,.5,.98),(.5,.58,1,.98),.0032,comp=CB.get('aba',.070),raio_=C[:,0]*np.cos(F0[:,0]))
a=tecido(1024,574,AZ,1); im=Image.new('RGB',(1024,1024),AZ); c=Image.fromarray(a.astype('uint8')); d=ImageDraw.Draw(c); esc=tuple(int(x*.66) for x in AZ); cl=tuple(min(255,int(x*1.18+22)) for x in AZ)
for k in cost+[360]:
    x=int(k/360*1024); d.line([(x,0),(x,574)],fill=esc,width=3)
    for l in (-7,7):
        for y in range(0,560,12): d.line([(x+l,y),(x+l,y+6)],fill=cl,width=2)
for k in (30,90,150,210,270,330): x=int(k/360*1024); d.ellipse([x-7,372,x+7,386],fill=esc,outline=cl,width=2)
for x in range(0,1024,12): d.line([(x,26),(x+6,26)],fill=cl,width=2)
g=np.array(c).astype(float); g[:10]*=np.linspace(.7,1,10)[:,None,None]; im.paste(Image.fromarray(g.clip(0,255).astype('uint8')),(0,0)); im.paste(arte_aba(AZ,2).resize((512,410)),(0,594)); im.paste(arte_aba(AM,3).resize((512,410)),(512,594)); im.save(AQ+'t-bone.png'); bone.grava(AQ+'bone.glb','Head',im.resize((512,512),Image.LANCZOS),{'tecido':(.9,0)})
# ================= VISEIRA
if 'faixa' in CB: Y0,AF,HF,HT=CB['faixa']; borda=lambda a,sobe=0.: Y0+AF*np.cos(a)+sobe
else: HF,HT=.036,.024
def faixa(alt_f,alt_t,sobe=0.,nv=6,extra=lambda a,v:0,na=72):
    a=np.linspace(0,2*np.pi,na+1); v=np.linspace(0,1,nv); r=np.zeros((na+1,nv)); Y=np.zeros_like(r)
    for i,x in enumerate(a):
        h=alt_t+(alt_f-alt_t)*(.5+.5*np.cos(x))
        for j,w in enumerate(v): Y[i,j]=borda(x,sobe)+h*w; r[i,j]=crista(x,Y[i,j])
    q=r[:-1]; m=np.maximum.reduce([q,np.roll(q,1,0),np.roll(q,-1,0)]); m=np.maximum(suave(suave(m,3,0,True),1,1,False),q+.0008); r=np.concatenate([m,m[:1]]); r=r+extra(a[:,None],v[None]); return a,v,np.stack([CX+np.sin(a)[:,None]*r,Y,CZ+np.cos(a)[:,None]*r],-1)
vis=Peca(); a,v,P=faixa(HF,HT,0,6,lambda a,v:.0042+.0012*np.sin(np.pi*v)); vis.grade(P,np.stack(np.broadcast_arrays(a[:,None]/2/np.pi,.02+v[None]*.2),-1),inverte=True,roda=True); _,_,D=faixa(HF,HT,0,6,lambda a,v:.0006*np.ones_like(v)); vis.grade(np.stack([P[:,-1],D[:,-1]],1),np.stack(np.broadcast_arrays(a[:,None]/2/np.pi,np.array([[.2,.21]])),-1),inverte=True,roda=True)
aba(vis,(0,.58,.5,.98),(.5,.58,1,.98),.0034,off=.0036,comp=CB.get('aba',.072)); im=Image.new('RGB',(1024,1024),AZ); c=Image.fromarray(tecido(1024,226,AZ,4).astype('uint8')); d=ImageDraw.Draw(c)
d.rectangle([int(1024*.34),0,int(1024*.66),226],fill=(34,38,46)); [d.line([(x,0),(x,226)],fill=(48,52,62),width=1) for x in range(int(1024*.34),int(1024*.66),5)]; d.rectangle([486,60,538,170],fill=(150,156,166)); d.rectangle([496,74,528,156],fill=(34,38,46))
for y in (16,206):
    for x in list(range(0,340,12))+list(range(684,1024,12)): d.line([(x,y),(x+6,y)],fill=cl,width=2)
im.paste(c,(0,0)); im.paste(arte_aba(AM,5).resize((512,410)),(0,594)); im.paste(arte_aba(AZ,6).resize((512,410)),(512,594)); im.save(AQ+'t-viseira.png'); vis.grava(AQ+'viseira.glb','Head',im.resize((512,512),Image.LANCZOS),{'tecido':(.9,0)})
# ================= BANDANA
LA=(226,84,18); CR=(255,240,214); ban=Peca()
dobra=lambda a,v: .0032*np.sin(np.pi*np.clip(v,0,1))**.45+.0008+.0011*np.sin(np.pi*v)*(np.sin(5*a+7*v)+.7*np.sin(11*a-9*v+1))*(.45+.55*(.5-.5*np.cos(a)))
a,v,P=faixa(HF*1.2,HT*1.4,-.003,8,dobra,84); ban.grade(P,np.stack(np.broadcast_arrays(a[:,None]/2/np.pi*4,.02+v[None]*.46),-1),inverte=True,roda=True)
no=P[42].mean(0)+np.array([0,-.002,-.007]); ban.elipse(no,(.0135,.0125,.010),(.1,.1,.6,.4)); ban.elipse(no+[.011,.003,.003],(.012,.008,.007),(.2,.1,.6,.4)); ban.elipse(no+[-.011,.003,.003],(.012,.008,.007),(.2,.1,.6,.4))
for l in (-1,1): # pontas
    n,m=12,5; s=np.linspace(0,1,n)[:,None]; w=np.linspace(-1,1,m)[None]; larg=(.006+.0135*np.minimum(1,s*1.9))*(1-.0*s); comp=.088 if l>0 else .074
    X=no[0]+l*(.006+.030*s)+w*larg*(.95)+0*s; Y=no[1]-.004-comp*s-(1-np.abs(w))*0.012*s**6*l*0+w*l*(-.008*s)-.012*s**5*(w*l+1)/2; Z=no[2]-.004-.020*np.sin(s*1.9)+.0035*np.sin(s*7+l)*s+.003*w**2+.002*np.sin(w*3+s*5); ban.grade(np.stack(np.broadcast_arrays(X,Y,Z),-1),np.stack(np.broadcast_arrays(.5+w*.14,.04+s*.9),-1))
W=1024; q=Image.fromarray(tecido(W,512,LA,7).astype('uint8')); d=ImageDraw.Draw(q)
def gota(cx,cy,r,g,cor):
    k=np.linspace(0,2*np.pi,40); x=np.cos(k)*r*.62*(1-.32*np.sin(k)); y=np.sin(k)*r+np.maximum(0,np.sin(k))**3*r*.35; c_,s_=np.cos(g),np.sin(g); d.polygon([(cx+a*c_-b*s_,cy+a*s_+b*c_) for a,b in zip(x,y)],fill=cor)
for i in range(4):
    x=128+i*256; y=246+(30 if i%2 else -30); gota(x,y,58,.6 if i%2 else 2.5,CR); gota(x,y,40,.6 if i%2 else 2.5,LA); gota(x,y,20,.6 if i%2 else 2.5,CR)
    for g in np.linspace(0,2*np.pi,10,endpoint=False): d.ellipse([x+86*np.cos(g)-6,y+86*np.sin(g)-6,x+86*np.cos(g)+6,y+86*np.sin(g)+6],fill=CR)
    for yy in (110,390): d.ellipse([x+128-11,yy-11,x+128+11,yy+11],fill=CR)
for y in (30,482): d.line([(0,y),(W,y)],fill=CR,width=7); [d.ellipse([x-6,y+(22 if y<250 else -22)-6,x+6,y+(22 if y<250 else -22)+6],fill=CR) for x in range(16,W,32)]
im=Image.new('RGB',(1024,1024)); im.paste(q,(0,0)); im.paste(q,(0,512)); im.save(AQ+'t-bandana.png'); ban.grava(AQ+'bandana.glb','Head',im.resize((512,512),Image.LANCZOS),{'tecido':(.95,0)})
