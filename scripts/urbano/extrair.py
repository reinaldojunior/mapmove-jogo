# Reconstrução urbana, etapa 2a: recorta um quarteirão de teste com os prédios do OSM e o CBERS-4A (2 m),
# no mesmo plano local do Mundo Real (tmerc em lat0/lon0 do dados.json; X para leste, Z para o sul).
# Uso: python3 scripts/urbano/extrair.py <public/mundo/<slug>/dados.json> <lat> <lon> <lado_m> <pasta_saida>
# Saída (pasta de trabalho, fora do public/): osm.json, cbers.npy/cbers.png e, só como referência visual, esri.jpg.
import sys, os, json, math, subprocess, io
import numpy as np
from PIL import Image
from pyproj import Transformer
from rasterio.crs import CRS

dados, LAT, LON, LADO, OUT = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), float(sys.argv[4]), sys.argv[5]
os.makedirs(OUT, exist_ok=True)
D = json.load(open(dados))
LOCAL = CRS.from_proj4(f"+proj=tmerc +lat_0={D['lat0']} +lon_0={D['lon0']} +k=1 +x_0=0 +y_0=0 +ellps=WGS84 +units=m +no_defs")
para_local = Transformer.from_crs('EPSG:4326', LOCAL, always_xy=True)
para_geo = Transformer.from_crs(LOCAL, 'EPSG:4326', always_xy=True)
def local(la, lo): x, y = para_local.transform(lo, la); return round(x, 2), round(-y, 2)
cx, cz = local(LAT, LON)
MARG = 40  # contexto em volta do quarteirão
X0, X1, Z0, Z1 = cx - LADO / 2 - MARG, cx + LADO / 2 + MARG, cz - LADO / 2 - MARG, cz + LADO / 2 + MARG
lons, lats = para_geo.transform([X0, X1, X0, X1], [-Z0, -Z0, -Z1, -Z1])
S, N, W, E = min(lats), max(lats), min(lons), max(lons)

# 1) OSM: prédios com todas as etiquetas, ruas e lotes (Overpass; espelhos e cache)
cacheOSM = f'{OUT}/overpass.json'
if not (os.path.exists(cacheOSM) and os.path.getsize(cacheOSM) > 100):
    q = f'[out:json][timeout:60];(way["building"]({S},{W},{N},{E});relation["building"]({S},{W},{N},{E});way["highway"]({S},{W},{N},{E});way["landuse"]({S},{W},{N},{E});way["barrier"]({S},{W},{N},{E}););out geom;'
    for url in ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter', 'https://overpass.private.coffee/api/interpreter']:
        r = subprocess.run(['curl', '-sS', '--max-time', '90', '--data-urlencode', f'data={q}', url], capture_output=True)
        if r.stdout[:1] == b'{': open(cacheOSM, 'wb').write(r.stdout); break
        print('overpass falhou', url, r.stdout[:80])
if not os.path.exists(cacheOSM):  # Overpass fora do ar: API oficial do OSM (bbox pequena, XML com tudo)
    import xml.etree.ElementTree as ET
    r = subprocess.run(['curl', '-sS', '--max-time', '90', '-A', os.environ.get('UA_OSM') or 'MapmoveRun/1.0', f'https://api.openstreetmap.org/api/0.6/map?bbox={W},{S},{E},{N}'], capture_output=True)
    raiz = ET.fromstring(r.stdout); nos = {n.get('id'): (float(n.get('lat')), float(n.get('lon'))) for n in raiz.iter('node')}
    els = []
    for w in raiz.iter('way'):
        g = [{'lat': nos[x.get('ref')][0], 'lon': nos[x.get('ref')][1]} for x in w.findall('nd') if x.get('ref') in nos]
        els.append({'type': 'way', 'id': int(w.get('id')), 'tags': {t.get('k'): t.get('v') for t in w.findall('tag')}, 'geometry': g})
    json.dump({'elements': els, 'fonte': 'api.openstreetmap.org'}, open(cacheOSM, 'w'))
osm = json.load(open(cacheOSM))
predios, ruas, outros = [], [], []
for el in osm['elements']:
    t = el.get('tags', {})
    if el['type'] == 'way' and len(el.get('geometry') or []) > 1:
        pts = [local(g['lat'], g['lon']) for g in el['geometry']]
        if 'building' in t: predios.append({'id': el['id'], 'tags': t, 'p': pts})
        elif 'highway' in t: ruas.append({'id': el['id'], 'tags': t, 'p': pts})
        else: outros.append({'id': el['id'], 'tags': t, 'p': pts})
json.dump({'centro': [cx, cz], 'lado': LADO, 'caixa': [X0, Z0, X1, Z1], 'predios': predios, 'ruas': ruas, 'outros': outros},
          open(f'{OUT}/osm.json', 'w'), ensure_ascii=False)
print('OSM:', len(predios), 'prédios,', len(ruas), 'vias,', len(outros), 'outros')

if os.environ.get('SEM_CBERS') == '1': sys.exit(0)  # sem o satélite do INPE: classificar.py estima só a cor do telhado

# 2) CBERS-4A WPM PCA (INPE/BDC, CC BY 4.0), 2 m, reprojetado no plano local por janela (só o recorte é baixado)
import rasterio
from rasterio.warp import reproject, Resampling
from rasterio.transform import from_origin
# outra região: CENA=<url do .tif> (ex.: São Paulo, 203/143: .../v001/203/143/2025/9/CBERS4A_WPM_PCA_RGB321_20250901_203_143.tif)
CENA = os.environ.get('CENA') or 'https://data.inpe.br/bdc/data/CB4A-WPM-PCA-FUSED/v001/203/142/2025/9/CBERS4A_WPM_PCA_RGB321_20250901_203_142.tif'
os.environ.setdefault('CURL_CA_BUNDLE', '/root/.ccr/ca-bundle.crt'); os.environ['GDAL_DISABLE_READDIR_ON_OPEN'] = 'EMPTY_DIR'
P = 1.0  # reamostra a 1 m (bilinear) para o contorno não ficar em degraus de 2 m; a informação continua sendo de 2 m
Wd, Hd = int((X1 - X0) / P), int((Z1 - Z0) / P)
arr = np.zeros((3, Hd, Wd), np.uint8)
with rasterio.open('/vsicurl/' + CENA) as r:
    for b in range(3): reproject(rasterio.band(r, b + 1), arr[b], dst_transform=from_origin(X0, -Z0, P, P), dst_crs=LOCAL, resampling=Resampling.bilinear)
np.save(f'{OUT}/cbers.npy', arr)
Image.fromarray(arr.transpose(1, 2, 0)).save(f'{OUT}/cbers.png')
print('CBERS:', arr.shape, 'média', arr.reshape(3, -1).mean(1).round(1))

# 3) Esri World Imagery (zoom 18, ~0,5 m): SÓ referência visual para conferir a classificação; não entra no jogo
if os.environ.get('SEM_ESRI'): sys.exit(0)  # geração do percurso todo: sem a referência visual
Zm = 18; nn = 2 ** Zm * 256
def merc(la, lo): return (lo + 180) / 360 * nn, (1 - math.log(math.tan(math.radians(la)) + 1 / math.cos(math.radians(la))) / math.pi) / 2 * nn
(ax, ay), (bx, by) = merc(N, W), merc(S, E)
mosaico = Image.new('RGB', (int(bx) - int(ax) + 1, int(by) - int(ay) + 1))
os.makedirs(f'{OUT}/esri', exist_ok=True)
for tx in range(int(ax) // 256, int(bx) // 256 + 1):
    for ty in range(int(ay) // 256, int(by) // 256 + 1):
        f = f'{OUT}/esri/{tx}_{ty}.jpg'
        if not os.path.exists(f) or os.path.getsize(f) < 100:
            subprocess.run(['curl', '-sf', '--retry', '3', '-o', f, f'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{Zm}/{ty}/{tx}'])
        try: mosaico.paste(Image.open(f).convert('RGB'), (tx * 256 - int(ax), ty * 256 - int(ay)))
        except Exception: print('tile Esri falhou', tx, ty)
# reamostra o mosaico (Mercator) para a mesma grade local de 1 m, pixel a pixel
gx, gz = np.meshgrid(np.arange(Wd) * P + X0 + P / 2, np.arange(Hd) * P + Z0 + P / 2)
lo, la = para_geo.transform(gx.ravel(), (-gz).ravel())
mx_, my_ = merc(np.array(la), np.array(lo)) if False else ((np.array(lo) + 180) / 360 * nn, (1 - np.log(np.tan(np.radians(la)) + 1 / np.cos(np.radians(la))) / np.pi) / 2 * nn)
M = np.asarray(mosaico)
ix = np.clip((mx_ - int(ax)).astype(int), 0, M.shape[1] - 1); iy = np.clip((my_ - int(ay)).astype(int), 0, M.shape[0] - 1)
Image.fromarray(M[iy, ix].reshape(Hd, Wd, 3)).save(f'{OUT}/esri.jpg', quality=90)
print('Esri (referência):', Wd, 'x', Hd)
