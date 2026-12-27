# python3 scripts/icones/variantes.py [pasta de saída]
# Faz os ícones da loja que faltavam a partir dos que já existem (mesmo estilo, sem gerar imagem nova):
#   tenis-carbono -> tenis-aderencia (azul-petróleo e ciano, com gotas de chuva) e tenis-subida (verde-mata e laranja, com cravos na sola)
#   relogio -> relogio-avancado (aro dourado e mostrador de ritmo)      isotonico -> garrafa-agua (água clara, tampa e faixa azuis)
import sys, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
AQ = os.path.dirname(os.path.abspath(__file__)); IC = os.path.join(AQ, '../../public/icones'); SAI = sys.argv[1] if len(sys.argv) > 1 else IC
N = 256; Z = 4  # desenha em 1024 e reduz

def abre(n): return np.asarray(Image.open(f'{IC}/{n}.webp').convert('RGBA').resize((N * Z, N * Z), Image.LANCZOS)).astype(np.float32) / 255
def hsv(a):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]; mx, mn = a[..., :3].max(-1), a[..., :3].min(-1); d = np.maximum(mx - mn, 1e-6)
    h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    return h, np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0), mx
def rgb(h, s, v):
    k = lambda n: (n + h / 60) % 6; f = lambda n: v - v * s * np.clip(np.minimum(k(n), 4 - k(n)), 0, 1); return np.stack([f(5), f(3), f(1)], -1)
def faixa(h, a, b, m=9): return np.clip((h - a) / m + .5, 0, 1) * np.clip((b - h) / m + .5, 0, 1)
def mistura(a, c, w): a[..., :3] = a[..., :3] * (1 - w[..., None]) + c * w[..., None]
def cor(a, de, para, s=1., v=1., corte=.30):
    """troca uma faixa de matiz por outro matiz (mantém brilho e sombra)"""
    h, sa, va = hsv(a); w = faixa(h, *de) * np.clip((sa - corte) / .12 + .5, 0, 1); mistura(a, rgb(np.full_like(h, para), np.clip(sa * s, 0, 1), np.clip(va * v, 0, 1)), w); return a
def grava(a, n):
    im = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8), 'RGBA').resize((N, N), Image.LANCZOS); os.makedirs(SAI, exist_ok=True); im.save(f'{SAI}/{n}.webp', quality=90, method=6)
def cola(a, im):
    b = np.asarray(im).astype(np.float32) / 255; w = b[..., 3:]; al = w + a[..., 3:] * (1 - w); a[..., :3] = (b[..., :3] * w + a[..., :3] * a[..., 3:] * (1 - w)) / np.maximum(al, 1e-6); a[..., 3:] = al; return a
def camada(): im = Image.new('RGBA', (N * Z, N * Z), (0, 0, 0, 0)); return im, ImageDraw.Draw(im)

def gota(d_im, x, y, r, giro=0):
    """gota brilhante (x, y, r em 0..256)"""
    k = 6; R = r * Z; L = int(R * k); im = Image.new('RGBA', (L, L), (0, 0, 0, 0)); d = ImageDraw.Draw(im); c = L / 2; t = np.linspace(0, 2 * np.pi, 90)
    forma = lambda e: [(c + R * e * np.sin(u) * np.sin(u / 2) ** 1.15, c - R * e * 1.35 * np.cos(u)) for u in t]
    d.polygon(forma(1.12), fill=(8, 74, 190, 255)); d.polygon(forma(1.0), fill=(24, 158, 255, 255))
    b = Image.new('RGBA', (L, L), (0, 0, 0, 0)); bd = ImageDraw.Draw(b); bd.ellipse([c - R * .55, c + R * .05, c + R * .62, c + R * 1.16], fill=(120, 226, 255, 235)); b = b.filter(ImageFilter.GaussianBlur(R * .16)); im.alpha_composite(Image.composite(b, Image.new('RGBA', b.size), im.split()[3]))
    d.ellipse([c - R * .46, c + R * .02, c - R * .14, c + R * .52], fill=(255, 255, 255, 240)); im = im.rotate(giro, Image.BICUBIC); d_im.alpha_composite(im, (int(x * Z - L / 2), int(y * Z - L / 2)))

# --- tênis de aderência: chuva
a = abre('tenis-carbono'); a = cor(a, (190, 250), 188, 1.0, .74); a = cor(a, (50, 95), 187, .95, 1.0)
h, s, v = hsv(a); w = np.clip((.22 - s) / .06 + .5, 0, 1) * (v > .30) * .55; mistura(a, a[..., :3] * np.array([.62, .80, .90]), w)
im, _ = camada(); gota(im, 40, 48, 15, 14); gota(im, 78, 22, 9, 14); gota(im, 24, 92, 8, 14); gota(im, 222, 196, 11, 14); gota(im, 196, 222, 7, 14); grava(cola(a, im), 'tenis-aderencia')

# --- tênis de trilha: cravos na sola
a = abre('tenis-carbono'); al = a[..., 3] > .5; a = cor(a, (190, 250), 152, .90, .62); a = cor(a, (50, 95), 26, 1.0, 1.0)
h, s, v = hsv(a); w = np.clip((.22 - s) / .06 + .5, 0, 1) * (v > .30) * .8; mistura(a, a[..., :3] * np.array([.86, .80, .66]), w)
im, d = camada(); from scipy.ndimage import gaussian_filter1d
base = np.array([np.nonzero(al[:, x])[0].max() if al[:, x].any() else 0 for x in range(N * Z)]).astype(float); suave = gaussian_filter1d(base, 9 * Z)
for x in np.arange(33, 236, 14.2):
    X = int(x * Z); y = base[X]; dx = 7 * Z; ang = np.arctan2(suave[min(X + dx, N * Z - 1)] - suave[max(X - dx, 0)], 2 * dx) * .6; 
    if base[max(X - dx, 0)] == 0 or base[min(X + dx, N * Z - 1)] == 0: continue
    t = np.array([np.cos(ang), np.sin(ang)]); n = np.array([-t[1], t[0]]); c = np.array([X, y - 5 * Z]); q = lambda u, w_: tuple(c + t * u * Z + n * w_ * Z)
    d.polygon([q(-6.2, -4), q(6.2, -4), q(4.9, 9.4), q(-4.9, 9.4)], fill=(34, 38, 36, 255)); d.polygon([q(-4.9, -4), q(4.6, -4), q(3.6, 6.6), q(-3.9, 6.6)], fill=(74, 82, 78, 255))
im = np.asarray(im).astype(np.float32) / 255; fundo = np.concatenate([im[..., :3], im[..., 3:]], -1).copy(); al2 = a[..., 3:]; sai = fundo.copy(); ab = al2 + fundo[..., 3:] * (1 - al2); sai[..., :3] = (a[..., :3] * al2 + fundo[..., :3] * fundo[..., 3:] * (1 - al2)) / np.maximum(ab, 1e-6); sai[..., 3:] = ab; grava(sai, 'tenis-subida')

# --- relógio avançado: aro dourado, detalhes laranja e mostrador de ritmo
a = abre('relogio'); a = cor(a, (50, 95), 28, 1.0, 1.0); a = cor(a, (195, 250), 38, .9, .95); yy, xx = np.mgrid[0:N * Z, 0:N * Z] / Z
# elipse da tela (medida no ícone de 256): centro, meios-eixos e giro
CX, CY, EA, EB, G = 111.2, 108.0, 63.5, 57.0, np.radians(-62); ux, uy = np.cos(G), np.sin(G); p = ((xx - CX) * ux + (yy - CY) * uy) / EA; q_ = (-(xx - CX) * uy + (yy - CY) * ux) / EB; r = np.hypot(p, q_)
h, s, v = hsv(a); aro = np.clip((r - .985) / .02, 0, 1) * np.clip((1.24 - r) / .02, 0, 1) * np.maximum(s < .35, v < .30) * (xx < 178); ouro = np.stack([np.clip(v * 1.5 + .30, 0, 1), np.clip(v * 1.22 + .17, 0, 1), np.clip(v * .75 + .02, 0, 1)], -1); mistura(a, ouro, aro * .95)
L = 900; f = Image.new('RGBA', (L, L), (0, 0, 0, 0)); d = ImageDraw.Draw(f); d.ellipse([0, 0, L - 1, L - 1], fill=(10, 14, 30, 255)); d.ellipse([26, 26, L - 27, L - 27], fill=(17, 26, 54, 255)); c = L / 2
for g0, g1, k in ((135, 215, (52, 199, 89)), (219, 299, (255, 210, 31)), (303, 405, (255, 88, 60))): d.arc([70, 70, L - 70, L - 70], g0, g1, fill=k + (255,), width=64)
u = np.radians(258); d.line([c + 150 * np.cos(u), c + 150 * np.sin(u), c + 395 * np.cos(u), c + 395 * np.sin(u)], fill=(255, 255, 255, 255), width=30)
fo = lambda t: ImageFont.truetype(next(p_ for p_ in ('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf') if os.path.exists(p_)), t)
d.text((c, c + 40), '4:30', font=fo(230), fill=(255, 255, 255, 255), anchor='mm'); d.text((c, c + 205), '/km', font=fo(110), fill=(255, 196, 40, 255), anchor='mm')
b = Image.new('RGBA', (L, L), (0, 0, 0, 0)); ImageDraw.Draw(b).ellipse([60, -330, 760, 330], fill=(255, 255, 255, 46)); f.alpha_composite(Image.composite(b, Image.new('RGBA', b.size), f.split()[3])); F = np.asarray(f).astype(np.float32) / 255
T0 = np.radians(-8); e1, e2 = np.cos(T0), np.sin(T0) # o mostrador fica quase em pé; a elipse só achata
px, py = (xx - CX), (yy - CY); P0 = ((px * ux + py * uy) / EA, (-px * uy + py * ux) / EB); X = P0[0] * ux - P0[1] * uy; Y = P0[0] * uy + P0[1] * ux; X, Y = X * e1 + Y * e2, -X * e2 + Y * e1
i = np.clip(((X * .5 + .5) * L).astype(int), 0, L - 1); j = np.clip(((Y * .5 + .5) * L).astype(int), 0, L - 1); w = np.clip((.985 - r) / .012 + .5, 0, 1) * F[j, i, 3]; mistura(a, F[j, i, :3], w); grava(a, 'relogio-avancado')

# --- garrafinha de água: água clara, tampa e faixa azuis
a = abre('isotonico'); h, s, v = hsv(a); w = faixa(h, 165, 212) * np.clip((s - .25) / .1 + .5, 0, 1); mistura(a, rgb(np.full_like(h, 203), np.clip(s * .50, 0, 1), np.clip(v * 1.04 + .06, 0, 1)), w)
h, s, v = hsv(a); w = np.maximum(faixa(h, 38, 172) * np.clip((s - .06) / .05 + .5, 0, 1), faixa(h, 212, 250) * np.clip((s - .3) / .1 + .5, 0, 1)); mistura(a, rgb(np.full_like(h, 209), np.clip(.35 + s * .55, 0, 1), np.clip(v, 0, 1)), w)
h, s, v = hsv(a); tampa = np.clip((46.5 + (xx - 149) * .27 - yy) / 1.0 + .5, 0, 1) * (xx > 140); mistura(a, np.stack([np.clip((v - .72) * 1.9, 0, 1) * .75 + v * .03, np.clip(v * .46 + np.clip(v - .72, 0, 1) * 1.2, 0, 1), np.clip(v * 1.0, 0, 1)], -1), tampa); grava(a, 'garrafa-agua')
print('ok')
