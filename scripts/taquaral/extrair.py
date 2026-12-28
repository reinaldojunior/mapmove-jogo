# Parque Portugal (Lagoa do Taquaral): do OpenStreetMap (ODbL) para public/taquaral/parque.json, em metros, no mesmo zero da Corrida de Campinas.
# uso: python3 -I scripts/taquaral/extrair.py <arquivo.osm> <saida.json>
import sys, json, math, xml.etree.ElementTree as ET
LA0, LO0 = -22.87573, -47.053165
KX, KZ = 111320 * math.cos(math.radians(LA0)), 110540 # as mesmas constantes de src/pista.js
r = ET.parse(sys.argv[1]).getroot()
N = {n.get('id'): (round((float(n.get('lon')) - LO0) * KX, 2), round(-(float(n.get('lat')) - LA0) * KZ, 2)) for n in r.iter('node')}
W = {w.get('id'): [N[q.get('ref')] for q in w.findall('nd') if q.get('ref') in N] for w in r.iter('way')}
tg = lambda e: {k.get('k'): k.get('v') for k in e.findall('tag')}
parque = max((w for w in r.iter('way') if tg(w).get('leisure') == 'park' and 'Portugal' in tg(w).get('name', '')), key=lambda w: len(W[w.get('id')]), default=None)
rel = [x for x in r.iter('relation') if 'Portugal' in tg(x).get('name', '')]
def aneis(rl, papel='outer'):
    P = [list(W[m.get('ref')]) for m in rl.findall('member') if m.get('type') == 'way' and m.get('role') in (papel,) and m.get('ref') in W and W[m.get('ref')]]; out = []
    while P:
        a = P.pop()
        while a[0] != a[-1]:
            for i, b in enumerate(P):
                if b[0] == a[-1]: a += b[1:]; break
                if b[-1] == a[-1]: a += b[::-1][1:]; break
            else: break
            P.pop(i)
        out.append(a)
    return out
limite = W[parque.get('id')] if parque is not None else max(aneis(rel[0]), key=len)
def dentro(p, A):
    x, z = p; k = False
    for (x1, z1), (x2, z2) in zip(A, A[1:] + A[:1]):
        if (z1 > z) != (z2 > z) and x < (x2 - x1) * (z - z1) / (z2 - z1) + x1: k = not k
    return k
CH = 'natural water waterway leisure sport amenity building tourism historic man_made highway railway barrier attraction aerialway playground shop landuse surface name roof:shape building:levels height width lanes'.split()
area, linha, ponto = [], [], []
def guarda(t, P, id):
    t = {k: t[k] for k in CH if k in t}
    if not t or len(P) < 2: return
    c = (sum(p[0] for p in P) / len(P), sum(p[1] for p in P) / len(P))
    if not (dentro(c, limite) or any(dentro(p, limite) for p in P)): return
    fecha = P[0] == P[-1] and len(P) > 3 and not ('highway' in t and t.get('highway') not in ('pedestrian',)) and 'barrier' not in t and 'railway' not in t
    (area if fecha else linha).append({'t': t, 'p': P[:-1] if fecha else P})
for w in r.iter('way'):
    if w is not parque: guarda(tg(w), W[w.get('id')], w.get('id'))
for x in r.iter('relation'):
    t = tg(x)
    if t.get('type') == 'multipolygon' and 'Portugal' not in t.get('name', ''):
        for a in aneis(x): guarda(t, a, x.get('id'))
for n in r.iter('node'):
    t = {k: v for k, v in tg(n).items() if k in CH or k == 'historic'}
    if t and dentro(N[n.get('id')], limite): ponto.append({'t': t, 'p': N[n.get('id')]})
json.dump({'credito': '© colaboradores do OpenStreetMap (ODbL)', 'lat0': LA0, 'lon0': LO0, 'limite': limite, 'area': area, 'linha': linha, 'ponto': ponto}, open(sys.argv[2], 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(limite), 'limite;', len(area), 'áreas;', len(linha), 'linhas;', len(ponto), 'pontos')
