# junta os objetos em objetos.bin + objetos.json; e o céu em webp (raiz do brilho, teto 6)
import numpy as np, glob, json, os
from PIL import Image
B='./trabalho/'; bin=bytearray(); J={}
def poe(a):
    while len(bin)%4: bin.append(0)
    o=len(bin); bin.extend(a.tobytes()); return o
for f in sorted(glob.glob(B+'obj/*.npz')):
    n=os.path.basename(f)[:-4]; z=np.load(f); r=[None,None]
    for g in (0,1):
        if f't{g}' not in z: continue
        v,no,u,t=z[f'v{g}'],z[f'n{g}'],z[f'u{g}'],z[f't{g}']
        if n=='exterior_aircon_unit': # vieram dois modelos lado a lado: fica o da esquerda
            t=t[v[t][:,:,0].max(1)<0]; us,inv=np.unique(t,return_inverse=True); v,no,u,t=v[us],no[us],u[us],inv.reshape(-1,3); v=v-[(v[:,0].min()+v[:,0].max())/2,v[:,1].min(),(v[:,2].min()+v[:,2].max())/2]; print('ar',len(t),np.ptp(v,axis=0).round(2))
        m=float(np.abs(v).max()); r[g]={'e':m,'nv':len(v),'nt':len(t),'v':poe(np.round(np.c_[v/m,np.zeros(len(v))]*32767).astype('<i2')),'n':poe(np.round(np.c_[no/np.maximum(np.linalg.norm(no,axis=1,keepdims=True),1e-6),np.zeros(len(v))]*127).astype('i1')),'u':poe(np.round(np.clip(u,0,1)*65535).astype('<u2')),'t':poe(t.astype('<u2').ravel())}
    J[n]=r
open(B+'sai/objetos.bin','wb').write(bin); json.dump(J,open(B+'sai/objetos.json','w'),separators=(',',':'))
import gzip; print(len(J),'objetos',len(bin)//1024,'KB, comprimido',len(gzip.compress(bytes(bin)))//1024)
