# Pessoa do Microsoft Rocketbox (MIT) -> arquivo leve: sorriso aplicado, menos triângulos, 24 ossos, atlas único
import bpy, sys, json, os, numpy as np
from mathutils import Matrix, Vector
from mathutils.kdtree import KDTree
B='./trabalho/'; P=B+'rb/arq/'; S=B+'gente/'; os.makedirs(S,exist_ok=True)
OSSOS=['Pelvis','Spine','Spine1','Spine2','Neck','Head','L Clavicle','L UpperArm','L Forearm','L Hand','L Finger2','R Clavicle','R UpperArm','R Forearm','R Hand','R Finger2','L Thigh','L Calf','L Foot','L Toe0','R Thigh','R Calf','R Foot','R Toe0']
IDX={n:i for i,n in enumerate(OSSOS)}
def limpa(n): return n.replace('Bip02','Bip01').replace('Bip01 ','')
def alvo(b):  # osso do arquivo -> osso que fica
    while b is not None:
        n=limpa(b.name)
        if n in IDX: return IDX[n]
        for l in 'LR':
            if n.startswith(l+' Finger') and not n.startswith(l+' Finger0'): return IDX[l+' Finger2']
        b=b.parent
    return 0
def pessoa(nome, tb, th, to, sorriso, boca):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.fbx(filepath=P+nome+'_facial.fbx')
    arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0]; o=[x for x in bpy.data.objects if x.type=='MESH'][0]
    for m in list(o.modifiers): o.modifiers.remove(m)
    kb=o.data.shape_keys.key_blocks
    for k in kb: k.value=0
    def poe(pref,v):
        a=[k for k in kb if k.name.startswith(pref)]
        if not a: print('  sem forma',pref)
        for k in a[:1]: k.value=v
    poe('AK_44',sorriso); poe('AK_45',sorriso); poe('AK_07',.35*sorriso); poe('AK_08',.35*sorriso)
    jaw=[k.name for k in kb if 'jawopen' in k.name.lower()]
    if boca and jaw: kb[jaw[0]].value=boca
    dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); W=o.matrix_world.copy()
    ob=bpy.data.objects.new('p',me); bpy.context.scene.collection.objects.link(ob); me.transform(W); ob.matrix_world=Matrix()
    for g in o.vertex_groups:
        if g.name not in ob.vertex_groups: ob.vertex_groups.new(name=g.name)
    gmap={g.index: alvo(arm.data.bones.get(g.name)) for g in o.vertex_groups}
    me.calc_loop_triangles()
    kd=KDTree(len(me.vertices)); nor=[v.normal.copy() for v in me.vertices]
    for v in me.vertices: kd.insert(v.co,v.index)
    kd.balance()
    nm=[m.name for m in o.data.materials]
    def parte(i): n=nm[i].lower(); return 2 if 'opacity' in n else 1 if 'head' in n else 0
    # separa por material, reduz cada um com o seu orçamento e junta
    bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active=ob
    ob.data.materials.clear()
    for m in o.data.materials: ob.data.materials.append(m)
    for p,mi in zip(ob.data.polygons,[p.material_index for p in o.data.polygons]): p.material_index=mi
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.separate(type='MATERIAL'); bpy.ops.object.mode_set(mode='OBJECT')
    partes=[x for x in bpy.context.scene.objects if x.type=='MESH' and x is not o]
    saida={}
    Bw={}
    for b in arm.data.bones:
        n=limpa(b.name)
        if n in IDX: Bw[IDX[n]]=arm.matrix_world@b.matrix_local
    pais=[]; 
    for n in OSSOS:
        b=[x for x in arm.data.bones if limpa(x.name)==n][0].parent
        while b is not None and limpa(b.name) not in IDX: b=b.parent
        pais.append(IDX[limpa(b.name)] if b else -1)
    # caixas do atlas 1024x512 (u0,v0,largura,altura em fração; v para baixo): corpo 512, cabeça 384, cabelo 128 de altura
    CX={0:(0,0,.5,1),1:(.5,0,.5,.75) if to[0] else (.5,0,.5,1),2:(.5,.75,.5,.25)}
    for lod,(fb,fh,fo) in enumerate(((tb,th,to[0]),(int(tb*.27),int(th*.2),int(to[0]*.35)))):
        V=[];N=[];U=[];J=[];Q=[];T=[]
        for x in partes:
            q=parte(x.data.polygons[0].material_index if len(x.data.materials)>1 else nm.index(x.data.materials[0].name))
            x.data.calc_loop_triangles(); n0=len(x.data.loop_triangles); meta=(fb,fh,fo)[q]
            md=x.modifiers.new('d','DECIMATE'); md.ratio=min(1,meta/n0); md.use_collapse_triangulate=True
            m2=bpy.data.meshes.new_from_object(x.evaluated_get(bpy.context.evaluated_depsgraph_get())); x.modifiers.remove(md); m2.calc_loop_triangles()
            uv=m2.uv_layers.active.data; c=CX[q]; mapa={}
            for t in m2.loop_triangles:
                tri=[]
                for li,vi in zip(t.loops,t.vertices):
                    a,b=uv[li].uv; a=min(max(a,0),1) if -.01<a<1.01 else a%1; b=min(max(b,0),1) if -.01<b<1.01 else b%1
                    k=(vi,round(a*2048),round(b*2048))
                    if k not in mapa:
                        mapa[k]=len(V); v=m2.vertices[vi]; co,i0,_=kd.find(v.co); no=nor[i0]
                        w={}
                        for g in v.groups:
                            if g.weight>1e-4: j=gmap[g.group]; w[j]=w.get(j,0)+g.weight
                        w=sorted(w.items(),key=lambda e:-e[1])[:4]; s=sum(e[1] for e in w) or 1; w=[(j,e/s) for j,e in w]+[(0,0)]*(4-len(w))
                        V.append((v.co.x,v.co.z,-v.co.y)); N.append((no.x,no.z,-no.y)); U.append((c[0]+c[2]*a, c[1]+c[3]*(1-b))); J.append([e[0] for e in w]); Q.append([e[1] for e in w])
                    tri.append(mapa[k])
                if len(set(tri))==3: T.append(tri)
        saida[lod]=(np.array(V,np.float32),np.array(N,np.float32),np.array(U,np.float32),np.array(J,np.uint8),np.array(Q,np.float32),np.array(T,np.uint16)); print('  lod',lod,len(V),'v',len(T),'t')
    C=Matrix(((1,0,0,0),(0,0,1,0),(0,-1,0,0),(0,0,0,1)))
    bind=[]
    for i in range(len(OSSOS)):
        M=C@Bw[i]; r=M.to_3x3().normalized(); bind.append([[*r.row[k],M.translation[k]] for k in range(3)])
    a=saida[0][0]; print(' ',nome,'altura',round(float(a[:,1].max()),2),'chao',round(float(a[:,1].min()),3))
    np.savez(S+nome+'.npz',bind=np.array(bind,np.float32),pais=np.array(pais,np.int8),**{f'{n}{l}':saida[l][i] for l in saida for i,n in enumerate(('v','n','u','j','q','t'))})
G={ # nome: (triângulos corpo, cabeça, [cabelo solto], sorriso, boca aberta)
 'Female_Adult_01':(1000,900,[350],.8,.15),'Female_Adult_17':(1000,900,[300],.9,.25),'Female_Party_02':(1100,900,[700],.8,.2),'Sports_Female_02':(1000,900,[350],.8,.1),
 'Business_Female_01':(1000,900,[350],.7,.1),'Female_Adult_12':(1100,900,[300],.8,.2),'Male_Adult_01':(1100,900,[300],.8,.2),'Male_Adult_16':(1000,900,[0],.8,.15),
 'Male_Adult_12':(1000,900,[0],.8,.2),'Male_Adult_14':(1000,900,[0],.7,.1),'Male_Adult_04':(1000,900,[500],.8,.2),'Sports_Male_04':(1100,900,[0],.8,.2),
 'Female_Child_01':(900,800,[250],.9,.25),'Male_Child_02':(1000,800,[0],.9,.25)}
for n in sys.argv[sys.argv.index('--')+1:]: pessoa(n,*G[n])
