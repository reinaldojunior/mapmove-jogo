"""Chão urbano do piloto: asfalto das transversais, guias, calçadas, calçadões, praça, faixas de pedestre e o Viaduto do Chá.

Tudo sai do OpenStreetMap; a largura da rua é estimada (faixas × 3,3 m, limitada pela calçada mapeada). A pista da prova fica
como está: o asfalto dela é o do jogo e o chão novo encosta nela. As alturas são relativas: o jogo põe cada vértice sobre o
terreno do piloto (src/cidade/index.js), que passa exatamente pela altura da pista.
"""
import math
import numpy as np
import mapbox_earcut as earcut
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union
from shapely.prepared import prep
from shapely import make_valid
from extrair import limpo, partes

ASFALTO, CALCADA, MOSAICO, GRAMA, LOTE, GUIA, TINTA, LAJE, PAREDE = range(9)
FAIXA, GUIA_PISTA, GUIA_CIDADE = 3.3, 0.07, 0.15
# vias que são a própria rua da prova: o asfalto ali é o da pista
DA_PROVA = {'49436728', '49436729', '1307281372', '425694028', '425694029', '425694030', '942243506', '48661216', '1308065873'}
CARROS = {'primary', 'secondary', 'tertiary', 'residential', 'trunk', 'trunk_link', 'service', 'living_street'}
VALE = {'Rua Formosa', 'Parque Anhangabau', 'Avenida Nove de Julho', 'Avenida 23 de Maio', 'Túnel São João Paulo II', 'Avenida Nove de Julho', 'Estacionamento Shop Light'}


class Malha:
    """vértices de um bloco: (x, altura, z), normal, uv em metros, cor, (camada, prédio)"""
    def __init__(self): self.pos, self.nor, self.uv, self.cor, self.info, self.idx, self.ja = [], [], [], [], [], [], {}
    def vert(self, p, n, uv, c, info):
        ch = tuple(round(v, 2) for v in p) + tuple(round(v, 2) for v in n) + tuple(round(v, 2) for v in uv) + tuple(c) + info
        if ch in self.ja: return self.ja[ch]
        self.pos.append(p); self.nor.append(n); self.uv.append(uv); self.cor.append(c); self.info.append(info); self.ja[ch] = len(self.pos) - 1; return len(self.pos) - 1


class Blocos:
    LADO = 126  # m: cada bloco é um desenho só (chão + volumes)
    def __init__(self): self.b = {}
    def em(self, x, z): return self.b.setdefault((math.floor(x / self.LADO), math.floor(z / self.LADO)), Malha())


def triangulos(pol):
    aneis = [np.array(pol.exterior.coords)[:-1]] + [np.array(a.coords)[:-1] for a in pol.interiors]
    v = np.vstack(aneis); fim = np.cumsum([len(a) for a in aneis]).astype(np.uint32)
    return v, earcut.triangulate_float64(v, fim).reshape(-1, 3)


CHAO, FINO = 3.5, 4  # m: grade do chão; nas quinas da prova e na emenda com o relevo antigo cada quadrado vira 4 × 4 (a calçada ali é uma rampa curta)
FINAS = set()        # quadrados da grade do chão que caem nas quinas (marcar_quinas)
QUINAS = []          # pontos do eixo nas quinas (marcar_quinas): a guia ali é 2 cm mais baixa (na ladeira, a malha reta passava até 13 cm acima do pé)


def marcar_quinas(eixo, area, giro=35, raio=12, emenda=32):
    """quina: o rumo da prova muda mais de `giro` graus em 16 m; emenda: os últimos metros antes da beira da área, onde o chão novo encontra o antigo"""
    pts = []; QUINAS.clear()
    for k in range(0, int(eixo.length), 2):
        a, b, c = (eixo.interpolate(min(eixo.length, max(0, k + d))) for d in (-8, 0, 8)); g = math.degrees(math.atan2(c.y - b.y, c.x - b.x) - math.atan2(b.y - a.y, b.x - a.x))
        if abs((g + 180) % 360 - 180) > giro: pts.append(b.buffer(raio)); QUINAS.append((b.x, b.y))
    z = unary_union(pts + partes(eixo.buffer(9.5).intersection(area.difference(area.buffer(-emenda))))).intersection(eixo.buffer(9.5)); FINAS.clear()
    for q in partes(z):
        x0, z0, x1, z1 = q.bounds
        FINAS.update((i, j) for i in range(math.floor(x0 / CHAO), math.floor(x1 / CHAO) + 1) for j in range(math.floor(z0 / CHAO), math.floor(z1 / CHAO) + 1) if q.intersects(box(i * CHAO, j * CHAO, (i + 1) * CHAO, (j + 1) * CHAO)))
    return len(partes(z))


def piso(bl, g, h, camada, cor, predio=0, passo=7.0, giro=0.0, h_em=None):
    """superfície horizontal: cortada na grade (passo) para acompanhar o terreno; h_em(x, z) troca a altura por vértice"""
    co, si = math.cos(giro), math.sin(giro)
    for p in partes(g):
        x0, z0, x1, z1 = p.bounds; pp = prep(p)
        for i in range(math.floor(x0 / passo), math.floor(x1 / passo) + 1):
            for j in range(math.floor(z0 / passo), math.floor(z1 / passo) + 1):
                q = box(i * passo, j * passo, (i + 1) * passo, (j + 1) * passo)
                if not pp.intersects(q): continue
                n = FINO if passo == CHAO and (i, j) in FINAS else 1; f = passo / n
                quadros = [q] if n == 1 else [box(i * passo + a * f, j * passo + b * f, i * passo + (a + 1) * f, j * passo + (b + 1) * f) for a in range(n) for b in range(n)]
                for c in [c for q in quadros if pp.intersects(q) for c in ([q] if pp.contains(q) else partes(limpo(p.intersection(q)), 2e-4))]:  # (as sobras pequenas do corte ficam: sem elas sobrava furo na calçada e listra mordida)
                    v, t = triangulos(c); m = bl.em((i + .5) * passo, (j + .5) * passo)
                    k = [m.vert((x, h_em(x, z) if h_em else h, z), (0, 1, 0), (x * co + z * si, -x * si + z * co), cor, (camada, predio)) for x, z in v]
                    for a, b, d in t:
                        (ax, az), (bx, bz), (dx, dz) = v[a], v[b], v[d]
                        if (bz - az) * (dx - ax) - (bx - ax) * (dz - az) < 0: b, d = d, b
                        m.idx += [k[a], k[b], k[d]]


def muro(bl, linha, h0, h1, camada, cor, predio=0, passo=7.0, fora=1, v0=0.0):
    """parede vertical ao longo da linha; fora = +1: a face olha para a esquerda de quem anda na linha (x leste, z sul)"""
    c = list(linha.coords); u = 0
    for (ax, az), (bx, bz) in zip(c, c[1:]):
        d = math.hypot(bx - ax, bz - az)
        if d < 1e-3: continue
        u -= math.floor(u / 96) * 96  # 96 m = repetição inteira de todas as texturas de parede
        n = max(1, math.ceil(d / passo)); nx, nz = (bz - az) / d * fora, -(bx - ax) / d * fora
        for i in range(n):
            p, q = i / n, (i + 1) / n; xa, za, xb, zb = ax + (bx - ax) * p, az + (bz - az) * p, ax + (bx - ax) * q, az + (bz - az) * q
            alto = h1 if callable(h1) else (lambda x, z: h1); baixo = h0 if callable(h0) else (lambda x, z: h0)
            m = bl.em((xa + xb) / 2, (za + zb) / 2); ya0, yb0, ya1, yb1 = baixo(xa, za), baixo(xb, zb), alto(xa, za), alto(xb, zb)
            k = [m.vert(v, (nx, 0, nz), w, cor, (camada, predio)) for v, w in (((xa, ya0, za), (u + d * p, v0)), ((xb, yb0, zb), (u + d * q, v0)),
                 ((xb, yb1, zb), (u + d * q, v0 + yb1 - yb0)), ((xa, ya1, za), (u + d * p, v0 + ya1 - ya0)))]
            f = [k[0], k[1], k[2], k[0], k[2], k[3]]
            # sentido do triângulo de acordo com a normal pedida
            ux, uz, wy = xb - xa, zb - za, 1.0
            if (0 * 0 - wy * uz) * nx + (ux * wy) * nz < 0: f = [k[0], k[2], k[1], k[0], k[3], k[2]]
            m.idx += f
        u += d


def na_grade(l, passo=CHAO):
    """a mesma linha com um ponto em cada cruzamento da grade do piso: guia e chão ficam com os mesmos vértices (sem fresta)"""
    c, s = list(l.coords), []
    for (ax, az), (bx, bz) in zip(c, c[1:]):
        t = {0.0}
        for a, b in ((ax, bx), (az, bz)):
            if abs(b - a) > 1e-6: t |= {(k * passo - a) / (b - a) for k in range(math.ceil(min(a, b) / passo), math.floor(max(a, b) / passo) + 1)}
            f = passo / FINO
            if FINAS and abs(b - a) > 1e-6: t |= {k for k in ((n * f - a) / (b - a) for n in range(math.ceil(min(a, b) / f), math.floor(max(a, b) / f) + 1)) if (math.floor((ax + (bx - ax) * k) / passo), math.floor((az + (bz - az) * k) / passo)) in FINAS}
        s += [(ax + (bx - ax) * k, az + (bz - az) * k) for k in sorted(k for k in t if 0 <= k < 1)]
    return LineString(s + [c[-1]])


def meia_largura(p, i, l, t):
    faixas = float(t.get('lanes', '0') or 0)
    m = {'service': 2.4, 'pedestrian': 0}.get(t['highway'], max(2.4, faixas * FAIXA / 2 + .4) if faixas else 2.9)
    return m


def montar(p, bl, predios):
    """devolve o que o jogo precisa saber do chão (linhas do vale, verde, boca das ruas) e enche os blocos"""
    area = p.area; ed = unary_union([b['g'] for b in predios]); cinza = (235, 236, 238, 255)
    carros, vale, eixos, calcadoes, ponte = [], [], [], [], None
    for i, (l, t) in p.linhas.items():
        h = t.get('highway')
        if not h or t.get('area') == 'yes' or not l.intersects(area): continue
        if t.get('tunnel') == 'yes': continue
        nome = t.get('name', '')
        if nome in VALE and h != 'footway': vale.append(l)
        if t.get('bridge') == 'yes' and nome == 'Viaduto do Chá': ponte = l if ponte is None else unary_union([ponte, l]); continue
        if h in CARROS and i not in DA_PROVA:
            m = meia_largura(p, i, l, t); carros.append(l.buffer(m, cap_style=1)); eixos.append((l, t, m))
            # a linha da prova passa até uns 6 m fora do eixo da rua mapeada: a transversal que termina ali vai até a pista
            for e in (Point(l.coords[0]), Point(l.coords[-1])):
                if m and 1 < p.eixo.distance(e) < 16:
                    q = p.eixo.interpolate(p.eixo.project(e)); carros.append(LineString([e, q]).buffer(m, cap_style=1))
        elif h == 'pedestrian': calcadoes.append(l.buffer(7, cap_style=1))
    ruas = limpo(unary_union(carros)); tudo = unary_union([ruas, p.leito])
    # quinas arredondadas: raio de 5 m onde a transversal encosta na pista e nas esquinas
    tudo = limpo(tudo.buffer(5, quad_segs=5).buffer(-5, quad_segs=5).simplify(.05))
    # dentro da calçada da pista só vira asfalto onde uma rua de verdade chega (boca)
    bocas = limpo(ruas.buffer(3.2).buffer(-.2)); asfalto = limpo(unary_union([tudo.difference(p.limite), p.leito, tudo.intersection(p.calcadas).intersection(bocas)]))
    asfalto = limpo(asfalto.buffer(-.4).buffer(.4).union(p.leito)).intersection(area).difference(ed.buffer(.3))
    # praça e canteiros
    verde, praca = [], []
    for i, (g, t) in p.poligonos.items():
        if not g.intersects(area): continue
        if t.get('landuse') == 'grass' or t.get('natural') in ('scrub', 'wood') or t.get('leisure') == 'garden': verde.append(g)
        elif t.get('leisure') == 'park': (verde if t.get('name') != 'Praça Ramos de Azevedo' else praca).append(g); 
        elif t.get('place') == 'square': calcadoes.append(g)
    caminhos = unary_union([l.buffer(1.7) for l, t in p.linhas.values() if t.get('highway') in ('footway', 'steps', 'path') and t.get('bridge') != 'yes' and t.get('footway') not in ('sidewalk', 'crossing')])
    praca = limpo(unary_union(praca)) if praca else Polygon()
    # o piso de pedrinhas dos caminhos só vale dentro da praça e dos jardins; na calçada da rua ele acabava cortado no meio
    caminhos = limpo(caminhos.intersection(limpo(unary_union(verde + [praca])).buffer(.6)))
    chao = area.difference(ed.buffer(-.15))
    fora_rua = limpo(chao.difference(asfalto))
    grama = limpo(unary_union(verde + [praca]).difference(caminhos).difference(p.limite.buffer(1.5)).difference(asfalto.buffer(2.6)).buffer(-.3).buffer(.3)).intersection(fora_rua)
    mosaico = limpo(unary_union(calcadoes + [praca, caminhos]).intersection(fora_rua).difference(grama).difference(p.limite))
    perto = unary_union([asfalto.buffer(9), p.limite.buffer(6)])
    calcada = limpo(fora_rua.difference(grama).difference(mosaico).intersection(perto))
    # sobra ligada à rua (recuo, frente de prédio) também é calçada; só o miolo fechado das quadras fica como lote
    sobra = limpo(fora_rua.difference(grama).difference(mosaico).difference(calcada))
    abertas = [q for q in partes(sobra) if q.buffer(.05).intersection(calcada.buffer(.05)).area / max(.1, q.length) > .02 and q.area < 900]
    calcada = limpo(unary_union([calcada] + [q.buffer(.02) for q in abertas]).difference(asfalto).difference(grama).difference(mosaico)); lote = limpo(sobra.difference(calcada))
    # altura da guia: 7 cm rente à pista (os pés do corredor, a grade e a torcida usam a altura da pista), 15 cm na cidade
    def guia(x, z): d = p.eixo.distance(Point(x, z)); k = min(1, max(0, (d - 11) / 8)); f = min((math.dist((x, z), q) for q in QUINAS), default=99); return GUIA_PISTA - .02 * min(1, max(0, (18 - f) / 8)) + (GUIA_CIDADE - GUIA_PISTA) * k * k * (3 - 2 * k)
    giro = math.atan2(p.trecho.coords[-1][1] - p.trecho.coords[0][1], p.trecho.coords[-1][0] - p.trecho.coords[0][0])
    marcar_quinas(p.eixo, area)
    # o asfalto da cidade fica 3 cm abaixo do da prova e mergulha mais 5 cm onde entra por baixo dela: na dobra em ladeira ele aparecia por cima
    def sob(x, z): return -.03 - .05 * min(1, max(0, (3.8 - p.eixo.distance(Point(x, z))) / .5))
    piso(bl, asfalto.difference(p.rua.buffer(-.08)), 0, ASFALTO, (255, 255, 255, 255), giro=giro, passo=CHAO, h_em=sob)
    piso(bl, calcada, 0, CALCADA, (255, 255, 255, 255), giro=giro, h_em=guia, passo=CHAO)
    piso(bl, mosaico, 0, MOSAICO, (255, 255, 255, 255), giro=giro, h_em=guia, passo=CHAO)
    piso(bl, grama, 0, GRAMA, (255, 255, 255, 255), h_em=lambda x, z: guia(x, z) + .05)
    piso(bl, lote, .1, LOTE, (200, 200, 200, 255), giro=giro, passo=14)
    # guias de granito: na divisa do asfalto (face virada para a rua) e uma fita de 15 cm em cima
    borda = asfalto.boundary.intersection(area.buffer(-.05)).difference(ed.buffer(.35))
    for l in [q for q in getattr(borda, 'geoms', [borda]) if q.geom_type == 'LineString' and q.length > .3]:
        l = na_grade(l); a, b = l.coords[0], l.coords[1]; d = math.hypot(b[0] - a[0], b[1] - a[1]) or 1
        lado = 1 if asfalto.contains(Point((a[0] + b[0]) / 2 + (b[1] - a[1]) / d * .1, (a[1] + b[1]) / 2 - (b[0] - a[0]) / d * .1)) else -1
        muro(bl, l, -.3, guia, GUIA, (255, 255, 255, 255), fora=lado)
    fita = limpo(asfalto.buffer(.16, join_style=2).difference(asfalto).intersection(fora_rua))
    piso(bl, fita, 0, GUIA, (255, 255, 255, 255), h_em=lambda x, z: guia(x, z) + .004, giro=giro, passo=CHAO)
    # faixas de pedestre mapeadas: listras de 40 cm, no sentido dos carros, 3,2 m de largura
    tinta, n_faixas = [], 0
    for l, t in p.linhas.values():
        if t.get('footway') != 'crossing' or t.get('crossing') == 'unmarked' or t.get('crossing:markings') == 'no': continue
        n_faixas += 1; l = l.simplify(1.2)  # reta de guia a guia: uma dobra no meio juntava as listras em V
        for (ax, az), (bx, bz) in zip(l.coords, l.coords[1:]):
            d = math.hypot(bx - ax, bz - az); ux, uz = (bx - ax) / (d or 1), (bz - az) / (d or 1); s = .3
            # na pista só a travessia que cruza a prova; a que corre ao longo dela viraria riscos atravessados na frente do corredor
            k = p.eixo.project(Point((ax + bx) / 2, (az + bz) / 2)); e, f = p.eixo.interpolate(k - 3), p.eixo.interpolate(k + 3); m = math.hypot(f.x - e.x, f.y - e.y) or 1
            cruza = abs((f.x - e.x) * ux + (f.y - e.y) * uz) / m < .77
            while s + .4 < d:
                q = [(ax + ux * (s + a) - uz * b, az + uz * (s + a) + ux * b) for a, b in ((0, -1.6), (.4, -1.6), (.4, 1.6), (0, 1.6))]; q = Polygon(q); tinta += partes(q if cruza else q.difference(p.limite)); s += .95
    dentro = asfalto.buffer(-.25); tinta, todas = [], [g for g in (limpo(q.intersection(dentro)) for q in tinta) if g.area > .4]
    for g in sorted(todas, key=lambda g: -g.area):  # travessias que se cruzam: a listra que cairia em cima de outra não é pintada
        if not any(g.distance(q) < .12 for q in tinta): tinta.append(g)
    # divisão de faixas das transversais
    for l, t, m in eixos:
        n = int(float(t.get('lanes', '0') or 0))
        for k in range(1, n):
            o = l.offset_curve((k - n / 2) * FAIXA)
            for o in getattr(o, 'geoms', [o]):
                s = 3
                while s + 2 < o.length - 3:
                    a, b = o.interpolate(s), o.interpolate(s + 2); g = LineString([a, b]).buffer(.06, cap_style=2)
                    if dentro.difference(p.limite.buffer(6)).contains(g) and not any(g.distance(q) < 1 for q in tinta if q.distance(g) < 1): tinta.append(g)
                    s += 6
    for g in tinta: piso(bl, g, .028, TINTA, (255, 255, 255, 255), passo=CHAO)
    # Viaduto do Chá: tabuleiro reto no nível da rua, com guarda-corpo e pilares (o desenho de época vem com os monumentos)
    viaduto = None
    if ponte is not None:
        viaduto = max(partes(limpo(unary_union([ponte]).buffer(9.6, cap_style=2).intersection(area))), key=lambda q: q.area)
    return dict(asfalto=asfalto, grama=grama, calcada=calcada, mosaico=mosaico, lote=lote, viaduto=viaduto, vale=[l for l in vale], guia=guia, n_faixas=n_faixas, praca=praca)


def gerar(arq_pista, pasta_osm, saida):
    import base64, json
    import fachadas
    from extrair import Piloto
    p = Piloto(arq_pista, pasta_osm); bl = Blocos(); lista, relato = fachadas.ler(p)
    s = montar(p, bl, lista); assentos, predios = fachadas.volumes(lista)
    if s['viaduto'] is not None:
        junto = min(s['viaduto'].exterior.coords, key=lambda c: p.eixo.distance(Point(c))); assentos.append(fachadas.viaduto(p, bl, s['viaduto'], len(assentos) + 1, junto))
    b64 = lambda a, t: base64.b64encode(np.asarray(a, dtype=t).tobytes()).decode()
    cm = lambda a: np.clip(np.round(np.asarray(a) * 100), -32768, 32767)
    com4 = lambda a: np.hstack([a, np.zeros((len(a), 1))])
    def bloco(i, j, m):  # posição em cm a partir do canto do bloco; uv em cm a partir do primeiro múltiplo de 72 m (repetição inteira das texturas)
        c = np.array([i * bl.LADO + bl.LADO / 2, 0, j * bl.LADO + bl.LADO / 2]); uv = np.asarray(m.uv, float); cam = np.asarray(m.info)[:, 0]; base = np.zeros(uv.shape)
        for k in set(cam) - {PAREDE, GUIA}: base[cam == k] = np.round(uv[cam == k].mean(axis=0) / 72) * 72
        assert np.abs(uv - base).max() < 327, 'uv longe demais'
        return dict(centro=[float(c[0]), float(c[2])], pos=b64(com4(cm(np.asarray(m.pos) - c)), '<i2'), nor=b64(com4(np.round(np.asarray(m.nor) * 127)), 'i1'), uv=b64(cm(uv - base), '<i2'), info=b64(m.info, '<u2'))
    blocos = [dict(nome=f'{i}_{j}'.replace('-', 'm'), n=len(m.pos), idx=b64(m.idx, '<u4'), cor=b64(m.cor, 'u1'), **bloco(i, j, m))
              for (i, j), m in sorted(bl.b.items()) if m.idx]
    anel = lambda g: [[[round(x, 1), round(z, 1)] for x, z in q.exterior.coords[:-1]] for q in partes(g.simplify(.6))]
    # ruas que prendem o terreno no nível da pista; a menos de 55 m do vale ele fica livre para descer (menos na cabeça do viaduto)
    baixada = unary_union(s['vale']).buffer(55); solta = lambda l, t: l if t.get('name') == 'Viaduto do Chá' else l.difference(baixada)
    ruas = [[[round(x, 1), round(z, 1)] for x, z in q.simplify(1).coords] for l, t in p.linhas.values() for q in getattr(solta(l, t), 'geoms', [solta(l, t)]) if not q.is_empty and t.get('highway') in CARROS | {'pedestrian'} and t.get('tunnel') != 'yes' and t.get('bridge') != 'yes'
            and t.get('name') not in VALE and l.intersects(p.area)]
    indice = dict(versao=1, origem=p.pista['origem'], area=[list(c) for c in p.area.exterior.coords[:-1]], assentos=assentos, predios=predios,
                  vale=dict(desce=12.5, linhas=[[[round(x, 1), round(z, 1)] for x, z in l.simplify(1).coords] for l in s['vale']]), ruas=ruas, verde=anel(s['grama']),
                  arvores=[[round(c[0], 1), round(c[1], 1)] for c, t in p.pontos if t.get('natural') == 'tree' and p.limite.distance(Point(c)) > 1.2],
                  interferencias=relato, monumentos=fachadas.monumentos(lista), grades=fachadas.GRADES, fonte='© colaboradores do OpenStreetMap (ODbL)')
    json.dump(dict(blocos=blocos, indice=indice), open(saida, 'w'))
    tot = lambda g: round(g.area)
    print('prédios', len(lista), '· altura estimada em', sum(d['estimada'] for d in lista), '· monumentos', [d['nome'] for d in lista if d['monumento']])
    print('m²: asfalto', tot(s['asfalto']), 'calçada', tot(s['calcada']), 'mosaico', tot(s['mosaico']), 'verde', tot(s['grama']), 'lote', tot(s['lote']), '· faixas de pedestre', s['n_faixas'], '· árvores', len(indice['arvores']))
    print('triângulos', sum(len(m.idx) for m in bl.b.values()) // 3, '· blocos', len(blocos))
    for r in relato: print('interferência', r)
    return p, s, lista


if __name__ == '__main__':
    import sys
    sys.dont_write_bytecode = True
    sys.modules['entorno'] = sys.modules['__main__']  # fachadas.py usa as funções daqui
    gerar(*sys.argv[1:4])
