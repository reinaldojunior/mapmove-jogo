import math,os,subprocess
from PIL import Image
import numpy as np
Z=15; C={}
def _t(x,y):
    if (x,y) not in C:
        f=f'src/ter_{Z}_{x}_{y}.png'
        if not os.path.exists(f): subprocess.run(['curl','-sf',f'https://elevation-tiles-prod.s3.amazonaws.com/terrarium/{Z}/{x}/{y}.png','-o',f],check=True)
        a=np.asarray(Image.open(f).convert('RGB')).astype(float); C[x,y]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
    return C[x,y]
def elev(lat,lon):
    n=2**Z*256; X=(lon+180)/360*n-.5; Y=(1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*n-.5
    x0,y0=int(X),int(Y); fx,fy=X-x0,Y-y0; g=lambda x,y:_t(x//256,y//256)[y%256,x%256]
    return (g(x0,y0)*(1-fx)+g(x0+1,y0)*fx)*(1-fy)+(g(x0,y0+1)*(1-fx)+g(x0+1,y0+1)*fx)*fy
