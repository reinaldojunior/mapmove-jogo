# Onde a calçada da prova cai em cima do asfalto de uma rua de verdade (avenida larga, cruzamento, alça): ali ela não é desenhada e vira rua.
# A prova corre dentro da cidade; quem manda na largura é o mapa. Uso: python3 scripts/meia-sp/ruas.py  → src/meiaSPRuas.json
#   { '21K': { total, d: [[s0, s1], ...], e: [...] } }   d/e: lado direito e esquerdo de quem corre, em metros da prova
import json, math
from shapely.geometry import LineString, Point
from shapely import STRtree, prepare
from shapely.ops import unary_union
U = json.load(open('public/urbano/meia-de-sao-paulo/percurso.json')); T = json.load(open('src/meiaSPTabuleiros.json')); saida = {}
R = [LineString(r[1]).buffer(r[0] / 2 + 0.2, cap_style=2, join_style=1) for r in U['ruas'] if len(r[1]) > 1]; arv = STRtree(R)
for k in ('15K', '21K'):
    E = json.load(open(f'scripts/urbano/eixos/meiasp-{k.lower()}.json')); L = LineString(E['eixo']); esc = E['total'] / L.length; lados = {}
    alto = [(t['s0'] * E['total'] / T[k]['total'], t['s1'] * E['total'] / T[k]['total']) for t in T[k]['trechos'] if not t.get('vale') and 'Brigadeiro' not in t['nome']]
    for nome, lado in (('d', 1), ('e', -1)):
        ok = []; n = int(L.length // 2)
        for i in range(n):
            s = i * 2; a, b = L.interpolate(max(0, s - 2)), L.interpolate(min(L.length, s + 2)); c = L.interpolate(s); dx, dz = b.x - a.x, b.y - a.y; q = math.hypot(dx, dz) or 1; rx, rz = -dz / q * lado, dx / q * lado
            naRua = lambda d: any(R[j].covers(p) for p in [Point(c.x + rx * d, c.y + rz * d)] for j in arv.query(p))
            ok.append(any(x + 8 < s * esc < y - 8 for x, y in alto) or sum(naRua(d) for d in (4.6, 5.7)) == 2)
        v = []; i = 0  # trechos; vão menor que 30 m entre dois fecha, trecho menor que 5 m sai
        while i < n:
            if not ok[i]: i += 1; continue
            j = i
            while j < n and ok[j]: j += 1
            if v and i * 2 - v[-1][1] < 30: v[-1][1] = j * 2
            else: v.append([i * 2, j * 2])
            i = j
        lados[nome] = [[round(a * esc, 1), round(b * esc, 1)] for a, b in v if b - a >= 5]
    saida[k] = {'total': E['total'], **lados}; print(k, {q: (len(lados[q]), round(sum(b - a for a, b in lados[q]))) for q in 'de'})
json.dump(saida, open('src/meiaSPRuas.json', 'w'), separators=(',', ':'))
