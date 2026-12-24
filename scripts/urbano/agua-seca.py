# Água que não existe mais: o WorldCover é de 2021 e às vezes marca como lago um terreno que ficou alagado só naquele ano (Ribeirão Preto,
# km 4,2: 11 mil m² de "lagoa" onde a imagem de satélite de hoje mostra terra). Vira campo a mancha de água que:
#   a) não tem lago do OpenStreetMap a até 60 m E aparece clara no satélite (água é escura: soma RGB até ~210), ou
#   b) está a menos de 20 m da pista (ali o córrego é desenhado por canal.py)
# uso: python3 scripts/urbano/agua-seca.py <slug> [--ver]   (depois do percurso.py; --ver só mostra, não grava). Pode repetir.
import sys, json, math
import numpy as np
from PIL import Image
from scipy import ndimage as nd
slug, VER = sys.argv[1], '--ver' in sys.argv
R = f'public/mundo/{slug}/'; AGUA, CAMPO, CLARO = 80, 30, 230
D = json.load(open(R + 'dados.json')); U = json.load(open(f'public/urbano/{slug}/percurso.json')); A, k = D['area'], D['imagem']['passo']
cob = np.array(Image.open(R + 'cobertura.png')); sat = np.array(Image.open(R + 'satelite.jpg').convert('RGB')).astype(int)
if cob.shape != sat.shape[:2]: sys.exit(f'ERRO: cobertura {cob.shape} e satélite {sat.shape[:2]} em grades diferentes')
eixo = []
for P in D['percursos'].values():
    for a, b in zip(P, P[1:]):
        n = max(1, int(math.dist(a[:2], b[:2]) / 5)); eixo += [(a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n) for j in range(n)]
eixo = np.array(eixo)
lagos = np.array([p for a in U['aguas'] for p in (a[0] if isinstance(a[0][0], (list, tuple)) else a)] or [[1e9, 1e9]], float)
perto = lambda pts, x, z: min(np.hypot(pts[:, 0] - a, pts[:, 1] - b).min() for a, b in zip(x, z))
rot, n = nd.label(cob == AGUA, np.ones((3, 3))); tirou = 0
for i in range(1, n + 1):
    I, J = np.where(rot == i); x, z = A['x0'] + (J + .5) * k, A['z0'] + (I + .5) * k; cor = sat[I, J].mean(0); dp, dl = perto(eixo, x, z), perto(lagos, x, z)
    if dp < 20 or (dl > 60 and cor.sum() > CLARO):
        cob[I, J] = CAMPO; tirou += len(I)
        if dp < 400: print(f'{len(I) * k * k} m² em ({x.mean():.0f}, {z.mean():.0f}), a {dp:.0f} m da prova, cor {cor.round().astype(int).tolist()}: vira campo')
print(tirou, 'quadrados de água viraram campo,', int((cob == AGUA).sum()), 'ficaram')
if tirou and not VER: Image.fromarray(cob, mode='L').save(R + 'cobertura.png', optimize=True)
