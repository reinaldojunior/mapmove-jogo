# Prédios com pátio interno (no OpenStreetMap são "relation", que scripts/gerar-osm.py não lê): entram em public/osm/meia-de-sao-paulo.json com
# os pátios em `f` e `r: 1`. Prédio que passa a menos de 9,3 m do eixo é aparado ali (o jogo tirava o prédio inteiro): `o` guarda o contorno do mapa.
# Pode rodar de novo. Uso: python3 scripts/meia-sp/patios.py relacoes.json   [{ tags, fora: [anel], dentro: [anel] }]
import json, sys
from shapely.geometry import Polygon, LineString
from shapely import STRtree
A = 'public/osm/meia-de-sao-paulo.json'; O = json.load(open(A)); O['predio'] = [b for b in O['predio'] if not b.get('r')]
for b in O['predio']:
    if 'o' in b: b['p'] = b.pop('o')
KX, KY = 102030, 110850; G = lambda p: Polygon([(q[1] * KX, q[0] * KY) for q in p]).buffer(0)
R = [LineString([(q[1] * KX, q[0] * KY) for q in d['percurso']]) for d in json.load(open('public/locais/meia-de-sao-paulo.json'))['corrida_distancias']]
P = [G(b['p']) for b in O['predio'] if len(b['p']) > 3]; arv = STRtree(P); n = sem = 0
def num(v):
    try: return float(str(v).split()[0].replace(',', '.'))
    except (ValueError, IndexError): return None
for r in json.load(open(sys.argv[1])):
    t = r['tags']; h = num(t.get('height') or t.get('building:height')); lv = num(t.get('building:levels'))
    for a in r['fora']:
        if len(a) < 3: continue
        g = G(a)
        if g.is_empty or min(g.distance(x) for x in R) > 140 or sum(P[i].intersection(g).area for i in arv.query(g)) > 0.3 * g.area: continue
        f = [q for q in r['dentro'] if len(q) > 2 and G(q).area > 4 and g.covers(G(q).representative_point())]; sem += h is None and lv is None
        O['predio'].append({'p': a, **({'f': f} if f else {}), 'h': round(h or (lv or 2) * 3.2, 1), 't': t['building'], 'r': 1}); n += 1
zona = R[0].buffer(9.4).union(R[1].buffer(9.4)); k = 0
for b in O['predio']:
    g = G(b['p'])
    if g.area < 60 or not g.intersects(zona): continue
    d = g.difference(zona).buffer(-1).buffer(1, join_style=2).difference(zona); q = max(d.geoms, key=lambda x: x.area) if hasattr(d, 'geoms') and len(d.geoms) else d
    if q.is_empty or q.area < 0.35 * g.area or q.area < 60: continue
    b['o'] = b['p']; b['p'] = [[round(y / KY, 6), round(x / KX, 6)] for x, y in q.simplify(0.15).exterior.coords[:-1]]; b.pop('f', None); k += 1
print(k, 'prédios aparados na beira da pista'); json.dump(O, open(A, 'w'), ensure_ascii=False, separators=(',', ':')); print(n, 'prédios com pátio;', sem, 'sem altura no mapa (dois andares)')
