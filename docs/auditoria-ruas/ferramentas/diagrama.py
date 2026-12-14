# diagrama técnico (vista de cima, norte para cima) das malhas urbanas reais extraídas do jogo
import json, sys, math, numpy as np
from PIL import Image, ImageDraw, ImageFont
FONTE = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
from scipy import ndimage
from pyproj import CRS, Transformer
ext, fundo, saida = sys.argv[1], sys.argv[2], sys.argv[3]
r = json.load(open(ext)); cx, cz = r['centro']; MPP = 0.342; W, H = 1600, 900
R = 0.25; GW, GH = int(W * MPP / R), int(H * MPP / R)  # grade fina de 25 cm
gx = lambda x: (x - cx) / R + GW / 2; gz = lambda z: (z - cz) / R + GH / 2
px = lambda x: (x - cx) / MPP + W / 2; pz = lambda z: (z - cz) / MPP + H / 2
cnt = {k: np.zeros((GH, GW), np.uint8) for k in ('rua', 'calc', 'grama')}
ymin = np.full((GH, GW), 1e9, np.float32); ymax = np.full((GH, GW), -1e9, np.float32)
calc_y = np.full((GH, GW), -1e9, np.float32)
def rast(P):
    (x0, y0, z0), (x1, y1, z1), (x2, y2, z2) = P
    a, b, c = (gx(x0), gz(z0)), (gx(x1), gz(z1)), (gx(x2), gz(z2))
    area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
    if abs(area) * R * R < 0.02: return None  # parede vertical (guia, saia): não é piso
    i0, i1 = max(0, int(min(a[0], b[0], c[0]))), min(GW - 1, int(max(a[0], b[0], c[0])) + 1)
    j0, j1 = max(0, int(min(a[1], b[1], c[1]))), min(GH - 1, int(max(a[1], b[1], c[1])) + 1)
    if i0 > i1 or j0 > j1: return None
    I, J = np.meshgrid(np.arange(i0, i1 + 1) + 0.5, np.arange(j0, j1 + 1) + 0.5)
    w0 = ((b[0] - I) * (c[1] - J) - (b[1] - J) * (c[0] - I)) / area
    w1 = ((c[0] - I) * (a[1] - J) - (c[1] - J) * (a[0] - I)) / area
    w2 = 1 - w0 - w1
    m = (w0 > 0) & (w1 > 0) & (w2 > 0)
    y = w0 * y0 + w1 * y1 + w2 * y2
    return (slice(j0, j1 + 1), slice(i0, i1 + 1), m, y)
for t in r['tris']:
    nome = t[1]; P = [t[2:5], t[5:8], t[8:11]]
    k = 'rua' if nome in ('urbano-asfalto', 'urbano-cruzamento') else 'calc' if nome == 'urbano-calcada' else 'grama' if nome == 'urbano-grama' else None
    if not k: continue
    o = rast(P)
    if not o: continue
    sj, si, m, y = o
    cnt[k][sj, si] += m.astype(np.uint8)
    if k == 'rua':
        ymin[sj, si] = np.where(m, np.minimum(ymin[sj, si], y), ymin[sj, si]); ymax[sj, si] = np.where(m, np.maximum(ymax[sj, si], y), ymax[sj, si])
    if k == 'calc': calc_y[sj, si] = np.where(m, np.maximum(calc_y[sj, si], y), calc_y[sj, si])
rua = cnt['rua'] > 0; calc = cnt['calc'] > 0; gram = cnt['grama'] > 0
# sobreposição de asfalto na mesma altura (duas peças uma em cima da outra; ponte sobre rua não conta)
sobre = ndimage.binary_opening((cnt['rua'] >= 2) & (ymax - ymin < 0.6), np.ones((3, 3)))
# calçada por cima do asfalto (calçada mais alta que o asfalto no mesmo lugar)
inv = ndimage.binary_opening(rua & calc & (calc_y > ymin + 0.05) & (calc_y < ymin + 0.6), np.ones((3, 3)))
# frestas: buracos pequenos (< 40 m²) entre superfícies de rua/calçada, fechando 2 m
piso = rua | calc | gram
fech = ndimage.binary_closing(piso, ndimage.generate_binary_structure(2, 1), iterations=8)
fr = fech & ~piso; lab, n = ndimage.label(fr); tam = ndimage.sum(fr, lab, range(1, n + 1))
fr = np.isin(lab, [i + 1 for i, s in enumerate(tam) if s * R * R < 40])
# imagem: fundo do satélite (só referência) clareado
bg = Image.open(fundo).convert('RGB').resize((W, H)); bg = Image.blend(bg, Image.new('RGB', (W, H), (255, 255, 255)), 0.55)
cor = np.zeros((GH, GW, 4), np.uint8)
def pinta(m, c): cor[m] = c
pinta(gram, (90, 170, 70, 200)); pinta(calc, (185, 185, 175, 210)); pinta(rua, (70, 72, 78, 220))
pinta(inv, (255, 150, 0, 255)); pinta(sobre, (230, 30, 30, 255)); pinta(fr, (220, 0, 220, 255))
cam = Image.fromarray(cor, 'RGBA').resize((W, H), Image.NEAREST)
img = bg.convert('RGBA'); img.alpha_composite(cam); d = ImageDraw.Draw(img)
# pista (eixo e faixa até a calçada da prova)
pis = r['pista']
for a, b in zip(pis, pis[1:]):
    if abs(a[2] - b[2]) > 3: continue
    d.line([(px(a[0]), pz(a[1])), (px(b[0]), pz(b[1]))], fill=(40, 110, 255, 90), width=int(2 * 7.6 / MPP))
for a, b in zip(pis, pis[1:]):
    if abs(a[2] - b[2]) > 3: continue
    d.line([(px(a[0]), pz(a[1])), (px(b[0]), pz(b[1]))], fill=(20, 80, 255, 255), width=2)
# OSM bruto (vias de carro) da caixa, inclusive as que o urbano não desenha
if len(sys.argv) > 4:
    ways = json.load(open(sys.argv[4])); dd = json.load(open(sys.argv[5]))
    LOC = CRS.from_proj4(f"+proj=tmerc +lat_0={dd['lat0']} +lon_0={dd['lon0']} +k=1 +x_0=0 +y_0=0 +ellps=WGS84 +units=m +no_defs")
    T = Transformer.from_crs('EPSG:4326', LOC, always_xy=True); A, Bx, Bz = r['afim']
    def jogo(la, lo):
        X, Y = T.transform(lo, la); Z = -Y
        return (A[0] + X * (Bx[0] - A[0]) + Z * (Bz[0] - A[0]), A[1] + X * (Bx[1] - A[1]) + Z * (Bz[1] - A[1]))
    for w in ways:
        h = w['t'].get('highway', '');
        if not h: continue
        P = [jogo(*g) for g in w['g']]; Q = [(px(x), pz(z)) for x, z in P]
        if len(Q) < 2: continue
        if 'motorway' in h: d.line(Q, fill=(255, 0, 0, 255), width=4)
        elif w['t'].get('service') == 'parking_aisle': d.line(Q, fill=(255, 140, 0, 255), width=2)
        elif h in ('footway', 'cycleway', 'steps', 'path'): d.line(Q, fill=(0, 150, 0, 200), width=1)
        else: d.line(Q, fill=(255, 255, 255, 255), width=1)
# nós da rede: cruzamento montado (contorno azul) e não montado (X vermelho, ficou como antes, cortado pela prova)
for n in r['nos']:
    x, z = px(n['x']), pz(n['z'])
    if not (-20 < x < W + 20 and -20 < z < H + 20) or n['n'] < 2: continue
    if n['pulado']: d.line([(x - 7, z - 7), (x + 7, z + 7)], fill=(255, 0, 0, 255), width=3); d.line([(x - 7, z + 7), (x + 7, z - 7)], fill=(255, 0, 0, 255), width=3)
    else:
        C = [(px(a), pz(b)) for a, b in n['contorno']]
        if len(C) > 2: d.polygon(C, outline=(0, 90, 255, 255))
        d.ellipse([x - 3, z - 3, x + 3, z + 3], fill=(0, 90, 255, 255))
# pontas sem saída (fim de rua no mapa)
for a in r['arestas']:
    for k, pt in ((0, a['linha'][0]), (1, a['linha'][-1])):
        if a['fim'][k]: x, z = px(pt[0]), pz(pt[1]); d.ellipse([x - 4, z - 4, x + 4, z + 4], outline=(0, 0, 0, 255), width=2)
# legenda
L = [((70, 72, 78), 'asfalto urbano'), ((185, 185, 175), 'calçada urbana'), ((90, 170, 70), 'grama (canteiro/acostamento)'), ((230, 30, 30), 'asfalto sobreposto na mesma altura'),
     ((255, 150, 0), 'calçada por cima do asfalto'), ((220, 0, 220), 'fresta (buraco < 40 m²)'), ((20, 80, 255), 'prova: eixo e faixa até a calçada (7,6 m)'),
     ((255, 0, 0), 'X: cruzamento não montado · linha: rodovia (não desenhada)'), ((0, 90, 255), 'cruzamento montado (contorno)'), ((255, 140, 0), 'OSM: corredor de estacionamento'), ((255, 255, 255), 'OSM: outras vias de carro'), ((0, 0, 0), 'o: fim de rua no mapa')]
d.rectangle([8, 8, 420, 16 + 20 * len(L)], fill=(255, 255, 255, 230))
for i, (c, t) in enumerate(L): d.rectangle([14, 14 + 20 * i, 30, 28 + 20 * i], fill=c + (255,), outline=(0, 0, 0, 255)); d.text((38, 13 + 20 * i), t, fill=(0, 0, 0, 255), font=FONTE)
img.convert('RGB').save(saida)
area = lambda m: m.sum() * R * R
print(json.dumps({'sobreposicao_m2': round(area(sobre)), 'calcada_sobre_asfalto_m2': round(area(inv)), 'frestas_m2': round(area(fr)), 'frestas_n': int(len([1 for s in tam if s * R * R < 40])), 'asfalto_m2': round(area(rua)), 'calcada_m2': round(area(calc)), 'nos_montados': sum(1 for n in r['nos'] if n['n'] >= 2 and not n['pulado']), 'nos_pulados': sum(1 for n in r['nos'] if n['n'] >= 2 and n['pulado'])}))
