# plantas pequenas: menos triângulos por folha (a transparência da textura faz o contorno)
import bpy, numpy as np, os, shutil
B='./trabalho/'; os.makedirs(B+'obj_cheio',exist_ok=True)
META={'potted_plant_02':480,'periwinkle_02':360,'periwinkle_05':360,'fern_02_c':280,'fern_02_d':280,'shrub_03_a':280,'shrub_03_b':280}
bpy.ops.wm.read_factory_settings(use_empty=True)
for n,meta in META.items():
    f=B+'obj/'+n+'.npz'; g=B+'obj_cheio/'+n+'.npz'
    if not os.path.exists(g): shutil.copy(f,g)
    z=dict(np.load(g)); v,t,u,nn=z['v1'],z['t1'],z['u1'],z['n1']; me=bpy.data.meshes.new(n); me.from_pydata(v.tolist(),[],t.tolist()); l=me.uv_layers.new(); l.data.foreach_set('uv',u[t.ravel()].ravel()); o=bpy.data.objects.new(n,me); bpy.context.scene.collection.objects.link(o)
    w=o.modifiers.new('w','WELD'); w.merge_threshold=.0004; d=o.modifiers.new('d','DECIMATE'); d.ratio=meta/len(t); d.use_collapse_triangulate=True
    e=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); e.calc_loop_triangles(); U=e.uv_layers[0].data; V=[];N=[];Q=[]
    for q in e.loop_triangles:
        for vi,li in zip(q.vertices,q.loops): p=np.array(e.vertices[vi].co); V.append(p); Q.append(tuple(U[li].uv)); N.append(nn[((v-p)**2).sum(1).argmin()])
    V=np.array(V);N=np.array(N);Q=np.array(Q); k=np.c_[V.round(4),Q.round(5),N.round(2)]; _,ix,inv=np.unique(k,axis=0,return_index=True,return_inverse=True)
    z.update(v1=V[ix].astype('f4'),n1=N[ix].astype('f4'),u1=Q[ix].astype('f4'),t1=inv.reshape(-1,3).astype('u4')); np.savez(f,**z); print(n,len(t),'->',len(z['t1']),'altura',np.ptp(v[:,1]).round(2),np.ptp(V[:,1]).round(2))
