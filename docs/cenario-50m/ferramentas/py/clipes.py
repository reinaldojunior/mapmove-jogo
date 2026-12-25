# Movimentos do Rocketbox (MIT): rotação de cada osso no mundo, 15 quadros/s, no trecho que melhor emenda em volta
import bpy, sys, os, json, numpy as np
from mathutils import Matrix
sys.argv0=sys.argv; B='./trabalho/'
src=open(B+'py/gente.py').read(); OSSOS=eval(src.split('OSSOS=')[1].split('\n')[0]); limpa=lambda n:n.replace('Bip02','Bip01').replace('Bip01 ','')
def clipe(nome,mi,ma):
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.fbx(filepath=B+'rb/arq/'+nome+'.max.fbx')
    A=[o for o in bpy.data.objects if o.type=='ARMATURE'][0]; sc=bpy.context.scene
    fr=[a.frame_range for a in bpy.data.actions if 'Footsteps' not in a.name and 'Extraction' not in a.name][0]; F=list(range(int(fr[0]),int(fr[1])+1,2))
    C=Matrix(((1,0,0,0),(0,0,1,0),(0,-1,0,0),(0,0,0,1))); pb=[[p for p in A.pose.bones if limpa(p.name)==n][0] for n in OSSOS]
    b=[C@A.matrix_world@p.bone.matrix_local for p in pb]; perna=(b[16].translation-b[17].translation).length+(b[17].translation-b[18].translation).length
    R=np.zeros((len(F),len(OSSOS),4)); Q0=np.zeros((len(F),3))
    for i,f in enumerate(F):
        sc.frame_set(f)
        for k,p in enumerate(pb):
            M=C@A.matrix_world@p.matrix; q=M.to_3x3().normalized().to_quaternion(); R[i,k]=(q.x,q.y,q.z,q.w)
            if k==0: Q0[i]=M.translation
    n=len(F); melhor=(9e9,0,min(n-1,ma))
    vel=np.zeros(n); vel[1:]=(1-np.abs((R[1:]*R[:-1]).sum(2))).sum(1)
    for a in range(0,n-mi):
        for e in range(a+mi,min(n,a+ma)):
            d=(1-np.abs((R[a]*R[e]).sum(1))).sum()+np.abs(Q0[a]-Q0[e]).sum()*.5
            m=vel[a:e].mean()  # prefere trecho com movimento
            c=(d+.004)/(m+.0008)
            if c<melhor[0]: melhor=(c,a,e,d,m)
    _,a,e=melhor[:3]; r=R[a:e+1].copy(); q=Q0[a:e+1].copy(); L=e-a
    # sinal contínuo e emenda suave nos últimos 6 quadros
    for i in range(1,L+1):
        s=np.sign((r[i]*r[i-1]).sum(1)); s[s==0]=1; r[i]*=s[:,None]
    s=np.sign((r[L]*r[0]).sum(1)); s[s==0]=1; fim=r[0]*s[:,None]; dr=fim-r[L]; dq=q[0]-q[L]
    for i in range(L+1):
        t=max(0,(i-(L-8))/8); t=t*t*(3-2*t); r[i]+=dr*t; q[i]+=dq*t
    r/=np.linalg.norm(r,axis=2,keepdims=True); q-= np.array([q[:,0].mean(),0,q[:,2].mean()]); q/=perna
    print(nome,'total',n,'trecho',a,e,'=',round(L/15,1),'s','emenda',round(float(melhor[3]),4) if len(melhor)>3 else '-','mov',round(float(melhor[4]),4) if len(melhor)>3 else '-','perna',round(perna,3)); np.savez(B+'gente/clipe_'+nome+'.npz',r=r.astype(np.float32),q=q.astype(np.float32))
for n in sys.argv[sys.argv.index('--')+1:]:
    clipe(n,30 if 'sit' not in n and 'idle' not in n else 45,75)
