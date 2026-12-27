# proporcao-elite.py entrada.glb saida.glb escala_cabeca escala_canela : cabeça na medida padrão (queixo inteiro junto) e canela um pouco mais cheia, antes do esqueleto (Blender)
import bpy,sys,numpy as np
ent,sai,kc,kp=sys.argv[-4],sys.argv[-3],float(sys.argv[-2]),float(sys.argv[-1])
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=ent)
o=[x for x in bpy.data.objects if x.type=='MESH'][0]; me=o.data; n=len(me.vertices); V=np.empty(n*3); me.vertices.foreach_get('co',V); V=V.reshape(-1,3)
z0,H=V[:,2].min(),np.ptp(V[:,2]); k=175/H; C=np.c_[V[:,0]*k,V[:,1]*k,(V[:,2]-z0)*k]; su=lambda a,b,q:(lambda u:u*u*(3-2*u))(np.clip((q-a)/(b-a),0,1))
# canela e meia: engrossa em volta do eixo da perna, sumindo no joelho e na boca do tênis
z=C[:,2]; w=su(11,16,z)*(1-su(36,52,z))
for lado in (-1,1):
    m=(np.sign(C[:,0])==lado)&(z>8)&(z<56)&(np.abs(C[:,0])<30); ks=np.arange(9,56,1.5); E=[]
    for q0 in ks:
        q=C[m&(np.abs(z-q0)<2.2)&(C[:,1]>-6)]; E.append(((q[:,0].min()+q[:,0].max())/2,(q[:,1].min()+q[:,1].max())/2) if len(q)>6 else (np.nan,np.nan))
    E=np.array(E); ok=~np.isnan(E[:,0]); E=np.array([np.interp(ks,ks[ok],E[ok,i]) for i in(0,1)]).T
    for i in (0,1): c=np.convolve(np.pad(E[:,i],4,mode='edge'),np.ones(9)/9,'valid'); c=np.interp(z[m],ks,c); C[m,i]=c+(C[m,i]-c)*(1+(kp-1)*w[m])
# cabeça: encolhe a partir do pescoço; na frente o queixo inteiro vai junto
x,y,z=C.T; r=np.maximum(su(146.2,151.5,z),su(3.8,5.6,-y)*(z>145.2))*(np.abs(x)<16)*(z>145.2); piv=np.array([0,2.0,147.5]); C=C+(piv+(C-piv)*kc-C)*r[:,None]
V=np.c_[C[:,0]/k,C[:,1]/k,C[:,2]/k+z0]; me.vertices.foreach_set('co',V.ravel()); me.update()
# a luz (normais) que veio do Meshy fica: apagar deixava o rosto facetado nas emendas da textura
print('altura',round(np.ptp(C[:,2]),1)); bpy.ops.export_scene.gltf(filepath=sai,export_format='GLB',export_image_format='AUTO',export_yup=True)
