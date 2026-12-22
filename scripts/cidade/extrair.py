"""Piloto de São Paulo: lê o OpenStreetMap da área e devolve tudo no plano do piloto (x leste, z sul, em metros).

uso (dentro dos outros geradores): from extrair import Piloto; p = Piloto('pista.json', 'pasta-com-xml-do-osm')
pista.json sai de `node scripts/cidade/exportar.mjs pista`. A pasta guarda as respostas de api.openstreetmap.org/api/0.6/map
(se estiver vazia, a área é baixada). Nada aqui escreve no percurso.
"""
import glob, json, math, os, urllib.request
import xml.etree.ElementTree as ET
from shapely.geometry import LineString, MultiPolygon, Point, Polygon, box
from shapely.ops import substring, unary_union

AFASTAMENTO = 115   # o casco convexo da faixa fica, no pior canto, a ~150 m da pista
PONTAS = 40         # m além do começo e do fim dos 450 m
MAX_LADOS = 8       # lados da área (cada um vira um plano de corte do chão antigo)


def limpo(g):
    g = g.buffer(0)
    return g if g.geom_type in ('Polygon', 'MultiPolygon') else unary_union([q for q in getattr(g, 'geoms', []) if q.area > 0])


def partes(g, minimo=0.02):
    if g is None or g.is_empty: return []
    return [q for q in getattr(g, 'geoms', [g]) if q.geom_type == 'Polygon' and q.area > minimo]


class Piloto:
    def __init__(self, arq_pista, pasta_osm):
        p = json.load(open(arq_pista)); self.pista = p
        self.la0, self.lo0 = p['origem']; self.kx, self.kz = p['kx'], p['kz']
        pol = lambda qs: unary_union([Polygon(q).buffer(0) for q in qs if abs(Polygon(q).area) > 1e-4])
        self.rua, self.calcadas = pol(p['rua']).buffer(.02).buffer(-.02), pol(p['calcadaE'] + p['calcadaD'])
        self.limite = unary_union([self.rua, self.calcadas]).buffer(.05).buffer(-.05)
        self.eixo = LineString([(x, z) for x, z, _ in p['eixo']]); s_ini = p['eixo'][0][2]
        self.livre = unary_union([self.limite, LineString(p['eixoFino']).buffer(p['limite'] + .03, quad_segs=24)])  # nas curvas fechadas a faixa em cordas fica por dentro do arco
        self.leito = unary_union([self.rua, LineString(p['eixoFino']).buffer(4, quad_segs=24)]).buffer(.05).buffer(-.05).simplify(.03)  # asfalto da prova com o arco das quinas (3 cm de tolerância)
        k = self.eixo.length / (p['eixo'][-1][2] - s_ini)
        self.trecho = substring(self.eixo, (p['s0'] - s_ini) * k, (p['s1'] - s_ini) * k)
        self.area = self._area()
        self._osm(pasta_osm)

    def local(self, la, lo): return ((lo - self.lo0) * self.kx, (la - self.la0) * self.kz)
    def geo(self, x, z): return (self.la0 + z / self.kz, self.lo0 + x / self.kx)

    def _area(self):
        g = self.trecho.buffer(AFASTAMENTO).convex_hull; c = list(self.trecho.coords)
        for (ax, az), (bx, bz) in ((c[0], c[-1]), (c[-1], c[0])):  # corta reto além das pontas, na direção geral do trecho
            d = math.hypot(ax - bx, az - bz); ux, uz = (ax - bx) / d, (az - bz) / d; ex, ez = ax + ux * PONTAS, az + uz * PONTAS
            g = g.intersection(Polygon([(ex - uz * 900, ez + ux * 900), (ex + uz * 900, ez - ux * 900),
                                        (ex + uz * 900 - ux * 1800, ez - ux * 900 - uz * 1800), (ex - uz * 900 - ux * 1800, ez + ux * 900 - uz * 1800)]))
        t = 1.0
        while len(g.exterior.coords) - 1 > MAX_LADOS: g = g.simplify(t).convex_hull; t *= 1.3
        return Polygon([(round(x, 1), round(z, 1)) for x, z in g.exterior.coords])

    def _osm(self, pasta):
        if not glob.glob(os.path.join(pasta, '*.xml')):
            os.makedirs(pasta, exist_ok=True); x0, z0, x1, z1 = self.area.buffer(60).bounds
            (a, b), (c, d) = self.geo(x0, z1), self.geo(x1, z0)
            with urllib.request.urlopen(f'https://api.openstreetmap.org/api/0.6/map?bbox={b},{a},{d},{c}') as r:
                open(os.path.join(pasta, 'area.xml'), 'wb').write(r.read())
        nos, vias, rels = {}, {}, {}
        tags = lambda e: {t.get('k'): t.get('v') for t in e.findall('tag')}
        for f in sorted(glob.glob(os.path.join(pasta, '*.xml'))):
            raiz = ET.parse(f).getroot()
            for n in raiz.iter('node'): nos[n.get('id')] = (self.local(float(n.get('lat')), float(n.get('lon'))), tags(n))
            for w in raiz.iter('way'): vias[w.get('id')] = ([x.get('ref') for x in w.findall('nd')], tags(w))
            for r in raiz.iter('relation'): rels[r.get('id')] = ([(m.get('type'), m.get('ref'), m.get('role')) for m in r.findall('member')], tags(r))
        folga = self.area.buffer(40)
        self.linhas, self.poligonos, self.pontos = {}, {}, []
        for i, (r, t) in vias.items():
            q = [nos[n][0] for n in r if n in nos]
            if len(q) < 2: continue
            l = LineString(q)
            if not l.intersects(folga): continue
            if t: self.linhas[i] = (l, t)
            if r[0] == r[-1] and len(q) > 3 and t: self.poligonos['w' + i] = (limpo(Polygon(q)), t)
        for i, (mem, t) in rels.items():
            if t.get('type') != 'multipolygon' or not ('building' in t or 'building:part' in t or 'leisure' in t or 'landuse' in t): continue
            anel = lambda papel: [limpo(Polygon([nos[n][0] for n in vias[ref][0] if n in nos])) for tp, ref, pp in mem
                                  if tp == 'way' and pp == papel and ref in vias and vias[ref][0][0] == vias[ref][0][-1] and len(vias[ref][0]) > 3]
            fora = anel('outer')
            if not fora: continue
            g = limpo(unary_union(fora).difference(unary_union(anel('inner')))) if anel('inner') else limpo(unary_union(fora))
            if g.intersects(folga): self.poligonos['r' + i] = (g, t)
        for (c, t) in nos.values():
            if t and self.area.contains(Point(c)): self.pontos.append((c, t))

    def no_piloto(self, g):  # a mesma regra que o jogo usa para esconder o prédio antigo: média dos cantos dentro da área
        c = list(max(partes(g), key=lambda q: q.area).exterior.coords)[:-1]
        return self.area.contains(Point(sum(x for x, _ in c) / len(c), sum(z for _, z in c) / len(c)))
