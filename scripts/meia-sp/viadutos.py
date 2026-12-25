# Meia de São Paulo, depois de maos.py (uma vez só, sobre o percurso.json recém-gerado): os viadutos por cima da prova.
#  1) o mapa corta a ponte no meio (Pedroso e Condessa só subiam sobre a mão da prova) e termina outras a 6 m da pista (Tutóia): cada ponta é
#     alongada pela rua que continua até ALCANCE metros da prova, por cima da outra mão da avenida, e desce em rampa. O trecho sai das ruas do chão
#  2) os dois viadutos ao lado da prova (2,2 e 7,9 km) também sobem: vão para src/meiaSPMaos.json com `alto`
import json, math
from shapely.geometry import LineString, Point
A = 'public/urbano/meia-de-sao-paulo/percurso.json'; M = 'src/meiaSPMaos.json'; U = json.load(open(A)); mm = [v for v in json.load(open(M)) if not v.get('alto')]
L = LineString(json.load(open('scripts/urbano/eixos/meiasp-21k.json'))['eixo']); ALCANCE = 50; ang = lambda a, b: math.atan2(b[1] - a[1], b[0] - a[0]); dif = lambda a, b: abs((a - b + math.pi) % (2 * math.pi) - math.pi)
def anda(P, meta):  # P termina na ponta; segue pela rua mais reta, tirando-a do chão
    P = [list(p) for p in P]; falta = meta; usada = 0
    while falta > 1:
        h = ang(P[-2] if len(P) > 1 and math.dist(P[-2], P[-1]) > 1 else P[-3], P[-1]); c = []
        for r in U['ruas']:
            for vira in (0, 1):
                q = r[1][::-1] if vira else r[1]
                if len(q) > 1 and math.dist(q[0], P[-1]) < 1.2: c.append((dif(h, ang(q[0], q[1])), vira, r))
        if not c or min(c, key=lambda x: x[0])[0] > 0.7: break
        _, vira, r = min(c, key=lambda x: x[0]); q = LineString(r[1][::-1] if vira else r[1]); n = min(falta, q.length)
        P += [list(q.interpolate(t).coords[0]) for t in [k * n / max(1, math.ceil(n / 4)) for k in range(1, max(1, math.ceil(n / 4)) + 1)]]; falta -= n; usada += n
        if q.length - n < 4: U['ruas'].remove(r)
        else:
            resto = [list(q.interpolate(n).coords[0])] + [list(p) for p in q.coords if q.project(Point(p)) > n + 0.01]; r[1] = [[round(x, 2), round(z, 2)] for x, z in (resto[::-1] if vira else resto)]
    return P, usada
def reto(P, meta, larg):  # duas mãos: segue reto e tira do chão as ruas paralelas que ficam embaixo do tabuleiro
    k = next(i for i in range(len(P) - 2, -1, -1) if math.dist(P[i], P[-1]) > 6); h = ang(P[k], P[-1]); e = P[-1]; f = [e[0] + math.cos(h) * meta, e[1] + math.sin(h) * meta]; caixa = LineString([e, f]).buffer(larg / 2, cap_style=2); novas = []
    for r in U['ruas']:
        g = LineString(r[1]) if len(r[1]) > 1 else None; i = g.intersection(caixa) if g else None
        if not g or i.length < 5 or i.geom_type != 'LineString' or min(dif(h, ang(i.coords[0], i.coords[-1])), dif(h, ang(i.coords[-1], i.coords[0]))) > 0.45: novas.append(r); continue
        d = g.difference(caixa)
        for q in getattr(d, 'geoms', [d]):
            if q.length > 4: novas.append([r[0], [[round(x, 2), round(z, 2)] for x, z in q.coords], *r[2:]])
    U['ruas'][:] = novas; return [list(p) for p in P] + [[e[0] + math.cos(h) * t, e[1] + math.sin(h) * t] for t in range(4, int(meta) + 1, 4)], meta
for v in U['viadutos']:
    txt = []
    for vez in (0, 1):
        P = v['p'][::-1]; e = P[-1]; ponte = any(r[3] and min(math.dist(r[1][0], e), math.dist(r[1][-1], e)) < (7 if v['larg'] > 14 else 1.2) for r in U['ruas']); meta = (74 if ponte else ALCANCE) - L.distance(Point(e))
        if meta > 4: P, n = (reto(P, meta, v['larg']) if v['larg'] > 14 else anda(P, meta)); txt.append(f'+{n:.0f} de {meta:.0f}')
        v['p'] = [[round(x, 2), round(z, 2)] for x, z in P]
    print(v['nome'], v['larg'], txt)
for r in [r for r in U['ruas'] if r[3] and r[2] == 'primary' and len(r[1]) > 1 and 120 < LineString(r[1]).length < 145 and 40 < LineString(r[1]).distance(L) < 130]:
    if not any(not q[3] and q[2] == 'trunk' and len(q[1]) > 1 and LineString(q[1]).crosses(LineString(r[1])) for q in U['ruas']): continue
    g = LineString(r[1]); n = round(g.length / 6); mm.append({'nome': 'viaduto ao lado', 'larg': r[0] + 2, 'alto': 6.6, 'p': [[round(c, 2) for c in g.interpolate(i / n, normalized=True).coords[0]] for i in range(n + 1)]}); U['ruas'].remove(r); print('ao lado', round(g.length), round(g.distance(L)))
json.dump(mm, open(M, 'w'), ensure_ascii=False, separators=(',', ':')); json.dump(U, open(A, 'w'), ensure_ascii=False, separators=(',', ':'))
