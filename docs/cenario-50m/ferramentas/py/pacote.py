# junta as pessoas num pacote: gente.bin + gente.json + um atlas webp por pessoa (corpo | cabeça | cabelo)
import numpy as np, json, os
from PIL import Image, ImageFilter
B='./trabalho/'; A=B+'rb/arq/'; G=B+'gente/'; S=B+'sai/'
def hsv(a):
    a=a/255.; mx=a.max(2); mn=a.min(2); d=mx-mn+1e-6; r,g,b=a[...,0],a[...,1],a[...,2]
    h=np.where(mx==r,((g-b)/d)%6,np.where(mx==g,(b-r)/d+2,(r-g)/d+4))*60; return h,d/(mx+1e-6),mx
yy,xx=np.mgrid[0:512,0:512]/512.
meio=(xx>.29)&(xx<.71)
P=[ # arquivo, código, gênero, máscara da roupa que troca de cor, cores
 ('Female_Adult_01','f001','f',lambda h,s,v:(h>325)&(h<358)&(s>.25)&(v>.25)),
 ('Female_Adult_17','f006','f',lambda h,s,v:(h>120)&(h<180)&(s>.15)),
 ('Female_Party_02','f022','f',lambda h,s,v:meio&(yy<.86)&(v>.03)),
 ('Sports_Female_02','f013','f',lambda h,s,v:meio&(s<.14)&(v>.25)&(yy<.85)),
 ('Business_Female_01','f014','f',lambda h,s,v:(s<.42)&(v<.32)&(yy<.98)&((yy<.56)|meio)),
 ('Female_Adult_12','f012','f',lambda h,s,v:(s<.4)&(v<.3)&(yy<.98)&((yy<.52)|meio)),
 ('Male_Adult_01','m002','m',lambda h,s,v:(s<.3)&(v>.45)&((meio)|((yy>.4)&(yy<.62)))),
 ('Male_Adult_16','m019','m',lambda h,s,v:(h>195)&(h<235)&(s>.2)&(((xx>.27)&(xx<.73))|((yy>.42)&(yy<.6)))),
 ('Male_Adult_12','m007','m',None),
 ('Male_Adult_14','m012','m',lambda h,s,v:(s<.22)&(v>.12)&(yy>.12)&(yy<.92)),
 ('Male_Adult_04','m006','m',lambda h,s,v:(s<.32)&(v<.4)&(yy>.42)&(yy<.98)|(meio&(s<.32)&(v<.4))),
 ('Sports_Male_04','m026','m',lambda h,s,v:(h>200)&(h<235)&(s>.45)),
 ('Female_Child_01','cf001','f',lambda h,s,v:(h>285)&(h<318)&(s>.4)),
 ('Male_Child_02','cm012','m',lambda h,s,v:(h>5)&(h<30)&(s>.5)&(v>.52)&(meio|(yy>.35)&(yy<.62)))]
bin=bytearray(); pes=[]
def poe(a):
    while len(bin)%4: bin.append(0)
    o=len(bin); bin.extend(a.tobytes()); return o
for nome,cod,gen,mask in P:
    z=np.load(G+nome+'.npz'); cab=os.path.exists(A+cod+'_opacity_color.tga')
    at=np.zeros((512,1024,4),np.uint8); at[...,3]=255
    co=np.asarray(Image.open(A+cod+'_body_color.tga').convert('RGB').resize((512,512),Image.LANCZOS)).astype(float)
    if cod=='f012': i0,i1,j0,j1=284,338,258,320; co[i0:i1,j0:j1]=co[i0:i1,512-j1:512-j0][:,::-1] # tira o desenho roxo do peito
    if cod=='cf001': m=(yy>.69)&(yy<.735)&(xx>.55)&(xx<.62); co[m]=co[int(.66*512),int(.55*512)] # etiqueta da barra
    al=np.full((512,512),255.)
    if mask:
        h,s,v=hsv(co); m=np.asarray(Image.fromarray((mask(h,s,v)*255).astype(np.uint8)).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.GaussianBlur(.7))).astype(float)/255
        l=co@np.array([.3,.59,.11]); ref=np.percentile(l[m>.5],75) if (m>.5).any() else 1; escuro=ref<70
        g=np.clip((l/ref)**(.55 if escuro else .9)*170,0,255); co=co*(1-m[...,None])+g[...,None]*m[...,None]; al=255-m*127
        print(nome,'troca de cor em',round(float((m>.5).mean()*100)),'% da pele')
    at[:,:512,:3]=co; at[:,:512,3]=al
    hh=384 if cab else 512
    at[:hh,512:,:3]=np.asarray(Image.open(A+cod+'_head_color.tga').convert('RGB').resize((512,hh),Image.LANCZOS))
    if cab:
        o=Image.open(A+cod+'_opacity_color.tga').convert('RGBA').resize((512,128),Image.LANCZOS); a=np.asarray(o).copy()
        # cor por baixo do recorte, para a borda do fio não ficar preta
        rgb=a[...,:3].astype(float); w=(a[...,3:4]>90).astype(float); im=rgb*w
        for _ in range(12):
            b=np.asarray(Image.fromarray(np.clip(im,0,255).astype(np.uint8)).filter(ImageFilter.BoxBlur(2))).astype(float); wb=np.asarray(Image.fromarray((w[...,0]*255).astype(np.uint8)).filter(ImageFilter.BoxBlur(2))).astype(float)[...,None]/255
            f=(w<.5)&(wb>.02); im=np.where(f,b/np.maximum(wb,.02),im); w=np.where(f,1,w)
        a[...,:3]=np.clip(im,0,255); at[384:,512:]=a
    Image.fromarray(at).save(S+cod+'.webp',quality=84,alpha_quality=90,method=6,exact=True)
    r={'id':cod,'g':gen,'troca':bool(mask),'altura':float(z['v0'][:,1].max()),'crianca':cod[0]=='c','bind':poe(z['bind'].astype('<f4')),'pais':z['pais'].tolist(),'lod':[]}
    for l in (0,1):
        v,n,u,j,q,t=(z[k+str(l)] for k in 'vnujqt'); qi=np.round(q*255).astype(int); qi[:,0]+=255-qi.sum(1); nn=n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-6)
        r['lod'].append({'nv':len(v),'nt':len(t),'v':poe(np.round(np.c_[v,np.zeros(len(v))]/2*32767).astype('<i2')),'n':poe(np.round(np.c_[nn,np.zeros(len(v))]*127).astype('i1')),'u':poe(np.round(np.clip(u,0,1)*65535).astype('<u2')),'j':poe(j.astype('u1')),'q':poe(qi.astype('u1')),'t':poe(t.astype('<u2').ravel())})
    pes.append(r)
clipes={}
for c in ('cheer_01','cheer_02','cheer_03','cheer_04','cheer_05','claphands_01','claphands_02','wave_01','wave_02','idle_neutral_01','cell_phone_textmessage','sit_chair_idle_relaxed_01','run_neutral_01'):
    for g in 'fm':
        z=np.load(G+f'clipe_{g}_{c}.npz'); clipes[g+'_'+c]={'n':len(z['r']),'r':poe(np.round(z['r']*32767).astype('<i2')),'q':poe(z['q'].astype('<f4'))}
open(S+'gente.bin','wb').write(bin); json.dump({'ossos':24,'qps':15,'pessoas':pes,'clipes':clipes},open(S+'gente.json','w'),separators=(',',':'))
import gzip; print('bin',len(bin)//1024,'KB, comprimido',len(gzip.compress(bytes(bin)))//1024,'KB, imagens',sum(os.path.getsize(S+p[1]+'.webp') for p in P)//1024,'KB')
