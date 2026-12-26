# Meia de São Paulo, depois de scripts/urbano/percurso.py:
#  1) viadutos Rio Branco e Pacaembu: a outra mão da avenida também sobe. Tira do chão o trecho dela ao lado do tabuleiro da prova e grava o eixo
#     em src/meiaSPMaos.json ({ nome, larg, p: [[x, z, metro da prova], ...] }, nas coordenadas da camada urbana); src/meiaSP.js desenha
#  2) tira o "lago" em volta do Obelisco (no mapa é o fosso gramado)
import json, math
from shapely.geometry import LineString, Point
A = 'public/urbano/meia-de-sao-paulo/percurso.json'; U = json.load(open(A)); T = json.load(open('src/meiaSPTabuleiros.json'))['21K']; E = json.load(open('scripts/urbano/eixos/meiasp-21k.json')); L = LineString(E['eixo']); k = L.length / T['total']; saida = []
U['aguas'] = [a for a in U['aguas'] if not (math.hypot(sum(p[0] for p in a) / len(a) + 475, sum(p[1] for p in a) / len(a) - 3408) < 30)]
for t in T['trechos']:
    if not any(n in t['nome'] for n in ('Rio Branco', 'Pacaembu')): continue
    a, b = t['s0'] * k, t['s1'] * k; V = [LineString(r[1]) for r in U['ruas'] if r[2] == 'primary' and len(r[1]) > 1]; pts = []
    for i in range(int((b - a) // 6) + 1):
        s = a + i * 6; c, q = L.interpolate(s), L.interpolate(s + 2); dx, dz = q.x - c.x, q.y - c.y; h = math.hypot(dx, dz) or 1; m = None
        for lado in (1, -1):
            for g in V:
                x = g.intersection(LineString([(c.x - dz / h * 8.5 * lado, c.y + dx / h * 8.5 * lado), (c.x - dz / h * 24 * lado, c.y + dx / h * 24 * lado)]))
                if x.is_empty: continue
                p = x if x.geom_type == 'Point' else x.geoms[0]; d = p.distance(c)
                if m is None or d < m[0]: m = (d, p, lado)
        if m: pts.append([round(m[1].x, 2), round(m[1].y, 2), round(s / k, 1), m[2]])
    lado = 1 if sum(p[3] for p in pts) > 0 else -1; pts = [p[:3] for p in pts if p[3] == lado]; print(t['nome'], len(pts), 'pontos, lado', lado)
    saida.append({'nome': t['nome'], 'larg': 11, 'lado': lado, 'p': pts}); fx = LineString([p[:2] for p in pts]).buffer(4, cap_style=2); novas = []
    for r in U['ruas']:
        g = LineString(r[1]) if len(r[1]) > 1 else None
        if r[2] != 'primary' or g is None or g.intersection(fx).length < 20: novas.append(r); continue
        d = g.difference(fx)
        for q in (d.geoms if hasattr(d, 'geoms') else [d]):
            if q.length > 6: novas.append([r[0], [[round(x, 2), round(z, 2)] for x, z in q.coords], *r[2:]])
    U['ruas'] = novas
json.dump(saida, open('src/meiaSPMaos.json', 'w'), ensure_ascii=False, separators=(',', ':')); json.dump(U, open(A, 'w'), ensure_ascii=False, separators=(',', ':'))
