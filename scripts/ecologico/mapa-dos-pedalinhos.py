# Gera ecologico/pedalinhos-mapa.js: os contornos do quarteirão do Lago dos Pedalinhos, do OpenStreetMap (© colaboradores, ODbL), no quadro de medidas do parque.
# Uso: python3 scripts/ecologico/mapa-dos-pedalinhos.py [arquivo .json já baixado ...]   (sem arquivo, baixa do OpenStreetMap)
import json, math, sys, urllib.request
from pyproj import Transformer
BASE = json.load(open('public/mundo/1-meia-maratona-de-indaiatuba-2026-12-13/dados.json'))
QUADROS = ['-47.2345,-23.1080,-47.2170,-23.0970', '-47.2400,-23.1180,-47.2200,-23.1080']
dados = [json.load(open(f)) for f in sys.argv[1:]] or [json.load(urllib.request.urlopen(urllib.request.Request(f'https://api.openstreetmap.org/api/0.6/map.json?bbox={q}', headers={'User-Agent': 'map-tool'}), timeout=55)) for q in QUADROS]
N, W = {}, {}
for d in dados:
    for e in d['elements']:
        if e['type'] == 'node' and (e['id'] not in N or 'tags' in e): N[e['id']] = e
        if e['type'] == 'way': W[e['id']] = e
T = Transformer.from_crs('EPSG:4326', f"+proj=tmerc +lat_0={BASE['lat0']} +lon_0={BASE['lon0']} +k=1 +x_0=0 +y_0=0 +ellps=WGS84 +units=m +no_defs", always_xy=True)
a = 1.964; c, s = math.cos(a), math.sin(a)  # encaixe do parque no mapa (docs/ecologico/README.md)
def jogo(n): X, Y = T.transform(n['lon'], n['lat']); u, v = X - 2168.5, -Y + 2648.558; return [round(c * u + s * v, 1), round(-s * u + c * v, 1)]
def linha(*ids):
    L = []
    for i in ids:
        vira = i < 0; w = [jogo(N[n]) for n in W[abs(i)]['nodes'] if n in N]; w = w[::-1] if vira else w
        L += w[1:] if L and math.dist(L[-1], w[0]) < 0.5 else w
    return L
def area(i): P = linha(i); return P[:-1] if P[0] == P[-1] else P
def rumo(P, eixo=0): return P if P[0][eixo] <= P[-1][eixo] else P[::-1]
fora = lambda ids: {W[i]['tags'].get('name', str(i)) + f' {k}': rumo(linha(i), 1) for k, i in enumerate(ids)}
M = {
  'LAGO': area(506315341), 'RAIA': area(506470224), 'LAGO_PRACA': None,
  'AV_O': rumo(linha(1509782267, 169233429)), 'AV_L': rumo(linha(1320738684)), 'CICLO_O': rumo(linha(1502519690)), 'CICLO_L': rumo(linha(1502519689)),
  'CAMINHOS': {'A_' + str(i): linha(i) for i in (1502519670, 506316665, 506470210, 1512614917, 1512614918, 1512614919, 1502519676, 1502519672, 1502519671, 506316664, 506316662, 506316655, 506316657, 506316658, 506316660, 506316661, 506316663, 506316666, 506470226, 506470227, 506470209, 506470211, 506470222, 1502519674, 1502519675, 1502519677, 1502519678, 1502519685, 1509787315, 1509787316, 1414053491, 1414052885, 1414052886, 1414052887, 1414052888, 1539057743, 506470214, 506470203)},
  'CAMINHOS_L': {'L_' + str(i): linha(i) for i in (1502519673, 1502519680, 1018830040, 870591305, 870591304, 1502519679, 1414052889, 1414052890, 1414052891, 506470218, 506470216, 1502535041, 1527655875)},
  'CAMINHOS_C': {'C_' + str(i): linha(i) for i in (1527655885, 1527655884, 1527655882, 1527655883, 1527655877, 871426716)},
  'DEGRAUS': [linha(506316669), linha(506316670)], 'PONTES': [linha(1018830039), linha(1425589587)],
  'SERVICO_O': {str(i): linha(i) for i in (665003275, 894488457, 894488458, 894929093, 894488459, 894488460, 894926833, 894919145, 894926832)}, 'SERVICO_L': {str(i): linha(i) for i in (871426720, 871426719, 871426718, 871426721, 891855669, 1502535042)},
  'VAGAS': {'CIAEI': area(1504574945), 'LAZER': area(506316654), 'CRIANCA': area(506327614)},
  'QUADRAS': {'tenis': area(506316653), 'areiaN': area(506470213), 'voleiN': area(1278348714), 'areiaS': area(1278348715), 'voleiS': area(1278348716)},
  'BRINCAR': {'bichos': area(506315342), 'areia': area(506316656), 'areiaS': area(506470215)}, 'FONTES': {'chao': area(506316659), 'metal': area(506316667)}, 'PRACA': area(506316668), 'PISCINA': area(1527655886), 'PIER': [area(506316671), area(506470217)],
  'PREDIOS': {k: area(i) for k, i in {'ciaei': 364590456, 'ciaeiB': 914007632, 'ciaeiC': 914007633, 'galpao': 1502519684, 'quiosqueA': 506315343, 'quiosqueB': 506315344, 'criancaA': 1527655889, 'sanitarios': 1527655890, 'criancaB': 1527655888, 'criancaC': 1527655887}.items()},
  'VIZINHOS': {str(i): area(i) for i in (914007634, 549925862, 549926172, 1538466624, 549927187, 549929186, 549933336)}, 'POSTO': area(1538466622),
  'CERCAS': {'ciaei': linha(1509782268), 'estacionamento': linha(1502519683), 'sebe': linha(506327617), 'mureta': linha(1538466625)}, 'CIPRESTES': linha(1530196653), 'MATA_O': area(506470223), 'MATA_L': area(1538466626), 'CRIANCA': [linha(i) for i in (1536561723, 506327612, 1527655876, 1527655880, 1536561724, 1536561722, 1536561725, 1527655873, 1527655874, 1527655878, 1527655879, 1527655881)],
  'RUAS_O': fora((115177442, 894473085, 115178112, 115177810, 665219314)), 'RUAS_L': fora((115177332, 115176637, 115178000, 887426931, 115176891, 115178126, 115178260, 115177944, 1487702593, 115177087)),
  'VIA_O': {'ida': linha(1024964727, 1027411242), 'volta': linha(115177549, 894569757), 'laco': linha(308995181), 'onorio': linha(308995077, 1415384109, 1415384111, 169233432), 'servicoA': linha(308995051), 'servicoB': linha(308995215), 'servicoC': linha(308995247)}, 'SOSTER': linha(115176934),
  'ARVORES': [jogo(n) for n in N.values() if n.get('tags', {}).get('natural') == 'tree' and 1165 < jogo(n)[0] < 1800],
}
del M['LAGO_PRACA']
txt = '// Gerado por scripts/ecologico/mapa-dos-pedalinhos.py: não mexer à mão. Contornos © colaboradores do OpenStreetMap (ODbL), em metros no quadro do parque (x para o leste do jogo, z para o sul do jogo).\n' + ''.join(f'export const {k} = {json.dumps(v, ensure_ascii=False, separators=(",", ":"))};\n' for k, v in M.items())
open('ecologico/pedalinhos-mapa.js', 'w').write(txt); print(len(txt), {k: len(v) for k, v in M.items()})
# copas vistas do satélite (ESA WorldCover 2021, classe 10 = árvore, já no pacote da Meia), quadrinhos de 10 m: cada linha é um número em hexadecimal, um bit por quadrinho
import math, numpy as np
from PIL import Image
P = 'public/mundo/1-meia-maratona-de-indaiatuba-2026-12-13/'; A = json.load(open(P + 'dados.json'))['area']; cob = np.array(Image.open(P + 'cobertura.png')); cob = cob[..., 0] if cob.ndim == 3 else cob
c, s = math.cos(1.964), math.sin(1.964); G = {'x0': 1160, 'z0': -560, 'p': 10, 'nx': 112, 'nz': 72}
classe = lambda x, z: cob[int((-2648.558 + s * x + c * z - A['z0']) / 10), int((2168.5 + c * x - s * z - A['x0']) / 10)]
L = [''.join('1' if classe(G['x0'] + 5 + i * 10, G['z0'] + 5 + j * 10) == 10 else '0' for i in range(G['nx'])) for j in range(G['nz'])]
open('ecologico/pedalinhos-mapa.js', 'a').write('export const COPAS = ' + json.dumps({**G, 'h': [f'{int(l, 2):028x}' for l in L]}, separators=(',', ':')) + ';\n'); print('copas', sum(l.count('1') for l in L)); print('\n'.join(L[10:56]))
