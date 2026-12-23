"""Prédios do piloto. ETAPA 1: só os volumes (contorno e altura do OpenStreetMap, platibanda, laje recuada, casa de
máquinas), em material neutro com a marca de cada andar, para conferir escala e encaixe. As fachadas vêm na etapa delas.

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

TONS = [(203, 198, 189), (190, 187, 181), (211, 203, 188), (182, 184, 186), (198, 190, 178), (214, 209, 200)]
OCRE = (214, 192, 146)
MODELOS = {'w46927931': dict(arquivo='theatro.glb', origem=[-9.0, 10.55], u=[.80914, .58761], v=[.58761, -.80914], desce=1.6)}  # monumento com modelo próprio (theatro.py): sai dos blocos
# grade de evento só visual em volta da quina do Theatro que avança na calçada: metros da prova, lado (+1 = direita) e distância do eixo
GRADES = [dict(s0=11744.9, s1=11764.9, lado=1, perto=5.45, longe=7.9)]
FUNDO = -9  # m abaixo do piso: a parede desce até aqui para nunca abrir vão em terreno inclinado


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


def corpo(bl, g, h0, h1, cor, k, topo=True):
    escura = tuple(int(c * .6) for c in cor) + (255,); cor4 = cor + (255,)
    for q in partes(g):
        q = orient(q.simplify(.05), 1)
        for a in [q.exterior] + list(q.interiors):
            l = LineString(a.coords)
            # base mais escura até 4,5 m (contato com o chão), depois a cor do corpo
            if h0 <= 0:
                muro_grad(bl, l, FUNDO, 0, escura, escura, k); m = min(4.5, h1); muro_grad(bl, l, 0, m, escura, cor4, k)
                if h1 > m: muro_grad(bl, l, m, h1, cor4, cor4, k)
            else: muro_grad(bl, l, h0, h1, cor4, cor4, k)
        dentro = limpo(q.buffer(-.28, join_style=2)) if topo and h1 > 6 else None
        if dentro is not None and dentro.area > 12:
            piso(bl, q.difference(dentro), h1, LAJE, cor4, predio=k, passo=60)
            for r in partes(dentro):
                r = orient(r, 1); piso(bl, r, h1 - 1.05, LAJE, (170, 170, 168, 255), predio=k, passo=60)
                for a in [r.exterior] + list(r.interiors): muro_grad(bl, LineString(a.coords), h1 - 1.05, h1, cor4, cor4, k, fora=-1)
        else: piso(bl, q, h1, LAJE, (170, 170, 168, 255), predio=k, passo=60)


def muro_grad(bl, l, h0, h1, c0, c1, k, fora=1):
    """um trecho de parede com cor diferente embaixo e em cima (contorno em sentido anti-horário no plano x, z: fora = +1)"""
    antes = {id(m): len(m.pos) for m in bl.b.values()}
    muro(bl, l, h0, h1, PAREDE, c1, predio=k, passo=60, fora=fora, v0=h0)
    if c0 != c1:
        for m in bl.b.values():
            for i in range(antes.get(id(m), 0), len(m.pos)):
                if abs(m.pos[i][1] - h0) < 1e-6: m.cor[i] = c0


def volumes(p, bl, lista):
    """enche os blocos e devolve a lista de assentos (o jogo calcula a altura do piso de cada prédio)"""
    assentos = []
    for n, d in enumerate(lista):
        k = n + 1; cor = OCRE if 'Municipal' in d['nome'] and d['monumento'] else TONS[int(abs(d['g'].centroid.x * 7 + d['g'].centroid.y * 13)) % len(TONS)]
        if d['id'] in MODELOS: d['alto'] = 39; assentos.append(assento(d)); continue
        g, h = d['g'], d['h']; cobertas = unary_union([q for q, _, m in d['partes'] if not m]) if d['partes'] else Polygon()
        if d['partes'] and cobertas.area > .8 * g.area: resto = limpo(g.difference(cobertas.buffer(.3))); alto = max(a for _, a, _ in d['partes']); h = min(h, alto)
        else: resto = g
        if not resto.is_empty and resto.area > 4: corpo(bl, resto, 0, h, cor, k)
        for q, a, m in d['partes']:
            if a <= h + .3 and resto is g: continue
            corpo(bl, q, max(m, h - 1.2) if resto is g else m, a, cor, k)
        maior = max([h] + [a for _, a, _ in d['partes']]); d['alto'] = maior
        if h > 18 and not d['monumento']:  # casa de máquinas e caixa-d'água: um volume recuado, alinhado ao prédio
            r = g.minimum_rotated_rectangle; c = g.representative_point(); a, b, e = r.exterior.coords[:3]
            l1, l2 = math.hypot(b[0] - a[0], b[1] - a[1]), math.hypot(e[0] - b[0], e[1] - b[1]); w1, w2 = min(9, l1 * .32), min(7, l2 * .32)
            u = ((b[0] - a[0]) / l1, (b[1] - a[1]) / l1); cx, cz = c.x, c.y
            cx_ = Polygon([(cx + u[0] * w1 * i / 2 - u[1] * w2 * j / 2, cz + u[1] * w1 * i / 2 + u[0] * w2 * j / 2) for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))])
            if g.buffer(-1).contains(cx_): corpo(bl, cx_, h - 1.05, h + 3.4, cor, k, topo=False)
        assentos.append(assento(d))
    return assentos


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
