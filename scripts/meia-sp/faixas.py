# Faixas de pedestre do OpenStreetMap (footway=crossing com zebra ou semáforo) a até 150 m da prova, só no pedaço que fica em cima do asfalto
# (a faixa que cruza as duas mãos para no canteiro). Rodar depois de percurso.py, maos.py e viadutos.py.
# Uso: python3 scripts/meia-sp/faixas.py osm-tudo.json → public/mundo/meia-de-sao-paulo/faixas.json   { faixas: [[lat, lon, lat, lon], ...] }
import json, sys, math
from shapely.geometry import LineString, Point
from shapely.ops import unary_union
from shapely.strtree import STRtree
O = json.load(open(sys.argv[1]))['elements']; C = json.load(open('public/locais/meia-de-sao-paulo.json'))['corrida_distancias']
KX, KY = 102030, 110850; X = lambda la, lo: (lo * KX, la * KY); rotas = [LineString([X(*q[:2]) for q in d['percurso']]) for d in C]; prova = unary_union(rotas); zona = prova.buffer(150)
LARG = {'motorway': 12, 'trunk': 12, 'primary': 11, 'secondary': 9.5, 'tertiary': 8.5, 'residential': 7.5, 'unclassified': 7.5, 'service': 5, 'living_street': 6, 'busway': 6}
ruas = []
for e in O:
    t = e['tags']; h = (t.get('highway') or '').replace('_link', ''); g = e.get('geometry') or []
    if h not in LARG or len(g) < 2 or t.get('tunnel') == 'yes': continue
    n = t.get('lanes', ''); w = max(LARG[h], int(n) * 3.2) if n.isdigit() else LARG[h]; l = LineString([X(q['lat'], q['lon']) for q in g])
    if l.intersects(zona): ruas.append(l.buffer(w / 2, cap_style=2))
ruas.append(prova.buffer(4.2)); arv = STRtree(ruas); F = []
for e in O:
    t = e['tags']; g = e.get('geometry') or []
    if t.get('footway') != 'crossing' or len(g) < 2 or t.get('crossing') in ('unmarked', 'informal', 'no') or t.get('crossing:markings') in ('no', 'dots', 'lines') or t.get('bridge') or t.get('tunnel'): continue
    l = LineString([X(q['lat'], q['lon']) for q in g])
    if not l.intersects(zona) or l.length > 60: continue
    a = l.intersection(unary_union([ruas[i] for i in arv.query(l)]))
    for p in getattr(a, 'geoms', [a]):
        if p.geom_type != 'LineString' or p.length < 3: continue
        c = list(p.simplify(0.8).coords)
        for a0, b0 in zip(c, c[1:]):
            if math.dist(a0, b0) < 2.5: continue
            m = ((a0[0] + b0[0]) / 2, (a0[1] + b0[1]) / 2)
            if any(math.dist(m, k) < 3 for *_, k in F): continue  # mapeada duas vezes
            F.append((a0, b0, m))
json.dump({'fonte': '© OpenStreetMap (ODbL)', 'faixas': [[round(a[1] / KY, 6), round(a[0] / KX, 6), round(b[1] / KY, 6), round(b[0] / KX, 6)] for a, b, _ in F]}, open('public/mundo/meia-de-sao-paulo/faixas.json', 'w'), separators=(',', ':'))
print(len(F), 'faixas,', sum(1 for *_, m in F if prova.distance(Point(m)) < 5), 'na prova')
