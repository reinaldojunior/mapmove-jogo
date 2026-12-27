# amostra.py nome : cores mais comuns por altura (corpo e braço), para montar tecidos.json; e o centro da perna em z por altura
import sys,json; n=sys.argv[1]; s=open('pinta.py').read(); s=s[:s.index('def classes')].replace("cfg=json.load(open('tecidos.json'))[n_]","cfg={}"); exec(s)
def comum(m,k=5):
    q=T[m]; 
    if len(q)<300: return []
    b_=(q//16).astype(int); c=b_[:,0]*256+b_[:,1]*16+b_[:,2]; u,ct=np.unique(c,return_counts=True); o=np.argsort(-ct)[:k]; return [(np.median(q[c==u[i]],0).astype(int).tolist(),round(100*ct[i]/len(q))) for i in o]
for a,b_ in ((0,.05),(.05,.12),(.12,.2),(.2,.35),(.35,.5),(.5,.65),(.65,.8),(.8,.9),(.9,1.0),(1.0,1.2),(1.2,1.4),(1.4,1.5)): print(n_,f'{a:.2f}-{b_:.2f}','tronco',comum(ok&(h>a)&(h<b_)&(ax<.2)),'| braço',comum(ok&(h>a)&(h<b_)&(ax>.24),3))
print('perna z',{round(float(y),2):round(float((z[m].min()+z[m].max())/2),3) for y in np.arange(.15,.96,.05) for m in [ok&(np.abs(h-y)<.01)&(ax<.24)&(ax>.03)] if m.sum()>50})
