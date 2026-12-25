# jacarandá: copa refeita com cachos (cartões), tronco e galhos grossos reduzidos no Blender
import bpy, numpy as np, os
B='./trabalho/'; rng=np.random.default_rng(7)
def comp(i,nome):
    z=np.load(B+f'jaca_{i}.npz'); return z['v'],z['t'],z['uv'],np.load(B+f'jaca_{nome}_comp.npy')
# centros das folhas (y para cima, três: x, z, -y)
v,t,uv,l=comp(2,'folhas'); c=v[t].mean(1); n=l.max()+1; k=np.bincount(l); C=np.stack([np.bincount(l,c[:,i])/k for i in range(3)],1); C=np.c_[C[:,0],C[:,2],-C[:,1]]
print('folhas',len(C),C.min(0).round(1),C.max(0).round(1))
v,t,uv,l=comp(0,'galhos'); k=np.bincount(l); g=np.flatnonzero(k>2500); print('galhos grossos',len(g),k[g].sum())
v1=np.load(B+'jaca_1.npz')
def malha(nome,v,t,uv,meta):
    u,inv=np.unique(t.ravel(),return_inverse=True); m=bpy.data.meshes.new(nome); m.from_pydata(v[u].tolist(),[],inv.reshape(-1,3).tolist()); lay=m.uv_layers.new(); lay.data.foreach_set('uv',uv.reshape(-1)); m.shade_smooth()
    o=bpy.data.objects.new(nome,m); bpy.context.scene.collection.objects.link(o); w=o.modifiers.new('w','WELD'); w.merge_threshold=.001; 
    for passo in range(7):
        nt=sum(len(p.vertices)-2 for p in o.data.polygons)
        if passo and nt<=meta*1.1: break
        d=o.modifiers.new('d','DECIMATE'); d.ratio=max(.12,min(1,meta/nt)); d.use_collapse_triangulate=True
        e=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); o.modifiers.clear(); o.data=e
        w=o.modifiers.new('w','WELD'); w.merge_threshold=.02*(passo+1)
    e.calc_loop_triangles(); U=e.uv_layers[0].data; cn=e.corner_normals; V=[];N=[];Q=[]
    for f in e.loop_triangles:
        uu=[U[i].uv for i in f.loops]; fl=[np.floor(min(a[q] for a in uu)) for q in (0,1)]
        for vi,li,a in zip(f.vertices,f.loops,uu): p=e.vertices[vi].co; nn=cn[li].vector; V.append((p.x,p.z,-p.y)); N.append((nn.x,nn.z,-nn.y)); Q.append((min(a[0]-fl[0],1),min(a[1]-fl[1],1)))
    print(nome,len(V)//3); return np.array(V),np.array(N),np.array(Q)
def tronco(cen,meio,seed,lados,seg,nramos):
    r=np.random.default_rng(seed+50); V=[];N=[];Q=[]
    def tubo(P,R):
        P=np.array(P); T=np.gradient(P,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True); ref=np.array([1,0,.2]); A=[]
        for p,t_,ra in zip(P,T,R):
            e1=np.cross(t_,ref); e1/=np.linalg.norm(e1); e2=np.cross(t_,e1); A.append([(p+(e1*np.cos(k/lados*2*np.pi)+e2*np.sin(k/lados*2*np.pi))*ra*(1+.10*np.sin(k*2.3+p[1]*3)),e1*np.cos(k/lados*2*np.pi)+e2*np.sin(k/lados*2*np.pi)) for k in range(lados+1)])
        for i in range(len(P)-1):
            for k in range(lados):
                u0,u1=k/lados,(k+1)/lados; q=[(A[i][k],(u0,i%2)),(A[i][k+1],(u1,i%2)),(A[i+1][k+1],(u1,1-i%2)),(A[i+1][k],(u0,1-i%2))]
                fn=np.cross(q[1][0][0]-q[0][0][0],q[3][0][0]-q[0][0][0]); o=(0,1,2,0,2,3) if fn@q[0][0][1]>0 else (0,2,1,0,3,2)
                for j in o: V.append(q[j][0][0]);N.append(q[j][0][1]);Q.append(q[j][1])
    # tronco curto que se abre em ramos; cada ramo termina dentro da copa
    incl=r.normal(0,.10,2); topo=np.array([incl[0],1.55,incl[1]]); tubo([[0,-.05,0],[0,.12,0],[incl[0]*.3,.7,incl[1]*.3],topo],[.27,.19,.165,.15])
    d0=r.uniform(0,6.28); baixo=cen[(cen[:,1]<np.percentile(cen[:,1],62))]
    for i in range(nramos):
        a=d0+i*2*np.pi/nramos+r.normal(0,.2); dr=np.array([np.cos(a),0,np.sin(a)]); alc=(.55 if i%2 else .85)
        c=baixo-[meio[0],0,meio[2]]; h=np.hypot(c[:,0],c[:,2]); j=int(np.argmax((c@dr)/np.maximum(h,.01)-abs(h/h.max()-alc)*1.2)); fim=baixo[j]*[.8,1,.8]+[meio[0]*.2,.35,meio[2]*.2]; ini=topo-[0,.28*r.random(),0]
        t=np.linspace(0,1,seg+1)[:,None]; c1=ini+[dr[0]*.18,.55,dr[2]*.18]; c2=ini*.45+fim*.55-[0,.45,0]; P=(1-t)**3*ini+3*(1-t)**2*t*c1+3*(1-t)*t*t*c2+t**3*fim; P[1:-1]+=r.normal(0,.035,(seg-1,3)); r0=.105 if i%2 else .125; tubo(P,r0*(1-t[:,0]*.72))
        if lados>5: # forquilha
            k=seg//2+1; f2=P[k]+(fim-P[k])*.8+np.cross(fim-P[k],[0,1,0])*(.7 if i%2 else -.7); f2[1]=max(f2[1],3.5); tubo([P[k],P[k]*.5+f2*.5+[0,.12,0],f2],[r0*.55,r0*.42,r0*.25])
    print('tronco',len(V)//3); return np.array(V),np.array(N),np.array(Q)
def monta(nome,alto,largo,ncart,tam,seed,flor,nivel=0):
    r=np.random.default_rng(seed); H=C[:,1].max(); sy=alto/H; sx=largo/(C[:,0].max()-C[:,0].min())
    P=C*[sx,sy,sx]; pe=v1['v'][np.unique(v1['t'].ravel())]; pe=pe[pe[:,2]<.6]*[1,-1,1]; pe=pe[:,:2].mean(0)*sx; P=P-[pe[0],0,pe[1]]
    # tronco não pode afinar demais ao encolher para os lados: engrossa perto do pé
    # escolhe pontos espalhados (amostragem do mais longe) na copa
    P=P[P[:,1]>3.15]; S=P[r.choice(len(P),6000,replace=False)]; esc=[r.integers(len(S))]; d=np.linalg.norm(S-S[esc[0]],axis=1)
    for _ in range(ncart-1): i=int((d*r.uniform(.75,1,len(S))).argmax()); esc.append(i); d=np.minimum(d,np.linalg.norm(S-S[i],axis=1))
    cen=S[esc]; meio=np.array([P[:,0].mean(),np.percentile(P[:,1],38),P[:,2].mean()]); VV=[];NN=[];UU=[]; W,N,Q=tronco(cen,meio,seed,*((5,3,5) if nivel else (8,5,7)))
    for p in cen:
        fora=(p-meio)/np.linalg.norm(p-meio); s=tam*r.uniform(.8,1.25); qual=1 if r.random()<flor else 0
        a=r.uniform(0,np.pi); 
        for q in range(2):
            # cartão inclinado, de pé, girando em volta do eixo vertical; topo um pouco para fora
            e1=np.array([np.cos(a+q*np.pi/2),0,np.sin(a+q*np.pi/2)]); up=np.array([0,1,0])*.82+fora*.55+r.normal(0,.18,3); up/=np.linalg.norm(up); e2=up-e1*(up@e1); e2/=np.linalg.norm(e2)
            cs=[p+e1*s*(x-.5)+e2*s*(y-.45) for x,y in ((0,0),(1,0),(1,1),(0,1))]; u0=(0 if qual==0 else 0); y0=0 if qual==0 else 512
            fl=r.random()<.5; us=[(0,1),(1,1),(1,0),(0,0)]
            for i in (0,1,2,0,2,3):
                x,y=us[i]; x=1-x if fl else x; VV.append(cs[i]); nn=(cs[i]-meio); nn/=np.linalg.norm(nn); nn=nn*.85+np.array([0,.45,0]); NN.append(nn/np.linalg.norm(nn)); UU.append(((3+x*506)/1024,(y0+3+y*506)/1024))
    out={}
    for g,(a,b,c) in enumerate(((W,N,np.c_[(0+2+Q[:,0]*252)/2048,(512+2+(1-Q[:,1])*252)/1024]),(np.array(VV),np.array(NN),np.array(UU)))):
        q=np.c_[np.round(a,4),np.round(b,2),np.round(c,5)]; _,ix,inv=np.unique(q,axis=0,return_index=True,return_inverse=True); out.update({f'v{g}':a[ix].astype(np.float32),f'n{g}':b[ix].astype(np.float32),f'u{g}':c[ix].astype(np.float32),f't{g}':inv.reshape(-1,3).astype(np.uint32)})
    np.savez(B+'obj/'+nome+'.npz',**out); print(nome,'tri',len(out['t0']),len(out['t1']),'copa de',cen[:,1].min().round(2),'a',cen[:,1].max().round(2),'x',cen[:,0].min().round(1),cen[:,0].max().round(1),'z',cen[:,2].min().round(1),cen[:,2].max().round(1))
monta('jacaranda_flor',8.6,7.2,430,1.25,3,.86); monta('jacaranda_verde',7.6,6.4,380,1.2,5,.04)
monta('jacaranda_flor_l',8.6,7.2,230,1.62,3,.86,1); monta('jacaranda_verde_l',7.6,6.4,200,1.55,5,.04,1)
