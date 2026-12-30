# Altura das ruas do Parque Ecológico pelo mesmo processo das provas (o trajeto só diz onde; quem dá a altura é o satélite):
#  1. Copernicus DEM GLO-30 na grade de 20 m da Meia de Indaiatuba, sem telhado e sem copa (abertura de ~90 m: gerar-mundo-real.py com MATA=1);
#  2. onde é água não se usa a altura (a ponte liga uma margem à outra em linha reta: altitude-portal.py, AGUA=1);
#  3. altura alisada ao longo da rua, desvio de 20 m (leito de src/mundoReal.js);
#  4. ruas lado a lado: mesma altura até 16 m, cada vez menos até 30 m (src/mundoReal.js); só para a trilha,
#     a beira dos platôs (pista, quadra e painéis, no zero) conta como rua ao lado: ali o ponto de 30 m do satélite mistura a trilha com a água;
#  5. beira do lago: nunca menos que 0,6 m acima da água (beiraDagua); nenhuma ladeira passa de 8% (LADEIRA=8);
#  6. zero = piso da pista de skate, como a largada numa prova.
# Uso: node scripts/ecologico/tracos.mjs > t.json && python3 scripts/ecologico/relevo-do-parque.py t.json ecologico/alturasSatelite.js
import sys, os, json, math
import numpy as np, rasterio
from rasterio.warp import reproject, Resampling
from rasterio.transform import from_origin
from rasterio.crs import CRS
from scipy import ndimage
from PIL import Image
os.environ.setdefault('CURL_CA_BUNDLE', '/root/.ccr/ca-bundle.crt'); os.environ.setdefault('GDAL_DISABLE_READDIR_ON_OPEN', 'EMPTY_DIR')
P = 'public/mundo/1-meia-maratona-de-indaiatuba-2026-12-13/'
t = json.load(open(sys.argv[1])); D = json.load(open(P + 'dados.json')); A = D['area']; PASSO, H, W = 20, D['relevo']['h'], D['relevo']['w']
LOCAL = CRS.from_proj4(f"+proj=tmerc +lat_0={D['lat0']} +lon_0={D['lon0']} +k=1 +x_0=0 +y_0=0 +ellps=WGS84 +units=m +no_defs")
alt = np.zeros((H, W), np.float32); n = 'Copernicus_DSM_COG_10_S24_00_W048_00_DEM'
with rasterio.open(f'/vsicurl/https://copernicus-dem-30m.s3.amazonaws.com/{n}/{n}.tif') as r:
    reproject(rasterio.band(r, 1), alt, dst_transform=from_origin(A['x0'], -A['z0'], PASSO, PASSO), dst_crs=LOCAL, resampling=Resampling.cubic)
cru = alt.copy(); cob = np.array(Image.open(P + 'cobertura.png')); cob = cob[..., 0] if cob.ndim == 3 else cob
for classe in (50, 10):  # telhados e depois copas, como em gerar-mundo-real.py
    f = ndimage.uniform_filter(ndimage.zoom((cob == classe).astype(np.float32), 0.5, order=1)[:H, :W], 5)
    chao = ndimage.gaussian_filter(ndimage.grey_opening(alt, size=(5, 5)), 1.2); k = np.clip(f * 1.6, 0, 1); alt = alt * (1 - k) + np.minimum(alt, chao) * k
a = 1.964; c, s = math.cos(a), math.sin(a); mundo = lambda x, z: (2168.5 + c * x - s * z, -2648.558 + s * x + c * z)  # encaixe do parque no mapa (docs/ecologico/README.md)
def bil(g, x, z):
    X, Z = mundo(x, z); j, i = (X - A['x0']) / PASSO - 0.5, (Z - A['z0']) / PASSO - 0.5; a, b = int(j), int(i); u, v = j - a, i - b
    return float((g[b, a] * (1 - u) + g[b, a + 1] * u) * (1 - v) + (g[b + 1, a] * (1 - u) + g[b + 1, a + 1] * u) * v)
celula = lambda x, z: (int((mundo(x, z)[1] - A['z0']) / 10), int((mundo(x, z)[0] - A['x0']) / 10))
dAgua = ndimage.distance_transform_edt(cob != 80) * 10
lago = [bil(cru, x, z) for x in range(-60, 240, 5) for z in range(-70, 40, 5) if cob[celula(x, z)] == 80]
zero = float(np.mean([bil(alt, x, z) for x in range(5, 66, 6) for z in range(14, 48, 6)])); nivel = float(np.median(lago)) - zero
def denso(p, passo=5):
    p = np.array(p, float); l = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]; q = np.linspace(0, l[-1], round(l[-1] / passo) + 1); return np.c_[np.interp(q, l, p[:, 0]), np.interp(q, l, p[:, 1])]
Q, B = {k: denso(v) for k, v in t['linhas'].items()}, {}
PL = {k: denso(v) for k, v in t['platos'].items()}
# asfalto largo é chão à vista: no eixo da avenida de lá, e no lado de cá a leste de x = 380, vale o satélite sem a limpeza de telhados e copas,
# que cortava o alto da subida (2 m a menos em x = 125; notado pelo dono numa foto da esquina)
def rua(k, x, z):
    w = 1 if k == 'norte' or k.startswith('alca') else float(np.clip((x - 380) / 40, 0, 1)) if k in ('ciclovia', 'mao1', 'mao2') else 0
    return bil(alt, x, z) * (1 - w) + bil(cru, x, z) * w - zero
for k, q in Q.items():
    h = np.array([rua(k, *v) for v in q]); bom = [i for i, v in enumerate(q) if dAgua[celula(*v)] > 12]
    if len(bom) > 1: h = np.interp(range(len(h)), bom, h[bom])
    w = np.exp(-np.arange(-10, 11) ** 2 / 32); B[k] = np.convolve(np.pad(h, 10, mode='edge'), w / w.sum(), 'valid')
R = {}; Q2 = {**Q, **PL}; B.update({k: np.zeros(len(v)) for k, v in PL.items()})
for k, q in Q.items():
    soma, peso = B[k].copy(), np.ones(len(q))
    for o in Q2:
        if o == k or (o in PL and k != 'trilha') or (o.startswith('alca') and not k.startswith('alca')): continue  # as ruas da alça seguem as avenidas, não o contrário
        d = np.hypot(q[:, None, 0] - Q2[o][None, :, 0], q[:, None, 1] - Q2[o][None, :, 1]); m = d.argmin(1); e = np.clip((d.min(1) - 16) / 14, 0, 1); w = 1 - e * e * (3 - 2 * e); soma += w * B[o][m]; peso += w
    h = soma / peso; perto = np.array([dAgua[celula(*v)] <= 40 for v in q]); h = np.where(perto, np.maximum(h, nivel + 0.6), h); l = np.hypot(*np.diff(q, axis=0).T) * 0.08; b, c2 = h.copy(), h.copy()
    for i in range(1, len(h)): b[i] = min(b[i], b[i - 1] + l[i - 1]); c2[i] = max(c2[i], c2[i - 1] - l[i - 1])
    for i in range(len(h) - 2, -1, -1): b[i] = min(b[i], b[i + 1] + l[i]); c2[i] = max(c2[i], c2[i + 1] - l[i])
    R[k] = (b + c2) / 2
# a rua do oeste nasce na altura da esquina e desce até 7,5% até encontrar o satélite
q, h = Q['oeste'], R['oeste']; h[q[:, 1] >= 46] = float(np.interp(-46, Q['ciclovia'][:, 0], R['ciclovia']))
for i in range(1, len(h)):
    if q[i, 1] < 46: h[i] = max(h[i], h[i - 1] - 0.075 * float(np.hypot(*(q[i] - q[i - 1]))))
eixo = {k: (1 if k == 'oeste' or k.startswith('alca') else 0) for k in R}
with open(sys.argv[2], 'w') as f:
    f.write('// GERADO por scripts/ecologico/relevo-do-parque.py: não editar à mão. Altura (m) de cada rua acima do piso da pista, pelo satélite: [x ou z, altura].\n// Copernicus DEM GLO-30 © DLR/Airbus; ESA WorldCover 2021 (CC BY 4.0).\n')
    f.write(f'export const ZERO = {zero:.1f}, AGUA_SAT = {nivel:.2f};\n')
    for k, h in R.items():
        p = sorted((round(float(v[eixo[k]]), 1), round(float(y), 2)) for v, y in list(zip(Q[k], h))[::2]); f.write(f'export const {k.upper()} = {json.dumps([list(x) for x in p], separators=(",", ":"))};\n')
        print(k, *['%d:%.1f' % (x, y) for x, y in p[::3]])
    # morros da cidade em volta: grade de 60 x 50 m, só para o fundo do cenário
    f.write('export const LONGE = { x0: -480, z0: -460, px: 60, pz: 50, nx: 23, nz: 19, h: ' + json.dumps([round(bil(alt, x, z) - zero, 1) for z in range(-460, 441, 50) for x in range(-480, 841, 60)], separators=(',', ':')) + ' };\n')
    # pista de bicicross e campo: o plano que melhor passa pelas alturas do satélite dentro de cada um (mínimos quadrados)
    for k, q in t['planos'].items():
        x0, z0 = np.min(q, 0); x1, z1 = np.max(q, 0); p = [(x, z) for x in np.arange(x0, x1 + 1, 6) for z in np.arange(z0, z1 + 1, 6)]
        c0 = np.linalg.lstsq(np.array([[1, x, z] for x, z in p]), np.array([bil(alt, x, z) - zero for x, z in p]), rcond=None)[0]; f.write(f'export const PLANO_{k.upper()} = {json.dumps([round(float(v), 4) for v in c0])};\n'); print('plano', k, c0.round(4), 'inclinação %.1f%%' % (100 * math.hypot(c0[1], c0[2])))
print('zero %.1f m, água %.2f' % (zero, nivel), 'quadra %.1f solar %.1f' % (bil(alt, -22, 40) - zero, bil(alt, 82, 28) - zero))
