# Prancha de folhas do Parque Ecológico: 4 x 4 quadros de 512 px, um tufo por espécie. Uso: python3 scripts/ecologico/folhas.py <pasta das folhas do ez-tree> public/ecologico/folhas.webp
# Fotos de ramo: ez-tree (MIT, ver public/ecologico/LICENCAS.txt). Manga, eucalipto, chorão, flores, palma e taboa são desenhadas aqui.
import sys, math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
SRC, OUT = sys.argv[1], sys.argv[2]; N, SS = 512, 2; R = random.Random(41)
def foto(n):
    m = Image.open(f'{SRC}/{n}_color.png').convert('RGBA'); return m.crop(m.getbbox())
ASH, ASP = foto('ash'), foto('aspen')
def tinge(m, cor, forca=0.8, luz=1.0):  # troca o matiz e guarda o claro-escuro da foto
    a = np.asarray(m).astype(float); l = a[..., :3] @ [.3, .59, .11]; l = l / max(1, np.percentile(l[a[..., 3] > 128], 60)); c = np.array(cor, float)[None, None]; a[..., :3] = np.clip((a[..., :3] * (1 - forca) + c * l[..., None] * forca) * luz, 0, 255); return Image.fromarray(a.astype('uint8'))
def tufo(ramo, n, tam, cores, raio=0.30, forca=0.8, cai=0.0):  # vários ramos do centro para fora, os de trás mais escuros
    T = N * SS; o = Image.new('RGBA', (T, T)); V = [tinge(ramo, c, forca) for c in cores]
    for i in range(n):
        k = i / (n - 1); a = i * 2.39996 + R.uniform(-.3, .3); d = raio * T * math.sqrt(1 - k * .92); m = V[R.randrange(len(V))]; h = int(T * tam * R.uniform(.8, 1.2)); m = m.resize((max(2, int(m.width * h / m.height)), h), 3); luz = .64 + .46 * k * R.uniform(.85, 1.12); q = np.asarray(m).astype(float); q[..., :3] = np.clip(q[..., :3] * luz, 0, 255); m = Image.fromarray(q.astype('uint8')).rotate(-math.degrees(a) - 90 + R.uniform(-25, 25), expand=True, resample=3); x, y = T / 2 + math.cos(a) * d * .62, T / 2 + math.sin(a) * d * .62 + cai * T; o.alpha_composite(m, (max(0, min(T - m.width, int(x - m.width / 2))), max(0, min(T - m.height, int(y - m.height / 2)))))
    return o.resize((N, N), 3)
class Tela:
    def __init__(s): s.o = Image.new('RGBA', (N * SS, N * SS)); s.d = ImageDraw.Draw(s.o)
    def folha(s, x, y, a, c, w, cor, curva=0.0):
        P, Q = [], []; ca, sa = math.cos(a), math.sin(a)
        for i in range(9):
            t = i / 8; u = c * t; v = w * math.sin(math.pi * t ** .8) * .5; b = curva * c * t * t; f = lambda p, q: ((x + p * ca - q * sa) * SS, (y + p * sa + q * ca) * SS); P.append(f(u, b - v)); Q.append(f(u, b + v))
        s.d.polygon(P + Q[::-1], fill=tuple(int(max(0, min(255, k))) for k in cor) + (255,)); e = tuple(int(max(0, min(255, k * .8))) for k in cor) + (255,); s.d.polygon([p for p in P] + [((p[0] + q[0]) / 2, (p[1] + q[1]) / 2) for p, q in zip(P, Q)][::-1], fill=e)
    def fim(s): return s.o.resize((N, N), 3)
mix = lambda a, b, t: [p + (q - p) * t for p, q in zip(a, b)]
def manga():
    s = Tela()
    for i in range(210):
        k = i / 209; a = i * 2.39996; d = 185 * math.sqrt(1 - k * .97); x, y = 256 + math.cos(a) * (d - 34) + R.uniform(-22, 22), 246 + math.sin(a) * (d - 34) + R.uniform(-22, 22); cor = mix((40, 62, 30), (98, 126, 60), k * R.uniform(.6, 1.1)); cor = (142, 92, 52) if R.random() < .02 else cor; s.folha(x, y, (a if R.random() < .5 else math.pi / 2) + R.uniform(-1.2, 1.2), R.uniform(52, 84), R.uniform(13, 20), cor, R.uniform(-.1, .2))
    return s.fim()
def euca():
    s = Tela()
    for i in range(46):
        x0, y0 = 256 + R.uniform(-150, 150), 60 + R.uniform(-30, 210); L = R.uniform(90, 190); b = R.uniform(-.35, .35); s.d.line([((x0) * SS, y0 * SS), ((x0 + b * L) * SS, (y0 + L) * SS)], fill=(112, 84, 62, 255), width=3)
        for j in range(12):
            t = j / 11; k = i / 45; s.folha(x0 + b * L * t, y0 + L * t, math.pi / 2 + R.uniform(-.85, .85), R.uniform(44, 74), R.uniform(7, 11), mix((66, 86, 62), (148, 164, 118), k * R.uniform(.55, 1.05)), R.uniform(-.2, .2))
    return s.fim()
def chorao():
    s = Tela()
    for i in range(44):
        x0 = 30 + (i * 0.618034 % 1) * 452; L = R.uniform(330, 500); k = i / 43; fase = R.uniform(0, 6)
        y0 = R.uniform(0, 130) * (abs(x0 - 256) / 226) ** 1.5 + 4
        for j in range(int(min(L, 505 - y0) / 7.5)):
            y = y0 + j * 7.5; x = x0 + math.sin(y * .012 + fase) * 9; s.folha(x, y, math.pi / 2 + (.42 if j % 2 else -.42) + R.uniform(-.15, .15), R.uniform(24, 38), R.uniform(4.5, 7), mix((74, 104, 34), (172, 192, 84), k * R.uniform(.6, 1.05)))
    return s.fim()
def flor(claro, escuro, miolo):
    s = Tela()
    for i in range(34):  # cachos soltos, com vãos: o ipê florido é transparente
        a = i * 2.39996; d = 205 * math.sqrt(1 - i / 34); cx, cy = 256 + math.cos(a) * d + R.uniform(-12, 12), 256 + math.sin(a) * d + R.uniform(-12, 12); k = i / 33; g = R.uniform(17, 30); s.d.line([(256 * SS, 256 * SS), (cx * SS, cy * SS)], fill=(96, 80, 62, 255), width=3)
        for j in range(15):
            b = j * 2.39996; e = g * math.sqrt(1 - j / 15); x, y = cx + math.cos(b) * e, cy + math.sin(b) * e; c = mix(escuro, claro, min(1, (.2 + .4 * k + .5 * j / 15) * R.uniform(.7, 1.15)))
            for p in range(5): s.folha(x, y, b + p * 1.2566, R.uniform(8, 13), R.uniform(6, 9), mix(c, escuro, .2 * (p % 2)))
            if j % 3 == 0: s.d.ellipse([(x - 2) * SS, (y - 2) * SS, (x + 2) * SS, (y + 2) * SS], fill=miolo + (255,))
    return s.fim()
def palma():  # a nervura corre da esquerda para a direita
    s = Tela()
    for i in range(110):
        t = i / 109; x = 8 + t * 480; w = 190 * math.sin(math.pi * min(1, (t * .9 + .1))) ** .55
        for m in (-1, 1): s.folha(x, 256 + m * 2, m * (1.15 - .55 * t + R.uniform(-.09, .09)), w * R.uniform(.88, 1.06), 11, mix((52, 84, 28), (138, 160, 66), R.random()), m * .12)
    s.d.polygon([(8 * SS, 250 * SS), (496 * SS, 255 * SS), (496 * SS, 257 * SS), (8 * SS, 262 * SS)], fill=(150, 156, 82, 255)); return s.fim()
def taboa():
    s = Tela()
    for i in range(54):
        x = 256 + R.gauss(0, 78); s.folha(x, 510, -math.pi / 2 + (x - 256) / 560 + R.uniform(-.1, .1), R.uniform(300, 490), R.uniform(9, 15), mix((70, 98, 38), (164, 172, 88), R.random()), R.uniform(-.13, .13))
    for i in range(7):
        x = 256 + R.uniform(-130, 130); h = R.uniform(330, 440); s.d.line([(x * SS, 510 * SS), (x * SS, (510 - h) * SS)], fill=(132, 140, 72, 255), width=6); s.d.rounded_rectangle([(x - 7) * SS, (510 - h - 6) * SS, (x + 7) * SS, (510 - h + 70) * SS], 12, fill=(96, 58, 32, 255))
    return s.fim()
Q = [tufo(ASH, 30, .52, [(74, 98, 46), (88, 110, 52), (62, 84, 42)]), tufo(ASH, 26, .56, [(118, 144, 54), (138, 158, 66), (98, 128, 48)]), tufo(ASP, 26, .52, [(74, 108, 44), (92, 124, 50), (60, 92, 40)], forca=.92), manga(),
     euca(), chorao(), flor((250, 176, 214), (172, 66, 124), (246, 224, 140)), flor((255, 222, 60), (206, 138, 14), (190, 96, 20)),
     tufo(ASP, 24, .5, [(138, 124, 64), (148, 108, 58), (112, 120, 58), (156, 138, 76)], forca=.85), palma(), tufo(ASH, 62, .34, [(72, 92, 46), (92, 108, 54), (58, 78, 40)], raio=.38), taboa()]
o = Image.new('RGBA', (N * 4, N * 4))
for i, m in enumerate(Q):
    a = np.asarray(m).astype(float); al = a[..., 3:] / 255; cheio = (a[..., :3] * al).sum((0, 1)) / max(1, al.sum()); a[..., :3] = a[..., :3] * al + cheio * (1 - al); b = np.asarray(Image.fromarray(a[..., :3].astype('uint8')).filter(ImageFilter.GaussianBlur(6))).astype(float); a[..., :3] = np.where(al > .5, np.asarray(m)[..., :3], b)  # cor sangra para fora do recorte: sem halo
    a[:3, :, 3] = a[-3:, :, 3] = a[:, :3, 3] = a[:, -3:, 3] = 0; o.paste(Image.fromarray(a.astype('uint8')), ((i % 4) * N, (i // 4) * N)); print(i, 'cor', cheio.round(), 'cobre %.2f' % (al > .5).mean())
o.paste((255, 255, 255, 255), (1540, 1540, 2048, 2048)); o.save(OUT, quality=82, alpha_quality=80, method=6, exact=True); o.save('/tmp/claude-0/s/883819199636/scratchpad/prancha.png') if len(sys.argv) > 3 else None
