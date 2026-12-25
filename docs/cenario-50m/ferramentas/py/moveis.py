# objetos do Poly Haven (CC0) -> malha leve com uv no atlas do jogo
import bpy,sys,os,numpy as np
from mathutils import Matrix,Vector
B='./trabalho/'; S=B+'obj/'; os.makedirs(S,exist_ok=True)
# célula do atlas opaco 2048x1024 (x,y,lado) por material; folhas no atlas 'verde' 1024x1024
OP={'street_lamp_01':(0,0,256),'metal_trash_can':(256,0,256),'painted_wooden_bench':(512,0,256),'planter_box_03':(768,0,256),'potted_plant_02_pot':(1024,0,256),'utility_box_01':(1280,0,256),'plastic_monobloc_chair_01':(1536,0,256),'trashbag':(1792,0,256),
 'exterior_aircon_unit':(0,256,256),'rollershutter_door':(256,256,512),'modular_electricity_poles':(768,256,512),'modular_electricity_poles_pieces':(1280,256,512),'jacaranda_tree_trunk':(0,512,256),'round_wooden_table_02':(1792,256,256),'wicker_basket_02':(1792,512,256)}
VD={'shrub_03':(512,0,256),'fern_02':(768,0,256),'periwinkle_plant':(512,256,256),'potted_plant_02_leaves':(768,256,256)}
def carrega(k): bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=B+f'mod/{k}/{k}.gltf'); bpy.context.view_layer.update(); return [o for o in bpy.data.objects if o.type=='MESH']
def grava(nome,obs,metas,centro=True,esc=1,base=True):
    """obs = lista de objetos; metas = triângulos por objeto (ou None)"""
    out={0:[[],[],[],[]],1:[[],[],[],[]]}; lim=[]
    for o,meta in zip(obs,metas):
        me=o.data; me.calc_loop_triangles(); n0=len(me.loop_triangles); dg=None
        if meta and meta<n0:
            w=o.modifiers.new('w','WELD'); w.merge_threshold=1e-4*(1 if max(o.scale)<5 else .01)
            d=o.modifiers.new('d','DECIMATE'); d.ratio=meta/n0; d.use_collapse_triangulate=True
        dg=bpy.context.evaluated_depsgraph_get(); m=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); m.calc_loop_triangles(); W=o.matrix_world; N=W.to_3x3().inverted().transposed(); uv=m.uv_layers[0].data; cn=m.corner_normals
        for t in m.loop_triangles:
            mt=(m.materials[t.material_index].name if m.materials else '').split('.')[0]
            if mt in OP: g,c,T=0,OP[mt],(2048,1024)
            elif mt in VD: g,c,T=1,VD[mt],(1024,1024)
            else: g,c,T=0,None,(2048,1024)
            P=[W@m.vertices[i].co for i in t.vertices]; U=[uv[l].uv for l in t.loops]; mu=[int(np.floor(min(u[k] for u in U)+1e-4)) for k in (0,1)]
            for p,l,u in zip(P,t.loops,U):
                n=(N@cn[l].vector).normalized(); a,b=min(max(u[0]-mu[0],0),1),1-min(max(u[1]-mu[1],0),1)
                out[g][0].append((p.x,p.z,-p.y)); out[g][1].append((n.x,n.z,-n.y)); out[g][2].append(((c[0]+2+a*(c[2]-4))/T[0],(c[1]+2+b*(c[2]-4))/T[1]) if c else (-1,-1)); 
            lim.append(max(max(u)for u in U)-min(min(u) for u in U))
    allp=np.array(out[0][0]+out[1][0]); mn,mx=allp.min(0),allp.max(0); cx=np.array([(mn[0]+mx[0])/2,mn[1] if base else 0,(mn[2]+mx[2])/2]) if centro else 0
    r={}
    for g in (0,1):
        if not out[g][0]: continue
        v=(np.array(out[g][0])-cx)*esc; n=np.array(out[g][1]); u=np.array(out[g][2]); q=np.c_[np.round(v,4),np.round(n,2),np.round(u,5)]; un,ix,inv=np.unique(q,axis=0,return_index=True,return_inverse=True)
        r[f'v{g}'],r[f'n{g}'],r[f'u{g}'],r[f't{g}']=v[ix].astype(np.float32),n[ix].astype(np.float32),u[ix].astype(np.float32),inv.reshape(-1,3).astype(np.uint32)
    np.savez(S+nome+'.npz',**r); print(nome,'tri',[len(r[f't{g}']) for g in (0,1) if f't{g}' in r],'tam',((mx-mn)*esc).round(2),'uv maior',round(max(lim),2))
def simples(k,meta,nome=None,filtro=None,**a): 
    o=carrega(k); o=[x for x in o if not filtro or filtro(x.name)]; o.sort(key=lambda x:x.name); tot=sum(len(x.data.polygons) for x in o); grava(nome or k,o,[max(12,meta*len(x.data.polygons)/tot) for x in o],**a)
simples('street_lamp_01',1000); simples('metal_trash_can',420,filtro=lambda n:n in('metal_trash_can','metal_trash_can_handle_left','metal_trash_can_handle_right')); simples('painted_wooden_bench',400); simples('planter_box_03',320)
simples('utility_box_01',160); simples('plastic_monobloc_chair_01',620); simples('trashbag',220); simples('exterior_aircon_unit',420); simples('rollershutter_door',300,filtro=lambda n:'graffiti' not in n); simples('round_wooden_table_02',260); simples('wicker_basket_02',300)
o=carrega('potted_plant_02'); o=[x for x in o if 'dirt' not in x.name]; grava('potted_plant_02',o,[160 if 'pot_' not in x.name[-5:] and x.name.endswith('pot') else 1400 for x in o])
for k,l in (('shrub_03','abcd'),('fern_02','cd')):
    for c in l: o=[x for x in carrega(k) if x.name==f'{k}_{c}']; grava(f'{k}_{c}',o,[520])
for c in ('02','05'): o=[x for x in carrega('periwinkle_plant') if f'plant_{c}' in x.name]; grava('periwinkle_'+c,o,[900])
o=carrega('modular_electricity_poles'); W=[(sum((x.matrix_world@Vector(c)).x for c in x.bound_box)/8,x) for x in o]
xs=sorted(set(round(a,1) for a,_ in W)); mn=min((x.matrix_world@Vector(c)).x for x in o for c in x.bound_box)
sel=[x for a,x in W if a<mn+1.6]; tot=sum(len(x.data.polygons) for x in sel); print('poste: peças',len(sel),tot); grava('poste',sel,[max(16,1500*(len(x.data.polygons)/tot)**.7/ sum((len(y.data.polygons)/tot)**.7 for y in sel)) for x in sel])
