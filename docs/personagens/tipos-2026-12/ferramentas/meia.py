import sys; nn=sys.argv[1]; s=open('pinta.py').read(); s=s[:s.index('def classes')].replace("cfg=json.load(open('tecidos.json'))[n_]","cfg={}"); exec(s)
b=T.min(-1)
for y in np.arange(.2,.36,.01):
    m=ok&(np.abs(h-y)<.005)&(ax<.24); w=m&(b>140); print(nn,round(float(y),2),'branco %.1f%%'%(100*w.sum()/max(1,m.sum())),'x',np.round(np.percentile(np.nan_to_num(pos[...,0])[w],[5,95]),3) if w.sum()>5 else '', 'claro max',int(b[m].max()))
