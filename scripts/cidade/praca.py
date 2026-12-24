"""Praça Charles Miller (Corrida da Virada): contornos do OpenStreetMap → src/cidade/pracaDados.js.

  python3 scripts/cidade/praca.py <pasta com os .xml do OpenStreetMap>

Metros no plano do jogo (x leste, z sul) em volta do lugar do estádio (o mesmo de src/cidade/marcosDados.js). A praça é montada em
src/cidade/praca.js. Dados © colaboradores do OpenStreetMap (ODbL)."""
import json, math, re, sys
sys.path.insert(0, __file__.rsplit('/', 1)[0])
from marcos import KX, KY, simplifica
import glob
import xml.etree.ElementTree as ET

ASFALTO, PARQUE = '174191725', '420968214'
# ilhas: beira da guia, gramado de dentro
ILHAS = [('oeste', '420958090', '420958095'), ('leste', '420958089', '420958094'), ('redonda', '420958088', '420958096'), ('norte', '420958097', '469744144')]

if __name__ == '__main__':
    nos, vias = {}, {}
    for f in glob.glob(sys.argv[1] + '/*.xml'):
        r = ET.parse(f).getroot()
        for n in r.iter('node'): nos[n.get('id')] = (float(n.get('lat')), float(n.get('lon')))
        for w in r.iter('way'): vias[w.get('id')] = [d.get('ref') for d in w.findall('nd')]
    dados = open('src/cidade/marcosDados.js').read(); lat, lng = json.loads(re.search(r'pacaembu: \{"lugar":(\[[^\]]+\])', dados).group(1))
    def contorno(via, tol=.25):
        p = [(round((nos[n][1] - lng) * KX, 2), round(-(nos[n][0] - lat) * KY, 2)) for n in vias[via]][:-1]
        m = max(range(len(p)), key=lambda i: math.dist(p[0], p[i])); p = simplifica(p[:m + 1], tol)[:-1] + simplifica(p[m:] + p[:1], tol)[:-1]
        if sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(p, p[1:] + p[:1])) < 0: p.reverse()
        return p
    saida = {'lugar': [lat, lng], 'asfalto': contorno(ASFALTO), 'parque': contorno(PARQUE, 1), 'ilhas': [{'id': k, 'guia': contorno(a), 'grama': contorno(b)} for k, a, b in ILHAS]}
    with open('src/cidade/pracaDados.js', 'w') as f:
        f.write('// Gerado por scripts/cidade/praca.py: contornos da Praça Charles Miller, em metros (x leste, z sul) em volta do estádio.\n// Dados © colaboradores do OpenStreetMap (ODbL)\n')
        f.write('export const PRACA = ' + json.dumps(saida, separators=(',', ':')) + ';\n')
    print({k: len(v) for k, v in saida.items()}, [(i['id'], len(i['guia']), len(i['grama'])) for i in saida['ilhas']])
