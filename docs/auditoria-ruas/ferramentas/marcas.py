import json, sys
from PIL import Image, ImageDraw, ImageFont
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 18); FP = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 14)
base, ext, jan, saida = sys.argv[1:5]
r = json.load(open(ext)); cx, cz = r['centro']; MPP = 0.342; W, H = 1600, 900
j = json.load(open(jan))
px = lambda x: (x - cx) / MPP + W / 2; pz = lambda z: (z - cz) / MPP + H / 2
def painel(conta, titulo):
    img = Image.open(base).convert('RGB').resize((W, H)); d = ImageDraw.Draw(img)
    m = j[conta]
    for lista, cor in ((m.get('ilhas', []), (0, 170, 200)), (m['invasao'], (255, 140, 0)), (m['sobreposto'], (230, 20, 20)), (m['frestas'], (220, 0, 220))):
        for a in lista:
            rr = max(5, min(40, (a['m2'] ** 0.5) / MPP / 2 + 4)); x, y = px(a['x']), pz(a['z'])
            d.ellipse([x - rr, y - rr, x + rr, y + rr], outline=cor, width=3)
    fr = m['frestas']; s = lambda l: sum(a['m2'] for a in l)
    il = m.get('ilhas', []); extra = f" · {len(il)} ilhas cercadas ({sum(a['m2'] for a in il):.0f} m², informativo)" if il else ''
    txt = f"{titulo}: {len(fr)} frestas ({s(fr):.0f} m²) · {len(m['sobreposto'])} sobreposições ({s(m['sobreposto']):.0f} m²) · {len(m['invasao'])} calçada sobre asfalto ({s(m['invasao']):.0f} m²){extra}"
    d.rectangle([0, 0, W, 34], fill=(255, 255, 255)); d.text((10, 7), txt, fill=(0, 0, 0), font=F)
    d.rectangle([0, H - 26, W, H], fill=(255, 255, 255))
    d.text((10, H - 22), 'círculos: magenta = fresta · vermelho = asfalto sobre asfalto · laranja = calçada sobre asfalto · azul-claro = ilha cercada de 40–400 m²   (largada da 6K, 547 × 308 m, norte para cima)', fill=(0, 0, 0), font=FP)
    return img
a = painel('aud', 'Conta da auditoria'); b = painel('novo', 'Medidor do inspetor')
out = Image.new('RGB', (W, H * 2 + 10), (255, 255, 255)); out.paste(a, (0, 0)); out.paste(b, (0, H + 10)); out.save(saida, optimize=True)
