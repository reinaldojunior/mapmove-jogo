# Reconstrução urbana do percurso inteiro: divide a faixa em volta dos percursos da prova em quadrados de 300 m,
# roda extrair → classificar em cada um e junta tudo num arquivo só para o jogo.
# Uso: python3 scripts/urbano/percurso.py <slug> <pasta de trabalho>   → public/urbano/<slug>/percurso.json
#
#  - faixa: 150 m para cada lado dos percursos (é o que se vê correndo; além disso ficam as casinhas de sempre);
#  - OSM baixado uma vez para a área toda (Overpass; se falhar, API oficial em pedaços de 1 km);
#  - Google Open Buildings lido em fluxo uma vez (openbuildings.py) e repartido entre os quadrados;
#  - CBERS-4A lido por janela em cada quadrado (extrair.py, sem a referência Esri);
#  - cada casa pertence a um quadrado só (centro dentro dele), então não há casa repetida.
#
# Opções (por ambiente):
#   SEM_CBERS=1       sem o satélite do INPE: só a cor do telhado é estimada (classificar.py)
#   VIADUTOS=a+b,c+d:45:0   vias do OSM que passam POR CIMA da prova (as duas mãos juntas com +): saem das ruas (senão a malha põe
#                     asfalto sobre a pista, o defeito de Campinas) e viram um tabuleiro só no campo `viadutos`, que o jogo
#                     levanta. :45:0 = a rampa segue 45 m na rua depois da ponta inicial da primeira via e 0 m depois da final
#   FORA_VIAS=id,id   vias do OSM que não viram rua: alça de viaduto que passa a 2 m do eixo da prova (Maratona de Piracicaba 21K) ou o tabuleiro
#                     do elevado por onde a própria prova passa (Meia de São Paulo: é o jogo que levanta)
#   SEM_PATIO=1       corredor de estacionamento e entrada de garagem não viram rua (tinham 5 m de asfalto, calçada e fim no nada)
#   LIMPA_PISTA=1     tira contorno do Open Buildings que cai na pista da prova, no córrego ou no meio de uma rua (detecção errada)
#   SEM_CASAS=1       aceita prova sem nenhuma casa (a Virada: a cidade nova desenha os prédios); sem isso, 0 casas é erro
import sys, os, json, math, subprocess, time
import numpy as np
from pyproj import Transformer, CRS

slug, TRAB = sys.argv[1], sys.argv[2]
RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DADOS = os.environ.get('DADOS') or f'{RAIZ}/public/mundo/{slug}/dados.json'  # outra pasta do Mundo Real: DADOS=public/rustica-nova/dados.json
SAIDA = f'{RAIZ}/public/urbano/{slug}/percurso.json'
D = json.load(open(DADOS))
LOCAL = CRS.from_proj4(f"+proj=tmerc +lat_0={D['lat0']} +lon_0={D['lon0']} +k=1 +x_0=0 +y_0=0 +ellps=WGS84 +units=m +no_defs")
para_geo = Transformer.from_crs(LOCAL, 'EPSG:4326', always_xy=True)
para_local = Transformer.from_crs('EPSG:4326', LOCAL, always_xy=True)
def geo(x, z): lo, la = para_geo.transform(x, -z); return la, lo
def local(la, lo): x, y = para_local.transform(lo, la); return round(x, 2), round(-y, 2)
os.makedirs(TRAB, exist_ok=True)
LADO, FAIXA, MARG = 300, 150, 40
SEM_CBERS = os.environ.get('SEM_CBERS') == '1'; PARES = [(lambda q: ([int(i) for i in q[0].split('+')], [float(x) for x in (q[1:] + [0, 0])[:2]]))(v.split(':')) for v in os.environ.get('VIADUTOS', '').split(',') if v]
VIADUTOS = {i for ids, _ in PARES for i in ids}
FORA_VIAS = {int(i) for i in os.environ.get('FORA_VIAS', '').split(',') if i}
SCR = os.path.dirname(os.path.abspath(__file__))
env = dict(os.environ, SEM_ESRI='1', CURL_CA_BUNDLE=os.environ.get('CURL_CA_BUNDLE', '/root/.ccr/ca-bundle.crt'))

# 1) quadrados que encostam na faixa dos percursos
pts = []
for p in D['percursos'].values():
    for (ax, az, *_), (bx, bz, *_) in zip(p[:-1], p[1:]):
        n = max(1, int(math.hypot(bx - ax, bz - az) / 10))
        pts += [(ax + (bx - ax) * k / n, az + (bz - az) * k / n) for k in range(n + 1)]
pts = np.array(pts)
quad = set()
for x, z in pts:
    for i in range(int(math.floor((x - FAIXA) / LADO)), int(math.floor((x + FAIXA) / LADO)) + 1):
        for j in range(int(math.floor((z - FAIXA) / LADO)), int(math.floor((z + FAIXA) / LADO)) + 1):
            # distância do ponto ao quadrado
            dx = max(i * LADO - x, 0, x - (i + 1) * LADO); dz = max(j * LADO - z, 0, z - (j + 1) * LADO)
            if math.hypot(dx, dz) <= FAIXA: quad.add((i, j))
quad = sorted(quad)
print(len(quad), 'quadrados de', LADO, 'm')
X0 = min(i for i, _ in quad) * LADO - MARG; X1 = (max(i for i, _ in quad) + 1) * LADO + MARG
Z0 = min(j for _, j in quad) * LADO - MARG; Z1 = (max(j for _, j in quad) + 1) * LADO + MARG

# 2) OSM da área toda (cache)
osmTudo = f'{TRAB}/osm-tudo.json'
if not os.path.exists(osmTudo):
    la_s, lo_w = geo(X0, Z1); la_n, lo_e = geo(X1, Z0)
    S, N, W, E = min(la_s, la_n), max(la_s, la_n), min(lo_w, lo_e), max(lo_w, lo_e)
    els = None
    q = f'[out:json][timeout:180];(way["building"]({S},{W},{N},{E});way["highway"]({S},{W},{N},{E});way["landuse"]({S},{W},{N},{E});way["barrier"]({S},{W},{N},{E}););out geom;'
    for url in ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter', 'https://overpass.private.coffee/api/interpreter']:
        r = subprocess.run(['curl', '-sS', '--max-time', '240', '--data-urlencode', f'data={q}', url], capture_output=True)
        if r.stdout[:1] == b'{':
            els = [e for e in json.loads(r.stdout)['elements'] if e['type'] == 'way']; print('OSM via', url); break
        print('overpass falhou', url, r.stdout[:80])
    if els is None:  # API oficial: pedaços de ~1 km (limite de 50 mil nós por pedido)
        import xml.etree.ElementTree as ET
        vistos, els = set(), []
        passo = 0.009
        la = S
        while la < N:
            lo = W
            while lo < E:
                for tent in range(4):
                    r = subprocess.run(['curl', '-sS', '--max-time', '120', '-A', os.environ.get('UA_OSM') or 'MapmoveRun/1.0',
                                        f'https://api.openstreetmap.org/api/0.6/map?bbox={lo},{la},{min(E, lo + passo)},{min(N, la + passo)}'], capture_output=True)
                    if r.stdout[:5] == b'<?xml': break
                    time.sleep(5 * (tent + 1))
                raiz = ET.fromstring(r.stdout); nos = {n.get('id'): (float(n.get('lat')), float(n.get('lon'))) for n in raiz.iter('node')}
                for w in raiz.iter('way'):
                    if w.get('id') in vistos: continue
                    vistos.add(w.get('id'))
                    g = [{'lat': nos[x.get('ref')][0], 'lon': nos[x.get('ref')][1]} for x in w.findall('nd') if x.get('ref') in nos]
                    els.append({'type': 'way', 'id': int(w.get('id')), 'tags': {t.get('k'): t.get('v') for t in w.findall('tag')}, 'geometry': g})
                lo += passo
            la += passo
        print('OSM via api.openstreetmap.org,', len(els), 'vias')
    json.dump({'elements': els}, open(osmTudo, 'w'))
OSM = json.load(open(osmTudo))['elements']
for e in OSM:  # caixa de cada via, no plano local, para repartir entre os quadrados
    g = e.get('geometry') or []
    xs = [local(p['lat'], p['lon']) for p in g] if g else []
    e['_cx'] = (min(x for x, _ in xs), min(z for _, z in xs), max(x for x, _ in xs), max(z for _, z in xs)) if xs else None

# 3) Open Buildings da área toda (cache)
geral = f'{TRAB}/geral'
os.makedirs(geral, exist_ok=True)
if not os.path.exists(f'{geral}/ob.json'):
    json.dump({'caixa': [X0, Z0, X1, Z1]}, open(f'{geral}/osm.json', 'w'))
    subprocess.run(['python3', f'{SCR}/openbuildings.py', DADOS, geral], check=True, env=env)
OB = json.load(open(f'{geral}/ob.json'))['predios']
print(len(OB), 'prédios do Open Buildings na área')
if os.environ.get('LIMPA_PISTA') == '1':
    from shapely.geometry import LineString, Polygon
    from shapely.ops import unary_union
    linhas = [LineString([(p[0], p[1]) for p in v]).buffer(6) for v in D['percursos'].values()]
    linhas += [LineString([local(p['lat'], p['lon']) for p in e['geometry']]).buffer(3) for e in OSM
               if e.get('tags', {}).get('waterway') in ('river', 'stream', 'canal') and len(e.get('geometry') or []) > 1 and e['tags'].get('tunnel') not in ('yes', 'culvert')]
    faixa = unary_union(linhas); antes = len(OB)
    OB = [o for o in OB if not Polygon(o['p']).buffer(0).intersects(faixa)]
    print(antes - len(OB), 'contornos em cima da pista ou do córrego, fora')

# 4) cada quadrado
casas, ruas, vistas, areas, falhas, viadutos = [], [], set(), [], [], []
CLASSES = ['casa_telha', 'casa_laje', 'casa_simples', 'comercio', 'galpao', 'predio_res']
SEM_PATIO = os.environ.get('SEM_PATIO') == '1'
LARG = {'trunk': 16, 'trunk_link': 8, 'primary_link': 8, 'secondary_link': 7, 'tertiary_link': 7, 'pedestrian': 6, 'primary': 15, 'secondary': 13, 'tertiary': 11, 'residential': 8, 'unclassified': 8, 'living_street': 7, 'service': 5}
for n, (i, j) in enumerate(quad):
    W = f'{TRAB}/q_{i}_{j}'; os.makedirs(W, exist_ok=True)
    qx0, qz0, qx1, qz1 = i * LADO, j * LADO, (i + 1) * LADO, (j + 1) * LADO
    cx, cz = qx0 + LADO / 2, qz0 + LADO / 2
    m = MARG + 40
    if not os.path.exists(f'{W}/overpass.json'):
        sel = [e for e in OSM if e['_cx'] and e['_cx'][2] >= qx0 - m and e['_cx'][0] <= qx1 + m and e['_cx'][3] >= qz0 - m and e['_cx'][1] <= qz1 + m]
        json.dump({'elements': [{k: v for k, v in e.items() if k != '_cx'} for e in sel]}, open(f'{W}/overpass.json', 'w'))
    if not os.path.exists(f'{W}/osm.json' if SEM_CBERS else f'{W}/cbers.npy'):
        la, lo = geo(cx, cz)
        # o extrair.py centra pela lat/lon: a volta pela projeção é exata no centímetro
        r = subprocess.run(['python3', f'{SCR}/extrair.py', DADOS, repr(la), repr(lo), str(LADO), W], env=env, capture_output=True, text=True)
        if r.returncode: print('extrair falhou', i, j, r.stderr[-300:]); falhas.append((i, j)); continue
    obq = [o for o in OB if any(qx0 - MARG <= x <= qx1 + MARG and qz0 - MARG <= z <= qz1 + MARG for x, z in o['p'])]
    json.dump({'predios': obq}, open(f'{W}/ob.json', 'w'))
    r = subprocess.run(['python3', f'{SCR}/classificar.py', W], env=env, capture_output=True, text=True)
    if r.returncode: print('classificar falhou', i, j, r.stderr[-300:]); falhas.append((i, j)); continue
    C = json.load(open(f'{W}/construcoes.json'))
    nq = 0
    for k, c in enumerate(C['construcoes']):
        if c['fonte'] == 'osm': continue  # prédios do OSM continuam com o sistema de sempre
        if not (qx0 <= c['x'] < qx1 and qz0 <= c['z'] < qz1): continue
        casas.append([CLASSES.index(c['classe']), c['x'], c['z'], c['giro'], c['larg'], c['fundo'], c.get('andares') or 1,
                      (len(casas) * 7919) % 1000] + ([c['livre']] if c['fonte'] == 'ob' else [])); nq += 1
    areas.append([qx0, qz0, qx1, qz1])
    print(f'{n + 1}/{len(quad)} q_{i}_{j}: {nq} casas', flush=True)

# 5) ruas, água e campos do OSM na área toda: lago/represa/açude (polígono), córrego/rio (linha) e campo de futebol (polígono)
pts = lambda e: [[round(x, 2), round(z, 2)] for x, z in (local(p['lat'], p['lon']) for p in e['geometry'])]
aguas, corregos, campos = [], [], []
LARG_AGUA = {'river': 8, 'canal': 4, 'stream': 2.2, 'drain': 1.5, 'ditch': 1.2}
for e in OSM:
    t, g = e.get('tags', {}), e.get('geometry') or []
    if len(g) < 2: continue
    # ruas: todas as da área (não só as do corredor das casas); ficam mais realistas e os carros têm por onde ir
    if e['id'] in FORA_VIAS: continue
    if SEM_PATIO and t.get('service') in ('parking_aisle', 'driveway', 'drive-through'): continue
    if t.get('highway') in LARG and t.get('area') != 'yes' and t.get('tunnel') != 'yes':
        # pista dupla (uma via por sentido): cada via com a metade da largura; com o número de faixas, 3,4 m cada
        w = LARG[t['highway']]
        mao = 1 if t.get('oneway') in ('yes', '-1', '1') else 0
        if mao: w = max(6, round(w * 0.55, 1))
        try: fx = max(0, int(t.get('lanes', ''))); w = min(w, fx * 3.4 + 1)
        except ValueError: fx = 0
        # [largura, pontos, tipo da via (OSM highway), 1 se ponte/viaduto, 1 se mão única (pontos no sentido do
        # trânsito), faixas (0 = sem a informação)]: a rede (src/redeRuas.js) junta os trechos pelos nós em comum; a ponte
        # não segue o chão nem mexe nele; mão e faixas decidem a pintura e o canteiro
        P = pts(e)
        if t.get('oneway') == '-1': P = P[::-1]
        if e['id'] in FORA_VIAS: continue
        if e['id'] in VIADUTOS: viadutos.append({'id': e['id'], 'larg': w, 'p': P, 'tipo': t['highway'], 'nome': t.get('name'), 'faixas': fx}); continue
        ruas.append([w, P, t['highway'], 1 if t.get('bridge') not in (None, 'no') else 0, mao, fx]); continue
    fechado = len(g) > 3 and g[0] == g[-1]
    if fechado and (t.get('natural') == 'water' or t.get('landuse') in ('reservoir', 'basin')) and t.get('water') not in ('swimming_pool',):
        aguas.append(pts(e)[:-1])
    elif t.get('waterway') in LARG_AGUA and t.get('tunnel') not in ('yes', 'culvert') and t.get('layer', '0')[:1] != '-':
        corregos.append([LARG_AGUA[t['waterway']], pts(e)])
    elif fechado and t.get('leisure') == 'pitch' and t.get('sport', 'soccer') in ('soccer', 'multi'):
        campos.append(pts(e)[:-1])
print(len(ruas), 'ruas,', len(aguas), 'lagos,', len(corregos), 'córregos,', len(campos), 'campos (área toda)')

# quadrado que falhou ou prova sem casa nenhuma: para aqui e não grava (em Ribeirão o INPE recusou os 25 quadrados e o arquivo
# saiu sem casas como se estivesse certo)
if falhas or (not casas and os.environ.get('SEM_CASAS') != '1'): sys.exit(f'ERRO: {len(falhas)} quadrado(s) falharam e {len(casas)} casas; nada foi gravado')
if len(viadutos) != len(VIADUTOS): sys.exit(f'ERRO: {len(viadutos)} de {len(VIADUTOS)} viadutos achados')
if os.environ.get('LIMPA_PISTA') == '1':  # casa com mais de 10 m² em cima do asfalto de uma rua (contorno errado do Open Buildings)
    from shapely import STRtree
    leitos = [LineString(r[1]).buffer(r[0] / 2) for r in ruas if len(r[1]) > 1 and r[2] != 'service']; arv = STRtree(leitos); antes = len(casas)
    def no_asfalto(c):
        ux, uz, fx, fz = math.cos(c[3]), -math.sin(c[3]), math.sin(c[3]), math.cos(c[3])
        h = Polygon([(c[1] + ux * a * c[4] / 2 + fx * b * c[5] / 2, c[2] + uz * a * c[4] / 2 + fz * b * c[5] / 2) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))])
        return sum(h.intersection(leitos[j]).area for j in arv.query(h))
    casas = [c for c in casas if no_asfalto(c) <= 10]; print(antes - len(casas), 'casas em cima de rua, fora')
# cada viaduto: um tabuleiro só (a linha do meio das duas mãos); a rampa pedida é tirada da rua que continua depois da ponta
def reamostra(P, n):
    ac = [0]
    for a, b in zip(P, P[1:]): ac.append(ac[-1] + math.dist(a, b))
    r, k = [], 0
    for q in range(n + 1):
        t = ac[-1] * q / n
        while k < len(P) - 2 and ac[k + 1] < t: k += 1
        f = (t - ac[k]) / ((ac[k + 1] - ac[k]) or 1); r.append([P[k][0] + (P[k + 1][0] - P[k][0]) * f, P[k][1] + (P[k + 1][1] - P[k][1]) * f])
    return r
def tirar_rampa(ponta, m):
    for r in ruas:
        for vira in (0, 1):
            P = r[1][::-1] if vira else r[1]
            if math.dist(P[0], ponta) > 0.5: continue
            tir, ac = [P[0]], 0
            for k in range(1, len(P)):
                s = math.dist(P[k - 1], P[k])
                if ac + s > m:
                    f = (m - ac) / s; c = [round(P[k - 1][0] + (P[k][0] - P[k - 1][0]) * f, 2), round(P[k - 1][1] + (P[k][1] - P[k - 1][1]) * f, 2)]
                    resto = [c] + P[k:]; r[1] = resto[::-1] if vira else resto; return tir + [c]
                ac += s; tir.append(P[k])
            sys.exit('ERRO: a rua depois do viaduto é mais curta que a rampa')
    sys.exit('ERRO: nenhuma rua continua depois da ponta do viaduto')
tab, por = [], {v['id']: v for v in viadutos}
for ids, (r0, r1) in PARES:
    vs = [por[i] for i in ids]; L = []
    for v in vs:
        P = v['p'] if math.dist(v['p'][0], vs[0]['p'][0]) < math.dist(v['p'][-1], vs[0]['p'][0]) else v['p'][::-1]
        if r0: P = tirar_rampa(P[0], r0)[::-1][:-1] + P
        if r1: P = P + tirar_rampa(P[-1], r1)[1:]
        L.append(reamostra(P, 60))
    meio = [[sum(l[k][0] for l in L) / len(L), sum(l[k][1] for l in L) / len(L)] for k in range(61)]
    afast = max((math.dist(L[0][k], L[-1][k]) for k in range(61)), default=0)
    tab.append({'nome': vs[0]['nome'], 'ids': ids, 'larg': round(max(v['larg'] for v in vs) + afast, 1), 'maos': len(vs), 'p': [[round(x, 2), round(z, 2)] for x, z in meio]})
viadutos = tab
out = {'versao': 2, 'classes': CLASSES, 'lado': LADO, 'areas': areas, 'casas': casas, 'predios': [], 'ruas': ruas,
       'aguas': aguas, 'corregos': corregos, 'campos': campos,
       'creditos': 'Construções: © colaboradores do OpenStreetMap (ODbL) · CBERS-4A/INPE (CC BY 4.0), modificado · Google Open Buildings (CC BY 4.0)'}
if SEM_CBERS: out['creditos'] = 'Construções: © colaboradores do OpenStreetMap (ODbL) · Google Open Buildings (CC BY 4.0)'
if viadutos: out['viadutos'] = viadutos
os.makedirs(os.path.dirname(SAIDA), exist_ok=True)
json.dump(out, open(SAIDA, 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(casas), 'casas,', len(ruas), 'ruas,', len(areas), 'quadrados →', SAIDA, os.path.getsize(SAIDA), 'bytes')
