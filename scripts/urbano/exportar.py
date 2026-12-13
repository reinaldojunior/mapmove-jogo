# Reconstrução urbana, etapa 2: grava o quarteirão classificado no formato que o jogo lê.
# Uso: python3 scripts/urbano/exportar.py <pasta de trabalho> public/urbano/<slug>/quarteirao.json
# Formato: coordenadas no plano local do Mundo Real (X leste, Z sul, metros), as mesmas do dados.json.
#   casas: [classe, X, Z, giro, largura, fundo, andares, semente, livre?]   (frente da casa para +giro)
#     livre (9º campo, só quando a casa vem do Open Buildings): metros livres entre a frente da casa e a calçada;
#     a casa já é o contorno real (sem recuo inventado) e o muro fica na beira da calçada
#   predios: {classe, contorno [[X, Z]…], altura}                    (prédios do OSM, contorno real)
# Créditos: OSM (ODbL), CBERS-4A/INPE (CC BY 4.0) e Google Open Buildings (CC BY 4.0 / ODbL), quando usado. Este arquivo é base de dados derivada do OSM → ODbL.
import sys, json, os
W, saida = sys.argv[1], sys.argv[2]
C = json.load(open(f'{W}/construcoes.json'))
CLASSES = ['casa_telha', 'casa_laje', 'casa_simples', 'comercio', 'galpao', 'predio_res']
casas, predios = [], []
for i, c in enumerate(C['construcoes']):
    if c['fonte'] == 'osm':
        alt = c.get('altura') or (c['andares'] * 3.0 if c.get('andares') else {'galpao': 11, 'predio_res': 15, 'comercio': 6}.get(c['classe'], 6))
        predios.append({'classe': c['classe'], 'osm': c['osm_id'], 'contorno': [[round(x, 2), round(z, 2)] for x, z in c['contorno']], 'altura': alt, 'conf': c['conf']})
    else:
        casas.append([CLASSES.index(c['classe']), c['x'], c['z'], c['giro'], c['larg'], c['fundo'], c.get('andares') or 1, i * 7919 % 1000] + ([c['livre']] if c['fonte'] == 'ob' else []))
cx, cz = C['centro']; L = C['lado']
# ruas do OSM que passam no quarteirão (com 30 m de folga): leito pela categoria; o jogo põe a calçada dos lados
LARG = {'primary': 15, 'secondary': 13, 'tertiary': 11, 'residential': 8, 'unclassified': 8, 'living_street': 7, 'service': 5}
O = json.load(open(f'{W}/osm.json')); M = 30
ruas = []
for w in O['ruas']:
    t = w['tags'].get('highway')
    if t not in LARG: continue
    if not any(cx - L / 2 - M <= x <= cx + L / 2 + M and cz - L / 2 - M <= z <= cz + L / 2 + M for x, z in w['p']): continue
    ruas.append([LARG[t], [[round(x, 2), round(z, 2)] for x, z in w['p']]])
ob = any(c['fonte'] == 'ob' for c in C['construcoes'])
out = {'versao': 2 if ob else 1, 'classes': CLASSES, 'area': [cx - L / 2, cz - L / 2, cx + L / 2, cz + L / 2], 'casas': casas, 'predios': predios, 'ruas': ruas,
       'creditos': 'Construções: © colaboradores do OpenStreetMap (ODbL) · CBERS-4A/INPE (CC BY 4.0), modificado' + (' · Google Open Buildings (CC BY 4.0)' if ob else '')}
os.makedirs(os.path.dirname(saida), exist_ok=True)
json.dump(out, open(saida, 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(casas), 'casas,', len(predios), 'prédios →', saida, os.path.getsize(saida), 'bytes')
