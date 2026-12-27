# python3 scripts/icones/texturas.py : texturas dos itens que usam o modelo 3D de outro (src/itensPadrao.js, OUTRA_COR), nas cores do ícone da loja
import io, json, os, struct
import numpy as np
from PIL import Image, ImageDraw, ImageFont
AC = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/modelos/acessorios')

def textura(glb):
    b = open(f'{AC}/{glb}.glb', 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); B = b[28 + n:]; v = j['bufferViews'][j['images'][0]['bufferView']]; o = v.get('byteOffset', 0)
    return np.asarray(Image.open(io.BytesIO(B[o:o + v['byteLength']])).convert('RGB')).astype(np.float32) / 255
def hsv(a):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]; mx, mn = a.max(-1), a.min(-1); d = np.maximum(mx - mn, 1e-6)
    return np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60, (mx - mn) / np.maximum(mx, 1e-6), mx
def rgb(h, s, v): f = lambda n: v - v * s * np.clip(np.minimum((n + h / 60) % 6, 4 - (n + h / 60) % 6), 0, 1); return np.stack([f(5), f(3), f(1)], -1)
def cor(a, de, para, s, v, corte=.28):
    h, sa, va = hsv(a); w = (np.clip((h - de[0]) / 9 + .5, 0, 1) * np.clip((de[1] - h) / 9 + .5, 0, 1) * np.clip((sa - corte) / .12 + .5, 0, 1))[..., None]
    return a * (1 - w) + rgb(np.full_like(h, para), np.clip(sa * s, 0, 1), np.clip(va * v, 0, 1)) * w
def claro(a, tom): h, s, v = hsv(a); w = (np.clip((.24 - s) / .06 + .5, 0, 1) * np.clip((v - .45) / .1, 0, 1))[..., None]; return a * (1 - w) + a * np.array(tom) * w
def grava(a, n): Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).save(f'{AC}/{n}.webp', quality=86, method=6); print(n, os.path.getsize(f'{AC}/{n}.webp') // 1024, 'KB')

t = textura('tenis-carbono')
grava(claro(cor(cor(t, (170, 262), 188, .95, .95), (45, 100), 184, .95, 1.), (.80, .92, .97)), 'tenis-aderencia')
grava(claro(cor(cor(t, (170, 262), 152, .95, .80), (45, 100), 26, 1., 1.), (.93, .88, .76)), 'tenis-subida')
# relógio antigo (corpos de antes de 12/2026): caixa e pulseira em grafite dourado, tela laranja
r = textura('relogio'); h, s, v = hsv(r); w = np.clip((v - .30) / .12, 0, 1)[..., None] * (s < .4)[..., None]; r = cor(r, (190, 240), 30, 1., 1.05); grava(r * (1 - w) + np.stack([v * 1.45 + .12, v * 1.12 + .05, v * .45], -1) * w, 'relogio-avancado')
# relógio novo: aro dourado (faixa clara do meio) e mostrador de ritmo
p = Image.fromarray((textura('padrao/relogio') * 255).astype(np.uint8)); d = ImageDraw.Draw(p); L = p.width; d.rectangle([0, int(L * .493), L, int(L * .546)], fill=(255, 190, 52)); c = L / 4; R = c * .985
d.ellipse([c - R, c - R, c + R, c + R], fill=(12, 18, 38)); q = R * .90
for g0, g1, k in ((135, 215, (52, 199, 89)), (219, 299, (255, 210, 31)), (303, 405, (255, 88, 60))): d.arc([c - q, c - q, c + q, c + q], g0, g1, fill=k, width=int(R * .16))
fo = lambda t_: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', t_); d.text((c, c + 2), '4:30', font=fo(int(R * .50)), fill=(255, 255, 255), anchor='mm'); d.text((c, c + R * .42), '/km', font=fo(int(R * .25)), fill=(255, 196, 40), anchor='mm')
grava(np.asarray(p).astype(np.float32) / 255, 'padrao/relogio-avancado')
