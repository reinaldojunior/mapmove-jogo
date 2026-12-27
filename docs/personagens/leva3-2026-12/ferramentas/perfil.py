# perfil.py nome m.glb : medidas do corpo por altura (1,75 m), no Blender
import bpy,sys,numpy as np
f=sys.argv[-1]; bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=f); C=[]
for o in bpy.data.objects:
    if o.type!='MESH' or 'cosphere' in o.name: continue
    me=o.data; V=np.empty(len(me.vertices)*3); me.vertices.foreach_get('co',V); V=V.reshape(-1,3); M=np.array(o.matrix_world); C.append(V@M[:3,:3].T+M[:3,3])
C=np.concatenate(C); z0=C[:,2].min(); import os; k=175/np.ptp(C[:,2])/float(os.environ.get('CORPO_FR','1')); C=np.c_[C[:,0]*k,C[:,1]*k,(C[:,2]-z0)*k]
sh=C[(C[:,2]>132)&(C[:,2]<138)]; print(f, 'ombro',np.ptp(sh[np.abs(sh[:,0])<27][:,0]).round(1),'quadril',max(round(float(np.ptp(C[(abs(C[:,2]-h)<1.5)&(abs(C[:,0])<22)][:,0])),1) for h in range(78,92,2)),'cintura',min(round(float(np.ptp(C[(abs(C[:,2]-h)<1.2)&(abs(C[:,0])<18)][:,0])),1) for h in range(98,114,2)))
for h in [10,14,18,22,26,30,34,38,42,46,50,54]:
    q=C[(np.abs(C[:,2]-h)<1.0)&(C[:,0]>1.5)&(C[:,0]<34)]
    if len(q)<4: continue
    print('perna',h,f'{np.ptp(q[:,0]):5.1f} x{np.ptp(q[:,1]):5.1f}  centro x {(q[:,0].min()+q[:,0].max())/2:5.1f} y {(q[:,1].min()+q[:,1].max())/2:5.1f}')
for h in range(134,175,2):
    q=C[(np.abs(C[:,2]-h)<1.0)&(np.abs(C[:,0])<17)]; m=q[np.abs(q[:,0])<3]
    if len(q)>3: print('cab',h,f'larg {np.ptp(q[:,0]):5.1f} fundo {np.ptp(q[:,1]):5.1f} (y {q[:,1].min():5.1f} {q[:,1].max():5.1f})  no meio y',(f'{m[:,1].min():5.1f} {m[:,1].max():5.1f}' if len(m) else '-'))
if len(sys.argv)>2 and sys.argv[1]=='trança':
    for h in range(126,162,2):
        q=C[(np.abs(C[:,2]-h)<1.0)&(np.abs(C[:,0])<4)]
        if len(q)<2: continue
        y=np.sort(q[:,1]); g=np.where(np.diff(y)>1.2)[0]; print('meio',h,[f'{a[0]:.1f}..{a[-1]:.1f}({len(a)})' for a in np.split(y,g+1)])
