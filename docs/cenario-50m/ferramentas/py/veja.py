# foto rápida de modelos: python veja.py -- saida.png largura mod1 mod2 ...
import bpy,sys,math
from mathutils import Vector
B='./trabalho/'; a=sys.argv[sys.argv.index('--')+1:]
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; x=0; H=0
for k in a[2:]:
    antes=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=B+f'mod/{k}/{k}.gltf'); novo=[o for o in bpy.data.objects if o not in antes and o.type=='MESH']
    bpy.context.view_layer.update(); P=[o.matrix_world@Vector(c) for o in novo for c in o.bound_box]; mn=min(p.x for p in P); mx=max(p.x for p in P); H=max(H,max(p.z for p in P))
    for o in novo:
        if o.parent is None: o.location.x+=x-mn
    x+=mx-mn+.3
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.6,.7,.8,1)
s=bpy.data.lights.new('s','SUN'); s.energy=3; so=bpy.data.objects.new('s',s); so.rotation_euler=(.8,.2,.5); sc.collection.objects.link(so)
c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=max(x,H*2.2)*1.05; co=bpy.data.objects.new('c',c); co.location=(x/2,-60,H/2+12); co.rotation_euler=(math.radians(90-11.3),0,0); sc.collection.objects.link(co); sc.camera=co
sc.render.engine='CYCLES'; sc.cycles.samples=12; sc.cycles.use_denoising=True; sc.render.resolution_x=int(a[1]); sc.render.resolution_y=int(int(a[1])*.46); sc.render.filepath=B+'fotos/'+a[0]; sc.view_settings.view_transform='Standard'; bpy.ops.render.render(write_still=True)
