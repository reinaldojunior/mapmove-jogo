import bpy,numpy as np
B='./trabalho/'
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=B+'mod/jacaranda_tree/jacaranda_tree.gltf')
for o in bpy.data.objects:
    if o.type!='MESH': continue
    m=o.data; n=len(m.polygons); mi=np.zeros(n,int); m.polygons.foreach_get('material_index',mi); v=np.zeros(len(m.vertices)*3); m.vertices.foreach_get('co',v); v=v.reshape(-1,3)
    print(o.name,len(v),n,[(x.name,int((mi==i).sum())) for i,x in enumerate(m.materials)],v.min(0).round(2),v.max(0).round(2))
    lt=np.zeros(n*3,int); m.loops.foreach_get('vertex_index',lt); lt=lt.reshape(-1,3); uv=np.zeros(len(m.loops)*2); m.uv_layers[0].data.foreach_get('uv',uv); uv=uv.reshape(-1,3,2)
    for i,x in enumerate(m.materials): np.savez(B+f'jaca_{i}.npz',v=v,t=lt[mi==i],uv=uv[mi==i])
