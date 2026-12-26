# Faixas de pedestre do OpenStreetMap (footway=crossing com zebra ou semáforo) a até 150 m da prova. Do mapa sai só o LUGAR: a faixa é desenhada
# reta, atravessada na rua que o risco do mapa cruza, com a largura com que o jogo desenha essa rua. Se ela cair em cima do cruzamento, recua pela
# rua até 8 m; se não couber, não entra. Rodar por último (percurso.py, maos.py, viadutos.py, ruas.py...).
# Uso: python3 scripts/meia-sp/faixas.py osm-tudo.json → public/mundo/meia-de-sao-paulo/faixas.json
#   { faixas: [[x, z, ux, uz, largura, mão única], ...] }   em metros dos dados; u = sentido da rua (o do trânsito, na mão única)
import json, sys, math
from pyproj import CRS, Transformer
from shapely.geometry import LineString, Point, Polygon
from shapely.strtree import STRtree
O = json.load(open(sys.argv[1]))['elements']; C = json.load(open('public/locais/meia-de-sao-paulo.json'))['corrida_distancias']; D = json.load(open('public/mundo/meia-de-sao-paulo/dados.json'))
T = Transformer.from_crs(4326, CRS.from_proj4(f"+proj=tmerc +lat_0={D['lat0']} +lon_0={D['lon0']} +k=1 +x_0=0 +y_0=0 +ellps=WGS84 +units=m +no_defs"), always_xy=True)
X = lambda la, lo: (lambda q: (q[0], -q[1]))(T.transform(lo, la))
provas = [LineString([X(*q[:2]) for q in d['percurso']]) for d in C]; zona = provas[0].buffer(150).union(provas[1].buffer(150))
R = [(l, w, t, mao) for w, p, t, ponte, mao, fx in json.load(open('public/urbano/meia-de-sao-paulo/percurso.json'))['ruas'] if t not in ('service', 'pedestrian', 'track') and len(p) > 1 for l in [LineString(p)] if l.intersects(zona)] + [(l, 8, 'prova', 1) for l in provas]
arv = STRtree([l for l, *_ in R]); corpo = [l.buffer(w / 2, cap_style=2) for l, w, *_ in R]; F = []
def rumo(l, s):
    a, b = l.interpolate(max(0, s - 1.5)), l.interpolate(min(l.length, s + 1.5)); d = math.hypot(b.x - a.x, b.y - a.y) or 1; return (b.x - a.x) / d, (b.y - a.y) / d
def cabe(i, s):  # nada de outra rua por baixo da faixa, e a rua reta ali
    l, w, *_ = R[i]
    if s < 3 or s > l.length - 3: return None
    c, u, u0, u1 = l.interpolate(s), rumo(l, s), rumo(l, max(0, s - 6)), rumo(l, min(l.length, s + 6))
    if min(u[0] * u0[0] + u[1] * u0[1], u[0] * u1[0] + u[1] * u1[1]) < 0.975: return None
    q = lambda a, b: (c.x + u[0] * a - u[1] * b, c.y + u[1] * a + u[0] * b); caixa = Polygon([q(-2.1, -w / 2), q(2.1, -w / 2), q(2.1, w / 2), q(-2.1, w / 2)])
    for j in arv.query(caixa):
        if j == i: continue
        v = rumo(R[j][0], R[j][0].project(c))
        if abs(u[0] * v[0] + u[1] * v[1]) < 0.94 and corpo[j].intersection(caixa).area > 0.6: return None
    return c, u
for e in O:
    t = e['tags']; g = e.get('geometry') or []
    if t.get('footway') != 'crossing' or len(g) < 2 or t.get('crossing') in ('unmarked', 'informal', 'no') or t.get('crossing:markings') in ('no', 'dots', 'lines') or t.get('bridge') or t.get('tunnel'): continue
    k = LineString([X(q['lat'], q['lon']) for q in g])
    if not k.intersects(zona) or k.length > 60: continue
    for i in sorted(arv.query(k), key=lambda i: R[i][2] != 'prova'):  # a prova primeiro: ela fica no lugar da rua dela
        l, w, tipo, mao = R[i]; m = l.intersection(k); m = [m] if m.geom_type == 'Point' else list(getattr(m, 'geoms', []))
        for q in m:
            if q.geom_type != 'Point': continue
            s = l.project(q); achou = next((r for d in (0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6, 7, -7, 8, -8) for r in [cabe(i, s + d)] if r), None)
            if not achou: continue
            c, u = achou
            if any(math.dist((c.x, c.y), (a, b)) < (max(w, w2) / 2 + 1 if abs(u[0] * x + u[1] * y) > 0.9 else 3) for a, b, x, y, w2, _ in F): continue  # já tem uma ali
            F.append((c.x, c.y, *u, w, mao))
json.dump({'fonte': '© OpenStreetMap (ODbL)', 'faixas': [[round(a, 2), round(b, 2), round(x, 4), round(y, 4), w, m] for a, b, x, y, w, m in F]}, open('public/mundo/meia-de-sao-paulo/faixas.json', 'w'), separators=(',', ':'))
print(len(F), 'faixas,', sum(1 for a, b, *_ in F if min(p.distance(Point(a, b)) for p in provas) < 1), 'na prova')
