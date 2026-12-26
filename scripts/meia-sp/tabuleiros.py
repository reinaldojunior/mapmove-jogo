# Meia de São Paulo: altitude nos cruzamentos em dois níveis e altura de cada elevado por onde a prova passa.
# O relevo do satélite mede o que está por cima: na Av. Pacaembu debaixo do Minhocão ele viu o viaduto (ladeira falsa de 11%).
# Regra: no lugar em que a prova passa duas vezes, em cima e embaixo, o CHÃO é o da rua de baixo; quem passa em cima sobe no
# tabuleiro (elevação = linha do tabuleiro menos o chão). Onde começa e acaba cada ponte vem do OpenStreetMap.
#   python3 scripts/meia-sp/tabuleiros.py public/locais/meia-de-sao-paulo.json src/meiaSPTabuleiros.json
import json, math, sys
arq, saida = sys.argv[1:3]
C = json.load(open(arq)); out = {}
D = lambda a, b: math.hypot((a[0] - b[0]) * 110650, (a[1] - b[1]) * 102030)
# trechos: reto = a altitude vira uma linha reta (vala medida errada); deck = [[s, altura sobre a linha do chão das pontas]]
R = {'15K': {'reto': [(13160, 13560)], 'vale': [(6500, 6965)]}, '21K': {'reto': [(19280, 19720)], 'vale': [(6500, 6965)]}}
BRIG = [(6700, 0), (6930, 5.5), (7035, 3.5), (7150, 0)]
MINH = [(9890, 0), (10040, 6.5), (12500, 6.5), (12712, 0)]
T = {'15K': [('Viaduto Brigadeiro Luís Antônio', BRIG), ('Minhocão', MINH)],
     '21K': [('Viaduto Brigadeiro Luís Antônio', BRIG), ('Minhocão', MINH), ('Minhocão', [(12742, 0), (12950, 6.5), (14915, 6.5), (15065, 0)]),
             ('Viaduto da Av. Rio Branco', [(16690, 0), (16800, 6), (17110, 6), (17225, 0)]), ('Viaduto Pacaembu', [(18530, 0), (18655, 6), (18960, 6), (19075, 0)])]}
def interp(P, s):
    for (a, ya), (b, yb) in zip(P, P[1:]):
        if a <= s <= b:
            t = (s - a) / (b - a); f = 0.2; k = 1 / (1 - f)  # inclinação quase constante (pico 1,25 da média), como em pista.elevar
            u = k * t * t / (2 * f) if t < f else 1 - k * (1 - t) ** 2 / (2 * f) if t > 1 - f else k * (t - f / 2)
            return ya + (yb - ya) * u
    return 0
for d in C['corrida_distancias']:
    P = d['percurso']; S = [0]
    for a, b in zip(P, P[1:]): S.append(S[-1] + D(a, b))
    esc = 1  # metros medidos no próprio GPS
    h = [p[2] for p in P]; em = lambda s: min(range(len(S)), key=lambda i: abs(S[i] - s))
    for a, b in R[d['rotulo']]['reto']:
        i, j = em(a), em(b)
        for k in range(i, j + 1): h[k] = h[i] + (h[j] - h[i]) * (S[k] - S[i]) / (S[j] - S[i])
    # cruzamento em dois níveis: o de cima adota, no ponto, o chão do de baixo, e volta ao próprio em 45 m
    par = [(6965, 6498)] + ([(13048, 19500), (12405, 19500)] if d['rotulo'] == '21K' else [(12405, 13360)])
    for cima, baixo in par:
        i = em(cima); j = min((k for k in range(len(P)) if abs(S[k] - baixo) < 60), key=lambda k: D(P[i], P[k])); i = min((k for k in range(len(P)) if abs(S[k] - cima) < 60), key=lambda k: D(P[j], P[k]))
        dif = h[j] - h[i]; print(d['rotulo'], 'cruzamento', round(S[i]), 'por cima de', round(S[j]), 'dist %.1f m, chão %.1f → %.1f' % (D(P[i], P[j]), h[i], h[j]))
        for k in range(len(P)):
            u = abs(S[k] - S[i]);
            if u < 80: w = 1 if u < 15 else (80 - u) / 65; h[k] += dif * w * w * (3 - 2 * w)
    antes = [p[2] for p in P]; g = list(h)
    tab = []
    for nome, L in T[d['rotulo']]:
        i, j = em(L[0][0]), em(L[-1][0]); base = antes  # a linha do tabuleiro segue o chão sem a vala
        tab.append({'nome': nome, 's0': round(S[i], 1), 's1': round(S[j], 1), 'p': [[round(S[k], 1), round(max(0, base[k] + interp(L, S[k]) - g[k]), 2)] for k in range(i, j + 1)]})
        y = [g[k] + tab[-1]['p'][k - i][1] for k in range(i, j + 1)]
        inc = [abs(y[k + 4] - y[k]) / (S[i + k + 4] - S[i + k]) for k in range(len(y) - 4)]
        print('  ', nome, L[0][0], '-', L[-1][0], 'altura máx %.1f' % max(q[1] for q in tab[-1]['p']), 'inclinação máx %.1f%%' % (max(inc) * 100))
    for p, v in zip(P, g): p[2] = round(v, 1)
    d['subida_m'] = round(sum(max(0, b - a) for a, b in zip(g, g[1:]))); out[d['rotulo']] = {'total': round(S[-1], 1), 'trechos': tab}
json.dump(C, open(arq, 'w'), ensure_ascii=False); json.dump(out, open(saida, 'w'), ensure_ascii=False, separators=(',', ':'))
