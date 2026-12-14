# vista de cima (norte para cima) das superfícies urbanas extraídas do jogo (extrai.mjs), com os defeitos medidos pelo
# inspetor (--json) no mesmo enquadramento: piloto da malha unificada, antes e depois
# uso: python3 vista-malha.py ext.json inspetor.json saida.png "título" [caixa x0,z0,x1,z1 no jogo] [zoom x0,z0,x1,z1]
import json, sys
from PIL import Image, ImageDraw, ImageFont
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 20); FP = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 15)
ext, insp, saida, titulo = sys.argv[1:5]
caixa = [float(v) for v in sys.argv[5].split(',')] if len(sys.argv) > 5 and sys.argv[5] else None
zoom = [float(v) for v in sys.argv[6].split(',')] if len(sys.argv) > 6 else None
r = json.load(open(ext)); cx, cz = r['centro']
X0, Z0, X1, Z1 = zoom or [cx - r['MW'], cz - r['MH'], cx + r['MW'], cz + r['MH']]
W = 1600; MPP = (X1 - X0) / W; H = int((Z1 - Z0) / MPP)
img = Image.new('RGB', (W, H), (236, 232, 222)); d = ImageDraw.Draw(img, 'RGBA')
P = lambda x, z: ((x - X0) / MPP, (z - Z0) / MPP)
COR = {'urbano-asfalto': (78, 80, 86), 'urbano-cruzamento': (78, 80, 86), 'urbano-calcada': (196, 194, 184), 'urbano-grama': (104, 170, 84), 'urbano-tinta': None}
def piso(t):  # triângulo deitado (as paredes, guia e saia, ficam de fora)
    ax, ay, az, bx, by, bz, qx, qy, qz = t[2:]
    ux, uy, uz, vx, vy, vz = bx - ax, by - ay, bz - az, qx - ax, qy - ay, qz - az
    nx, ny, nz = uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx
    a = (nx * nx + ny * ny + nz * nz) ** 0.5
    return a > 1e-9 and abs(ny) > 0.1 * a
ordem = ['urbano-grama', 'urbano-calcada', 'urbano-asfalto', 'urbano-cruzamento']
for nome in ordem:
    for t in r['tris']:
        if t[0] != 'urbano' or t[1] != nome or not piso(t): continue
        d.polygon([P(t[2], t[4]), P(t[5], t[7]), P(t[8], t[10])], fill=COR[nome])
# a prova (eixo) por cima
pis = r['pista']
for a, b in zip(pis, pis[1:]):
    if abs(a[2] - b[2]) <= 2.5: d.line([P(a[0], a[1]), P(b[0], b[1])], fill=(30, 110, 220, 200), width=max(2, int(10.8 / MPP)))
if caixa:
    d.rectangle([P(caixa[0], caixa[1]), P(caixa[2], caixa[3])], outline=(20, 20, 20), width=2)
# defeitos (do inspetor) em círculos
j = json.load(open(insp)); reg = j[0] if isinstance(j, list) else j
CORD = {'ilhas': (0, 170, 200), 'invasao': (255, 140, 0), 'sobreposto': (230, 20, 20), 'frestas': (220, 0, 220)}
cont = {}
for k, cor in CORD.items():
    n = 0
    for a in reg[k]:
        if not (X0 <= a['x'] <= X1 and Z0 <= a['z'] <= Z1): continue
        if caixa and not (caixa[0] <= a['x'] <= caixa[2] and caixa[1] <= a['z'] <= caixa[3]): continue
        n += 1; rr = max(6, min(40, (a['m2'] ** 0.5) / MPP / 2 + 5)); x, y = P(a['x'], a['z'])
        d.ellipse([x - rr, y - rr, x + rr, y + rr], outline=cor, width=3)
    cont[k] = n
d.rectangle([0, 0, W, 64], fill=(255, 255, 255, 225))
d.text((12, 8), titulo, fill=(0, 0, 0), font=F)
leg = f"frestas {cont['frestas']}   asfalto sobreposto {cont['sobreposto']}   calçada sobre asfalto {cont['invasao']}   ilhas (informativo) {cont['ilhas']}" + ('   (dentro da caixa da malha)' if caixa else '')
d.text((12, 38), leg, fill=(40, 40, 40), font=FP)
x = W - 600
for k, nome in (('frestas', 'fresta'), ('sobreposto', 'sobreposição'), ('invasao', 'calçada s/ asfalto'), ('ilhas', 'ilha')):
    d.ellipse([x, 40, x + 14, 54], outline=CORD[k], width=3); d.text((x + 20, 38), nome, fill=(40, 40, 40), font=FP); x += 150
img.save(saida)
print(saida, W, H, cont)
