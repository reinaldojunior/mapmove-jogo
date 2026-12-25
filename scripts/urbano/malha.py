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

uso: python3 scripts/urbano/malha.py public/urbano/<slug>/percurso.json --eixo eixo.json [--raio 250] --saida malha.json
     ou --caixa X0,Z0,X1,Z1 no lugar de --eixo (ruas que encostam na caixa)
     (caixa em coordenadas dos dados; requer Python 3 com shapely >= 2 e mapbox_earcut: pip install shapely mapbox_earcut)
     O piloto da 6K de Indaiatuba (km 3,9): --caixa=1368,-434,1915,-125 (o "=" porque a caixa começa com número negativo)
"""
import argparse, json, math, subprocess, os, sys
import numpy as np
import shapely
import shapely.ops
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


def selecionar(rede, regiao):
    """ruas inteiras que encostam na região (sem recorte: a malha termina sempre num cruzamento) e, em cada cruzamento
    da borda, o começo (toco) de cada rua que fica de fora, até onde a rua antiga do jogo continua (Lc metros do meio do
    cruzamento, corte reto). Rua de fora curta demais para sobrar alguma coisa depois do toco entra inteira."""
    A, N = rede['arestas'], rede['nos']
    linhas = [LineString(a['linha']) for a in A]
    tree = shapely.STRtree(linhas)
    sel = set(int(i) for i in tree.query(regiao, predicate='intersects'))
    for _ in range(4):
        novos = set()
        for e in sel:
            for ni in A[e]['nos']:
                if ni < 0: continue
                for f, p, tau in N[ni]['ruas']:
                    if f in sel: continue
                    comp = linhas[f].length
                    outro = [t for g, q, t in N[A[f]['nos'][1 - p]]['ruas'] if g == f and q == 1 - p] if A[f]['nos'][1 - p] >= 0 else []
                    if comp - (outro[0] if outro else 0) < max(tau, 12) + 14: novos.add(f)
        if not novos: break
        sel |= novos
    # cada cruzamento da borda: Lc = depois da área do cruzamento e de onde a rua de fora começa no jogo (tau)
    tocos = {}
    for e in sel:
        for ni in A[e]['nos']:
            if ni < 0 or ni in tocos: continue
            fora = [(f, p, tau) for f, p, tau in N[ni]['ruas'] if f not in sel]
            if not fora: continue
            wmax = max(A[f]['w'] for f, p, tau in N[ni]['ruas'])
            tocos[ni] = (max(wmax / 2 + RAIO + 1.5, max(t for f, p, t in fora) + 0.5), fora)
    return sorted(sel), tocos


def recortar_linha(linha, a, b, passo=PASSO):
    """amostras da rua antiga entre a e b metros (igual ao recortar do jogo, src/redeRuas.js)"""
    if b - a < 1e-6: return np.zeros((0, 2))
    n = max(1, int(math.ceil((b - a) / passo)))
    P = np.asarray(linha, float); seg = np.hypot(*np.diff(P, axis=0).T); acc = np.concatenate([[0], np.cumsum(seg)])
    alvo = a + (b - a) * np.arange(n + 1) / n
    return np.stack([np.interp(alvo, acc, P[:, 0]), np.interp(alvo, acc, P[:, 1])], 1)


def pegada_antiga(rede, tocos, sel, ate=30.0):
    """o que a rua antiga do jogo desenha nos primeiros `ate` metros depois de cada corte da borda (construcoesUrbanas.js,
    ruasNoPedaco): o leito e, de cada lado, o canteiro até o meio do vão (pista dupla), o acostamento (estrada) ou a
    calçada de 2,5 m. A malha não entra aí (senão sobrepõe) e fica com todo o resto (antes era uma caixa larga, que
    apagava o canteiro e a calçada das ruas vizinhas e deixava o chão à mostra logo depois do corte)."""
    A, N = rede['arestas'], rede['nos']
    corteNo = {ni: Lc for ni, (Lc, fora) in tocos.items()}
    # amostras de cada rua no jogo: cortada no tau de cada ponta; a de fora da malha, no corte da borda
    # (e a rua inteira, cortada só no tau: o canteiro sai dela, como no jogo)
    amostras, inteiras, trechos = [], [], []
    for e, a in enumerate(A):
        comp = LineString(a['linha']).length; cortes = [0.0, 0.0]; tau = [0.0, 0.0]
        for p in (0, 1):
            ni = a['nos'][p]
            if ni < 0: continue
            tau[p] = cortes[p] = next((t for g, q, t in N[ni]['ruas'] if g == e and q == p), 0.0)
            if e not in sel and corteNo.get(ni): cortes[p] = corteNo[ni]
        ini, fim = cortes[0], comp - cortes[1]
        amostras.append(recortar_linha(a['linha'], ini, fim) if fim - ini >= 1 else np.zeros((0, 2)))
        inteiras.append(recortar_linha(a['linha'], tau[0], comp - tau[1]) if comp - tau[1] - tau[0] >= 1 else np.zeros((0, 2)))
        trechos.append((ini, fim, tau[0], comp - tau[1]))
    base = lambda a: (a['tipo'] or '').replace('_link', '')
    dupla = lambda a: a['mao'] and (base(a) in ARTERIAL or base(a) == 'tertiary')
    CD = 12.0; dup = {}
    for e, a in enumerate(A):
        if dupla(a):
            for i, (x, z) in enumerate(inteiras[e]): dup.setdefault((math.floor(x / CD), math.floor(z / CD)), []).append((e, i))
    CID = 40.0
    habit = {(math.floor(x / CID), math.floor(z / CID)) for x, z in rede['casas']}
    na_cidade = lambda x, z: any((math.floor(x / CID) + u, math.floor(z / CID) + v) in habit for u in (-1, 0, 1) for v in (-1, 0, 1))
    def rumo(P, i):
        d = P[min(len(P) - 1, i + 1)] - P[max(0, i - 1)]; l = math.hypot(*d) or 1.0
        return d / l
    def canteiro(e):  # = canteiro() do jogo: na rua inteira, depois levado para o trecho que sobrou
        a, P = A[e], inteiras[e]; n = len(P); L = np.zeros(n); R = np.zeros(n); m = len(amostras[e])
        if not dupla(a) or n == 0: return np.zeros(m), np.zeros(m)
        for i, (x, z) in enumerate(P):
            tx, tz = rumo(P, i); nx, nz = -tz, tx; ca, cb = math.floor(x / CD), math.floor(z / CD); gL = gR = 99.0
            for u in range(-3, 4):
                for v in range(-3, 4):
                    for f, k in dup.get((ca + u, cb + v), ()):
                        if f == e: continue
                        qx, qz = inteiras[f][k]; dx, dz = qx - x, qz - z
                        if abs(dx * tx + dz * tz) > 4: continue
                        ox, oz = rumo(inteiras[f], k)
                        if ox * tx + oz * tz > -0.7: continue
                        lat = dx * nx + dz * nz; gap = abs(lat) - a['w'] / 2 - A[f]['w'] / 2
                        if gap < 0.4 or gap > 24: continue
                        if lat > 0: gL = min(gL, gap)
                        else: gR = min(gR, gap)
            L[i] = min(12, gL / 2) if gL < 99 else 0; R[i] = min(12, gR / 2) if gR < 99 else 0
        limpa(L); limpa(R)
        a0, b0, de, ate = trechos[e]
        idx = [max(0, min(n - 1, int(math.floor((a0 + (b0 - a0) * k / max(1, m - 1) - de) / ((ate - de) or 1) * (n - 1) + 0.5)))) for k in range(m)]
        return L[idx], R[idx]
    def rural(e):  # = rural() do jogo
        P = amostras[e]; r = [base(A[e]) in ESTRADA and not na_cidade(x, z) for x, z in P]; n = len(r); i = 0
        while i < n:
            j = i
            while j < n and r[j] == r[i]: j += 1
            if j - i < 10 and i > 0 and j < n:
                for k in range(i, j): r[k] = not r[k]
            i = j
        return r
    pecas = []
    feitas = set()
    for ni, (Lc, fora) in tocos.items():
        for f, p, tau in fora:
            if (f, p) in feitas or len(amostras[f]) < 2: continue
            feitas.add((f, p))
            a = A[f]; P = amostras[f]; n = len(P); h = a['w'] / 2
            ML, MR = canteiro(f); ru = rural(f); m = 2.5 if base(a) in ARTERIAL else 1.2
            T = [rumo(P, i) for i in range(n)]; Nn = [np.array([-t[1], t[0]]) for t in T]
            acc = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(P, axis=0).T))])
            idx = [i for i in range(n) if (acc[i] <= ate if p == 0 else acc[-1] - acc[i] <= ate)]
            lo, hi = min(idx), max(idx)
            for i in range(lo, min(hi, n - 2) + 1):
                j = i + 1
                Li, Ri, Lj, Rj = P[i] + Nn[i] * h, P[i] - Nn[i] * h, P[j] + Nn[j] * h, P[j] - Nn[j] * h
                quads = [[Li, Lj, Rj, Ri]]
                for sg, M, E0, E1 in ((1, ML, Li, Lj), (-1, MR, Ri, Rj)):
                    if M[i] > 0 and M[j] > 0: d0, d1 = M[i], M[j]
                    elif ru[i] and ru[j]: d0 = d1 = m
                    else: d0 = d1 = 2.5
                    quads.append([E0, E1, E1 + sg * Nn[j] * d1, E0 + sg * Nn[i] * d0])
                for q in quads:
                    g = Polygon([tuple(v) for v in q])
                    if not g.is_valid: g = g.buffer(0)
                    if g.area > 1e-4: pecas.append(g)
            # além da ponta cortada (rua em curva): o arredondamento do toco que passa do corte, na largura da rua antiga
            k = 0 if p == 0 else n - 1
            u = (P[1] - P[0]) if p == 0 else (P[-2] - P[-1]); u = u / (np.hypot(*u) or 1); c = P[k]
            nn = Nn[k]; eL = h + (ML[k] if ML[k] > 0 else (m if ru[k] else 2.5)); eR = h + (MR[k] if MR[k] > 0 else (m if ru[k] else 2.5))
            Lx = h + CALC + 0.5
            pecas.append(Polygon([tuple(c + nn * eL), tuple(c + nn * eL + u * Lx), tuple(c - nn * eR + u * Lx), tuple(c - nn * eR)]))
    return pecas


def gerar(rede, regiao, faixa=None, terra=False, canal=None):
    A, N = rede['arestas'], rede['nos']
    sel, tocos = selecionar(rede, regiao)
    ruas = {}
    for e in sel:
        a = A[e]
        S, acc = reamostrar(a['linha'])
        base = (a['tipo'] or '').replace('_link', '')
        ruas[e] = dict(a, S=S, acc=acc, T=rumos(S), base=base, arterial=base in ARTERIAL, ponte=bool(a['ponte']))
    # tocos: o começo da rua de fora, do meio do cruzamento até Lc (virado para sair do cruzamento)
    # além do corte reto a rua antiga continua: nada da malha entra onde ela desenha (pegada_antiga)
    alem = pegada_antiga(rede, tocos, set(sel))
    for ni, (Lc, fora) in tocos.items():
        for f, p, tau in fora:
            a = A[f]; L = list(a['linha']) if p == 0 else list(a['linha'])[::-1]
            linha = LineString(L)
            if Lc >= linha.length - 1: continue
            corte = shapely.ops.substring(linha, 0, Lc)
            S, acc = reamostrar(list(corte.coords))
            base = (a['tipo'] or '').replace('_link', '')
            r = dict(a, linha=list(corte.coords), S=S, acc=acc, T=rumos(S), base=base, arterial=base in ARTERIAL,
                     ponte=bool(a['ponte']), nos=[ni, -1], fim=[False, False], toco=(ni, Lc), sent=1 if p == 0 else -1)
            ruas[('t', f)] = r
            r['p_no'] = 0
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
    # (o toco também: ele aponta para fora do cruzamento, então o sentido de verdade da rua é o dele vezes 'sent')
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
                            ox, oz = o['T'][k]; sg = r.get('sent', 1) * o.get('sent', 1)
                            if sg * (ox * tx + oz * tz) > -0.7: continue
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
        r['geom'] = LineString(r['linha']); r['acc'] = r['acc'] * (r['geom'].length / (r['acc'][-1] or 1))
        cam = 1 if r['ponte'] else 0; S = r['S']; n = len(S); i = 0
        while i < n - 1:
            j = i
            while j < n - 1 and r['rural'][j + 1] == r['rural'][i]: j += 1
            j = min(n - 1, j + 1)
            # (a linha original entre as amostras i e j: as amostras de 3 m só criariam vértices à toa na rua reta)
            g = shapely.ops.substring(r['geom'], r['acc'][i], r['acc'][j]).buffer(larg(r, i) / 2, quad_segs=QS)
            faixas[cam].append(g)
            if not r['rural'][i]: faixas_cid[cam].append(g)
            i = j
    # arredondamento de cada cruzamento: fechamento só entre as ruas que chegam nele, perto do nó
    esquinas = {0: [], 1: []}; esquinas_cid = {0: [], 1: []}; cabeceiras = []
    nos_usados = set()
    for e, r in ruas.items():
        for p in (0, 1):
            if r['nos'][p] >= 0: nos_usados.add(r['nos'][p])
    nos_usados = sorted(nos_usados)
    zona = {}  # nó → (camada, raio) para o vértice saber que é do cruzamento
    for ni in nos_usados:
        n = N[ni]
        chegam = [(e, p) for e, p, tau in n['ruas'] if e in ruas] + [(('t', e), 0) for e, p, tau in n['ruas'] if ('t', e) in ruas and ruas[('t', e)]['toco'][0] == ni]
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
    ALEM = unary_union(alem) if alem else Polygon()
    def prec(g): return g.difference(ALEM) if not ALEM.is_empty else g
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
    # a faixa da prova (calçada dela inclusa, 7,4 m do eixo) também é vizinha: a ponta de quadra presa entre ela e a
    # malha vira buraco pequeno e é fechada (o jogo corta o que ficar debaixo da prova)
    # Na terra (--terra) não: entre a ida e a volta da estrada de terra a 12–15 m uma da outra sobrava uma tira estreita
    # de pasto que virava calçada solta (Rústica, 10K, 1,1 km)
    S0, G0 = preencher_vaos(A0, S0, G0, A1.union(S1).union(ALEM), None if terra else faixa)
    # canal a céu aberto no canteiro (canal.py): grama e calçada param na beira dele
    if canal is not None: S0, G0 = S0.difference(canal), G0.difference(canal)
    superf = {('chao', 'asfalto'): prec(A0), ('chao', 'calcada'): prec(S0), ('chao', 'grama'): prec(G0),
              ('ponte', 'asfalto'): prec(A1), ('ponte', 'calcada'): prec(S1)}
    return ruas, zona, superf, tocos, ALEM


VAO_MAX = 40.0
VAO_FINO_MAX = 400.0
FECHA = 2.0


def preencher_vaos(A, S, G, vizinho=Polygon(), faixa=None):
    U = unary_union([A, S, G, vizinho] + ([faixa] if faixa is not None else []))
    vaos = U.buffer(FECHA, quad_segs=QS).buffer(-FECHA, quad_segs=QS).difference(U)
    buracos = [Polygon(h) for pol in getattr(U, 'geoms', [U]) if pol.geom_type == 'Polygon' for h in pol.interiors]
    # vão que o fechamento de 2 m acha tem no máximo 4 m de largura (canteiro fino de avenida dupla, beco entre duas
    # calçadas): fecha mesmo comprido; buraco cercado só se for pequeno (o maior é quadra ou ilha de verdade)
    finos = [v for v in getattr(vaos, 'geoms', [vaos]) if v.geom_type == 'Polygon' and v.area < VAO_FINO_MAX]
    cand = unary_union(finos + [b for b in buracos if b.area < VAO_MAX])
    novaS, novaG = [], []
    # a união e a área saíam de novo a cada vão (São Paulo: mais de 4 min); as peças são disjuntas, então basta somar as que tocam
    def area_perto(g):
        pcs = [q for q in getattr(g, 'geoms', [g]) if q.geom_type == 'Polygon' and not q.is_empty]; arv = shapely.STRtree(pcs)
        def f(b): return sum(b.intersection(pcs[i]).area for i in arv.query(b))
        return f
    areaG, areaS = area_perto(G.union(vizinho)), area_perto(S)
    for v in getattr(cand, 'geoms', [cand]):
        if v.is_empty or v.geom_type != 'Polygon' or v.area >= VAO_FINO_MAX or v.area < 1e-6: continue
        if v.area >= VAO_MAX and v.buffer(-FECHA).area > 0.02 * v.area: continue  # grande e largo: não é vão fino
        borda = v.buffer(0.05)
        (novaG if areaG(borda) > areaS(borda) else novaS).append(v)
    if faixa is not None: novaS, novaG = [v.difference(faixa) for v in novaS], [v.difference(faixa) for v in novaG]
    if novaS: S = unary_union([S] + novaS).difference(A).difference(vizinho)
    if novaG: G = unary_union([G] + novaG).difference(A).difference(S).difference(vizinho)
    return S, G


def so_poligonos(g):
    """um recorte pode deixar linhas soltas junto dos polígonos (coleção mista): nela o contains() responde sempre falso e a
    partição jogava fora a superfície inteira, sem avisar (Ribeirão: 3 linhas de 3 m levaram 161 mil m² de calçada)"""
    if g.is_empty or g.geom_type in ('Polygon', 'MultiPolygon'): return g
    return unary_union([p for p in g.geoms if p.geom_type in ('Polygon', 'MultiPolygon')])


def particao(superf):
    """faces do plano, já cortadas umas pelas outras: a borda entre duas superfícies vizinhas é a mesma linha nas duas
    (os mesmos vértices), senão a emenda entre a malha do asfalto e a da calçada abre fresta de 1 mm"""
    linhas = unary_union([g.boundary for g in superf.values() if not g.is_empty])
    faces = shapely.polygonize(list(getattr(linhas, 'geoms', [linhas])))
    out = {k: [] for k in superf}; soltas = []
    for g in superf.values(): shapely.prepare(g)
    for f in getattr(faces, 'geoms', [faces]):
        if f.is_empty or f.area < 1e-9: continue
        q = f.representative_point()
        for k, g in superf.items():
            if g.contains(q): out[k].append(f); break
        else: soltas.append(f)
    gordas = {k: g.buffer(1e-6) for k, g in superf.items()} if soltas else {}
    # lasca de arredondamento entre duas superfícies (mais fina que 5 cm): fica com a vizinha de borda mais comprida
    for f in soltas:
        if f.area > 0.05 * f.length / 2 or f.area > 1.0: continue  # vão de verdade: fica vazio
        viz = max(superf, key=lambda k: f.boundary.intersection(gordas[k]).length)
        out[viz].append(f)
    return out


CEL_LONGE = 8.0   # longe da prova os triângulos podem ser maiores (o relevo das ruas é alisado em ~15 m)
PERTO_PROVA = 30.0  # até aqui do eixo, células de CEL m: o corte na faixa da prova é feito por vértice no jogo


def triangular(geom, limites, eixo=None):
    """recorta a superfície numa grade de CEL m e triangula cada pedaço; devolve (vértices únicos, triângulos).
    Em dois níveis (quadras de 64 m, depois células de CEL m): recortar uma superfície do tamanho de um bairro direto
    em milhares de células custaria cada recorte o bairro inteiro"""
    X0, Z0, X1, Z1 = limites
    faces = geom if isinstance(geom, list) else [geom]
    faces = [f for f in faces if not f.is_empty]
    if not faces: return np.zeros((0, 2)), np.zeros((0, 3), int)
    Q = 64.0
    tree = shapely.STRtree(faces)
    zona_fina = eixo.buffer(PERTO_PROVA + CEL_LONGE) if eixo is not None else None
    if zona_fina is not None: shapely.prepare(zona_fina)
    pedacos = []
    for qx in np.arange(math.floor(X0 / Q) * Q, X1, Q):
        for qz in np.arange(math.floor(Z0 / Q) * Q, Z1, Q):
            idx = tree.query(box(qx, qz, qx + Q, qz + Q))
            if not len(idx): continue
            parte = [shapely.clip_by_rect(faces[i], qx, qz, qx + Q, qz + Q) for i in idx]
            parte = [g for g in parte if not g.is_empty]
            if not parte: continue
            for cx in np.arange(qx, qx + Q, CEL_LONGE):
                for cz in np.arange(qz, qz + Q, CEL_LONGE):
                    fina = zona_fina is None or zona_fina.intersects(box(cx, cz, cx + CEL_LONGE, cz + CEL_LONGE))
                    passo = CEL if fina else CEL_LONGE
                    for sx in np.arange(cx, cx + CEL_LONGE, passo):
                        for sz in np.arange(cz, cz + CEL_LONGE, passo):
                            for g in parte:
                                c = shapely.clip_by_rect(g, sx, sz, sx + passo, sz + passo)
                                if not c.is_empty: pedacos.append(c)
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


def paredes(V, T, outras, eu, alem):
    """bordas soltas da malha (usadas por um triângulo só) e o que tem do outro lado: guia (asfalto do outro lado),
    nada (outra superfície que encosta, ou a rua antiga que continua além do corte reto do toco) ou saia (vão)"""
    cont = {}
    for it, t in enumerate(T):
        for k in range(3):
            a, b = t[k], t[(k + 1) % 3]
            key = (min(a, b), max(a, b))
            cont.setdefault(key, []).append((a, b, it * 3 + k))
    lista = []; mx = []; mz = []
    for key, l in cont.items():
        if len(l) != 1: continue
        a, b, c = l[0]
        (ax, az), (bx, bz) = V[a], V[b]
        dx, dz = bx - ax, bz - az; l2 = math.hypot(dx, dz) or 1
        nx, nz = dz / l2, -dx / l2  # triângulos anti-horários (x, z): a normal à direita de a→b aponta para fora
        lista.append(c); mx.append((ax + bx) / 2 + nx * 0.05); mz.append((az + bz) / 2 + nz * 0.05)
    mx, mz = np.asarray(mx), np.asarray(mz)
    tipo = np.full(len(lista), 'saia', object)
    asf = outras.get('asfalto'); viz = [g for k, g in outras.items() if k != 'asfalto' and k != eu] + [alem]
    for g in [asf] + viz:
        if g is not None and not g.is_empty: shapely.prepare(g)
    if eu != 'asfalto' and asf is not None and not asf.is_empty:
        tipo[shapely.contains_xy(asf, mx, mz)] = 'guia'
    for g in viz + ([asf] if eu == 'asfalto' else []):
        if g is not None and not g.is_empty:
            tipo[(tipo == 'saia') & shapely.contains_xy(g, mx, mz)] = ''
    if eu == 'asfalto':
        tipo[tipo == 'guia'] = ''
    return [(c, t) for c, t in zip(lista, tipo) if t]  # c = 3 × triângulo + lado (do vértice k ao k + 1)


def referencias(V, cam, ruas, zona, nos):
    """a que pertence cada vértice: a um cruzamento (nó) ou a uma rua (índice e distância ao longo dela). O toco da
    rua de fora pertence ao cruzamento (fica na altura dele, como a ponta da rua antiga que continua dali)"""
    eh_ponte = cam == 'ponte'
    chaves = [e for e, r in ruas.items() if r['ponte'] == eh_ponte]
    if not len(V): return [], []
    pts = shapely.points(np.asarray(V))
    ref = np.zeros(len(V), int); s = np.zeros(len(V))
    if chaves:
        linhas = [LineString(ruas[e]['linha']) for e in chaves]
        tree = shapely.STRtree(linhas)
        iv, il = tree.query_nearest(pts, all_matches=False)
        mais = np.zeros(len(V), int); mais[iv] = il
        for k, e in enumerate(chaves):
            m = mais == k
            if not m.any(): continue
            if isinstance(e, tuple): ref[m] = -1 - ruas[e]['toco'][0]; s[m] = 0
            else: ref[m] = e; s[m] = shapely.line_locate_point(linhas[k], pts[m])
    zs = [(ni, R) for (ni, c), R in zona.items() if c == int(eh_ponte)]
    if zs:
        disc = [Point(nos[ni]['x'], nos[ni]['z']).buffer(R, quad_segs=QS) for ni, R in zs]
        tz = shapely.STRtree(disc)
        iv, iz = tz.query(pts, predicate='intersects')
        melhor = {}
        for v, z in zip(iv, iz):
            ni = zs[z][0]; d = math.hypot(V[v][0] - nos[ni]['x'], V[v][1] - nos[ni]['z'])
            if v not in melhor or d < melhor[v][0]: melhor[v] = (d, ni)
        for v, (d, ni) in melhor.items(): ref[v] = -1 - ni; s[v] = 0
    return ref.tolist(), s.tolist()


def marca(t):
    """índices dos triângulos pela marca d'água: cada índice vira (próximo vértice novo − índice); vértice novo é 0 e
    vértice recém-usado dá número pequeno (os vértices são numerados na ordem em que os triângulos os usam)"""
    out = []; hw = 0
    for i in t:
        out.append(hw - i)
        if i == hw: hw += 1
    return out


def renumerar(V, T, ref, s):
    """numera os vértices na ordem em que os triângulos os usam (para a marca d'água dar números pequenos)"""
    ordem = {}
    for t in T:
        for i in t:
            if i not in ordem: ordem[i] = len(ordem)
    for i in range(len(V)):
        if i not in ordem: ordem[i] = len(ordem)
    inv = np.empty(len(V), int)
    for i, j in ordem.items(): inv[j] = i
    return V[inv], np.vectorize(ordem.get)(T) if len(T) else T, [ref[i] for i in inv], [s[i] for i in inv], ordem


def delta(l):
    """lista de inteiros como diferenças (o arquivo fica bem menor: vizinhos têm números parecidos)"""
    out = []; ant = 0
    for v in l: out.append(v - ant); ant = v
    return out


def lado(p, i, s):
    """beira do canal no ponto i (p = [[x, z, meia largura], ...]), do lado s"""
    a, b = p[max(0, i - 1)], p[min(len(p) - 1, i + 1)]; l = math.hypot(b[0] - a[0], b[1] - a[1]) or 1
    return (p[i][0] - (b[1] - a[1]) / l * p[i][2] * s, p[i][1] + (b[0] - a[0]) / l * p[i][2] * s)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('percurso'); ap.add_argument('--saida', required=True)
    ap.add_argument('--caixa', help='X0,Z0,X1,Z1: ruas que encostam nesta caixa (coordenadas dos dados)')
    ap.add_argument('--eixo', help='eixo da prova (scripts/urbano/eixo-prova.mjs): ruas a até --raio m dele')
    ap.add_argument('--raio', type=float, default=250.0)
    ap.add_argument('--terra', action='store_true', help='prova na estrada de terra: a faixa da prova não fecha vãos com calçada')
    o = ap.parse_args()
    if o.eixo:
        e = json.load(open(o.eixo)); eixo = LineString(e['eixo']); regiao = eixo.buffer(o.raio)
        origem = {'eixo': os.path.basename(o.eixo), 'distancia': e.get('distancia'), 'raio': o.raio}
    else:
        eixo = None; regiao = box(*[float(v) for v in o.caixa.split(',')]); origem = {'caixa': [float(v) for v in o.caixa.split(',')]}
    aqui = os.path.dirname(os.path.abspath(__file__))
    rede = json.loads(subprocess.run(['node', os.path.join(aqui, 'rede-dados.mjs'), o.percurso], check=True, capture_output=True).stdout)
    pedacos = json.load(open(o.percurso)).get('canal') or []
    canal = unary_union([Polygon([lado(p, i, s) for s in (1, -1) for i in (range(len(p)) if s > 0 else range(len(p) - 1, -1, -1))]).buffer(0) for p in pedacos]) if pedacos else None
    ruas, zona, superf, tocos, alem = gerar(rede, regiao, eixo.buffer(7.4) if eixo is not None else None, o.terra, canal)
    superf = {k: so_poligonos(g) for k, g in superf.items()}
    usadas = sorted(e for e in ruas if not isinstance(e, tuple)); novo = {e: i for i, e in enumerate(usadas)}
    nos_usados = sorted({n for e in usadas for n in ruas[e]['nos'] if n >= 0}); novoNo = {n: i for i, n in enumerate(nos_usados)}
    tudo = unary_union([g for g in superf.values() if not g.is_empty])
    limites = [round(v, 2) for v in tudo.bounds]
    saida = {
        'versao': 4, 'escala': 1000, 'caixa': limites, 'origem': origem, 'grade': CEL, 'calcada': CALC, 'raio': RAIO,
        'ruas': [{'w': ruas[e]['w'], 'tipo': ruas[e]['tipo'], 'ponte': ruas[e]['ponte'], 'mao': bool(ruas[e]['mao']),
                  'linha': [[round(x, 2), round(z, 2)] for x, z in ruas[e]['linha']],
                  'nos': [novoNo.get(n, -1) if n >= 0 else -1 for n in ruas[e]['nos']]} for e in usadas],
        # R: raio da área do cruzamento (os vértices dentro dela ficam na altura dele; a rua chega nessa altura ali).
        # corte: cruzamento da borda; a rua de fora (a antiga do jogo) começa a esta distância do meio dele
        'nos': [dict({'x': rede['nos'][n]['x'], 'z': rede['nos'][n]['z'], 'R': round(max([zona.get((n, c), 0) for c in (0, 1)]), 2),
                      'ruas': [[novo[e], p] for e, p, t in rede['nos'][n]['ruas'] if e in novo]},
                     **({'corte': round(tocos[n][0], 3)} if n in tocos else {})) for n in nos_usados],
        'camadas': {},
    }
    resumo = {}
    for cam in ('chao', 'ponte'):
        outras = {cl: g for (c, cl), g in superf.items() if c == cam}
        faces = particao(outras)
        # rua no nível do chão que passa por cima do canal está na camada 'ponte': para a grama e a calçada que encostam nela vale como asfalto
        # vizinho (guia clara); sem isso a borda virava saia, uma tira preta de 20 cm ao lado da rua
        borda = {cl: unary_union([g, superf[('ponte', cl)]]) if ('ponte', cl) in superf else g for cl, g in outras.items()} if canal is not None and cam == 'chao' else outras
        for cl in ('asfalto', 'calcada', 'grama'):
            g = superf.get((cam, cl))
            if g is None or g.is_empty: continue
            V, T = triangular(faces[cl], limites, eixo)
            # trava: a soma dos triângulos tem de bater com a superfície; faltando pedaço, para com erro em vez de publicar buraco
            at = float(np.abs((V[T[:, 1], 0] - V[T[:, 0], 0]) * (V[T[:, 2], 1] - V[T[:, 0], 1]) - (V[T[:, 1], 1] - V[T[:, 0], 1]) * (V[T[:, 2], 0] - V[T[:, 0], 0])).sum() / 2) if len(T) else 0.0
            if abs(at - g.area) > max(5.0, 0.02 * g.area): sys.exit(f'ERRO: {cam}/{cl} tem {g.area:.0f} m² e os triângulos somam {at:.0f} m²; malha não gravada')
            if not len(T): continue
            W = paredes(V, T, borda, cl, alem)
            ref, s = referencias(V, cam, ruas, zona, rede['nos'])
            ref = [novo[r] if r >= 0 else -1 - novoNo[-1 - r] for r in ref]
            V, T, ref, s, ordem = renumerar(V, T, ref, s)
            vx = [int(round(x * 1000)) for x, z in V]; vz = [int(round(z * 1000)) for x, z in V]
            saida['camadas'].setdefault(cam, {})[cl] = {
                'x': delta(vx), 'z': delta(vz), 'r': delta(ref), 's': delta([int(round(v * 10)) for v in s]),
                't': marca([int(i) for t in T for i in t]), 'p': delta(sorted(2 * int(c) + (t == 'guia') for c, t in W))}
            resumo[f'{cam}/{cl}'] = {'m2': round(g.area), 'vertices': len(V), 'triangulos': len(T), 'paredes': len(W)}
    json.dump(saida, open(o.saida, 'w'), separators=(',', ':'))
    print(json.dumps({'ruas': len(usadas), 'nos': len(nos_usados), 'bordas': len(tocos), **resumo, 'bytes': os.path.getsize(o.saida)}, ensure_ascii=False))


if __name__ == '__main__':
    main()
