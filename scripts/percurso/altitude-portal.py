# Percurso do Portal sem altitude (todos os pontos com 0) -> arquivo local com a altitude do terreno.
# O GPS do Portal da Run for Girls veio sem altitude; sem ela o corredor ficaria a 0 m e o Mundo Real a ~470 m.
# Mantém a geometria do Portal (mesmos pontos, só mais densos, a cada ~10 m, em linha reta entre eles) e põe a altitude
# do terreno (terrarium z14, interpolação bilinear) suavizada em ±120 m (o terreno do mapa tem ruído de prédios e árvores). Não escreve nada no Portal.
# Com a pasta do Mundo Real (4º argumento) a altitude vem do relevo.bin dela (Copernicus DEM, o mesmo chão que o jogo desenha: o
# corredor fica rente ao chão); sem ela, vem do terrarium. Uso: python3 scripts/percurso/altitude-portal.py <corrida.json do Portal> <saida.json> <cache de tiles> [public/mundo/<slug>]
# Prova que atravessa rio ou passa no pé de encosta (Maratona de Piracicaba): AGUA=1 não usa a altura da água (o tabuleiro da ponte liga uma margem à
# outra em linha reta) e deixa a prova pelo menos 4 m acima do rio nos 100 m ao lado dele (o satélite espalha o nível da água pela margem);
# RAMPA=6 corta o que passar de 6% (o ponto do satélite tem 30 m e mistura a encosta com o caminho plano que passa no pé dela).
# PASSAGENS=1: onde a prova passa duas vezes no mesmo lugar, a altitude é uma só (a ponte e o corte da rampa mexiam numa passagem e na outra não, e o
# cruzamento da prova com ela mesma ficava com 1,5 m de degrau).
# LADEIRA=8: depois de tudo, nenhuma subida passa de 8% ao longo da prova, nem de LADO=2 (%) de uma passagem para outra a menos de 45 m (e aos poucos até 70 m) (Maratona de Piracicaba,
# 21K, 30K e 42K: perto do rio, a prova passa a 482 m e, 14 m ao lado, a 489 m; ficavam 15% de ladeira e as ruas do cruzamento em pé). Sobe o baixo e corta o alto por igual.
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
AGUA, RAMPA = os.environ.get('AGUA') == '1' and MUNDO, float(os.environ.get('RAMPA') or 0) / 100
if AGUA:
    from scipy import ndimage
    agua = np.array(Image.open(f'{MUNDO}/cobertura.png')) == 80
    grupos, _ = ndimage.label(agua, np.ones((3, 3))); area = np.bincount(grupos.ravel()); area[0] = 0
    rio = (area > 2000)[grupos]  # só o rio (mais de 20 ha); o lago do parque não conta
    dAgua = ndimage.distance_transform_edt(~agua) * 10; dRio, (iR, jR) = ndimage.distance_transform_edt(~rio, return_indices=True); dRio *= 10
def ajustar(v, h):
    if AGUA:
        cel = []
        for la, lo in v: x, y = TR.transform(lo, la); cel.append((min(agua.shape[0] - 1, max(0, int((-y - Z0) / 10))), min(agua.shape[1] - 1, max(0, int((x - X0) / 10)))))
        for i, (a, b) in enumerate(cel):
            if rio.any() and dRio[a, b] <= 100:
                r, c = iR[a, b], jR[a, b]; g, k = int((r * 10 + 5) / PASSO), int((c * 10 + 5) / PASSO)
                h[i] = max(h[i], float(np.median(R[max(0, g - 2):g + 3, max(0, k - 2):k + 3][rio[max(0, g - 2) * 2:(g + 3) * 2:2, max(0, k - 2) * 2:(k + 3) * 2:2][:R[max(0, g - 2):g + 3].shape[0]]])) + 4)
        bom = [i for i, (a, b) in enumerate(cel) if dAgua[a, b] > 12]
        h = list(np.interp(range(len(h)), bom, [h[i] for i in bom]))
    if RAMPA:
        passo = [dist(a, b) * RAMPA for a, b in zip(v, v[1:])]
        for i in range(1, len(h)): h[i] = min(h[i], h[i - 1] + passo[i - 1])
        for i in range(len(h) - 2, -1, -1): h[i] = min(h[i], h[i + 1] + passo[i])
    return h
def igualar(v, h, perto=12, longe=32, voltas=60):
    n = len(h); pares = []
    for i in range(n):
        for j in range(i + 12, n):
            if abs(v[i][0] - v[j][0]) < 4e-4 and abs(v[i][1] - v[j][1]) < 4e-4:
                d = dist(v[i], v[j])
                if d < longe: pares.append((i, j, min(1, (longe - d) / (longe - perto))))
    for _ in range(voltas):
        soma, peso = [0.0] * n, [0.0] * n
        for i, j, w in pares: soma[i] += w * h[j]; peso[i] += w; soma[j] += w * h[i]; peso[j] += w
        h = [(a + s) / (1 + p) for a, s, p in zip(h, soma, peso)]
        h = [h[i] if i in (0, n - 1) else (h[i - 1] + 2 * h[i] + h[i + 1]) / 4 for i in range(n)]
    print('  passagens no mesmo lugar: diferença máxima', round(max([abs(h[i] - h[j]) for i, j, w in pares if w == 1] or [0]), 2), 'm')
    return h
LADEIRA = float(os.environ.get('LADEIRA') or 0) / 100
def ladeira(v, h, perto=12, longe=70, lado=float(os.environ.get('LADO') or 10) / 100):
    import heapq
    n = len(h); viz = [[] for _ in range(n)]
    def liga(i, j, m): viz[i].append((j, m)); viz[j].append((i, m))
    for i in range(1, n): liga(i - 1, i, dist(v[i - 1], v[i]) * LADEIRA)
    for i in range(n):
        for j in range(i + 12, n):
            if abs(v[i][0] - v[j][0]) < 8e-4 and abs(v[i][1] - v[j][1]) < 8e-4:
                d = dist(v[i], v[j])
                if d < longe: liga(i, j, 0.02 * min(d, perto) + lado * max(0, min(d, 45) - perto) + 0.15 * max(0, d - 45))
    def corta(h):  # o maior perfil por baixo de h que respeita os limites (caminho mais curto a partir dos pontos baixos)
        h = list(h); fila = [(a, i) for i, a in enumerate(h)]; heapq.heapify(fila)
        while fila:
            a, i = heapq.heappop(fila)
            if a > h[i]: continue
            for j, m in viz[i]:
                if a + m < h[j] - 1e-9: h[j] = a + m; heapq.heappush(fila, (h[j], j))
        return h
    baixo, alto = corta(h), [-x for x in corta([-x for x in h])]
    r = [(a + b) / 2 for a, b in zip(baixo, alto)]
    for _ in range(8): r = [r[i] if i in (0, n - 1) else (r[i - 1] + 2 * r[i] + r[i + 1]) / 4 for i in range(n)]
    print('  ladeira: até', round(max(abs(a - b) for a, b in zip(r, h)), 1), 'm de diferença, em', sum(abs(a - b) > 0.5 for a, b in zip(r, h)), 'de', n, 'pontos')
    return r
saida = []
for d in c['corrida_distancias']:
    p = d['percurso']
    v = [(p[0][0], p[0][1])]
    for a, b in zip(p, p[1:]):
        n = max(1, round(dist(a, b) / 10))
        for k in range(1, n + 1): t = k / n; v.append((a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t))
    bruta = ajustar(v, [alt(la, lo) for la, lo in v])
    J = 12; N = len(bruta)
    alts = [sum(bruta[min(N - 1, max(0, i + k))] for k in range(-J, J + 1)) / (2 * J + 1) for i in range(N)]
    if os.environ.get('PASSAGENS') == '1': alts = igualar(v, alts)
    if LADEIRA: alts = ladeira(v, alts)
    sobe = sum(max(0, b - a) for a, b in zip(alts, alts[1:]))
    pontos = [[round(la, 6), round(lo, 6), round(h, 1)] for (la, lo), h in zip(v, alts)]
    print(d['rotulo'], f'{sum(dist(a, b) for a, b in zip(v, v[1:])):.0f} m', len(pontos), 'pontos, sobe', round(sobe), 'm, altitude', round(min(alts)), '-', round(max(alts)))
    saida.append({'rotulo': d['rotulo'], 'km': d['km'], 'subida_m': round(sobe), 'percurso': pontos})
json.dump({'nome': c['nome'], 'cidade': c.get('cidade') or '', 'fonte': 'percurso do Portal (sem altitude) + terreno terrarium; ver scripts/percurso/altitude-portal.py', 'corrida_distancias': saida}, open(dst, 'w'), ensure_ascii=False)
