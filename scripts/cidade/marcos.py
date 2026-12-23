"""Pontos turísticos da imagem oficial da Corrida da Virada: contorno de cada prédio no OpenStreetMap → src/cidade/marcosDados.js.

  python3 scripts/cidade/marcos.py <pasta com os .xml do OpenStreetMap>

Metros no plano do jogo (x leste, z sul) em volta do centro (lat, lng) de cada um. A forma do prédio é desenhada em src/cidade/marcos.js.
Dados © colaboradores do OpenStreetMap (ODbL)."""
import glob, json, math, sys
import xml.etree.ElementTree as ET

KX, KY = 111195 * math.cos(math.radians(23.5455)), 111195
# chave, contorno, partes extras e tolerância da simplificação (m)
MARCOS = [('masp', '1370081491', ['1578212878', '1578212879', '1578212880', '1578212881', '1370081494', '1370081495'], .05), ('pacaembu', '376316140', [], .5),
          ('copan', '8100248', [], .35), ('altino', '191607149', ['425691323'], .2), ('teatro', '217333507', [], .1), ('gazeta', '1460250380', ['1460250381'], .1)]

def simplifica(p, t):
    if len(p) < 3: return p
    a, b = p[0], p[-1]; L = math.dist(a, b) or 1e-9; d, i = max((abs((b[0] - a[0]) * (a[1] - q[1]) - (a[0] - q[0]) * (b[1] - a[1])) / L if L > 1e-6 else math.dist(a, q), k) for k, q in enumerate(p[1:-1], 1))
    return simplifica(p[:i + 1], t)[:-1] + simplifica(p[i:], t) if d > t else [a, b]

if __name__ == '__main__':
    nos, vias = {}, {}
    for f in glob.glob(sys.argv[1] + '/*.xml'):
        r = ET.parse(f).getroot()
        for n in r.iter('node'): nos[n.get('id')] = (float(n.get('lat')), float(n.get('lon')))
        for w in r.iter('way'): vias[w.get('id')] = [d.get('ref') for d in w.findall('nd')]
    saida = {}
    for chave, via, partes, tol in MARCOS:
        g = [nos[n] for n in vias[via]][:-1]; lat, lng = (min(q[k] for q in g) / 2 + max(q[k] for q in g) / 2 for k in (0, 1))
        xz = lambda q: (round((q[1] - lng) * KX, 2), round(-(q[0] - lat) * KY, 2))
        p = [xz(q) for q in g]; m = max(range(len(p)), key=lambda i: math.dist(p[0], p[i])); p = simplifica(p[:m + 1], tol)[:-1] + simplifica(p[m:] + p[:1], tol)[:-1]
        if sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(p, p[1:] + p[:1])) < 0: p.reverse()
        saida[chave] = {'lugar': [round(lat, 6), round(lng, 6)], 'p': p, **({'partes': [[xz(nos[n]) for n in vias[v]][:-1] for v in partes]} if partes else {})}
        print(chave, saida[chave]['lugar'], len(g), '->', len(p))
    with open('src/cidade/marcosDados.js', 'w') as f:
        f.write('// Gerado por scripts/cidade/marcos.py: contornos dos pontos turísticos, em metros (x leste, z sul) em volta do lugar.\n// Dados © colaboradores do OpenStreetMap (ODbL)\nexport const CONTORNOS = {\n')
        f.write(',\n'.join(f'  {k}: {json.dumps(v, separators=(",", ":"))}' for k, v in saida.items()) + '\n};\n')
