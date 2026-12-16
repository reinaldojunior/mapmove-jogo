import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
P=np.fromfile('pos.f32',np.float32).reshape(-1,3); I=np.fromfile('idx.u32',np.uint32).reshape(-1,3)
# solda por posição (costuras de uv separam vértices iguais)
q=np.round(P/2e-4).astype(np.int64); _,inv=np.unique(q,axis=0,return_inverse=True); inv=inv.ravel()
J=inv[I]; n=inv.max()+1
a=np.concatenate([J[:,0],J[:,1]]); b=np.concatenate([J[:,1],J[:,2]])
nc,lab=connected_components(coo_matrix((np.ones(len(a)),(a,b)),shape=(n,n)),directed=False)
tl=lab[J[:,0]]; np.save('trilab.npy',tl)
cnt=np.bincount(tl,minlength=nc); ordem=np.argsort(-cnt)
print('componentes',nc)
for c in ordem[:40]:
  v=P[I[tl==c].ravel()]; mn=v.min(0); mx=v.max(0)
  print(c,cnt[c],'min',np.round(mn,3),'max',np.round(mx,3))
