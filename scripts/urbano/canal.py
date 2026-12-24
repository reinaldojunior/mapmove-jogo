#!/usr/bin/env python3
"""Córrego canalizado no canteiro da avenida da prova (Ribeirão Preto: Retiro Saudoso entre a ida e a volta).

O mapa (OpenStreetMap) dá a linha do córrego; largura e fundo não estão nele: aqui são estimativa de desenho, limitada
pelo espaço que sobra entre as calçadas da prova. O canal vira pedaços a céu aberto, com a meia largura em cada ponto; onde
passa a prova, uma rua ou a calçada delas ele entra em galeria (o pedaço acaba numa boca de concreto), então nenhuma rua
fica no ar.

uso: python3 scripts/urbano/canal.py public/urbano/<slug>/percurso.json scripts/urbano/eixos/<cidade>.json [--perto 45]
Grava `canal` no próprio percurso.json (e tira a linha de `corregos`). Rodar depois do eixo e antes da malha.py, que
recorta o canteiro e a calçada em volta do canal.
"""
import argparse, json, math
import numpy as np
from shapely.geometry import LineString, Point
from shapely.ops import unary_union, linemerge

PASSO = 2.0
BEIRA = 7.4       # fim da calçada da prova
FOLGA = 1.0       # entre a calçada e a beira do canal
MEIA_MIN, MEIA_MAX = 1.3, 4.5
MIN_COMP = 12.0   # pedaço menor que isso fica em galeria


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('percurso'); ap.add_argument('eixo'); ap.add_argument('--perto', type=float, default=45.0)
    o = ap.parse_args()
    D = json.load(open(o.percurso)); eixo = LineString([p[:2] for p in json.load(open(o.eixo))['eixo']])
    todos = D.get('corregosDoMapa') or D.get('corregos', []); restos = []
    # o córrego comprido ao longo da prova vira canal; o que sai de perto dela (e o afluente curto) continua como estava
    dentro, fora, partes = [], [], []
    for w, p in todos:
        L = LineString(p); I = L.intersection(eixo.buffer(o.perto))
        if I.length < 200: fora.append([w, p]); continue
        dentro.append([w, p]); partes += list(getattr(I, 'geoms', [I]))
        F = L.difference(eixo.buffer(o.perto))
        fora_dele = [[w, [[round(x, 2), round(z, 2)] for x, z in g.coords]] for g in getattr(F, 'geoms', [F]) if g.length > 5]
        restos.extend(fora_dele)
    if not dentro: raise SystemExit('nenhum córrego ao longo da prova')
    U = linemerge(partes) if len(partes) > 1 else partes[0]
    linhas = list(getattr(U, 'geoms', [U]))
    # rua (com a calçada dela) por cima: galeria
    ruas = unary_union([LineString(r[1]).buffer(r[0] / 2 + 2.5 + 0.6, cap_style='flat') for r in D['ruas']
                        if LineString(r[1]).distance(eixo) < 80])
    pedacos, galeria = [], 0.0
    for L in linhas:
        n = max(1, round(L.length / PASSO)); P = [L.interpolate(k * L.length / n) for k in range(n + 1)]
        P = [np.array([p.x, p.y]) for p in P]
        # a linha do mapa tem quinas de 1 a 2 m: alisa em ~10 m e, onde encosta demais na prova, afasta até 2 m
        for _ in range(3): P = [P[0]] + [(P[i - 1] + 2 * P[i] + P[i + 1]) / 4 for i in range(1, len(P) - 1)] + [P[-1]]
        meta = BEIRA + FOLGA + MEIA_MIN + 0.8; desl = [np.zeros(2) for _ in P]
        for i, p in enumerate(P):
            q = eixo.interpolate(eixo.project(Point(p))); v = p - np.array([q.x, q.y]); d = np.hypot(*v)
            if 7 < d < meta: desl[i] = v / d * min(2.0, meta - d)
        for _ in range(4): desl = [desl[0]] + [(desl[i - 1] + 2 * desl[i] + desl[i + 1]) / 4 for i in range(1, len(P) - 1)] + [desl[-1]]
        P = [p + v for p, v in zip(P, desl)]
        d = [eixo.distance(Point(p)) for p in P]
        meia = [min(MEIA_MAX, x - BEIRA - FOLGA) for x in d]
        aberto = [m >= MEIA_MIN and ruas.distance(Point(p)) > 0 for m, p in zip(meia, P)]
        # meia largura: a menor em volta (10 m), alisada, para a parede não fazer dente
        m2 = [min(meia[max(0, i - 5):i + 6]) if aberto[i] else 0 for i in range(len(P))]
        i = 0
        while i < len(P):
            if not aberto[i]: i += 1; galeria += PASSO; continue
            j = i
            while j + 1 < len(P) and aberto[j + 1]: j += 1
            if (j - i) * PASSO >= MIN_COMP:
                m = [max(MEIA_MIN, min(meia[max(i, k - 5):min(j, k + 5) + 1])) for k in range(i, j + 1)]
                for _ in range(6): m = [m[0]] + [min(meia[i + k], (m[k - 1] + 2 * m[k] + m[k + 1]) / 4) for k in range(1, len(m) - 1)] + [m[-1]]
                pedacos.append([[round(float(P[k][0]), 2), round(float(P[k][1]), 2), round(m[k - i], 2)] for k in range(i, j + 1)])
            else: galeria += (j - i) * PASSO
            i = j + 1
    D['canal'] = pedacos; D['corregos'] = fora + restos; D['corregosDoMapa'] = todos
    json.dump(D, open(o.percurso, 'w'), ensure_ascii=False, separators=(',', ':'))
    comp = [round((len(p) - 1) * PASSO) for p in pedacos]; ms = [q[2] for p in pedacos for q in p]
    print(len(pedacos), 'pedaços a céu aberto', comp, 'm; total', sum(comp), 'm; galeria', round(galeria), 'm')
    print('meia largura: mín', min(ms), 'mediana', float(np.median(ms)), 'máx', max(ms))
    print('menor distância da beira do canal ao eixo da prova:', round(min(eixo.distance(Point(q[:2])) - q[2] for p in pedacos for q in p), 2), 'm')


if __name__ == '__main__': main()
