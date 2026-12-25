# monta public/meia-sp-50m/cena.json + cena.bin: chão recortado, guias, muros, pintura, árvores, casas e prédios ao fundo.
# Coordenadas: x = direita de quem corre, f = para a frente, h = altura (m); origem na largada do GPS.
import os; AQUI=os.path.dirname(os.path.abspath(__file__))
import sys,math,json,random; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from planta import *; import numpy as np, mapbox_earcut as earcut
from shapely.geometry import Polygon,box,LineString,Point,MultiPolygon; from shapely.ops import unary_union,transform; from shapely import set_precision
random.seed(7); D=(0.4166,0.909)
rua_f=[-95,-60,0,40,60,90,120,160,210,330]; rua_h=[0.3,0.2,0,-0.15,-0.55,-1.5,-2.4,-3.1,-3.6,-4.0]
def rua(f): # perfil suave
    return float(np.mean(np.interp([f-10,f-5,f,f+5,f+10],rua_f,rua_h)))
OB=(101.5,0.0)
def mound(x,f): t=max(0,min(1,(86-math.hypot(x-OB[0],f-OB[1]))/58)); return 7.4*(t*0.75+0.25*t*t*(3-2*t))
def sm(a,b,v): t=max(0,min(1,(v-a)/(b-a))); return t*t*(3-2*t)
PL=lambda p:Polygon(p).buffer(0)
L=[(5,-92),(0,-75),(-3,-62),(-7,-57),(-9,-53),(-11,-48),(-12.5,-42),(-13,-37),(-14,-30),(-15.5,-23),(-17,-14),(-18.5,-5),(-19.5,1),(-20.3,7),(-20.7,14),(-20.7,20),(-20,27),(-18.8,33),(-18,38),(-17.4,44),(-17.1,50),(-17.1,58),(-17.2,70),(-17,80),(-16.4,92),(-15.2,106),(-13.2,122),(-11,140),(-9.6,155),(-8.6,170),(-8,200),(-6.5,220),(-3,250),(3,290),(12,335)]
R_=[(20,-92),(22,-78),(24,-70),(25.5,-62),(26.5,-55),(27,-47),(26.8,-40),(26,-32),(24.5,-25),(22.8,-16),(21,-7),(20,0),(19.2,6),(18.3,13),(17,19.5),(15,25),(12,30.5),(8,36),(3.5,41),(0,45),(-2.5,49),(-4,53),(-4.8,58),(-5,66),(-5,80),(-4.6,95),(-4,110),(-3,122),(-1.6,140),(-0.4,155),(1,172),(4,200),(6,220),(10,250),(16,290),(25,335)]
road=PL(L+R_[::-1])
palmE=[(-4.2,41.5),(-4,38),(-3.2,31),(-2,20),(-1,10),(0,0),(1.5,-7),(3.2,-15),(4.7,-22),(6.5,-32),(8,-40),(9.3,-48),(10.8,-57),(12,-64),(13.3,-71)]
palmD=[(14.5,-68),(17,-60),(19,-53),(20,-46),(19.8,-40),(18.5,-32),(16.7,-22),(15.5,-14),(14.3,-6),(13.4,0),(12,8),(10,16),(8,22),(6.5,26.5),(4.5,29.5),(3,32),(0,36),(-2,39.5)]
palmas=PL(palmE+palmD)
medE=[(-14.5,31.5),(-14.8,25),(-14.5,18),(-13.5,6),(-12.2,-3),(-10.8,-12),(-8.8,-21),(-7,-31),(-5.2,-41),(-3.2,-50),(-0.3,-58)]; medD=[(-1.2,-50),(-3.2,-40),(-5,-30),(-7,-20),(-8.3,-12),(-9.8,-2),(-10.8,6),(-12.2,14),(-13.2,20),(-14,26)]
med=PL(medE+medD)
asfalto=road.difference(palmas).difference(med)
muro=[(25.3,38),(25,31),(26,24.5),(28,17.5),(30.2,11),(34,5.6),(37.6,0.5),(40,-5.5),(41.4,-12),(41.2,-18.5),(38.6,-25.5),(36.6,-31),(36.4,-39),(37.2,-47),(39.4,-53),(41.6,-58)]
def corr(p,it=6): # ponto visto na planta (altura 0) → lugar real, sabendo a altura do terreno
    x,f=p; q=p
    for _ in range(it): h=mound(*q); q=(x-h*D[0],f-h*D[1])
    return q
leste=[(30,38),(30,27),(33,20),(40,13),(48,7.5),(58,5.3),(70,6),(79,7.5),(80,-2.5),(70,-4),(62,-6),(55,-10),(48,-17),(43,-26),(41.5,-36),(42.5,-45),(46,-52),(50,-57)]
passeio=PL(muro+[corr(p) for p in leste][::-1]).union(PL([corr((76,8)),corr((92,14)),corr((92,-8)),corr((76,-3))]))
disco=Point(OB).buffer(26.5,64); anel=Point(OB).buffer(39.5,64).difference(Point(OB).buffer(27.6,64))
def ang(p): return math.atan2(p[1]-OB[1],p[0]-OB[0])
a1,a2=ang(corr((74,30))),ang(corr((82,-26))) # entrada do lado do passeio
setor=PL([OB]+[(OB[0]+60*math.cos(a),OB[1]+60*math.sin(a)) for a in np.linspace(a1,a2 if a2>a1 else a2+2*math.pi,24)]); anel=anel.difference(setor)
lente=PL([(30.2,11),(27.5,6),(25.5,0),(25,-6),(25.6,-12),(27.5,-18),(31,-24),(36.6,-31),(38.6,-25.5),(41.2,-18.5),(41.4,-12),(40,-5.5),(37.6,.5),(34,5.6)])
canteiroS=PL([(28,-45),(33,-44),(37,-56),(40,-62),(38,-75),(26,-75),(26.5,-62),(27.8,-52)])
prac=PL([(17,19.5),(22,21.3),(27.2,20),(28,17.5),(30.2,11),(34,5.6),(37.6,.5),(40,-5.5),(41.4,-12),(41.2,-18.5),(38.6,-25.5),(36.6,-31),(36.4,-39),(37.2,-47),(39.4,-53),(41.6,-58),(46,-64),(40,-66),(24,-70),(24,-40),(18,0)]).difference(road).difference(lente).difference(canteiroS)
corredor=PL([(22,21.3),(21,30),(21.3,38),(24.2,46),(25.2,53.5),(34,52),(32.5,45),(31.5,38),(30,38),(25.3,38),(25,31),(26,24.5),(27.2,20)])
def lado(l,w,s): return LineString(l).buffer(w,single_sided=False).difference(road)
calD=LineString([p for p in R_ if p[1]>19]).buffer(3.0,cap_style=2).difference(road).difference(prac)
calE=PL([(-19.5,60),(-19.2,45),(-20,38),(-22,30),(-23,20),(-23.5,10),(-23,3),(-21.5,-5),(-23,-12),(-24,-22),(-23.8,-32),(-22,-40),(-22,-48),(-26,-52),(-27,-65),(-20,-92),(5,-92)]+L[2:26]).difference(road).union(LineString([p for p in L if p[1]>55]).buffer(2.4,cap_style=2).difference(road))
trilha=LineString([(-36,-60),(-33,-32),(-35,-15),(-34,0),(-33,10),(-31.5,30),(-30.3,60),(-29,90),(-27.8,120),(-28,160),(-32,200),(-40,260),(-46,330)]).buffer(1.9)
curva=LineString([corr(p) for p in [(69,-4.5),(60,-10),(54,-17),(50,-25),(47,-34),(46,-42),(47,-50)]]).buffer(1.1)
servico=LineString([(-38,2),(-44,6),(-49,14),(-52,28),(-55,40),(-60,46),(-72,46)]).buffer(2.4); patio=box(-80,26,-52,62)
audi=[(-88,49),(-139,39),(-112,-41),(-86,-36)]; largo=PL([(-150,50),(-139,86),(-52,97),(-50,72),(-82,70),(-82,52),(-140,42)])
baixo=unary_union([prac,lente,corredor.intersection(box(0,-99,99,39)),road,palmas])
def H(x,f):
    h=rua(f)
    if x>5:
        m=mound(x,f); 
        if baixo.distance(Point(x,f))>0.02 or (x>26 and f<38 and passeio.buffer(.01).contains(Point(x,f)) and not baixo.buffer(-.03).contains(Point(x,f))): h+=m
    else: h+=3.4*sm(24,75,-x)*(1-sm(40,110,f))
    return h
# ─── camadas, em ordem de prioridade: (polígono, camada, cor, terra 0..1, altura extra) ───
HG=H; G=0.15; asf=(1.28,1.18,1.12); laj=(2.05,1.22,0.72); creme=(2.25,1.95,1.45); pedra=(1,1,1)
C=[(disco,5,(2.1,1.42,.9),0,G),(asfalto,0,asf,0,0),(palmas,7,pedra,0,G),(med,5,laj,0,G),(lente,5,(2.1,1.32,.75),0,G),(prac,3,creme,0,G),(corredor,5,laj,0,G),(passeio,3,(2.4,2.15,1.7),0,G),(calD,5,laj,0,G),(calE,5,laj,0,G),(anel,4,(.95,1.05,.9),0.02,.13),(curva,5,laj,0,.15),(trilha,6,(1,1,1),1,.13),(servico,3,(1.8,1.45,1.1),0,.14),(patio,3,(1.75,1.3,.95),.3,.14),(largo,5,laj,0,.14)]
BAIXAS=[i for i,q in enumerate(C) if any(q[0] is z for z in (asfalto,palmas,med,lente,prac,corredor,calD,calE))]
mundo=box(-150,-92,165,330); usado=None; pos=[];cam=[];cor_=[];ter=[];idx=[]
gramaE=box(-29,-92,-19,330)
def terra(x,f):
    if x<5:
        t=.62 if x<-33 else .22 if x>-29 else .5
        if x<-60 and f<30: t=.4
        return t
    t=.10; d=math.hypot((x-26)/17,(f-68)/15); t+=.75*max(0,1-d*.75); t+=.5*max(0,1-math.hypot((x-85)/22,(f-105)/14)); return min(1,t)
def malha(poly,camada,cor,tr,dh,passo,baixa=False):
    H=lambda x,f:rua(f)+(mound(x,f) if x>5 and not baixa else 0 if x>5 else HG(x,f)-rua(f))
    x0,y0,x1,y1=poly.bounds
    from shapely.prepared import prep; pp=prep(poly); V={}
    def vert(x,f):
        k=(round(x,3),round(f,3))
        if k not in V:
            V[k]=len(pos)//3; pos.extend([x,H(x,f)+dh,-f]); cam.append(camada); cor_.extend(cor); ter.append(tr if camada!=4 or tr>=0 else terra(x,f))
        return V[k]
    for i in range(math.floor(x0/passo),math.ceil(x1/passo)):
        for j in range(math.floor(y0/passo),math.ceil(y1/passo)):
            q=box(i*passo,j*passo,(i+1)*passo,(j+1)*passo)
            if not pp.intersects(q): continue
            g=q if pp.contains(q) else poly.intersection(q)
            for s in getattr(g,'geoms',[g]):
                if s.geom_type!='Polygon' or s.area<1e-3: continue
                an=[np.array(r.coords)[:-1] for r in [s.exterior,*s.interiors]]; vs=np.concatenate(an); ends=np.cumsum([len(a) for a in an]).astype(np.uint32)
                t=earcut.triangulate_float64(vs,ends).reshape(-1,3)
                for a,b,c in t:
                    A,B,Q=vs[a],vs[b],vs[c]
                    if (B[0]-A[0])*(Q[1]-A[1])-(B[1]-A[1])*(Q[0]-A[0])<0: b,c=c,b
                    idx.extend([vert(*vs[a]),vert(*vs[b]),vert(*vs[c])])
pol={}
for n,(p,c,co,t,dh) in enumerate(C):
    p=p.intersection(mundo); p=p if usado is None else p.difference(usado); usado=p if usado is None else usado.union(p); pol[n]=p; malha(p.simplify(.02),c,co,t,dh,3,n in BAIXAS)
resto=mundo.difference(usado); malha(resto,4,(1.05,1,.85),-1,.12,3)
# ─── guias e muros: faixas verticais/horizontais ─── lista de caixas ao longo de linhas: [x,f,h] + altura + largura
guias=[]
def linha(pts,passo=2.0,fecha=False):
    l=LineString(pts+([pts[0]] if fecha else [])); n=max(1,int(l.length/passo)); return [tuple(l.interpolate(i/n,normalized=True).coords[0]) for i in range(n+1)]
def faixa(tipo,pts,alt,larg,base=0,passo=2.0,altF=None,lado_=1): guias.append({'t':tipo,'p':[[round(x,3),round(f,3),round((rua(f) if tipo in('guia',) else H(x,f))+base,3),round(altF(x,f) if altF else alt,3)] for x,f in linha(pts,passo)],'l':larg})
rR=[p for p in R_]; rL=[p for p in L]
faixa('guia',rR,G+.01,.16); faixa('guia',rL,G+.01,.16)
for q in (palmas,med): faixa('guia',list(q.exterior.coords),G+.01,.16)
cx,cy=0,0
faixa('muro',muro,0,.55,altF=lambda x,f:max(.45,mound(x,f)+.95),passo=1.6)
for g in guias[-1]['p']: g[2]=round(rua(g[1]),3)
for r in (27.1,40.0):
    aa=[a1-.0,a2+(0 if a2<a1 else -2*math.pi)] # do lado sul ao norte, pelo leste
    arc=[(OB[0]+r*math.cos(a),OB[1]+r*math.sin(a)) for a in np.linspace(a2 if a2<a1 else a2-2*math.pi,a1,90)]; faixa('pedra',arc,.95,.55,passo=1.5)
for a in (a1,a2): faixa('pedra',[(OB[0]+r*math.cos(a),OB[1]+r*math.sin(a)) for r in (27,40.2)],.95,.55,passo=1.5)
faixa('tijolo',[(25.2,53.5),(34,52),(32.5,45),(31.6,38.5)],.9,.4)
faixa('muro',[(-145,82),(-110,89),(-82,93),(-56,99)],2.4,.3,passo=4); faixa('muro',[(-145,79),(-110,86),(-82,90)],1.0,.3,passo=4); faixa('muro',[(-80,-20),(-55,-18)],2.0,.3,passo=4)
# ─── pintura ───
tinta=[]
def macio(p,n=2):
    for _ in range(n):
        if len(p)<3: return p
        q=[p[0]]
        for a,b in zip(p,p[1:]): q+=[(.75*a[0]+.25*b[0],.75*a[1]+.25*b[1]),(.25*a[0]+.75*b[0],.25*a[1]+.75*b[1])]
        p=q+[p[-1]]
    return p
def risco(pts,larg=.12,traco=None):
    l=LineString(macio(pts)); s=0
    if not traco: tr=[(0,l.length)]
    else: tr=[(a,min(l.length,a+traco[0])) for a in np.arange(0,l.length,traco[0]+traco[1])]
    for a,b in tr:
        n=max(1,int((b-a)/2)); q=[l.interpolate(a+(b-a)*i/n) for i in range(n+1)]; P=[]
        for i,p in enumerate(q):
            A,B=q[max(0,i-1)],q[min(n,i+1)]; dx,dy=B.x-A.x,B.y-A.y; m=math.hypot(dx,dy) or 1; nx,ny=-dy/m*larg/2,dx/m*larg/2
            P.append([round(v,3) for v in (p.x+nx,p.y+ny,rua(p.y),p.x-nx,p.y-ny,rua(p.y))])
        tinta.append(P)
def interp(a,b,t): # linha entre as duas bordas
    fa=[p[1] for p in L]; fb=[p[1] for p in R_]; return [((1-t)*np.interp(f,fa,[p[0] for p in L])+t*np.interp(f,fb,[p[0] for p in R_]),f) for f in range(a,b,5)]
risco([(8,-62),(6.5,-58),(4.4,-47),(2,-35),(.6,-28),(-.8,-20.5),(-2,-13),(-3.2,-7),(-3.8,-1.5),(-4.5,4),(-5.6,11),(-6.2,15),(-6.8,24),(-8.2,34),(-8.7,45),(-9.1,58)]+interp(66,325,.667),.13,(2.4,3.4))
risco([(4,-61),(1.5,-48),(-.2,-38),(-2,-28),(-3.5,-20),(-5.3,-10),(-6.8,0),(-8.7,10),(-10,20),(-11,30)],.12)
risco([(-11,30),(-12.3,38),(-13,46),(-13.2,58)]+interp(66,325,.333),.13,(2.4,3.4))
def dentro(l,d,s): 
    q=LineString(l).parallel_offset(d,s); return list(q.coords)
risco(dentro([p for p in L if p[1]>-60],.42,'right'),.12); risco(dentro([p for p in R_ if p[1]>-65],.42,'left'),.12)
risco(dentro(palmE,.4,'right')[::1],.12); risco(dentro(palmD,.4,'right'),.12); risco(dentro(medD,.35,'left'),.1); risco(dentro(medE,.35,'right'),.1)
risco([(-12.6,17.4),(-10.2,17.9)],1.2); risco([(2.6,32.4),(6.6,35.2)],.15)
for i in range(5): risco([(-14.75+.03*i,24.6-i*1.35),(-13.6+.05*i,25.2-i*1.35)],.4)
for i in range(4): risco([(-3.9,40-i*1.3),(-2.6+i*.85,38.9-i*1.3)],.35)
# ─── árvores: topo visto → base real ───
T0=json.load(open(S+'/t50/arv0.json')); arv=[]
vetoT=unary_union([road.buffer(-1.5),prac,lente,corredor.buffer(-.5),passeio.buffer(-.3),disco,anel.buffer(-1),palmas.buffer(1),PL(audi).buffer(1.5),box(-79,-12,-69,38),box(-69,23,-55,38),box(-73,72,-51,86)])
for x,f,r in T0:
    if palmas.buffer(5).contains(Point(x-4,f-8.8)) and -50<f<32: continue
    if x>75 and Point(OB).buffer(42).contains(Point(x-3,f-7)): continue
    q=[t for t in T0 if t[:2]!=[x,f]]; d=min(math.hypot(a-x,b-f) for a,b,_ in q)
    r=max(1.9,min(6.9,(r if r<6.4 else 5.6)*random.uniform(.88,1.1),d*.8+1.6)); 
    if -36<x<-19 and f>0: r=min(r,3.6)
    hc=r*1.25+1.4; h=0
    for _ in range(4): b=(x-(hc+h)*D[0],f-(hc+h)*D[1]); h=H(*b)
    if vetoT.contains(Point(b)): continue
    if road.buffer(1.2).contains(Point(b)): continue
    r=min(r,1.6+road.distance(Point(b))*.55) # perto da pista, copa pequena como no desenho
    arv.append([*b,h,r])
for f,x,r in [(51,1.6,1.9),(56,.4,2.1),(60.5,.2,1.9),(65,-.1,2.2),(70,.3,1.8),(75,-.1,2.1),(80,0.1,1.9),(85,-.3,2.2),(90,.2,2),(96,.4,2.2),(102,.3,2),(108,.9,2.3),(114,1.4,2.1),(121,2,2.3),(129,2.4,2.4),(137,3.2,2.4),(146,4,2.5),(155,4.6,2.5),(165,5.4,2.6)]: arv.append([x,f,H(x,f),r])
def livre(x,f,r): return all(math.hypot(a-x,b-f)>(r+c)*.62 for a,b,_,c in arv)
est=0
for _ in range(9000): # além do fim do print: mata estimada
    x,f=random.uniform(-150,165),random.uniform(150,328); r=random.uniform(3.4,6.2)
    vis=(lambda q:q[1]>80 and 0<q[0]<W and q[1]<H_)(px(*loc2ll(x+3,f+6))) if False else (f< (205-.42*(x+8) if x>-8 else 206))
    if vis or road.buffer(5.5 if x>0 else 4.5).contains(Point(x,f)) or trilha.buffer(2).contains(Point(x,f)) or not livre(x,f,r): continue
    arv.append([x,f,H(x,f),r]); est+=1
palm=[(3,20.2),(3.1,12.4),(6.2,4.4),(6,-4.4),(6.4,-18.5),(8.7,-21.5),(11.4,-31),(12.4,-37.6),(14.6,-46.6)]
palmeiras=[[x,f,rua(f)+G,random.uniform(9.1,10.2)] for x,f in palm]+[[*corr((53,-40)),0,7.5]]
palmeiras[-1][2]=H(*palmeiras[-1][:2])
# ─── casas do parque (cantos no chão, altura) e mobiliário ───
def casa(p,h,tipo): p=[tuple(q) for q in p]; return {'p':[[round(a,2),round(b,2)] for a,b in p],'h':h,'y':round(min(H(*q) for q in p)-.1,2),'t':tipo}
casas=[casa([(-46.5,50),(-41,51),(-36.5,24.5),(-42,23)],2.9,'pergola'),casa([(-79,24),(-74,24),(-74.5,36),(-79,36)],3,'cabine'),casa([(-68.5,23),(-56.5,25),(-57.5,33.5),(-69,31.5)],4,'casa'),casa([(-76.5,-11.5),(-70.5,-11),(-71,13),(-76,13)],3.2,'cabine'),casa([(-73.8,72.5),(-51.5,76.5),(-52.5,85),(-74,80.5)],5,'galpao'),casa([(-70.5,59),(-62.5,60.5),(-63.5,66),(-70.5,65)],3.6,'casa'),casa([(-54.5,106),(-47.5,107),(-49,122),(-57.5,121)],5,'galpao'),casa([(-54,99),(-48.5,100),(-49.5,104.5),(-54.5,103.5)],5,'casa')]
carros=[[x,f,round(H(x,f)+.03,2),a] for x,f,a in [(-54,30,8),(-53,38,14),(-55,43,20),(-57,48.5,75),(-53.5,49.5,80),(-60,56,85),(-55.5,57.5,82),(-66,53,80),(-70,54,84),(-74,55,80),(-63,49,86),(-76,42,5),(-75,38.5,3)]]
postes=[[10,31,8.2,'poste'],[21,8.7,7.5,'poste'],[-26.5,24.3,11,'poste'],[-51.5,60,11,'poste'],[27,73,23,'mastro'],[24.3,-1.3,19,'bandeira'],[25,-8.7,19,'bandeira'],[26.2,-18.6,19,'bandeira']]; postes=[[a,b,h,t,round(H(a,b)+(G if a>5 and b<25 else 0),2)] for a,b,h,t in postes]
for a in np.linspace(a2 if a2<a1 else a2-2*math.pi,a1,20)[1:-1]: q=(OB[0]+33.5*math.cos(a),OB[1]+33.5*math.sin(a)); postes.append([round(q[0],2),round(q[1],2),1.5,'luz',round(H(*q)+.1,2)])
blocos=[[17,35.2],[17,32.5],[17,29.8],[31.6,-52],[32,-54.4],[32.4,-57]]; blocos=[[a,b,round(H(a,b),2)] for a,b in blocos]
# ─── prédios ao fundo (OpenStreetMap, com altura) ───
N={};WW={}
for fn in glob.glob(S+'/osm/*.xml'):
    for e in ET.parse(fn).getroot():
        if e.tag=='node': N[e.get('id')]=ll2loc(float(e.get('lat')),float(e.get('lon')))
        elif e.tag=='way':
            tg={q.get('k'):q.get('v') for q in e.findall('tag')}
            if 'building' in tg: WW[e.get('id')]=([q.get('ref') for q in e.findall('nd')],tg)
fundo=[]
for nd,tg in WW.values():
    q=[N[n] for n in nd if n in N]
    if len(q)<4: continue
    p=Polygon(q).buffer(0); 
    if p.is_empty or p.geom_type!='Polygon': continue
    c=p.centroid; d=math.hypot(c.x,c.y-25)
    try: h=float(tg.get('height') or 3.1*float(tg.get('building:levels',0)))
    except ValueError: continue
    if d<200 or d>1250 or h<22 or p.area<90 or (c.y<-60 and abs(c.x)<c.y*-1.2): continue
    r=p.minimum_rotated_rectangle; k=list(r.exterior.coords)[:4]; a=math.dist(k[0],k[1]); b=math.dist(k[1],k[2]); fundo.append([round(c.x,1),round(c.y,1),round(a,1),round(b,1),round(h,1),round(math.atan2(k[1][1]-k[0][1],k[1][0]-k[0][0]),3)])
J={'arvores':[[round(v,2) for v in a] for a in arv],'palmeiras':[[round(v,2) for v in a] for a in palmeiras],'guias':guias,'tinta':tinta,'casas':casas,'carros':carros,'postes':postes,'blocos':blocos,'fundo':fundo,'obelisco':{'x':OB[0],'f':OB[1],'y':round(H(*OB)+G,2),'giro':round(math.radians(10),3),'h':72},'auditorio':{'p':audi,'y':round(H(-105,0),2)},'rua':[[f,round(rua(f),3)] for f in range(-90,331,5)],'nv':len(pos)//3,'ni':len(idx)}
D_=os.path.join(AQUI,'../../public/meia-sp-50m/'); json.dump(J,open(D_+'cena.json','w'),separators=(',',':'))
with open(D_+'cena.bin','wb') as o: o.write(np.array(pos,'<f4').tobytes()+np.array(cor_,'<f4').tobytes()+np.array(cam,'<f4').tobytes()+np.array(ter,'<f4').tobytes()+np.array(idx,'<u4').tobytes())
print('vertices',len(pos)//3,'tri chao',len(idx)//3,'arvores do print',len(arv)-est,'estimadas',est,'palmeiras',len(palmeiras),'predios ao fundo',len(fundo),'muro',[g[3] for g in guias[4]['p']][::3])
