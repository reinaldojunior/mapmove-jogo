# Gera os dados do cenário novo da Rústica (prévia em /rustica-nova/), só com dados abertos e sem chave:
#   relevo.bin     altura do terreno (Copernicus DEM 30 m), Int16 em decímetros, grade de PASSO m
#   satelite.jpg   cor do chão vista do satélite (Sentinel-2 L2A, cor natural, 10 m)
#   cobertura.png  o que tem em cada pedaço de 10 m (ESA WorldCover 2021: árvore, pasto, plantação, água...)
#   dados.json     percursos (6K e 10K) em metros, prédios e córregos do OSM, tamanho das grades e créditos
# Origem (0,0) = centro do percurso; x para leste, z para o sul, em metros (projeção transversa de Mercator local).
# Uso: python3 scripts/gerar-mundo-real.py <corrida.json do Supabase> <pasta de saída> <slug> [cena Sentinel]
# corrida.json = /rest/v1/corridas?slug=eq.<slug>&select=nome,corrida_distancias(km,rotulo,percurso)
# Na cidade (WorldCover 50, área construída) o modelo de superfície tem o telhado das casas: ali o relevo vira o chão
# por baixo (abertura morfológica de ~90 m), para a rua e as casas não subirem e descerem a cada quarteirão.
# Fontes: "Contains modified Copernicus Sentinel data 2026", "Copernicus DEM GLO-30 © DLR/Airbus",
#         "ESA WorldCover 2021 (CC BY 4.0)".
import sys, os, json, math
import numpy as np
import rasterio
from rasterio.warp import reproject, Resampling
from rasterio.transform import from_origin
from rasterio.crs import CRS
from PIL import Image

os.environ.setdefault('CURL_CA_BUNDLE', '/root/.ccr/ca-bundle.crt')
os.environ.setdefault('GDAL_DISABLE_READDIR_ON_OPEN', 'EMPTY_DIR')
os.environ.setdefault('GDAL_HTTP_MAX_RETRY', '4')

src, out, SLUG = sys.argv[1], sys.argv[2], sys.argv[3]
CENA = sys.argv[4] if len(sys.argv) > 4 else 'S2B_23KKQ_20261020_0_L2A'  # 20/10/2026, 2% de nuvem
os.makedirs(out, exist_ok=True)

corrida = json.load(open(src))[0]
dists = [d for d in corrida['corrida_distancias'] if d.get('percurso')]
pts = [p for d in dists for p in d['percurso']]
lat0 = (min(p[0] for p in pts) + max(p[0] for p in pts)) / 2
lon0 = (min(p[1] for p in pts) + max(p[1] for p in pts)) / 2
LOCAL = CRS.from_proj4(f'+proj=tmerc +lat_0={lat0} +lon_0={lon0} +k=1 +x_0=0 +y_0=0 +ellps=WGS84 +units=m +no_defs')

from pyproj import Transformer
para_local = Transformer.from_crs('EPSG:4326', LOCAL, always_xy=True)
def local(lat, lon):
    x, y = para_local.transform(lon, lat)
    return round(x, 2), round(-y, 2)  # z para o sul

percursos = {}
for d in dists:
    if d['rotulo'] in percursos: continue
    percursos[d['rotulo']] = [[*local(la, lo), round(al, 1)] for la, lo, al in d['percurso']]

# área: percurso + margem (o horizonte chega a ~2 km)
MARGEM = 1800
xs = [p[0] for v in percursos.values() for p in v]; zs = [p[1] for v in percursos.values() for p in v]
x0, x1 = math.floor((min(xs) - MARGEM) / 40) * 40, math.ceil((max(xs) + MARGEM) / 40) * 40
z0, z1 = math.floor((min(zs) - MARGEM) / 40) * 40, math.ceil((max(zs) + MARGEM) / 40) * 40
print('área', x1 - x0, 'x', z1 - z0, 'm')

def recorta(url, passo, metodo, tipo, bandas=None):
    W, H = int((x1 - x0) / passo), int((z1 - z0) / passo)
    dst_t = from_origin(x0, -z0, passo, passo)  # canto noroeste (y = -z)
    with rasterio.open(url) as r:
        bs = bandas or list(range(1, r.count + 1))
        arr = np.zeros((len(bs), H, W), dtype=tipo)
        for i, b in enumerate(bs):
            reproject(rasterio.band(r, b), arr[i], dst_transform=dst_t, dst_crs=LOCAL, resampling=metodo)
    return arr

# 1) relevo
# o recorte de 1° do Copernicus é o do canto sudoeste (Indaiatuba, -23,07: S24; Americana, -22,75: S23)
_la, _lo = math.floor(lat0), math.floor(lon0)
_T = f"Copernicus_DSM_COG_10_{'S' if _la < 0 else 'N'}{abs(_la):02d}_00_{'W' if _lo < 0 else 'E'}{abs(_lo):03d}_00_DEM"
DEM = f'https://copernicus-dem-30m.s3.amazonaws.com/{_T}/{_T}.tif'
PASSO = 20
alt = recorta('/vsicurl/' + DEM, PASSO, Resampling.cubic, np.float32, [1])[0]
print('relevo', alt.shape, 'de', alt.min(), 'a', alt.max())

# 2) satélite (cor natural já pronta, TCI)
# a folha (ex.: 23KKQ Campinas/Indaiatuba, 23KLP São Paulo) e o ano vêm do nome da cena
TCI = f'https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/{CENA[4:6]}/{CENA[6]}/{CENA[7:9]}/{CENA[10:14]}/{int(CENA[14:16])}/{CENA}/TCI.tif'
img = recorta('/vsicurl/' + TCI, 10, Resampling.bilinear, np.uint8)
print('satélite', img.shape)

# 3) cobertura do solo
WC = 'https://esa-worldcover.s3.eu-central-1.amazonaws.com/v200/2021/map/ESA_WorldCover_10m_2021_v200_S24W048_Map.tif'
cob = recorta('/vsicurl/' + WC, 10, Resampling.nearest, np.uint8, [1])[0]
Image.fromarray(cob, mode='L').save(f'{out}/cobertura.png', optimize=True)
u, n = np.unique(cob, return_counts=True)
print('cobertura', dict(zip(u.tolist(), (n / n.sum()).round(3).tolist())))

# cidade: o satélite mostra os telhados (vermelho de telha, que no jogo virava terra). Onde a área em volta (~50 m) é
# cidade, a cor do chão vira gramado: a cor mediana do pasto e da mata longe da cidade, com manchas suaves de claro e
# escuro (sem pixel de telhado sobrando)
from scipy import ndimage
cidade = ndimage.uniform_filter((cob == 50).astype(np.float32), 5)
if cidade.max() > 0.05:
    longe = (ndimage.distance_transform_edt(cob != 50) > 8) & np.isin(cob, (10, 30))
    base = np.array([np.median(img[c][longe]) for c in range(3)], dtype=np.float32)
    rng = np.random.default_rng(7)
    mancha = ndimage.gaussian_filter(rng.standard_normal(cob.shape).astype(np.float32), 6)
    mancha = mancha / (np.abs(mancha).max() + 1e-6)
    k = np.clip((cidade - 0.15) / 0.25, 0, 1)
    # condomínios novos e galpões que o WorldCover ainda não conta como cidade: telhado claro e acinzentado
    f = img.astype(np.float32); lum = f.mean(0); sat = (f.max(0) - f.min(0)) / np.maximum(f.max(0), 1)
    claro = ((lum > 105) & (sat < 0.3) & (cob != 10) & (cob != 80)).astype(np.float32)
    k = np.maximum(k, np.clip(ndimage.uniform_filter(claro, 5) * 2.5, 0, 1) * np.clip(ndimage.uniform_filter(claro, 3) * 3, 0, 1))
    # casas.png: onde o satélite mostra telhado na cidade (1 = telha, 2 = telhado claro de laje, metal ou galpão);
    # o jogo põe uma casinha em cada pedaço de 10 m com telhado (antes de virar gramado)
    r_, g_, b_ = f
    telha = (r_ > g_ * 1.12) & (r_ > 85) & (r_ - b_ > 25)
    laje = (lum > 120) & (sat < 0.25)
    # só onde o WorldCover diz área construída e o satélite tem textura de quarteirão (terra vermelha lisa de
    # loteamento novo ou pasto tem a mesma cor da telha, mas não varia de um pixel para o outro)
    desvio = np.sqrt(np.maximum(ndimage.uniform_filter(lum ** 2, 3) - ndimage.uniform_filter(lum, 3) ** 2, 0))
    zona = ndimage.binary_dilation(cob == 50) & (cob != 10) & (cob != 80) & (desvio > 9)
    casas = np.where(zona & telha, 1, np.where(zona & laje, 2, 0)).astype(np.uint8)
    # ruas (OpenStreetMap, todas da área): G = direção da rua mais perto (0–255 = 0–2π, de x para z),
    # B = distância até a beira dela (m); casa no meio da rua sai, as outras ficam de frente para a rua
    from PIL import ImageDraw
    para_geo = Transformer.from_crs(LOCAL, 'EPSG:4326', always_xy=True)
    lo_a, la_a = para_geo.transform(x0, -z1); lo_b, la_b = para_geo.transform(x1, -z0)
    cache = f'/tmp/mundo-real-ruas-{SLUG}.json'
    if not os.path.exists(cache) or os.path.getsize(cache) < 100:
        q = ('[out:json][timeout:180];way[highway~"^(motorway|trunk|primary|secondary|tertiary|unclassified|residential|living_street)(_link)?$"]'
             f'({min(la_a, la_b)},{min(lo_a, lo_b)},{max(la_a, la_b)},{max(lo_a, lo_b)});out geom;')
        import subprocess
        for url in ('https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter', 'https://overpass.private.coffee/api/interpreter'):
            for _ in range(3):
                ok = subprocess.run(['curl', '-sf', '--max-time', '240', '-A', os.environ.get('UA_OSM') or 'mapmove-mundo-real', '--data-urlencode', 'data=' + q, '-o', cache, url]).returncode == 0
                if ok and open(cache, 'rb').read(1) == b'{': break
                if os.path.exists(cache): os.remove(cache)
            if os.path.exists(cache): break
        if not os.path.exists(cache):  # sem Overpass: API oficial em pedaços de ~1 km (limite de 50 mil nós por pedido)
            import re, time, xml.etree.ElementTree as ET
            TIPOS = re.compile(r'^(motorway|trunk|primary|secondary|tertiary|unclassified|residential|living_street)(_link)?$')
            S_, N_, W_, E_ = min(la_a, la_b), max(la_a, la_b), min(lo_a, lo_b), max(lo_a, lo_b)
            vistos, els, PASSO_GEO = set(), [], 0.009
            la = S_
            while la < N_:
                lo = W_
                while lo < E_:
                    for tent in range(4):
                        r = subprocess.run(['curl', '-sS', '--max-time', '120', '-A', os.environ.get('UA_OSM') or 'MapmoveRun/1.0',
                                            f'https://api.openstreetmap.org/api/0.6/map?bbox={lo},{la},{min(E_, lo + PASSO_GEO)},{min(N_, la + PASSO_GEO)}'], capture_output=True)
                        if r.stdout[:5] == b'<?xml': break
                        time.sleep(5 * (tent + 1))
                    raiz = ET.fromstring(r.stdout); nos = {n.get('id'): (float(n.get('lat')), float(n.get('lon'))) for n in raiz.iter('node')}
                    for w in raiz.iter('way'):
                        tags = {t.get('k'): t.get('v') for t in w.findall('tag')}
                        if w.get('id') in vistos or not TIPOS.match(tags.get('highway', '')): continue
                        vistos.add(w.get('id'))
                        g = [{'lat': nos[x.get('ref')][0], 'lon': nos[x.get('ref')][1]} for x in w.findall('nd') if x.get('ref') in nos]
                        els.append({'type': 'way', 'id': int(w.get('id')), 'tags': tags, 'geometry': g})
                    lo += PASSO_GEO
                la += PASSO_GEO
            print('ruas via api.openstreetmap.org:', len(els))
            json.dump({'elements': els}, open(cache, 'w'))
    vias = json.load(open(cache))['elements']
    LARG = {'motorway': 22, 'trunk': 18, 'primary': 15, 'secondary': 13, 'tertiary': 11}
    F = 2  # grade fina de 2 m
    tela = Image.new('L', ((x1 - x0) // F, (z1 - z0) // F), 0); dz = ImageDraw.Draw(tela)
    for v in vias:
        g = v.get('geometry') or []
        if len(g) < 2: continue
        tipo = v['tags']['highway'].replace('_link', '')
        xy = [((lambda p: ((p[0] - x0) / F, (p[1] - z0) / F))(local(n['lat'], n['lon']))) for n in g]
        dz.line(xy, fill=255, width=max(1, round(LARG.get(tipo, 9) / F)))
    rua = np.array(tela) > 0
    dist, (ii, jj) = ndimage.distance_transform_edt(~rua, return_indices=True)
    H10, W10 = casas.shape
    ci = (np.arange(H10) * 10 + 5) // F; cj = (np.arange(W10) * 10 + 5) // F
    ci = np.minimum(ci, rua.shape[0] - 1); cj = np.minimum(cj, rua.shape[1] - 1)
    I, J = np.meshgrid(ci, cj, indexing='ij')
    dd = dist[I, J] * F
    ang = np.arctan2((ii[I, J] - I) * 1.0, (jj[I, J] - J) * 1.0) % (2 * np.pi)
    casas[dd < 2.5] = 0
    print('ruas: %d vias do OpenStreetMap' % len(vias))
    rgb = np.stack([casas, np.round(ang / (2 * np.pi) * 256).astype(np.int32) % 256, np.clip(np.round(dd), 0, 255)], -1).astype(np.uint8)
    Image.fromarray(rgb, mode='RGB').save(f'{out}/casas.png', optimize=True)
    print('casas: %d com telha, %d claras' % ((casas == 1).sum(), (casas == 2).sum()))
    for c in range(3):
        grama = base[c] * (1 + 0.18 * mancha)
        img[c] = np.clip(img[c] * (1 - k) + grama * k, 0, 255).astype(np.uint8)
    print('gramado da cidade', base.round(), '%.0f%% da imagem' % (100 * (k > 0.5).mean()))
Image.fromarray(np.transpose(img, (1, 2, 0))).save(f'{out}/satelite.jpg', quality=88)

# cidade: chão por baixo dos telhados (abertura = mínimo e depois máximo numa janela de ~90 m), misturado pela fração
# de área construída em volta (suave na borda da cidade)
urb = ndimage.zoom((cob == 50).astype(np.float32), 10 / PASSO, order=1)[:alt.shape[0], :alt.shape[1]]
urb = ndimage.uniform_filter(urb, 5)
if urb.max() > 0.05:
    chao = ndimage.grey_opening(alt, size=(5, 5))
    chao = ndimage.gaussian_filter(chao, 1.2)
    k = np.clip(urb * 1.6, 0, 1)
    alt = alt * (1 - k) + np.minimum(alt, chao) * k
    print('cidade: %.0f%% da área; relevo de %.1f a %.1f' % (100 * (cob == 50).mean(), alt.min(), alt.max()))
# mata: o modelo de superfície (DSM) mede a copa das árvores (10–20 m acima do chão) e a mata ao lado do caminho virava
# morro (Parque do Mirim). Onde a área em volta é árvore (WorldCover 10), o relevo vira o chão por baixo da copa (a mesma
# abertura de ~100 m da cidade), suave na borda da mata. Só com MATA=1 (nas provas antigas o relevo não muda)
if os.environ.get('MATA') == '1':
    arv = ndimage.zoom((cob == 10).astype(np.float32), 10 / PASSO, order=1)[:alt.shape[0], :alt.shape[1]]
    arv = ndimage.uniform_filter(arv, 5)
    if arv.max() > 0.05:
        chao = ndimage.gaussian_filter(ndimage.grey_opening(alt, size=(5, 5)), 1.2)
        k = np.clip(arv * 1.6, 0, 1)
        antes = alt.copy()
        alt = alt * (1 - k) + np.minimum(alt, chao) * k
        print('mata: %.0f%% da área; copa tirada até %.1f m (média %.1f m onde é mata)' % (100 * (cob == 10).mean(), (antes - alt).max(), (antes - alt)[k > 0.5].mean()))
np.round(alt * 10).astype('<i2').tofile(f'{out}/relevo.bin')

# alturas do GPS x relevo (o GPS do relógio costuma errar uns metros)
def alt_em(x, z):
    i, j = (z - z0) / PASSO - 0.5, (x - x0) / PASSO - 0.5
    i0, j0 = int(i), int(j); fi, fj = i - i0, j - j0
    a = alt[i0:i0 + 2, j0:j0 + 2]
    return float(a[0, 0] * (1 - fi) * (1 - fj) + a[0, 1] * (1 - fi) * fj + a[1, 0] * fi * (1 - fj) + a[1, 1] * fi * fj)
for k, v in percursos.items():
    dif = [p[2] - alt_em(p[0], p[1]) for p in v]
    print(k, 'GPS - relevo: média %.1f m, de %.1f a %.1f' % (np.mean(dif), min(dif), max(dif)))

# prédios e córregos do mapa do jogo (public/osm/<slug>.json, OpenStreetMap)
osm = {}
try:
    o = json.load(open(f'public/osm/{SLUG}.json'))
    osm = {k: [[list(local(la, lo)) for la, lo in it['p']] for it in o.get(k, [])] for k in ('predio', 'rio')}
except FileNotFoundError: pass

json.dump({
    'nome': corrida['nome'], 'lat0': lat0, 'lon0': lon0, 'cena': CENA,
    'area': {'x0': x0, 'z0': z0, 'x1': x1, 'z1': z1},
    'relevo': {'passo': PASSO, 'w': alt.shape[1], 'h': alt.shape[0]},
    'imagem': {'passo': 10, 'w': img.shape[2], 'h': img.shape[1]},
    'percursos': percursos, 'osm': osm, 'casas': os.path.exists(f'{out}/casas.png'),
    'creditos': 'Contém dados Copernicus Sentinel modificados (2026) · Copernicus DEM GLO-30 © DLR/Airbus · ESA WorldCover 2021 (CC BY 4.0)'
}, open(f'{out}/dados.json', 'w'), separators=(',', ':'))
print('ok')
