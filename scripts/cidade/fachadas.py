"""Prédios do piloto: contorno, partes e altura do OpenStreetMap. Só a lista vai para o indice.json (`predios`); quem levanta as paredes,
com janelas, lojas e telhado, é o jogo (src/cidade/fachadas.js), igual aos prédios do resto da prova.

Regras de encaixe com a pista (o percurso não muda):
- monumento (historic, attraction ou nome na lista): geometria intacta, nunca cortada; a interferência só é relatada;
- prédio comum em cima da calçada jogável: o contorno recua até o limite dela.
"""
import math, statistics
from shapely.geometry import LineString, Point, Polygon
from shapely.geometry.polygon import orient
from shapely.ops import unary_union
from extrair import limpo, partes
from entorno import piso, muro, LAJE, PAREDE, ASFALTO, CALCADA, LOTE, GUIA

MODELOS = {'w46927931': dict(arquivo='theatro.glb', origem=[-9.0, 10.55], u=[.80914, .58761], v=[.58761, -.80914], desce=1.6)}  # monumento com modelo próprio (theatro.py): sai dos blocos
# grade de evento só visual em volta da quina do Theatro que avança na calçada: metros da prova, lado (+1 = direita) e distância do eixo
GRADES = [dict(s0=11744.9, s1=11764.9, lado=1, perto=5.45, longe=7.9)]


def num(v):
    try: return float(str(v).replace(',', '.').split()[0])
    except (ValueError, IndexError): return None


def ler(p):
    """lista de prédios do piloto, com altura, partes e recorte; e o relatório das interferências"""
    todos, filhos = [], []
    for i, (g, t) in p.poligonos.items():
        if g.is_empty or g.area < 6: continue
        if 'building:part' in t: filhos.append((i, g, t))
        if 'building' in t and t['building'] not in ('no', 'roof'): todos.append((i, g, t))
    alturas = [(g.centroid, num(t.get('height')) or (num(t.get('building:levels')) or 0) * 3.3) for _, g, t in todos]
    lista, relato = [], []
    for i, g, t in todos:
        if not p.no_piloto(g) or (t.get('building:part') and any(j != i and h.contains(g.representative_point()) and h.area > g.area * 1.05 for j, h, _ in todos)): continue
        h = num(t.get('height')) or (num(t.get('building:levels')) or 0) * 3.3; estimada = not h
        if not h:
            v = [a for c, a in alturas if a and c.distance(g.centroid) < 60]; h = round(statistics.median(v), 1) if v else 12.0
        nome = t.get('name', ''); monumento = bool(t.get('historic') or t.get('heritage') or t.get('tourism') == 'attraction')
        d = dict(id=i, g=g, h=h, nome=nome, estimada=estimada, monumento=monumento, partes=[], recuo=0)
        dentro = g.intersection(p.livre)
        if dentro.area > .001:
            relato.append(dict(id=i, nome=nome or 'sem nome no mapa', monumento=monumento, m2=round(dentro.area, 1), distancia=round(p.eixo.distance(g), 1),
                               lugar=[round(v, 6) for v in p.geo(*dentro.representative_point().coords[0])]))
            if not monumento:
                novo = limpo(g.difference(p.livre.buffer(.45))); novo = max(partes(novo), key=lambda q: q.area)
                relato[-1]['recuo_m'] = d['recuo'] = round(max(0, g.hausdorff_distance(novo)), 1); d['g'] = novo
        lista.append(d)
    for j, g, t in filhos:
        dono = next((d for d in lista if d['id'] != j and d['g'].buffer(.5).contains(g.representative_point())), None); h = num(t.get('height'))
        if dono and h: dono['partes'].append((g, h, num(t.get('min_height')) or 0))
    return lista, relato


def ficha(g, h0, h1, k, d, parte=False):
    """contornos (o de fora e os furos) de um volume, em metros a partir da origem do piloto"""
    s = []
    for q in partes(g):
        q = orient(q.simplify(.05), 1)
        if q.area < 4: continue
        f = dict(p=[[[round(x, 2), round(z, 2)] for x, z in list(a.coords)[:-1]] for a in [q.exterior] + list(q.interiors)], h=round(h1, 1), k=k)
        if h0 > 0: f['h0'] = round(h0, 1)
        if d['monumento']: f['tipo'] = 'antigo'
        if parte: f['partes'] = 1
        s.append(f)
    return s


def volumes(lista):
    """devolve a lista de assentos (o jogo calcula a altura do piso de cada prédio) e a dos volumes"""
    assentos, predios = [], []
    for n, d in enumerate(lista):
        k = n + 1
        if d['id'] in MODELOS: d['alto'] = 39; assentos.append(assento(d)); continue
        g, h = d['g'], d['h']; cobertas = unary_union([q for q, _, m in d['partes'] if not m]) if d['partes'] else Polygon()
        if d['partes'] and cobertas.area > .8 * g.area: resto = limpo(g.difference(cobertas.buffer(.3))); h = min(h, max(a for _, a, _ in d['partes']))
        else: resto = g
        if not resto.is_empty and resto.area > 4: predios += ficha(resto, 0, h, k, d, bool(d['partes']))
        for q, a, m in d['partes']:
            if a <= h + .3 and resto is g: continue
            predios += ficha(q, max(m, h - 1.2) if resto is g else m, a, k, d, True)
        d['alto'] = max([h] + [a for _, a, _ in d['partes']]); assentos.append(assento(d))
    return assentos, predios


def assento(d):
    q = list(max(partes(d['g']), key=lambda q: q.area).simplify(1).exterior.coords)[:-1]
    return dict(p=[[round(x, 1), round(z, 1)] for x, z in q], ref='alto' if d['monumento'] else 'medio')


def monumentos(lista):
    """fichas para o jogo: onde fica cada modelo e em que chão ele assenta (o ponto mais alto em volta, menos `desce`)"""
    return [dict(arquivo=m['arquivo'], origem=m['origem'], u=m['u'], v=m['v'], assento=dict(p=assento(d)['p'], desce=m['desce'])) for d in lista for m in [MODELOS.get(d['id'])] if m]


def viaduto(p, bl, g, k, junto):
    """tabuleiro reto: rua, calçadas, guarda-corpo, viga e pilares; assenta na altura da rua em `junto`"""
    cinza = (196, 192, 184, 255); rua = limpo(g.buffer(-4.3)).intersection(g); r = g.minimum_rotated_rectangle
    a, b, c = r.exterior.coords[:3]; l1, l2 = math.dist(a, b), math.dist(b, c)
    if l1 < l2: a, b, l1, l2 = b, c, l2, l1
    u = ((b[0] - a[0]) / l1, (b[1] - a[1]) / l1); cen = r.centroid; eixo = LineString([(cen.x - u[0] * 200, cen.y - u[1] * 200), (cen.x + u[0] * 200, cen.y + u[1] * 200)])
    rua = limpo(eixo.buffer(5.3, cap_style=2).intersection(g)); piso(bl, rua, 0, ASFALTO, (255, 255, 255, 255), predio=k, passo=30)
    lados = limpo(g.difference(rua)); piso(bl, lados, .15, CALCADA, (255, 255, 255, 255), predio=k, passo=30)
    for s in (-1, 1):
        l = eixo.offset_curve(s * 5.3).intersection(g); muro(bl, l, -.03, .15, GUIA, (255, 255, 255, 255), predio=k, passo=30, fora=1 if Point(l.centroid).distance(eixo) and s > 0 else -1)
        o = limpo(eixo.offset_curve(s * 9.4).buffer(.18, cap_style=2).intersection(g))
        for q in partes(o):
            q = orient(q, 1); muro(bl, LineString(q.exterior.coords), -1.7, 1.15, PAREDE, cinza, predio=k, passo=30); piso(bl, q, 1.15, LAJE, cinza, predio=k, passo=30)
    for i in range(1, 6):
        c = eixo.interpolate(200 - l1 / 2 + 8 + i * 14)
        if not g.contains(c): continue
        for s in (-6.5, 0, 6.5):
            x, z = c.x - u[1] * s, c.y + u[0] * s; q = Point(x, z).buffer(.8, quad_segs=2); muro(bl, LineString(orient(q, 1).exterior.coords), -22, -1.2, PAREDE, cinza, predio=k, passo=30)
    # viga: fundo do tabuleiro
    m = len(bl.b); piso(bl, g, -1.7, LAJE, (120, 118, 112, 255), predio=k, passo=30)
    return dict(p=[[round(junto[0], 1), round(junto[1], 1)]], ref='alto')
