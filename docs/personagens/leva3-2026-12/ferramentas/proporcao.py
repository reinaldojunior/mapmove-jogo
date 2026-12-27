# proporcao.py nome : cabeça encolhida a partir do pescoço (queixo, focinho e nuca vão junto) e canela mais cheia, antes do esqueleto (Blender)
# topo = fração da altura até o alto da cabeça (orelha em pé não conta na altura do corpo; a fração final fica em corpo.txt)
# cfg: dy = desloca o corpo todo (modelo que veio fora do centro), yn = centro do pescoço (frente é y negativo), z0 = altura onde a cabeça começa, w = transição, kc = cabeça, kp = canela, zp = altura do pivô
import bpy,sys,json,numpy as np
CFG=json.load(open('corpos.json')); n=sys.argv[-1]; c=CFG[n]; ent,sai=f'{n}/m1.glb',f'{n}/m2.glb'
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=ent)
o=[x for x in bpy.data.objects if x.type=='MESH'][0]; me=o.data; N=len(me.vertices); V=np.empty(N*3); me.vertices.foreach_get('co',V); V=V.reshape(-1,3)
z0,H=V[:,2].min(),np.ptp(V[:,2]); k=175/H/c.get('topo',1);C=np.c_[V[:,0]*k,V[:,1]*k,(V[:,2]-z0)*k]; su=lambda a,b,q:(lambda u:u*u*(3-2*u))(np.clip((q-a)/(b-a),0,1))
C[:,1]+=c.get('dy',0); kp=c.get('kp',1); z=C[:,2]
if kp!=1:
    w=su(11,16,z)*(1-su(36,52,z))
    for lado in (-1,1):
        m=(np.sign(C[:,0])==lado)&(z>8)&(z<56)&(np.abs(C[:,0])<30); ks=np.arange(9,56,1.5); E=[]
        for q0 in ks:
            q=C[m&(np.abs(z-q0)<2.2)&(C[:,1]>c['yn']-11)]; E.append(((q[:,0].min()+q[:,0].max())/2,(q[:,1].min()+q[:,1].max())/2) if len(q)>6 else (np.nan,np.nan))
        E=np.array(E); ok=~np.isnan(E[:,0]); E=np.array([np.interp(ks,ks[ok],E[ok,i]) for i in(0,1)]).T
        for i in (0,1): e=np.convolve(np.pad(E[:,i],4,mode='edge'),np.ones(9)/9,'valid'); e=np.interp(z[m],ks,e); C[m,i]=e+(C[m,i]-e)*(1+(kp-1)*w[m])
x,y,z=C.T; s=z+c.get('af',.8)*np.maximum(0,c['yn']-y)-c.get('ab',.35)*np.maximum(0,y-c['yn']); r=su(c['z0'],c['z0']+c['w'],s)*(np.abs(x)<c.get('lx',20))*(z>c['z0']-14)
for lx,sy,a,b,q0,q1 in c.get('caixas',[]): r=np.maximum(r,(np.abs(x)<lx)*(z>q0)*(z<q1)*su(a,b,sy*y))  # trança e coque: inteiros com a cabeça (sy*y de a até b)
piv=np.array([0,c['yn'],c.get('zp',c['z0'])]); C=C+(C-piv)*(c['kc']-1)*r[:,None]
if c.get('py'): C[:,1]+=c['py']*r  # cabeça mais para trás ou para a frente, em cm
V=np.c_[C[:,0]/k,C[:,1]/k,C[:,2]/k+z0]; me.vertices.foreach_set('co',V.ravel()); me.update()
if c.get('topo'):
    t=z0*0+float(C[(np.abs(C[:,0])<3)&(np.abs(C[:,1]-c['yn'])<6)][:,2].max()); fr=t/float(np.ptp(C[:,2])); open(n+'/corpo.txt','w').write(f'{fr:.4f}'); print('corpo',round(fr,4),'cabeça a',round(t,1))
print('PRONTO',n,'altura',round(float(np.ptp(C[:,2])),1)); bpy.ops.export_scene.gltf(filepath=sai,export_format='GLB',export_image_format='AUTO',export_yup=True)
