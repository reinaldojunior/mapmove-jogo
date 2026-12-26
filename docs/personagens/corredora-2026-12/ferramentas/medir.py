import sys,numpy as np
from PIL import Image
for f in sys.argv[1:]:
    a=np.asarray(Image.open(f).convert('RGB')).astype(float); H,W,_=a.shape
    bg=np.stack([np.interp(np.arange(W),[0,W-1],[a[y,:20].mean(0)[c],a[y,-20:].mean(0)[c]]) for y in range(H) for c in range(3)]).reshape(H,3,W).transpose(0,2,1)
    d=np.abs(a-bg).max(2)>26
    # maior bloco contínuo por linha perto do centro
    ys=[y for y in range(H) if d[y,int(W*.3):int(W*.7)].sum()>6]; y0,y1=ys[0],ys[-1]; T=y1-y0
    w=[]
    cx=W//2
    for y in range(y0,y1):
        xs=np.where(d[y])[0]; g=np.split(xs,np.where(np.diff(xs)>3)[0]+1) if len(xs) else []
        w.append([(int(q[0]),int(q[-1])) for q in g if len(q)>4])
    cm=lambda p:p*175/T
    L=lambda fr:w[int(fr*T)]
    larg=[max([b-a for a,b in r] or [0]) for r in w]
    # pescoço = mínimo entre 12% e 22%
    a0,a1=int(.10*T),int(.24*T); n=a0+int(np.argmin(larg[a0:a1]))
    print(f,'altura px',T,'| testa (4-8%) cm',round(cm(np.max(larg[int(.03*T):int(.07*T)])),1),'| cabeça máx c/ orelha',round(cm(np.max(larg[:int(.14*T)])),1),'| pescoço em',round(n/T*100,1),'% larg',round(cm(larg[n]),1))
    for fr in (.05,.19,.22,.25,.40,.46,.5,.56,.62,.70,.78,.84,.9,.95,.985): print('   ',fr,[round(cm(b-a),1) for a,b in L(fr)],end='')
    print()
