# Reconstrução urbana: contornos de prédios do Google Open Buildings v3 (CC BY 4.0 / ODbL) para o recorte do extrair.py.
# Uso: python3 scripts/urbano/openbuildings.py <dados.json> <pasta do extrair.py>   → ob.json (na mesma pasta)
#
# O arquivo do Google é por célula S2 de nível 4 (o de Indaiatuba tem 2,5 GB compactado). Ele é lido em fluxo
# e só as linhas dentro da caixa do recorte são guardadas: nada grande fica no disco.
# Cada prédio vira {conf, area, p: [[X, Z], ...]} no plano local do Mundo Real (X leste, Z sul).
import sys, json, csv, gzip, io, urllib.request, ssl, os
import s2sphere
from pyproj import CRS, Transformer

dados, W = sys.argv[1], sys.argv[2]
D = json.load(open(dados)); O = json.load(open(f'{W}/osm.json')); X0, Z0, X1, Z1 = O['caixa']
LOCAL = CRS.from_proj4(f"+proj=tmerc +lat_0={D['lat0']} +lon_0={D['lon0']} +k=1 +x_0=0 +y_0=0 +ellps=WGS84 +units=m +no_defs")
para_local = Transformer.from_crs('EPSG:4326', LOCAL, always_xy=True)
para_geo = Transformer.from_crs(LOCAL, 'EPSG:4326', always_xy=True)
cantos = [para_geo.transform(x, -z) for x, z in ((X0, Z0), (X1, Z0), (X0, Z1), (X1, Z1))]
lo0, lo1 = min(c[0] for c in cantos) - 2e-4, max(c[0] for c in cantos) + 2e-4
la0, la1 = min(c[1] for c in cantos) - 2e-4, max(c[1] for c in cantos) + 2e-4
celula = s2sphere.CellId.from_lat_lng(s2sphere.LatLng.from_degrees((la0 + la1) / 2, (lo0 + lo1) / 2)).parent(4).to_token()
url = f'https://storage.googleapis.com/open-buildings-data/v3/polygons_s2_level_4_gzip/{celula}_buildings.csv.gz'
print('lendo', url)
ctx = ssl.create_default_context(cafile=os.environ.get('CURL_CA_BUNDLE') or None)
csv.field_size_limit(10 ** 8)
saida = []
class Retomavel(io.RawIOBase):
    # leitura em fluxo que continua de onde parou quando a conexão cai (arquivo de vários GB; o proxy às vezes corta):
    # reabre com Range a partir do último byte lido, até 20 vezes
    def __init__(self, url): self.url, self.pos, self.r, self.falhas = url, 0, None, 0
    def readable(self): return True
    def readinto(self, b):
        while True:
            try:
                if self.r is None:
                    self.r = urllib.request.urlopen(urllib.request.Request(self.url, headers={'Range': f'bytes={self.pos}-'}), context=ctx)
                n = self.r.readinto(b); self.pos += n; return n
            except (ConnectionError, OSError, urllib.error.URLError) as e:
                self.falhas += 1; self.r = None
                if self.falhas > 20: raise
                print('conexão caiu em', self.pos, 'bytes; retomando', e)
r = io.BufferedReader(Retomavel(url), 1 << 20)
if True:
    for linha in csv.DictReader(io.TextIOWrapper(gzip.GzipFile(fileobj=r), 'utf-8')):
        la, lo = float(linha['latitude']), float(linha['longitude'])
        if not (la0 < la < la1 and lo0 < lo < lo1): continue
        g = linha['geometry']
        if not g.startswith('POLYGON'): continue
        pts = [tuple(map(float, p.split())) for p in g[g.index('((') + 2:g.index(')')].split(',')]
        q = []
        for plo, pla in pts:
            x, y = para_local.transform(plo, pla); q.append([round(x, 2), round(-y, 2)])
        saida.append({'conf': float(linha['confidence']), 'area': float(linha['area_in_meters']), 'p': q})
json.dump({'fonte': 'Google Open Buildings v3 (CC BY 4.0 / ODbL)', 'url': url, 'predios': saida}, open(f'{W}/ob.json', 'w'))
print(len(saida), 'prédios do Open Buildings no recorte')
