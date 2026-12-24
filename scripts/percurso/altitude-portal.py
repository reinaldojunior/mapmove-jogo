# Percurso do Portal sem altitude (todos os pontos com 0) -> arquivo local com a altitude do terreno.
# O GPS do Portal da Run for Girls veio sem altitude; sem ela o corredor ficaria a 0 m e o Mundo Real a ~470 m.
# Mantém a geometria do Portal (mesmos pontos, só mais densos, a cada ~10 m, em linha reta entre eles) e põe a altitude
# do terreno (terrarium z14, interpolação bilinear) suavizada em ±120 m (o terreno do mapa tem ruído de prédios e árvores). Não escreve nada no Portal.
# Com a pasta do Mundo Real (4º argumento) a altitude vem do relevo.bin dela (Copernicus DEM, o mesmo chão que o jogo desenha: o
# corredor fica rente ao chão); sem ela, vem do terrarium. Uso: python3 scripts/percurso/altitude-portal.py <corrida.json do Portal> <saida.json> <cache de tiles> [public/mundo/<slug>]
import sys, os, json, math, subprocess
from PIL import Image
src, dst, cache = sys.argv[1], sys.argv[2], sys.argv[3]
os.makedirs(cache, exist_ok=True)
c = json.load(open(src))[0]
Z, blocos = 14, {}
def dist(a, b):
    R = 6371000; la = math.radians((a[0] + b[0]) / 2)
    return R * math.hypot(math.radians(b[1] - a[1]) * math.cos(la), math.radians(b[0] - a[0]))
def bloco(tx, ty):
    if (tx, ty) not in blocos:
        f = f'{cache}/{Z}_{tx}_{ty}.png'
        if not os.path.exists(f):
            subprocess.run(['curl', '-sS', '--max-time', '60', '-o', f, f'https://elevation-tiles-prod.s3.amazonaws.com/terrarium/{Z}/{tx}/{ty}.png'], check=True)
        blocos[(tx, ty)] = Image.open(f).convert('RGB')
    return blocos[(tx, ty)]
MUNDO = sys.argv[4] if len(sys.argv) > 4 else None
if MUNDO:
    import numpy as np
    from pyproj import CRS, Transformer
    D = json.load(open(f'{MUNDO}/dados.json'))
    R = np.fromfile(f'{MUNDO}/relevo.bin', dtype='<i2').reshape(D['relevo']['h'], D['relevo']['w']) / 10.0
    PASSO = D['relevo']['passo']; X0, Z0 = D['area']['x0'], D['area']['z0']
    TR = Transformer.from_crs('EPSG:4326', CRS.from_proj4(f"+proj=tmerc +lat_0={D['lat0']} +lon_0={D['lon0']} +k=1 +x_0=0 +y_0=0 +ellps=WGS84 +units=m +no_defs"), always_xy=True)
def alt_relevo(la, lo):
    x, y = TR.transform(lo, la); z = -y
    fx, fz = (x - X0) / PASSO - 0.5, (z - Z0) / PASSO - 0.5
    i, j = int(np.floor(fz)), int(np.floor(fx)); a, b = fz - i, fx - j
    i = min(max(i, 0), R.shape[0] - 2); j = min(max(j, 0), R.shape[1] - 2)
    return float(R[i, j] * (1 - a) * (1 - b) + R[i, j + 1] * (1 - a) * b + R[i + 1, j] * a * (1 - b) + R[i + 1, j + 1] * a * b)
def alt(la, lo):
    if MUNDO: return alt_relevo(la, lo)
    n = 2 ** Z
    x = (lo + 180) / 360 * n * 256
    y = (1 - math.asinh(math.tan(math.radians(la))) / math.pi) / 2 * n * 256
    def px(X, Y):
        r, g, b = bloco(X // 256, Y // 256).getpixel((X % 256, Y % 256)); return r * 256 + g + b / 256 - 32768
    x0, y0 = int(x - 0.5), int(y - 0.5); fx, fy = x - 0.5 - x0, y - 0.5 - y0
    return (px(x0, y0) * (1 - fx) * (1 - fy) + px(x0 + 1, y0) * fx * (1 - fy) + px(x0, y0 + 1) * (1 - fx) * fy + px(x0 + 1, y0 + 1) * fx * fy)
saida = []
for d in c['corrida_distancias']:
    p = d['percurso']
    v = [(p[0][0], p[0][1])]
    for a, b in zip(p, p[1:]):
        n = max(1, round(dist(a, b) / 10))
        for k in range(1, n + 1): t = k / n; v.append((a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t))
    bruta = [alt(la, lo) for la, lo in v]
    J = 12; N = len(bruta)
    alts = [sum(bruta[min(N - 1, max(0, i + k))] for k in range(-J, J + 1)) / (2 * J + 1) for i in range(N)]
    sobe = sum(max(0, b - a) for a, b in zip(alts, alts[1:]))
    pontos = [[round(la, 6), round(lo, 6), round(h, 1)] for (la, lo), h in zip(v, alts)]
    print(d['rotulo'], f'{sum(dist(a, b) for a, b in zip(v, v[1:])):.0f} m', len(pontos), 'pontos, sobe', round(sobe), 'm, altitude', round(min(alts)), '-', round(max(alts)))
    saida.append({'rotulo': d['rotulo'], 'km': d['km'], 'subida_m': round(sobe), 'percurso': pontos})
json.dump({'nome': c['nome'], 'cidade': 'Piracicaba', 'fonte': 'percurso do Portal (sem altitude) + terreno terrarium; ver scripts/percurso/altitude-portal.py', 'corrida_distancias': saida}, open(dst, 'w'), ensure_ascii=False)
