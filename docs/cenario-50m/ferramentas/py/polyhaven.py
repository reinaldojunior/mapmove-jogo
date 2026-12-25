# baixa do Poly Haven (CC0): texturas 1k jpg (cor, relevo, aspereza) ou modelos glTF 1k
import json,urllib.request,os,sys,concurrent.futures as cf
H={'User-Agent':'race-map-builder/1.0'}
def pega(u,d):
    if os.path.exists(d) and os.path.getsize(d): return
    os.makedirs(os.path.dirname(d),exist_ok=True); open(d,'wb').write(urllib.request.urlopen(urllib.request.Request(u,headers=H),timeout=60).read())
def arq(k):
    c=f'cat/f-{k}.json'
    pega(f'https://api.polyhaven.com/files/{k}',c); return json.load(open(c))
def tex(k,mapas=('Diffuse',)):
    f=arq(k)
    for m in mapas:
        if m in f: pega(f[m]['1k']['jpg']['url'],f'tex/{k}_{m}.jpg')
        else: print(k,'sem',m)
def mod(k):
    g=arq(k)['gltf']['1k']['gltf']; pega(g['url'],f'mod/{k}/{k}.gltf')
    for n,i in g['include'].items(): pega(i['url'],f'mod/{k}/{n}')
def roda(fn,l,*a):
    with cf.ThreadPoolExecutor(10) as ex:
        fs={ex.submit(fn,k,*a):k for k in l}
        for f in cf.as_completed(fs):
            if f.exception(): print('ERRO',fs[f],str(f.exception())[:100])
if __name__=='__main__':
    e=json.load(open('cat/esc.json'))
    roda(tex,e['tex'])
