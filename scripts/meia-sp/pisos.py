# Pisos em volta da pista: passeios e largos do OpenStreetMap (footway, pedestrian, path, cycleway) a até 190 m, mais as esplanadas dos marcos
# que o mapa não traz (medidas numa vista de referência). Uso: python3 scripts/meia-sp/pisos.py osm-tudo.json → public/mundo/meia-de-sao-paulo/pisos.json
#   { linhas: [[classe, largura, [[lat, lon], ...]]], areas: [[classe, [[lat, lon], ...]]] }   classe: 0 cimento, 1 ladrilho, 2 pedra clara, 3 terra
import json, sys, math
from shapely.geometry import LineString, Polygon
O = json.load(open(sys.argv[1]))['elements']; P = [q[:2] for d in json.load(open('public/locais/meia-de-sao-paulo.json'))['corrida_distancias'] for q in d['percurso']]
KX, KY = 102030, 110850; X = lambda la, lo: (lo * KX, la * KY); n21 = len(json.load(open('public/locais/meia-de-sao-paulo.json'))['corrida_distancias'][0]['percurso']); zona = LineString([X(*q) for q in P[:n21]]).buffer(190).union(LineString([X(*q) for q in P[n21:]]).buffer(190))
L, A = [], []
for e in O:
    t = e['tags']; h = t.get('highway') or ('trilho' if t.get('railway') == 'rail' else None); g = [[round(q['lat'], 6), round(q['lon'], 6)] for q in e.get('geometry') or []]
    if len(g) < 2 or t.get('tunnel') == 'yes' or t.get('bridge') or t.get('footway') in ('sidewalk', 'crossing') or not zona.intersects(LineString([X(*q) for q in g])): continue
    parque = t.get('surface') in ('unpaved', 'ground', 'dirt', 'earth', 'compacted', 'fine_gravel', 'gravel')
    if (h in ('pedestrian', 'footway') and t.get('area') == 'yes' or t.get('place') == 'square') and g[0] == g[-1]: A.append([1 if t.get('surface') in ('paving_stones', 'bricks', 'sett') else 0, g[:-1]])
    elif h == 'trilho': L.append([3, 4, g])  # leito da ferrovia
    elif h in ('footway', 'path', 'pedestrian', 'steps', 'cycleway'): L.append([3 if parque else 1 if t.get('surface') in ('paving_stones', 'bricks') or h == 'cycleway' else 0, 6 if h == 'pedestrian' else 2.6, g])
M = json.load(open('scripts/meia-sp/pisos-marcos.json')); L += M['linhas']; A += M['areas']
json.dump({'fonte': '© OpenStreetMap (ODbL); esplanadas dos marcos medidas à parte', 'linhas': L, 'areas': A, 'muros': M['muros']}, open('public/mundo/meia-de-sao-paulo/pisos.json', 'w'), separators=(',', ':')); print(len(L), 'linhas', len(A), 'áreas')
