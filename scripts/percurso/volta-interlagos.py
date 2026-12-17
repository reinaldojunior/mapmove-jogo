# Monta o percurso da Corrida em Interlagos (Autódromo José Carlos Pace, São Paulo) a partir da pista do
# OpenStreetMap (highway=raceway), porque a prova não tem GPS no Portal. Uma volta no sentido da Fórmula 1
# (reta dos boxes → S → Curva do Sol → Reta Oposta → Lago → Ferradura → Laranjinha → Pinheirinho → Bico de Pato
# → Mergulho → Junção → Subida dos Boxes), conferida com o mapa da prova enviado pelo dono (largada e chegada na
# reta dos boxes, sentido do S). Distâncias: 1, 2 e 3 voltas. Altitude do terreno público "terrarium" (z14).
#
# Uso: python3 scripts/percurso/volta-interlagos.py <pasta de cache> public/locais/<slug>.json
#   (baixa o mapa do autódromo da API do OpenStreetMap e os blocos de terreno para a pasta de cache)
import sys, os, json, math, heapq, subprocess
import xml.etree.ElementTree as ET
from PIL import Image

cache, dst = sys.argv[1], sys.argv[2]
os.makedirs(cache, exist_ok=True)
UA = 'MapmoveRun/1.0 (+https://mapmove.com.br)'

osm = f'{cache}/interlagos.osm'
if not os.path.exists(osm):
    subprocess.run(['curl', '-sS', '--max-time', '90', '-A', UA, '-o', osm,
                    'https://api.openstreetmap.org/api/0.6/map?bbox=-46.705,-23.71,-46.69,-23.695'], check=True)
raiz = ET.parse(osm).getroot()
N = {x.get('id'): (float(x.get('lat')), float(x.get('lon'))) for x in raiz.iter('node')}

def dist(a, b):
    return math.hypot((a[0] - b[0]) * 111320, (a[1] - b[1]) * 111320 * math.cos(math.radians(a[0])))

# grafo só da pista (sem pit lane nem a reta de arrancada); o sentido de mão única do mapa é ignorado (a escolha
# dos pontos de passagem já dá o sentido)
G, nomes = {}, {}
for w in raiz.iter('way'):
    tg = {x.get('k'): x.get('v') for x in w.iter('tag')}
    if tg.get('highway') != 'raceway' or tg.get('name') in ('Pit Lane', 'Quartermile'): continue
    ref = [r.get('ref') for r in w.iter('nd')]
    for a, b in zip(ref, ref[1:]):
        c = dist(N[a], N[b]); G.setdefault(a, []).append((b, c)); G.setdefault(b, []).append((a, c))
    if tg.get('name'): nomes.setdefault(tg['name'], []).append(ref)

ORDEM = ['Arquibancadas', 'S do Senna', 'Curva do Sol', 'Reta Oposta', 'Descida do Lago', 'Ferradura',
         'Curva do Laranjinha', 'Pinherinho', 'Bico de Pato', 'Mergulho', 'Junção', 'Subida dos Boxes']
def meio(n):
    r = max(nomes[n], key=len); return r[len(r) // 2]
def caminho(s, e):
    D, P, q = {s: 0}, {}, [(0, s)]
    while q:
        c, u = heapq.heappop(q)
        if u == e: break
        if c > D[u]: continue
        for v, w in G.get(u, []):
            if c + w < D.get(v, 1e18): D[v] = c + w; P[v] = u; heapq.heappush(q, (c + w, v))
    p = [e]
    while p[-1] != s: p.append(P[p[-1]])
    return p[::-1]
pp = [meio(n) for n in ORDEM] + [meio(ORDEM[0])]
ids = [pp[0]]
for a, b in zip(pp, pp[1:]): ids += caminho(a, b)[1:]
assert len(set(ids[:-1])) == len(ids) - 1, 'volta passa duas vezes no mesmo ponto'
volta = [N[i] for i in ids]

# reamostra a cada ~8 m
saida, s_ant = [volta[0]], 0.0
for a, b in zip(volta, volta[1:]):
    d = dist(a, b); n = max(1, round(d / 8))
    for k in range(1, n + 1):
        t = k / n; saida.append((a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t))
volta = saida

# altitude: terreno terrarium z14 com interpolação bilinear, suavizado (média de ±40 m)
Z, blocos = 14, {}
def bloco(tx, ty):
    if (tx, ty) not in blocos:
        f = f'{cache}/{Z}_{tx}_{ty}.png'
        if not os.path.exists(f):
            subprocess.run(['curl', '-sS', '--max-time', '60', '-o', f,
                            f'https://elevation-tiles-prod.s3.amazonaws.com/terrarium/{Z}/{tx}/{ty}.png'], check=True)
        blocos[(tx, ty)] = Image.open(f).convert('RGB')
    return blocos[(tx, ty)]
def alt(la, lo):
    n = 2 ** Z
    x = (lo + 180) / 360 * n * 256
    y = (1 - math.asinh(math.tan(math.radians(la))) / math.pi) / 2 * n * 256
    def px(X, Y):
        r, g, b = bloco(X // 256, Y // 256).getpixel((X % 256, Y % 256)); return r * 256 + g + b / 256 - 32768
    x0, y0 = int(x - 0.5), int(y - 0.5); fx, fy = x - 0.5 - x0, y - 0.5 - y0
    return (px(x0, y0) * (1 - fx) * (1 - fy) + px(x0 + 1, y0) * fx * (1 - fy)
            + px(x0, y0 + 1) * (1 - fx) * fy + px(x0 + 1, y0 + 1) * fx * fy)
bruta = [alt(la, lo) for la, lo in volta]
J = 5  # ±5 pontos ≈ ±40 m; a volta é fechada, a média dá a volta pela chegada
alts = [sum(bruta[(i + k) % (len(bruta) - 1)] for k in range(-J, J + 1)) / (2 * J + 1) for i in range(len(bruta))]
alts[-1] = alts[0]

pontos = [[round(la, 6), round(lo, 6), round(h, 1)] for (la, lo), h in zip(volta, alts)]
comp = sum(dist(a, b) for a, b in zip(volta, volta[1:]))
sobe = sum(max(0, b - a) for a, b in zip(alts, alts[1:]))

def voltas(n):
    p = list(pontos)
    for _ in range(n - 1): p += pontos[1:]
    return p
distancias = [{'rotulo': r, 'km': round(comp * n / 1000, 2), 'subida_m': round(sobe * n), 'percurso': voltas(n)}
              for r, n in (('4K', 1), ('8K', 2), ('12K', 3))]
os.makedirs(os.path.dirname(dst), exist_ok=True)
json.dump({'nome': 'Corrida em Interlagos', 'cidade': 'São Paulo',
           'fonte': 'pista do OpenStreetMap (highway=raceway) + terreno terrarium; ver scripts/percurso/volta-interlagos.py',
           'corrida_distancias': distancias}, open(dst, 'w'), separators=(',', ':'))
print(f'volta {comp:.0f} m, {len(pontos)} pontos, sobe {sobe:.0f} m por volta, altitude {min(alts):.0f}–{max(alts):.0f} m')
