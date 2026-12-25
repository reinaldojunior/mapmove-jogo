import sys; B='./trabalho/'
src=open(B+'py/clipes.py').read().replace("F=list(range(int(fr[0]),int(fr[1])+1,2))","F=list(range(int(fr[0]),int(fr[1])+1,1))").replace("n=len(F); melhor","Q0[:,[0,2]]=0; n=len(F); melhor").split('for n in sys.argv')[0]
exec(src)
import numpy as np
for n in ('f_run_neutral_01','m_run_neutral_01'):
    clipe(n,17,40); z=np.load(B+'gente/clipe_'+n+'.npz'); print(n,z['q'][:,[0,2]].round(2).tolist()[::4])
