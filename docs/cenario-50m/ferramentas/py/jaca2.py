import numpy as np, scipy.sparse as sp, scipy.sparse.csgraph as cg
B='./trabalho/'
for i,nome in ((2,'folhas'),(0,'galhos')):
    z=np.load(B+f'jaca_{i}.npz'); v,t,uv=z['v'],z['t'],z['uv']
    # solda por posição, para o componente não quebrar na costura do uv
    _,inv=np.unique(np.round(v[t.ravel()],4),axis=0,return_inverse=True); tt=inv.reshape(-1,3); n=tt.max()+1
    g=sp.coo_matrix((np.ones(len(tt)*2),(np.r_[tt[:,0],tt[:,1]],np.r_[tt[:,1],tt[:,2]])),shape=(n,n)); nc,l=cg.connected_components(g,directed=False); lt=l[tt[:,0]]
    print(nome,'componentes',nc,'tris por comp.',np.percentile(np.bincount(lt),[5,50,95,100]))
    np.save(B+f'jaca_{nome}_comp.npy',lt)
