#!/usr/bin/env python3
"""Malha urbana unificada (etapa 2 da auditoria de ruas): asfalto, calçada e canteiro de uma área como superfícies
únicas, sem emendas entre peças, calculadas aqui (fora do celular) e gravadas prontas para o jogo.

Antes, cada trecho de rua e cada esquina era uma malha separada, e as emendas deixavam frestas (o chão aparecendo) e
sobreposições (asfalto em cima de asfalto, calçada em cima do asfalto). Aqui:

  asfalto   = união das faixas de todas as ruas do mesmo nível (largura da rua + acostamento na estrada), mais o
              arredondamento de cada cruzamento: fechamento de RAIO metros só entre as ruas que chegam nele (assim a
              esquina fica redonda e o canteiro da pista dupla e a rua paralela vizinha não são preenchidos)
  canteiro  = o vão entre as duas pistas de uma avenida de pista dupla (vias de mão única em sentidos opostos, a até
              24 m), menos o asfalto: a rua que atravessa o canteiro abre o canteiro
  calçada   = faixa de CALC metros em volta do asfalto da cidade, menos o asfalto e o canteiro
  níveis    = ponte/viaduto é outra camada (não se une com a rua de baixo); na cabeceira, onde ponte e rua se
              encontram na mesma altura, a rua de baixo fica com a área e a ponte começa depois

Cada superfície é recortada numa grade de CEL metros e triangulada (triângulos pequenos acompanham o relevo; os vértices
da emenda entre células são os mesmos dos dois lados, sem fresta). Cada borda solta vira parede: guia (calçada ou
canteiro encostando no asfalto) ou saia (para baixo, para não aparecer vão).

O jogo só faz as contas leves: altura de cada vértice (o perfil da rua a que ele pertence, ou o cruzamento) e o corte
na faixa da prova, que depende da distância escolhida (6K, 10K, 21K). Ver src/malhaUrbana.js.

uso: python3 scripts/urbano/malha.py public/urbano/<slug>/percurso.json --caixa X0,Z0,X1,Z1 --saida malha.json
     (caixa em coordenadas dos dados; requer Python 3 com shapely >= 2 e mapbox_earcut: pip install shapely mapbox_earcut)
     O piloto da 6K de Indaiatuba (km 3,9): --caixa=1368,-434,1915,-125 (o "=" porque a caixa começa com número negativo)
"""
import argparse, json, math, subprocess, os, sys
import numpy as np
import shapely
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union
import mapbox_earcut as earcut

CALC = 2.5        # calçada (m)
RAIO = 3.0        # raio da esquina (m)
CEL = 4.0         # grade da triangulação (m)
GRADE = 0.001     # precisão (m): tudo cai na grade de 1 mm, para as emendas coincidirem
PASSO = 3.0       # amostras ao longo da rua (m), igual ao jogo
ARTERIAL = {'trunk', 'primary', 'secondary'}
ESTRADA = {'trunk', 'primary', 'secondary', 'tertiary', 'unclassified'}
CABECEIRA = 15.0  # raio da cabeceira de ponte (m)
QS = 6            # segmentos por quarto de círculo nos arredondamentos


def reamostrar(pts, passo=PASSO):
    """pontos a cada ~passo ao longo da linha (pontas exatas) e o comprimento acumulado de cada um"""
    P = np.asarray(pts, float)
    seg = np.hypot(*np.diff(P, axis=0).T)
    acc = np.concatenate([[0], np.cumsum(seg)])
    tot = acc[-1]
    n = max(1, int(math.ceil(tot / passo)))
    alvo = np.linspace(0, tot, n + 1)
    x = np.interp(alvo, acc, P[:, 0]); z = np.interp(alvo, acc, P[:, 1])
    return np.stack([x, z], 1), alvo


def rumos(S):
    t = np.zeros_like(S)
    for i in range(len(S)):
        a, b = S[max(0, i - 1)], S[min(len(S) - 1, i + 1)]
        d = b - a; l = math.hypot(*d) or 1.0
        t[i] = d / l
    return t


def limpa(M):
    """igual ao jogo: tira canteiro de menos de ~10 m, fecha buraco de até ~12 m e alisa (mediana de 5)"""
    n = len(M); i = 0
    while i < n:
        tem = M[i] > 0; j = i
        while j < n and (M[j] > 0) == tem: j += 1
        if (j - i < 4) if tem else (j - i <= 4 and i > 0 and j < n):
            for k in range(i, j): M[k] = 0 if tem else (M[i - 1] + M[j]) / 2
        i = j
    o = M.copy()
    for i in range(n):
        if o[i] > 0:
            f = sorted(o[k] for k in range(max(0, i - 2), min(n, i + 3)) if o[k] > 0)
            M[i] = f[len(f) >> 1]


def gerar(rede, caixa, margem=80.0):
    X0, Z0, X1, Z1 = caixa
    A, N = rede['arestas'], rede['nos']
    # ruas que passam perto da caixa (o resto da cidade não entra)
    sel = [e for e, a in enumerate(A) if any(X0 - margem <= x <= X1 + margem and Z0 - margem <= z <= Z1 + margem for x, z in a['linha'])]
    ruas = {}
    for e in sel:
        a = A[e]
        S, acc = reamostrar(a['linha'])
        base = (a['tipo'] or '').replace('_link', '')
        ruas[e] = dict(a, S=S, acc=acc, T=rumos(S), base=base, arterial=base in ARTERIAL, ponte=bool(a['ponte']))
    # cidade: tem casa a até ~40-80 m (células de 40 m), igual ao jogo
    CID = 40.0
    habit = {(math.floor(x / CID), math.floor(z / CID)) for x, z in rede['casas']}
    def na_cidade(x, z):
        a, b = math.floor(x / CID), math.floor(z / CID)
        return any((a + u, b + v) in habit for u in (-1, 0, 1) for v in (-1, 0, 1))
    for r in ruas.values():
        rr = [r['base'] in ESTRADA and not na_cidade(x, z) for x, z in r['S']]
        n = len(rr); i = 0
        while i < n:
            j = i
            while j < n and rr[j] == rr[i]: j += 1
            if j - i < 10 and i > 0 and j < n:
                for k in range(i, j): rr[k] = not rr[k]
            i = j
        r['rural'] = rr
    # pista dupla: canteiro até a metade do vão até a outra pista (mão única em sentido oposto, a até 24 m)
    CD = 12.0
    dupla = lambda r: r['mao'] and (r['arterial'] or r['base'] == 'tertiary')
    dup = {}
    for e, r in ruas.items():
        if dupla(r):
            for i, (x, z) in enumerate(r['S']): dup.setdefault((math.floor(x / CD), math.floor(z / CD)), []).append((e, i))
    for e, r in ruas.items():
        n = len(r['S']); L = np.zeros(n); R = np.zeros(n)
        if dupla(r):
            for i, (x, z) in enumerate(r['S']):
                tx, tz = r['T'][i]; nx, nz = -tz, tx; a, b = math.floor(x / CD), math.floor(z / CD)
                gL = gR = 99.0
                for u in range(-3, 4):
                    for v in range(-3, 4):
                        for (f, k) in dup.get((a + u, b + v), ()):
                            if f == e: continue
                            o = ruas[f]; qx, qz = o['S'][k]; dx, dz = qx - x, qz - z
                            if abs(dx * tx + dz * tz) > 4: continue
                            ox, oz = o['T'][k]
                            if ox * tx + oz * tz > -0.7: continue
                            lat = dx * nx + dz * nz; gap = abs(lat) - r['w'] / 2 - o['w'] / 2
                            if gap < 0.4 or gap > 24: continue
                            if lat > 0: gL = min(gL, gap)
                            else: gR = min(gR, gap)
                L[i] = min(12, gL / 2) if gL < 99 else 0; R[i] = min(12, gR / 2) if gR < 99 else 0
            limpa(L); limpa(R)
        r['mL'], r['mR'] = L, R

    def larg(r, i):  # largura do asfalto na amostra i (estrada: + acostamento dos dois lados)
        return r['w'] + (2 * (2.5 if r['arterial'] else 1.2) if r['rural'][i] else 0)

    # faixas das ruas, em trechos de cidade e de estrada (cada trecho com a sua largura)
    faixas = {0: [], 1: []}; faixas_cid = {0: [], 1: []}
    for e, r in ruas.items():
        cam = 1 if r['ponte'] else 0; S = r['S']; n = len(S); i = 0
        while i < n - 1:
            j = i
            while j < n - 1 and r['rural'][j + 1] == r['rural'][i]: j += 1
            j = min(n - 1, j + 1)
            g = LineString(S[i:j + 1]).buffer(larg(r, i) / 2, quad_segs=QS)
            faixas[cam].append(g)
            if not r['rural'][i]: faixas_cid[cam].append(g)
            i = j
    # arredondamento de cada cruzamento: fechamento só entre as ruas que chegam nele, perto do nó
    esquinas = {0: [], 1: []}; esquinas_cid = {0: [], 1: []}; cabeceiras = []
    nos_usados = set()
    for e, r in ruas.items():
        for p in (0, 1):
            if r['nos'][p] >= 0: nos_usados.add(r['nos'][p])
    zona = {}  # nó → (camada, raio) para o vértice saber que é do cruzamento
    for ni in nos_usados:
        n = N[ni]
        chegam = [(e, p) for e, p in n['ruas'] if e in ruas]
        camadas = {ruas[e]['ponte'] for e, p in chegam}
        if len(camadas) == 2: cabeceiras.append(Point(n['x'], n['z']).buffer(CABECEIRA, quad_segs=QS))
        for cam in camadas:
            das = [(e, p) for e, p in chegam if ruas[e]['ponte'] == cam]
            if len(das) < 2: continue
            wmax = max(larg(ruas[e], 0 if p == 0 else -1) for e, p in das)
            alc = wmax / 2 + RAIO + 6
            partes = []
            for e, p in das:
                r = ruas[e]; S, acc = r['S'], r['acc']
                if p == 0: k = int(np.searchsorted(acc, alc)) + 1; trecho = S[:max(2, k)]
                else: k = int(np.searchsorted(acc, acc[-1] - alc)) - 1; trecho = S[max(0, min(len(S) - 2, k)):]
                partes.append(LineString(trecho).buffer(larg(r, 0 if p == 0 else -1) / 2, quad_segs=QS))
            U = unary_union(partes)
            fech = U.buffer(RAIO, quad_segs=QS).buffer(-RAIO, quad_segs=QS)
            Rn = wmax / 2 + RAIO + 1.5
            esq = fech.intersection(Point(n['x'], n['z']).buffer(Rn, quad_segs=QS))
            esquinas[int(cam)].append(esq)
            cid = na_cidade(n['x'], n['z']) or not all(ruas[e]['base'] in ESTRADA for e, p in das)
            if cid: esquinas_cid[int(cam)].append(esq)
            zona[(ni, int(cam))] = Rn
    cab = unary_union(cabeceiras) if cabeceiras else Polygon()
    # canteiro: quadriláteros entre a beira de cada pista e a metade do vão
    cant = []
    for e, r in ruas.items():
        if r['ponte']: continue
        S, T, h = r['S'], r['T'], r['w'] / 2
        for M, sg in ((r['mL'], 1), (r['mR'], -1)):
            for i in range(len(S) - 1):
                if M[i] > 0 and M[i + 1] > 0:
                    q = []
                    for k in (i, i + 1):
                        nx, nz = -T[k][1] * sg, T[k][0] * sg
                        q.append((S[k][0] + nx * h, S[k][1] + nz * h, nx, nz, M[k]))
                    (ax, az, anx, anz, am), (bx, bz, bnx, bnz, bm) = q
                    pol = Polygon([(ax, az), (bx, bz), (bx + bnx * bm, bz + bnz * bm), (ax + anx * am, az + anz * am)])
                    if pol.is_valid and pol.area > 0.01: cant.append(pol)
    caixa_g = box(X0, Z0, X1, Z1)
    def prec(g): return g.intersection(caixa_g)
    A0 = unary_union(faixas[0] + esquinas[0]); A1 = unary_union(faixas[1] + esquinas[1])
    G0 = unary_union(cant).difference(A0) if cant else Polygon()
    S0 = unary_union(faixas_cid[0] + esquinas_cid[0]).buffer(CALC, quad_segs=QS).difference(A0).difference(G0)
    S1 = unary_union(faixas_cid[1] + esquinas_cid[1]).buffer(CALC, quad_segs=QS).difference(A1)
    # cabeceira das pontes: a rua de baixo fica com a área, a ponte começa depois
    A1 = A1.difference(A0.intersection(cab))
    S0 = S0.difference(A1.intersection(cab))
    S1 = S1.difference(A0.union(S0).union(G0).intersection(cab))
    # vão que sobra entre superfícies (estreito, até ~2·FECHA, ou buraco cercado) e menor que VAO_MAX m²: vira calçada,
    # ou grama se encosta mais no canteiro. É a mesma definição de fresta do inspetor (superficies.mjs)
    # (a ponte conta como vizinha: o vão entre a rampa e as superfícies do chão também é preenchido, no nível do chão;
    # o que encosta mais na ponte que na calçada vira grama, como talude)
    S0, G0 = preencher_vaos(A0, S0, G0, A1.union(S1))
    superf = {('chao', 'asfalto'): prec(A0), ('chao', 'calcada'): prec(S0), ('chao', 'grama'): prec(G0),
              ('ponte', 'asfalto'): prec(A1), ('ponte', 'calcada'): prec(S1)}
    return ruas, zona, superf


VAO_MAX = 40.0
FECHA = 2.0


def preencher_vaos(A, S, G, vizinho=Polygon()):
    U = unary_union([A, S, G, vizinho])
    vaos = U.buffer(FECHA, quad_segs=QS).buffer(-FECHA, quad_segs=QS).difference(U)
    buracos = [Polygon(h) for pol in getattr(U, 'geoms', [U]) if pol.geom_type == 'Polygon' for h in pol.interiors]
    cand = unary_union([vaos] + [b for b in buracos if b.area < VAO_MAX])
    novaS, novaG = [], []
    for v in getattr(cand, 'geoms', [cand]):
        if v.is_empty or v.geom_type != 'Polygon' or v.area >= VAO_MAX or v.area < 1e-6: continue
        borda = v.buffer(0.05)
        (novaG if borda.intersection(G.union(vizinho)).area > borda.intersection(S).area else novaS).append(v)
    if novaS: S = unary_union([S] + novaS).difference(A).difference(vizinho)
    if novaG: G = unary_union([G] + novaG).difference(A).difference(S).difference(vizinho)
    return S, G


def particao(superf):
    """faces do plano, já cortadas umas pelas outras: a borda entre duas superfícies vizinhas é a mesma linha nas duas
    (os mesmos vértices), senão a emenda entre a malha do asfalto e a da calçada abre fresta de 1 mm"""
    linhas = unary_union([g.boundary for g in superf.values() if not g.is_empty])
    faces = shapely.polygonize(list(getattr(linhas, 'geoms', [linhas])))
    out = {k: [] for k in superf}; soltas = []
    for f in getattr(faces, 'geoms', [faces]):
        if f.is_empty or f.area < 1e-9: continue
        q = f.representative_point()
        for k, g in superf.items():
            if g.contains(q): out[k].append(f); break
        else: soltas.append(f)
    # lasca de arredondamento entre duas superfícies (mais fina que 5 cm): fica com a vizinha de borda mais comprida
    for f in soltas:
        if f.area > 0.05 * f.length / 2 or f.area > 1.0: continue  # vão de verdade: fica vazio
        viz = max(superf, key=lambda k: f.boundary.intersection(superf[k].buffer(1e-6)).length)
        out[viz].append(f)
    return out


def triangular(geom, caixa):
    """recorta a superfície numa grade de CEL m e triangula cada pedaço; devolve (vértices únicos, triângulos)"""
    X0, Z0, X1, Z1 = caixa
    faces = geom if isinstance(geom, list) else [geom]
    faces = [f for f in faces if not f.is_empty]
    if not faces: return np.zeros((0, 2)), np.zeros((0, 3), int)
    xs = np.arange(math.floor(X0 / CEL) * CEL, X1, CEL); zs = np.arange(math.floor(Z0 / CEL) * CEL, Z1, CEL)
    celulas = np.array([box(x, z, x + CEL, z + CEL) for x in xs for z in zs])
    tree = shapely.STRtree(celulas)
    pedacos = []
    for f in faces:
        idx = tree.query(f, predicate='intersects')
        pedacos.extend(shapely.intersection(f, celulas[idx]))
    chave = {}; V = []; T = []
    def vid(x, z):
        k = (round(x / GRADE), round(z / GRADE))
        if k not in chave: chave[k] = len(V); V.append((k[0] * GRADE, k[1] * GRADE))
        return chave[k]
    for pc in pedacos:
        for pol in getattr(pc, 'geoms', [pc]):
            if pol.geom_type != 'Polygon' or pol.area < 1e-6: continue
            aneis = [np.asarray(pol.exterior.coords)[:-1]] + [np.asarray(h.coords)[:-1] for h in pol.interiors]
            pts = np.concatenate(aneis); fim = np.cumsum([len(a) for a in aneis]).astype(np.uint32)
            tri = earcut.triangulate_float64(pts, fim).reshape(-1, 3)
            ids = [vid(x, z) for x, z in pts]
            for a, b, c in tri:
                ia, ib, ic = ids[a], ids[b], ids[c]
                if len({ia, ib, ic}) < 3: continue
                (ax, az), (bx, bz), (cx, cz) = V[ia], V[ib], V[ic]
                cr = (bx - ax) * (cz - az) - (bz - az) * (cx - ax)
                if abs(cr) < 1e-6: continue
                T.append((ia, ib, ic) if cr > 0 else (ia, ic, ib))  # todos no mesmo sentido
    return np.asarray(V), np.asarray(T, int).reshape(-1, 3)


def paredes(V, T, outras, caixa, eu):
    """bordas soltas da malha (usadas por um triângulo só) e o que tem do outro lado: guia (asfalto do outro lado),
    nada (outra superfície que encosta) ou saia (vão)"""
    X0, Z0, X1, Z1 = caixa
    cont = {}
    for t in T:
        for k in range(3):
            a, b, c = t[k], t[(k + 1) % 3], t[(k + 2) % 3]
            key = (min(a, b), max(a, b))
            cont.setdefault(key, []).append((a, b, c))
    borda = lambda x, z: abs(x - X0) < 1e-3 or abs(x - X1) < 1e-3 or abs(z - Z0) < 1e-3 or abs(z - Z1) < 1e-3
    lista = []; mx = []; mz = []
    for key, l in cont.items():
        if len(l) != 1: continue
        a, b, c = l[0]
        if borda(*V[a]) and borda(*V[b]) and (abs(V[a][0] - V[b][0]) < 1e-3 or abs(V[a][1] - V[b][1]) < 1e-3): continue  # beira da caixa
        (ax, az), (bx, bz) = V[a], V[b]
        dx, dz = bx - ax, bz - az; l2 = math.hypot(dx, dz) or 1
        nx, nz = dz / l2, -dx / l2  # triângulos anti-horários (x, z): a normal à direita de a→b aponta para fora
        lista.append((a, b)); mx.append((ax + bx) / 2 + nx * 0.05); mz.append((az + bz) / 2 + nz * 0.05)
    mx, mz = np.asarray(mx), np.asarray(mz)
    tipo = np.full(len(lista), 'saia', object)
    asf = outras.get('asfalto'); viz = [g for k, g in outras.items() if k != 'asfalto' and k != eu]
    if eu != 'asfalto' and asf is not None and not asf.is_empty:
        tipo[shapely.contains_xy(asf, mx, mz)] = 'guia'
    for g in viz + ([asf] if eu == 'asfalto' else []):
        if g is not None and not g.is_empty:
            tipo[(tipo == 'saia') & shapely.contains_xy(g, mx, mz)] = ''
    if eu == 'asfalto':
        tipo[tipo == 'guia'] = ''
    return [(a, b, t) for (a, b), t in zip(lista, tipo) if t]


def referencias(V, cam, ruas, zona, nos):
    """a que pertence cada vértice: a um cruzamento (nó) ou a uma rua (índice e distância ao longo dela)"""
    eh_ponte = cam == 'ponte'
    linhas = {e: LineString(r['S']) for e, r in ruas.items() if r['ponte'] == eh_ponte}
    chaves = list(linhas); tree = shapely.STRtree([linhas[e] for e in chaves])
    zs = [(ni, nos[ni]['x'], nos[ni]['z'], R) for (ni, c), R in zona.items() if c == int(eh_ponte)]
    ref, s = [], []
    for x, z in V:
        melhor = None
        for ni, nx, nz, R in zs:
            d = math.hypot(x - nx, z - nz)
            if d < R and (melhor is None or d < melhor[0]): melhor = (d, ni)
        if melhor is not None: ref.append(-1 - melhor[1]); s.append(0.0); continue
        p = Point(x, z); k = tree.nearest(p); e = chaves[k]
        ref.append(e); s.append(linhas[e].project(p))
    return ref, s


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('percurso'); ap.add_argument('--caixa', required=True); ap.add_argument('--saida', required=True)
    o = ap.parse_args()
    caixa = [float(v) for v in o.caixa.split(',')]
    aqui = os.path.dirname(os.path.abspath(__file__))
    rede = json.loads(subprocess.run(['node', os.path.join(aqui, 'rede-dados.mjs'), o.percurso], check=True, capture_output=True).stdout)
    ruas, zona, superf = gerar(rede, caixa)
    usadas = sorted(ruas); novo = {e: i for i, e in enumerate(usadas)}
    nos_usados = sorted({n for e in usadas for n in ruas[e]['nos'] if n >= 0}); novoNo = {n: i for i, n in enumerate(nos_usados)}
    saida = {
        'versao': 1, 'escala': 1000, 'caixa': caixa, 'grade': CEL, 'calcada': CALC, 'raio': RAIO,
        'ruas': [{'w': ruas[e]['w'], 'tipo': ruas[e]['tipo'], 'ponte': ruas[e]['ponte'], 'mao': bool(ruas[e]['mao']),
                  'linha': [[round(x, 2), round(z, 2)] for x, z in ruas[e]['S']],
                  'nos': [novoNo.get(n, -1) if n >= 0 else -1 for n in ruas[e]['nos']]} for e in usadas],
        # R: raio da área do cruzamento (os vértices dentro dela ficam na altura dele; a rua chega nessa altura ali)
        'nos': [{'x': rede['nos'][n]['x'], 'z': rede['nos'][n]['z'], 'R': round(max([zona.get((n, c), 0) for c in (0, 1)]), 2),
                 'ruas': [[novo[e], p] for e, p in rede['nos'][n]['ruas'] if e in novo]} for n in nos_usados],
        'camadas': {},
    }
    resumo = {}
    for cam in ('chao', 'ponte'):
        outras = {cl: g for (c, cl), g in superf.items() if c == cam}
        faces = particao(outras)
        for cl in ('asfalto', 'calcada', 'grama'):
            g = superf.get((cam, cl))
            if g is None or g.is_empty: continue
            V, T = triangular(faces[cl], caixa)
            if not len(T): continue
            W = paredes(V, T, outras, caixa, cl)
            ref, s = referencias(V, cam, ruas, zona, rede['nos'])
            ref = [novo[r] if r >= 0 else -1 - novoNo[-1 - r] for r in ref]
            saida['camadas'].setdefault(cam, {})[cl] = {
                'v': [int(round(c * 1000)) for xz in V for c in xz], 'r': ref, 's': [int(round(v * 10)) for v in s],
                't': [int(i) for t in T for i in t], 'p': [[int(a), int(b), 1 if t == 'guia' else 0] for a, b, t in W]}
            resumo[f'{cam}/{cl}'] = {'m2': round(g.area), 'vertices': len(V), 'triangulos': len(T), 'paredes': len(W)}
    json.dump(saida, open(o.saida, 'w'), separators=(',', ':'))
    print(json.dumps({'ruas': len(usadas), 'nos': len(nos_usados), **resumo, 'bytes': os.path.getsize(o.saida)}, ensure_ascii=False))


if __name__ == '__main__':
    main()
