# Reconstrução urbana, etapa 2b: cruza o OSM com o CBERS-4A e gera a lista de construções do quarteirão.
# Uso: python3 scripts/urbano/classificar.py <pasta do extrair.py>   → construcoes.json (na mesma pasta)
#
# Método (sem IA, só numpy/scipy/PIL):
#  1. prédios do OSM entram como estão (contorno, tipo, andares) e marcam a área deles como ocupada;
#  2. no resto, "construído" = pixel do CBERS que não é vegetação, não é sombra forte e fica fora da rua e da calçada;
#  3. cada pixel pertence à rua mais perto (divisão de Voronoi): é assim que a quadra se divide entre lotes de frente
#     para ruas diferentes (fundo com fundo);
#  4. ao longo de cada rua, a largura do lote sai da repetição das cores do telhado (autocorrelação, 4,5–12 m);
#  5. cada lote vira uma construção retangular de frente para a rua, com o fundo medido pela ocupação;
#  6. classe pela área, cor do telhado e etiquetas do OSM; confiança 2 (OSM confirmado pelo CBERS), 1 (só CBERS), 0 (só OSM).
import sys, os, json, math, re
import numpy as np
from scipy import ndimage
from PIL import Image, ImageDraw

W = sys.argv[1]
O = json.load(open(f'{W}/osm.json')); X0, Z0, X1, Z1 = O['caixa']; cx, cz = O['centro']; L = O['lado']
# SEM_CBERS=1 (INPE fora do ar): posição, tamanho, recuo, loja e galpão continuam vindo do Open Buildings e do OSM; só a cor do
# telhado é estimada, com sorteio fixo pela posição (55% telha; do resto, 45% laje: as proporções medidas em Campinas, Americana
# e Indaiatuba com o CBERS). O Sentinel-2 não serve para isso: só concorda com o CBERS em 47 a 66% das casas
SEM_CBERS = os.environ.get('SEM_CBERS') == '1'
A = np.zeros((3, round(Z1 - Z0), round(X1 - X0)), np.float32) if SEM_CBERS else np.load(f'{W}/cbers.npy').astype(np.float32)  # (3, H, Wd), 1 px = 1 m (amostrado de 2 m)
def sorteio(x, z, k): return (math.sin(x * 39.3467 + z * 11.1353 + k * 7.13) * 24634.6345) % 1
H, Wd = A.shape[1:]
r, g, b = A
lum = (r + g + b) / 3
P = 1.0
def px(x, z): return ((x - X0) / P, (z - Z0) / P)
dentro_q = np.zeros((H, Wd), bool)
q0 = [int((cx - L / 2 - X0) / P), int((cz - L / 2 - Z0) / P)]; dentro_q[q0[1]:q0[1] + int(L / P), q0[0]:q0[0] + int(L / P)] = True

# --- ruas do OSM: leito (largura pela categoria) + calçada de 2,5 m
LARG = {'motorway': 22, 'trunk': 18, 'primary': 15, 'secondary': 13, 'tertiary': 11, 'residential': 8, 'unclassified': 8, 'service': 5, 'living_street': 7}
RUAS = [w for w in O['ruas'] if w['tags'].get('highway') in LARG]
tela_rua = Image.new('I', (Wd, H), 0); dr = ImageDraw.Draw(tela_rua)
leito = Image.new('L', (Wd, H), 0); dl = ImageDraw.Draw(leito)
for i, w in enumerate(RUAS):
    pts = [px(*p) for p in w['p']]
    dr.line(pts, fill=i + 1, width=1)
    dl.line(pts, fill=255, width=int(LARG[w['tags']['highway']] / P))
id_rua = np.array(tela_rua); leito = np.array(leito) > 0
dist_eixo, (iy, ix) = ndimage.distance_transform_edt(id_rua == 0, return_indices=True)
rua_de = id_rua[iy, ix]  # rua mais perto de cada pixel (Voronoi)
calcada = ndimage.binary_dilation(leito, iterations=int(2.5 / P)) & ~leito

# --- prédios do OSM
predios_osm = []
ocupado = Image.new('L', (Wd, H), 0); do = ImageDraw.Draw(ocupado)
for bld in O['predios']:
    do.polygon([px(*p) for p in bld['p']], fill=255)
ocupado = np.array(ocupado) > 0

# --- construído pelo CBERS
exg = 2 * g - r - b                                   # excesso de verde
veg = (exg > 18) & (g > 60)
sombra = lum < 45
construido = ~veg & ~sombra & ~leito & ~calcada & ~ocupado
construido = ndimage.binary_opening(construido, iterations=1)

# --- direção de cada rua no ponto mais perto
def direcao(w, x, z):
    best, d = None, 1e9
    for (ax, az), (bx, bz) in zip(w['p'][:-1], w['p'][1:]):
        vx, vz = bx - ax, bz - az; ll = vx * vx + vz * vz or 1
        t = max(0, min(1, ((x - ax) * vx + (z - az) * vz) / ll)); qx, qz = ax + t * vx, az + t * vz
        dd = math.hypot(x - qx, z - qz)
        if dd < d: d, best = dd, (vx / math.sqrt(ll), vz / math.sqrt(ll), qx, qz)
    return best

construcoes = []
# 1) OSM: entram como estão; confirmados pela ocupação do CBERS dentro do contorno (sem a máscara de ocupado)
cons_cbers = ~veg & ~sombra
# etiqueta de número do OSM vem como a pessoa digitou: '5', '5,5', '12 m', '3;4'
def numero(v, inteiro=False):
    m = re.match(r'\s*(\d+(?:[.,]\d+)?)', str(v or '')); x = float(m[1].replace(',', '.')) if m else None
    return int(x) if inteiro and x is not None else x

for bld in O['predios']:
    m = Image.new('L', (Wd, H), 0); ImageDraw.Draw(m).polygon([px(*p) for p in bld['p']], fill=255); m = np.array(m) > 0
    if not (m & dentro_q).any(): continue
    frac = float(cons_cbers[m].mean()) if m.any() else 0
    t = bld['tags']; tipo = t.get('building', 'yes')
    nv = t.get('building:levels'); h = t.get('height')
    classe = 'galpao' if tipo in ('warehouse', 'industrial') else 'predio_res' if tipo == 'apartments' else 'comercio' if tipo in ('commercial', 'retail') else 'casa_telha'
    construcoes.append({'fonte': 'osm', 'osm_id': bld['id'], 'classe': classe, 'contorno': [list(p) for p in bld['p']],
                        'andares': numero(nv, True), 'altura': numero(h),
                        'conf': 2 if frac > 0.5 else 0, 'ocupacao_cbers': round(frac, 2)})

# 2a) Google Open Buildings (se o openbuildings.py rodou): contorno real de cada casa, tirado de imagem de alta resolução.
#     Vira um retângulo alinhado com a rua mais perto (frente para ela); o CBERS só dá a cor do telhado.
OB = json.load(open(f'{W}/ob.json'))['predios'] if os.path.exists(f'{W}/ob.json') else None
if OB is not None:
    for o in OB:
        if o['conf'] < 0.7 or o['area'] < 12: continue
        m = Image.new('L', (Wd, H), 0); ImageDraw.Draw(m).polygon([px(*p) for p in o['p']], fill=255); m = np.array(m) > 0
        if not m.any(): continue
        zz, xx = np.nonzero(m)
        if not dentro_q[int(zz.mean()), int(xx.mean())]: continue      # centro fora do quarteirão
        if ocupado[m].mean() > 0.5: continue                            # já é prédio do OSM
        pts = np.array(o['p'][:-1] if o['p'][0] == o['p'][-1] else o['p'])
        mx, mz = pts.mean(0)
        dist_rua = [(math.hypot(mx - q[2], mz - q[3]), q, w) for w in RUAS for q in [direcao(w, mx, mz)]]
        _, (ux, uz, qx, qz), w = min(dist_rua, key=lambda t: t[0])
        nx, nz = -uz, ux
        s_ = (pts[:, 0] - qx) * ux + (pts[:, 1] - qz) * uz; d_ = (pts[:, 0] - qx) * nx + (pts[:, 1] - qz) * nz
        lado = 1 if d_.mean() > 0 else -1
        a_, b_ = s_.min(), s_.max(); da = np.abs(d_); frente, fundo = da.min(), da.max()
        larg, prof = b_ - a_, fundo - frente
        if larg < 2.5 or prof < 2.5: continue
        # contorno em L ou torto: o retângulo envolvente invade o vizinho. Encolhe até a área do contorno real
        # (no máximo 25%), mantendo a frente no lugar
        xs, zs = pts[:, 0], pts[:, 1]
        area_real = 0.5 * abs(np.dot(xs, np.roll(zs, 1)) - np.dot(zs, np.roll(xs, 1)))
        k = min(1.0, max(0.75, math.sqrt(area_real / (larg * prof))))
        cs = (a_ + b_) / 2; a_, b_ = cs - larg * k / 2, cs + larg * k / 2; larg, prof = larg * k, prof * k; fundo = frente + prof
        sm, dm = (a_ + b_) / 2, lado * (frente + fundo) / 2
        x, z = qx + ux * sm + nx * dm, qz + uz * sm + nz * dm
        fx, fz = -lado * nx, -lado * nz
        cr, cg, cb = A[:, m].mean(1)
        telha = cr / cg >= 1.25 and cr - cb >= 8
        if SEM_CBERS: telha = sorteio(x, z, 1) < 0.55
        area = larg * prof
        # espaço livre entre a frente da casa e a calçada (garagem/quintal da frente): ali vai o muro com portão
        hw = w['tags']['highway']
        livre = max(0.0, frente - LARG[hw] / 2 - 2.5)
        # comércio: construção colada na calçada (sem garagem na frente) numa via de passagem; numa rua de bairro,
        # só a construção grande colada na calçada (mercadinho, padaria, oficina)
        loja = livre < 2.5 and ((hw in ('trunk', 'primary', 'secondary', 'tertiary') and area >= 40) or (livre < 1 and area >= 150))
        classe = 'galpao' if area > 600 else 'comercio' if loja else 'casa_telha' if telha else 'casa_?'
        construcoes.append({'fonte': 'ob', 'classe': classe, 'x': round(float(x), 2), 'z': round(float(z), 2),
                            'giro': round(math.atan2(fx, fz), 4), 'larg': round(float(larg), 2), 'fundo': round(float(prof), 2),
                            'livre': round(float(livre), 2), 'telhado': [round(float(cr)), round(float(cg)), round(float(cb))],
                            'rua': w['tags'].get('name'), 'conf_ob': o['conf'], 'conf': 2 if construido[m].mean() > 0.3 else 1})

# 2b) só CBERS (sem Open Buildings): lotes de frente para cada rua
lotes_img = np.zeros((H, Wd), np.int32)
for i, w in enumerate(RUAS if OB is None else []):
    sel = construido & dentro_q & (rua_de == i + 1)
    if sel.sum() < 30: continue
    zz, xx = np.nonzero(sel); X = X0 + (xx + 0.5) * P; Z = Z0 + (zz + 0.5) * P
    # eixo local da rua no centro dos pixels
    ux, uz, qx, qz = direcao(w, X.mean(), Z.mean())
    nx, nz = -uz, ux
    s = (X - qx) * ux + (Z - qz) * uz; d = (X - qx) * nx + (Z - qz) * nz
    for lado in (1, -1):
        k = np.sign(d) == lado
        if k.sum() < 30: continue
        sk, dk = s[k], np.abs(d[k]); cor = A[:, zz[k], xx[k]].T
        s0, s1 = sk.min(), sk.max()
        # perfil de cor ao longo da rua (1 m) → largura do lote pela autocorrelação
        n = int(s1 - s0) + 1; perf = np.zeros((n, 3)); cnt = np.zeros(n)
        ib = np.clip((sk - s0).astype(int), 0, n - 1)
        np.add.at(perf, ib, cor); np.add.at(cnt, ib, 1); perf = perf / np.maximum(cnt, 1)[:, None]
        p1 = perf - perf.mean(0)
        # largura do lote: período dominante da cor dos telhados ao longo da rua (espectro com zeros para ter
        # resolução fina), procurado entre 5 e 9,5 m (frente típica de lote nos bairros de Indaiatuba)
        mod = 7.0
        if n > 25:
            esp = sum(np.abs(np.fft.rfft(p1[:, ch] * np.hanning(n), 2048)) ** 2 for ch in range(3))
            f = np.fft.rfftfreq(2048, d=1.0); ok = (f > 1 / 9.5) & (f < 1 / 5.0)
            if ok.any() and esp[ok].max() > 0: mod = float(1 / f[ok][np.argmax(esp[ok])])
        nl = max(1, round((s1 - s0) / mod)); mod = (s1 - s0) / nl
        for j in range(nl):
            a_, b_ = s0 + j * mod, s0 + (j + 1) * mod
            kk = (sk >= a_) & (sk < b_)
            if kk.sum() < 12: continue
            dd = np.sort(dk[kk]); frente, fundo = np.percentile(dd, 5), np.percentile(dd, 92)
            prof = fundo - frente
            larg = b_ - a_
            area = larg * prof
            if prof < 4 or area < 25: continue
            cr, cg, cb = cor[kk].mean(0)
            # o CBERS PCA puxa para o magenta: a cor absoluta engana. Telha = vermelho bem acima do verde;
            # laje/clara = mais claro que a maioria do quarteirão (limiar relativo, calculado no fim)
            telha = cr / cg >= 1.25 and cr - cb >= 8
            clara = None
            sm = (a_ + b_) / 2; dm = lado * (frente + fundo) / 2
            x = qx + ux * sm + nx * dm; z = qz + uz * sm + nz * dm
            # frente para a rua: o vetor de fundo→rua é -lado*n
            fx, fz = -lado * nx, -lado * nz
            classe = 'galpao' if area > 600 else 'comercio' if (w['tags'].get('highway') in ('primary', 'secondary', 'trunk') and area > 80) else \
                     'casa_telha' if telha else 'casa_?'
            construcoes.append({'fonte': 'cbers', 'classe': classe, 'x': round(float(x), 2), 'z': round(float(z), 2),
                                'giro': round(math.atan2(fx, fz), 4), 'larg': round(float(larg), 2), 'fundo': round(float(prof), 2),
                                'telhado': [round(float(cr)), round(float(cg)), round(float(cb))], 'rua': w['tags'].get('name'),
                                'modulo': round(mod, 2), 'conf': 1})
# laje × simples: brilho do lote comparado com os lotes sem telha do mesmo quarteirão
sem = [c for c in construcoes if c.get('classe') == 'casa_?']
if sem and SEM_CBERS:
    for c in sem: c['classe'] = 'casa_laje' if sorteio(c['x'], c['z'], 2) < 0.45 else 'casa_simples'
elif sem:
    corte = float(np.percentile([sum(c['telhado']) / 3 for c in sem], 55))
    for c in sem: c['classe'] = 'casa_laje' if sum(c['telhado']) / 3 >= corte else 'casa_simples'
# andares: o CBERS não mede altura. Lote estreito e colado no vizinho (geminado) costuma ser sobrado; o resto, térreo.
# Sorteio fixo pela posição (a mesma casa sai igual sempre)
for c in construcoes:
    if c['fonte'] not in ('cbers', 'ob') or c.get('andares'): continue
    sorte = (math.sin(c['x'] * 12.9898 + c['z'] * 78.233) * 43758.5453) % 1
    c['andares'] = 2 if (c['larg'] < 9.5 and c['fundo'] > 12 and sorte < 0.7) or sorte < 0.15 else 1
json.dump({'caixa': O['caixa'], 'centro': O['centro'], 'lado': L, 'construcoes': construcoes}, open(f'{W}/construcoes.json', 'w'), ensure_ascii=False, indent=1)
Image.fromarray((construido * 255).astype(np.uint8)).save(f'{W}/mascara.png')
from collections import Counter
print(len(construcoes), 'construções', Counter(c['classe'] for c in construcoes), 'módulos', sorted({c.get('modulo') for c in construcoes if c.get('modulo')}))
