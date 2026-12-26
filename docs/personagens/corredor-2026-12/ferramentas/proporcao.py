# proporcao.py entrada.glb saida.glb escala_cabeca escala_canela — corrige proporção antes do esqueleto (Blender)
import bpy,sys,numpy as np
ent,sai,kc,kp=sys.argv[-4],sys.argv[-3],float(sys.argv[-2]),float(sys.argv[-1])
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=ent)
o=[x for x in bpy.data.objects if x.type=='MESH'][0]; me=o.data; n=len(me.vertices); V=np.empty(n*3); me.vertices.foreach_get('co',V); V=V.reshape(-1,3)
z0,H=V[:,2].min(),np.ptp(V[:,2]); t=(V[:,2]-z0)/H; su=lambda a,b,x:(lambda u:u*u*(3-2*u))(np.clip((x-a)/(b-a),0,1))
# canela: engrossa em volta do eixo da perna, sumindo no joelho e na boca do tênis
w=su(0.05,0.10,t)*(1-su(0.20,0.33,t)); 
for lado in (-1,1):
    m=(np.sign(V[:,0])==lado)&(t>0.04)&(t<0.34)&(np.abs(V[:,0])<0.3)
    ks=np.arange(0.03,0.36,0.01); C=[]
    for k in ks:
        q=V[m&(np.abs(t-k)<0.02)&(V[:,1]>-0.09)]; C.append(((q[:,0].min()+q[:,0].max())/2,(q[:,1].min()+q[:,1].max())/2) if len(q)>3 else (np.nan,np.nan))
    C=np.array(C); ok=~np.isnan(C[:,0]); C=np.array([np.interp(ks,ks[ok],C[ok,i]) for i in(0,1)]).T
    for i in (0,1): C[:,i]=np.convolve(np.pad(C[:,i],3,mode='edge'),np.ones(7)/7,'valid')
    for i in (0,1): c=np.interp(t[m],ks,C[:,i]); V[m,i]=c+(V[m,i]-c)*(1+(kp-1)*w[m])
# cabeça: encolhe a partir da base do pescoço
r=su(0.828,0.862,t)*(np.abs(V[:,0])<0.16); e=1+(kc-1)*r; piv=np.array([0,0.015,z0+0.838*H]); V=np.where((r>0)[:,None],piv+(V-piv)*e[:,None],V)
me.vertices.foreach_set('co',V.ravel()); me.update()
c=V[(V[:,2]-z0)/H>0.86]; sem=c[np.abs(c[:,0])<1]; print('altura',round(np.ptp(V[:,2]),3),'cabeça larg/prof',np.ptp(sem,0).round(3))
bpy.ops.export_scene.gltf(filepath=sai,export_format='GLB',export_image_format='AUTO',export_yup=True)
