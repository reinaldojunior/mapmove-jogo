import math
cam=dict(lat=-23.57,lon=-46.6595,az=4,el=45,ppm=2); OX=-93*1024; OY=-51*1024
R2=math.pi/180; a=6378137; e2=6.69437999014e-3; la=cam['lat']*R2; s=math.sin(la)
Rn=a/math.sqrt(1-e2*s*s); Rm=Rn*(1-e2)/(1-e2*s*s); th=cam['az']*R2; se=math.sin(cam['el']*R2); ce=math.cos(cam['el']*R2)
def ll2c(lat,lon,h=0):
    E=(lon-cam['lon'])*R2*Rn*math.cos(la); N=(lat-cam['lat'])*R2*Rm
    A=E*math.cos(th)+N*math.sin(th); B=-E*math.sin(th)+N*math.cos(th)
    return A*2-OX, -(B*se+h*ce)*2-OY
def c2ll(X,Y,h=0):
    A=(X+OX)/2; B=(-(Y+OY)/2-h*ce)/se
    E=A*math.cos(th)-B*math.sin(th); N=A*math.sin(th)+B*math.cos(th)
    return cam['lat']+N/Rm/R2, cam['lon']+E/(Rn*math.cos(la))/R2
