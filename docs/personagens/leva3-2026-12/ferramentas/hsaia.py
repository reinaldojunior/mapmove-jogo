import sys; nn=sys.argv[1]; s=open('pinta.py').read(); s=s[:s.index('def classes')].replace("cfg=json.load(open('tecidos.json'))[n_]","cfg={}"); exec(s)

r=ok&(np.abs(T-np.array([250,190,196])).max(-1)<30)&(h>.5)&(h<1.1)&(ax<.24); H_=h[r]; print('rosa', np.percentile(H_,[0,.5,1,2,5]))
