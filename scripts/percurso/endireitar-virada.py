"""Corrida da Virada: tira as 14 dobras falsas que o ajuste automático do GPS às ruas criou (pulo de uma pista da avenida para a
outra, corte por calçada ou faixa de pedestre, dobra a mais em praça e esquina). Conferidas com o mapa oficial da prova, o GPX de
2025 e as ruas do OpenStreetMap; autorizado em 23/12/2026. As viradas grandes não mudam. Documento: docs/percursos/virada/CURVAS.md

  python3 scripts/percurso/endireitar-virada.py            só mostra o que muda
  python3 scripts/percurso/endireitar-virada.py gravar     grava public/percursos e public/locais

Cada trecho é uma linha (lat, lng): a primeira e a última pontas ficam em cima do percurso, e tudo entre elas é trocado pela linha,
com um ponto a cada 12 m. A altitude das pontas e do meio é a do percurso antigo no mesmo avanço (a altimetria não é recalculada).
Rodar de novo sobre o percurso já corrigido não muda nada de lugar.
"""
import bisect, json, math, sys

SLUG = 'corrida-da-virada-sp'
NOTA = '; 14 dobras falsas do ajuste às ruas endireitadas (scripts/percurso/endireitar-virada.py)'
TRECHOS = [
    ('Praça Charles Miller', [(-23.543883, -46.665825), (-23.543487, -46.665635), (-23.542926, -46.665292)]),
    ('Av. Rio Branco', [(-23.529251, -46.647865), (-23.530944, -46.646573)]),
    ('Av. São João', [(-23.541513, -46.641733), (-23.540817, -46.642455)]),
    ('Duque de Caxias / Rego Freitas', [(-23.541243, -46.646607), (-23.541987, -46.646524)]),
    ('Marquês de Itu x Bento Freitas', [(-23.543810, -46.645832), (-23.543818, -46.645521), (-23.543506, -46.645510)]),
    ('Praça da República', [(-23.543895, -46.644437), (-23.543957, -46.644429), (-23.544042, -46.644416), (-23.544155, -46.644374), (-23.544349, -46.644214), (-23.544665, -46.643869), (-23.544815, -46.643705), (-23.544851, -46.643667), (-23.544869, -46.643646), (-23.544942, -46.643566), (-23.544894, -46.643491), (-23.544888, -46.643482), (-23.544845, -46.643416), (-23.544698, -46.643208), (-23.544589, -46.643075), (-23.544549, -46.643026)]),
    ('Praça da República / Ipiranga', [(-23.544102, -46.642474), (-23.542530, -46.640647)]),
    ('Largo do Paissandú', [(-23.542930, -46.638705), (-23.542568, -46.638137)]),
    ('Xavier de Toledo / Quirino de Andrade', [(-23.547515, -46.639890), (-23.547749, -46.640563)]),
    ('Consolação x Viaduto Nove de Julho', [(-23.547972, -46.642145), (-23.548031, -46.642559), (-23.548940, -46.642362)]),
    ('Viaduto Jacareí', [(-23.550583, -46.641900), (-23.551067, -46.641237)]),
    ('Viaduto Jacareí e Maria Paula', [(-23.551249, -46.640842), (-23.552165, -46.638857)]),
]  # (o último trecho tira duas dobras: a do Viaduto Jacareí e a da Rua Maria Paula)
# Largada: sai o recuo de 525 m (ia em linha reta até atrás do MASP, 40 m fora da avenida). Volta ao ponto do GPX de 2025, entre a
# Rua Augusta e a Frei Caneca como no regulamento, em cima da pista da Paulista que vai para a Consolação (OSM 1313065306 e
# seguintes; o GPX passava 9 m ao lado). A última ponta fica em cima do percurso; tudo antes dela é trocado
LARGADA = [(-23.558476, -46.659635), (-23.558285, -46.659845), (-23.558039, -46.660117), (-23.557743, -46.660444), (-23.557420, -46.660803), (-23.557312, -46.660918)]
NOTA2 = '; largada sem o recuo, no ponto do GPX de 2025 sobre a pista da Av. Paulista'

KX, KY = 111195 * 0.916, 111195
xy = lambda q: ((q[1] + 46.65) * KX, (q[0] + 23.55) * KY)
ll = lambda p: [round(p[1] / KY - 23.55, 6), round(p[0] / KX - 46.65, 6)]
def metros(P):
    A = [0]
    for a, b in zip(P, P[1:]): A.append(A[-1] + math.dist(a, b))
    return A
def em(P, A, t):
    i = min(max(bisect.bisect_right(A, t) - 1, 0), len(A) - 2); k = (t - A[i]) / ((A[i + 1] - A[i]) or 1)
    return tuple(u + (v - u) * k for u, v in zip(P[i], P[i + 1]))
def acha(P, A, p, de):
    """metro do percurso mais perto de p, dali para a frente"""
    m = (1e9, 0)
    for i in range(len(P) - 1):
        if A[i + 1] < de: continue
        a, b = P[i], P[i + 1]; L = math.dist(a, b) or 1e-9; t = max(0, min(1, ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / L ** 2))
        d = math.dist(p, (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t))
        if d < m[0] - 1e-6: m = (d, A[i] + t * L)
    return m

def endireitar(percurso):
    P = [xy(q) for q in percurso]; A = metros(P); H = [(q[2],) for q in percurso]; novo = []
    L = [xy(q) for q in LARGADA]; B = metros(L); d1, b = acha(P, A, L[-1], 0); assert d1 < 1 and b < 1000, (d1, b)
    n = round(B[-1] / 12)
    for t in sorted({round(B[-1] * i / n, 2) for i in range(n + 1)} | {round(v, 2) for v in B}):
        novo.append([*ll(em(L, B, t)), round(em(H, A, max(0, b - B[-1] + t))[0], 1)])
    print(f'{"Largada":40s} {0:7.0f} a {b:6.0f} m: {b:4.0f} -> {B[-1]:4.0f} m'); cur = b + .5
    for nome, linha in TRECHOS:
        L = [xy(q) for q in linha]; B = metros(L); (d0, a) = acha(P, A, L[0], max(cur, 0)); (d1, b) = acha(P, A, L[-1], a)
        assert d0 < 1 and d1 < 1 and 40 < b - a < 400, (nome, d0, d1, b - a)
        novo += [q for q, m in zip(percurso, A) if cur < m < a - .5]
        n = max(2, round(B[-1] / 12))
        for t in sorted({round(B[-1] * i / n, 2) for i in range(n + 1)} | {round(v, 2) for v in B}):
            novo.append([*ll(em(L, B, t)), round(em(H, A, a + (b - a) * t / B[-1])[0], 1)])
        print(f'{nome:40s} {a:7.0f} a {b:6.0f} m: {b - a:4.0f} -> {B[-1]:4.0f} m'); cur = b + .5
    return novo + [q for q, m in zip(percurso, A) if m > cur]

if __name__ == '__main__':
    for arq in (f'public/percursos/{SLUG}.json', f'public/locais/{SLUG}.json'):
        d = json.load(open(arq)); D = d['distancias']['15K'] if 'distancias' in d else d['corrida_distancias'][0]
        antes = metros([xy(q) for q in D['percurso']])[-1]; D['percurso'] = endireitar(D['percurso']); P = D['percurso']; depois = metros([xy(q) for q in P])[-1]
        if 'kmGeometrico' in D: D['kmGeometrico'] = round(depois / 1000, 2)
        if 'subida_m' in D: D['subida_m'] = round(sum(max(0, b[2] - a[2]) for a, b in zip(P, P[1:])))
        d['fonte'] = d['fonte'].replace('; largada recuada 525 m na Paulista para o km 1 cair 1 km antes da virada na Consolação, como no mapa oficial', '')
        for n in (NOTA, NOTA2):
            if n not in d['fonte']: d['fonte'] += n
        print(f'{arq}: {antes:.0f} -> {depois:.0f} m, {len(P)} pontos')
        if sys.argv[1:] == ['gravar']: json.dump(d, open(arq, 'w'), separators=(',', ':'))
