# ferramentas comuns das peças da loja feitas sobre o corpo padrão: contorno por raio, malhas em grade, tubos e gravação do GLB
import bpy, json, struct, io, os, sys, numpy as np
from mathutils.bvhtree import BVHTree
from mathutils import Vector, Quaternion
AQ=os.environ['CORPO'].rstrip('/')+'/'; corpo=json.load(open(AQ+'corpo.json')); V=np.array(corpo['V']); I=np.array(corpo['I']).reshape(-1,3); OSSO=np.array(corpo['O']); OS=corpo['ossos']; ALT=corpo['alt']; rad=np.radians
def malha(nomes):
    ids=[OS[n]['i'] for n in nomes]; k=np.isin(OSSO[I],ids).all(1); return BVHTree.FromPolygons([Vector(v) for v in V],[tuple(int(x) for x in t) for t in I[k]])
def raio(b,c,d,longe=.45):
    c=Vector(c); d=Vector(d).normalized(); q=b.ray_cast(c+d*longe,-d); return (q[0]-c).length if q[0] else np.nan
def suave(a,n,eixo,roda):
    for _ in range(n):
        p=np.roll(a,1,eixo),np.roll(a,-1,eixo); m=(p[0]+2*a+p[1])/4
        if not roda: s=[slice(None)]*a.ndim; s[eixo]=0; m[tuple(s)]=a[tuple(s)]; s[eixo]=-1; m[tuple(s)]=a[tuple(s)]
        a=m
    return a
class Peca:
    def __init__(s): s.P=[];s.N=[];s.U=[];s.G={}
    def grade(s,P,U,mat='tecido',inverte=False,roda=False,pontas=False):
        """P e U: grades (n,m,3) e (n,m,2); roda = a primeira coluna encosta na última (normal contínua)"""
        n,m=P.shape[:2]; du=np.gradient(P,axis=0); dv=np.gradient(P,axis=1)
        if roda: du[0]=du[-1]=(P[1]-P[-2])/2
        N=np.cross(du,dv); l=np.linalg.norm(N,axis=-1,keepdims=True); 
        for j in (0,m-1): # polo (ponta fechada)
            if (l[:,j]<1e-10).any(): N[:,j]=N[:,1 if j==0 else m-2].mean(0); l[:,j]=np.linalg.norm(N[:,j],axis=-1,keepdims=True)
        if pontas: N[0],N[1],N[-1],N[-2]=N[2],N[2],N[-3],N[-3]; l=np.linalg.norm(N,axis=-1,keepdims=True)
        N=N/np.maximum(l,1e-12); N=-N if inverte else N; b=sum(len(p) for p in s.P); s.P.append(P.reshape(-1,3)); s.N.append(N.reshape(-1,3)); s.U.append(U.reshape(-1,2)); i=np.arange(n*m).reshape(n,m)+b; a,c,d,e=i[:-1,:-1].ravel(),i[1:,:-1].ravel(),i[1:,1:].ravel(),i[:-1,1:].ravel()
        t=np.concatenate([np.stack([a,c,d],1),np.stack([a,d,e],1)]); s.G.setdefault(mat,[]).append(t[:,::-1] if inverte else t)
    def tubo(s,C,r,uv,mat='tecido',lados=8,fecha=False,achata=1.,cima=(0,1,0)):
        C=np.asarray(C,float); n=len(C); T=np.gradient(C,axis=0)
        if fecha: T[0]=T[-1]=C[1]-C[-2]
        T/=np.linalg.norm(T,axis=1,keepdims=True); A=np.cross(T,np.asarray(cima,float)); A/=np.maximum(np.linalg.norm(A,axis=1,keepdims=True),1e-9); B=np.cross(A,T); r=np.broadcast_to(r,(n,)); a=np.linspace(0,2*np.pi,lados+1)
        P=C[:,None]+(A[:,None]*np.cos(a)[None,:,None]*achata+B[:,None]*np.sin(a)[None,:,None])*r[:,None,None]; U=np.stack(np.meshgrid(np.linspace(uv[0],uv[2],n),np.linspace(uv[1],uv[3],lados+1),indexing='ij'),-1); s.grade(P,U,mat,inverte=True)
    def elipse(s,c,R,uv,mat='tecido',n=14,m=9,eixos=None):
        a=np.linspace(0,2*np.pi,n); b=np.linspace(0,np.pi,m); A,B=np.meshgrid(a,b,indexing='ij'); Q=np.stack([np.sin(B)*np.cos(A)*R[0],np.cos(B)*R[1],np.sin(B)*np.sin(A)*R[2]],-1); Q=Q@np.asarray(eixos) if eixos is not None else Q
        s.grade(np.asarray(c)+Q,np.stack([uv[0]+(uv[2]-uv[0])*A/2/np.pi,uv[1]+(uv[3]-uv[1])*B/np.pi],-1),mat)
    def grava(s,arq,osso,img,mats,pele=None):
        """osso: a peça sai nas coordenadas do osso, em 'alturas do corredor'"""
        P=np.concatenate(s.P); N=np.concatenate(s.N); U=np.concatenate(s.U); q=np.array(OS[osso]['q']); R=np.array(Quaternion((q[3],q[0],q[1],q[2])).to_matrix()); P=((P-np.array(OS[osso]['p']))@R)/ALT; N=N@R
        from PIL import Image
        bufs=[]; vw=[]; acc=[]
        def add(d,alvo=None):
            o=sum(len(b) for b in bufs); bufs.append(d+b'\0'*(-len(d)%4)); v={'buffer':0,'byteOffset':o,'byteLength':len(d)}; v.update({'target':alvo} if alvo else {}); vw.append(v); return len(vw)-1
        def ac(a,tp,ct,alvo,mm=False): x={'bufferView':add(a.tobytes(),alvo),'componentType':ct,'count':len(a),'type':tp}; x.update({'min':a.min(0).tolist(),'max':a.max(0).tolist()} if mm else {}); acc.append(x); return len(acc)-1
        at={'POSITION':ac(P.astype('<f4'),'VEC3',5126,34962,True),'NORMAL':ac(N.astype('<f4'),'VEC3',5126,34962),'TEXCOORD_0':ac(U.astype('<f4'),'VEC2',5126,34962)}; pr=[];ml=[]
        if pele is not None: jt,wt=pele(np.concatenate(s.P)); at['_JOINTS']=ac(jt.astype('<f4'),'VEC4',5126,34962); at['_WEIGHTS']=ac(wt.astype('<f4'),'VEC4',5126,34962)
        for k,g in s.G.items(): t=np.concatenate(g).astype('<u2').ravel(); pr.append({'attributes':at,'indices':ac(t.reshape(-1,1),'SCALAR',5123,34963),'material':len(ml)}); rug,met=mats[k]; ml.append({'name':k,'doubleSided':True,'pbrMetallicRoughness':{'baseColorTexture':{'index':0},'metallicFactor':met,'roughnessFactor':rug}})
        f=io.BytesIO(); img.convert('RGB').save(f,'WEBP',quality=88,method=6); im=add(f.getvalue()); B=b''.join(bufs)
        j={'asset':{'version':'2.0'},'extensionsUsed':['EXT_texture_webp'],'extensionsRequired':['EXT_texture_webp'],'scene':0,'scenes':[{'nodes':[0]}],'nodes':[{'mesh':0,'name':os.path.basename(arq)[:-4]}],'meshes':[{'primitives':pr}],'materials':ml,'textures':[{'extensions':{'EXT_texture_webp':{'source':0}},'sampler':0}],'samplers':[{'wrapS':10497,'wrapT':33071}],'images':[{'bufferView':im,'mimeType':'image/webp'}],'accessors':acc,'bufferViews':vw,'buffers':[{'byteLength':len(B)}]}
        J=json.dumps(j).encode(); J+=b' '*(-len(J)%4); open(arq,'wb').write(struct.pack('<III',0x46546c67,2,28+len(J)+len(B))+struct.pack('<II',len(J),0x4e4f534a)+J+struct.pack('<II',len(B),0x004e4942)+B); print(os.path.basename(arq),len(P),'vértices',sum(len(t) for g in s.G.values() for t in g),'triângulos',os.path.getsize(arq)//1024,'KB')
# ---- cabeça: a padrão, ou a do bicho (CABECA = json com cx, cz, y0/af da linha do boné, orelha [x,y] a ignorar, copa [rx,ry,rz] mínima)
CB=json.loads(os.environ.get('CABECA','{}')); CX,CZ=CB.get('cx',.0),CB.get('cz',.0055); AF=CB.get('af',.027); Y0=CB.get('y0',1.641)
if CB: ox,oy=CB['orelha']; fora=(np.abs(V[:,0])>ox)&(V[:,1]>oy); I=I[~fora[I].any(1)]
cab=malha(['Head','neck'])
def raio_ok(b,c,d,longe=.45):
    c=Vector(c); d=Vector(d).normalized(); q=b.ray_cast(c+d*longe,-d); return (q[0]-c).length if q[0] and (q[0]-c).dot(d)>0 else np.nan
def borda(a,sobe=0.): return Y0+AF*np.cos(a)+sobe   # linha do boné: 1,668 na testa, 1,641 acima da orelha, 1,614 na nuca
_g={}
def crista(a,y):
    """raio do crânio na altura y e ângulo a (0 = frente, + = lado x); no bicho, o buraco da orelha é preenchido pelos vizinhos"""
    if not CB: return raio(cab,(CX,y,CZ),(np.sin(a),0,np.cos(a)))
    k=round(y*400)
    if k not in _g:
        A=np.linspace(0,2*np.pi,120,endpoint=False); r=np.array([raio_ok(cab,(CX,k/400,CZ),(np.sin(t),0,np.cos(t))) for t in A]); ok=~np.isnan(r); _g[k]=np.interp(np.arange(120),np.nonzero(ok)[0],r[ok],period=120) if ok.sum()>12 else np.full(120,np.nan)
    if np.isnan(_g[k][0]): return crista(a,y-.0025)*.985
    return float(np.interp((a%(2*np.pi))/2/np.pi*120,np.arange(121),np.r_[_g[k],_g[k][0]]))
def tecido(w,h,cor,sem=0,forca=7):
    r=np.random.default_rng(sem); a=np.zeros((h,w,3))+np.array(cor,float); yy,xx=np.mgrid[:h,:w]; a+=(((xx+yy)%4<2)*2-1)[...,None]*forca*.35+r.normal(0,forca*.45,(h,w,1)); return a.clip(0,255)
