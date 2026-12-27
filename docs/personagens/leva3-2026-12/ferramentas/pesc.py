import bpy,sys,os,numpy as np
f=sys.argv[-1]; bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=f); C=[]
for o in bpy.data.objects:
    if o.type!='MESH' or 'cosphere' in o.name: continue
    me=o.data; V=np.empty(len(me.vertices)*3); me.vertices.foreach_get('co',V); V=V.reshape(-1,3); M=np.array(o.matrix_world); C.append(V@M[:3,:3].T+M[:3,3])
C=np.concatenate(C); k=175/np.ptp(C[:,2])/float(os.environ.get('CORPO_FR','1')); C=np.c_[C[:,0]*k,C[:,1]*k,(C[:,2]-C[:,2].min())*k]
for h in range(124,206,2):
    q=C[(np.abs(C[:,2]-h)<1.0)&(np.abs(C[:,0])<24)]; m=q[np.abs(q[:,0])<3]
    if len(q)>3: print('cab',h,f'x {q[:,0].min():5.1f} {q[:,0].max():5.1f} y {q[:,1].min():5.1f} {q[:,1].max():5.1f}  meio y',(f'{m[:,1].min():5.1f} {m[:,1].max():5.1f}' if len(m) else '-'))
