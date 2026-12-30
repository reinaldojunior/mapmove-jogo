#!/usr/bin/env python3
"""Prepara as duas motos do Meshy para o jogo, do mesmo jeito dos carros: a tinta verde vira cinza neutro com máscara no canal alfa, e o jogo escolhe a cor.
Também tira o emblema inventado do tanque, o triângulo do nariz da scooter e os borrões da placa, apoia as rodas no chão, simplifica a malha em dois níveis e encolhe a textura.
A terceira, "eletrica", é a mesma scooter para andar na rua: sem motor, escapamento e cavalete, e com as rodas à parte, que giram.
Uso: python3 scripts/ecologico/motos.py <pasta com rua.glb e scooter.glb>  ->  public/modelos/motos-parque/"""
import io, json, os, struct, subprocess, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
sys.path.insert(0, 'scripts/ecologico')
from motorhomes import le, dados
from carros import mapas, suave
LADO, SAIDA = 1024, 'public/modelos/motos-parque'
def pinta(nome, A, pos, nor):
    A = A.astype('f4') / 255; r, g, b = A[..., 0], A[..., 1], A[..., 2]; x, y, z = np.abs(pos[..., 0]), pos[..., 1], pos[..., 2]; m = np.maximum(r, b) if nome == 'rua' else b
    k = (g - m) / np.maximum(g, .02) * (r < g * 1.12); ref = np.median(g[(k > .35) & (g > .3)]); lata = suave(*((.12, .3) if nome == 'rua' else (.3, .5)), k) * suave(.2, .4, g / ref); valor = np.clip(g / ref, 0, 1.12)
    resto = A.copy(); verde = (k > .08) & (lata < .5); resto[verde] = resto[verde].min(-1, keepdims=True) * .6 + resto[verde].mean(-1, keepdims=True) * .4 # reflexo da tinta no plástico e na lente: sem cor
    def lisa(q): lata[q] = 1; valor[q] = 1
    if nome == 'rua':
        lisa((y > .385) & (y < .478) & (z > -.05) & (z < .115) & (np.abs(nor[..., 0]) > .5) & (x > .03)) # o emblema do tanque
        placa = (z < -.42) & (y > .285) & (y < .425) & (x < .08) & (nor[..., 2] < -.3) & ((resto.max(-1) > .3) | (x < .055)) & (resto.max(-1) - resto.min(-1) < .12); resto[placa] = (.74, .74, .73); lata[placa] = 0
    else: lisa((y > .3) & (y < .497) & (x < .06) & (z > .2) & (nor[..., 2] > .2)) # o triângulo e as letras inventadas do nariz
    fina = (valor < .62) & (resto.max(-1) < .3); lata = np.where(fina, np.maximum(lata, nd.grey_closing(lata, 7)), lata); valor = np.where(fina & (lata > .5), np.clip(valor, .1, .5), valor); valor *= suave(.6, .97, nd.gaussian_filter(lata, 1.2))
    C = resto * (1 - lata[..., None]) + (valor * .88)[..., None] * lata[..., None]; return (np.clip(np.dstack([C, .5 + lata / 2]), 0, 1) * 255).round().astype('u1')
def lisas(P, I, quina=42):
    """normais suaves em cada canto de face: junta as faces vizinhas que dobram menos que a quina (a malha do Meshy vem toda facetada)"""
    _, ip = np.unique(np.round(P * 2e4), axis=0, return_inverse=True); c = ip.ravel()[I]; F = P[I].reshape(-1, 3, 3); a = np.cross(F[:, 1] - F[:, 0], F[:, 2] - F[:, 0]); n = a / (np.linalg.norm(a, axis=1, keepdims=True) + 1e-12); a, n = np.repeat(a, 3, 0), np.repeat(n, 3, 0); o = np.argsort(c, kind='stable'); fim = np.flatnonzero(np.diff(c[o], append=-1)) + 1; S = np.zeros_like(a); i = 0
    for f in fim: g = o[i:f]; S[g] = ((n[g] @ n[g].T) > np.cos(np.radians(quina))).astype('f4') @ a[g]; i = f
    return S / (np.linalg.norm(S, axis=1, keepdims=True) + 1e-12)
def pecas(P, I):
    """número da peça solta de cada face"""
    _, ip = np.unique(np.round(P * 1e4), axis=0, return_inverse=True); t = ip.ravel()[I].reshape(-1, 3); n = t.max() + 1; return connected_components(coo_matrix((np.ones(len(t) * 2), (np.r_[t[:, 0], t[:, 1]], np.r_[t[:, 1], t[:, 2]])), shape=(n, n)), directed=False)[1][t[:, 0]]
def separa(P, I):
    """elétrica: devolve [corpo, roda da frente, roda de trás], já sem o que é de motor a gasolina e sem o cavalete"""
    k = pecas(P, I); F = P[I].reshape(-1, 3, 3); corpo, f, t = [], [], []
    for c in np.unique(k):
        q = k == c; a, b = F[q].reshape(-1, 3).min(0), F[q].reshape(-1, 3).max(0); m = (a + b) / 2
        if b[1] > .25 and b[1] < .3 and a[1] < .01: (f if m[2] > 0 else t).append(q) # as rodas
        elif a[1] < .02 or (m[2] < -.12 and m[2] > -.38 and b[1] < .275 and np.abs(m[0]) > .04) or (m[1] < .15 and b[2] - a[2] < .001): continue # cavaletes, tampas do motor e escapamento
        else: corpo.append(q)
    return [I.reshape(-1, 3)[np.any(L, 0)].ravel() for L in (corpo, f, t)]
def grava(out, nome, P, N, U, niveis, tex, nomes=('perto', 'longe')):
    P = np.round(P * 32767).astype('<i2'); NN = np.clip(np.round(N * 127), -127, 127).astype('i1'); partes = [np.pad(P, ((0, 0), (0, 1))).tobytes(), np.pad(NN, ((0, 0), (0, 1))).tobytes(), np.clip(np.round(U * 65535), 0, 65535).astype('<u2').tobytes(), *(q.tobytes() for q in niveis), tex]; bv, o, B = [], 0, b''
    for i, p in enumerate(partes): bv.append({'buffer': 0, 'byteOffset': o, 'byteLength': len(p), **({'target': 34963 if i > 2 else 34962} if i < 3 + len(niveis) else {}), **({'byteStride': 8 - 4 * i} if i < 2 else {})}); p += b'\0' * (-len(p) % 4); B += p; o += len(p)
    c = len(P); A = {'POSITION': 0, 'NORMAL': 1, 'TEXCOORD_0': 2}; g = {'asset': {'version': '2.0'}, 'extensionsUsed': ['KHR_mesh_quantization', 'EXT_texture_webp'], 'extensionsRequired': ['KHR_mesh_quantization', 'EXT_texture_webp'], 'scene': 0, 'scenes': [{'nodes': list(range(len(niveis)))}], 'nodes': [{'mesh': q, 'name': n} for q, n in enumerate(nomes)],
         'meshes': [{'primitives': [{'attributes': A, 'indices': q, 'material': 0}]} for q in range(3, 3 + len(niveis))], 'materials': [{'name': nome, 'pbrMetallicRoughness': {'baseColorTexture': {'index': 0}, 'metallicFactor': 0, 'roughnessFactor': .4}}],
         'accessors': [{'bufferView': 0, 'componentType': 5122, 'normalized': True, 'count': c, 'type': 'VEC3', 'min': P.min(0).tolist(), 'max': P.max(0).tolist()}, {'bufferView': 1, 'componentType': 5120, 'normalized': True, 'count': c, 'type': 'VEC3'}, {'bufferView': 2, 'componentType': 5123, 'normalized': True, 'count': c, 'type': 'VEC2'}, *({'bufferView': 3 + q, 'componentType': 5123, 'count': len(v), 'type': 'SCALAR'} for q, v in enumerate(niveis))],
         'bufferViews': bv, 'images': [{'bufferView': 3 + len(niveis), 'mimeType': 'image/webp'}], 'samplers': [{'magFilter': 9729, 'minFilter': 9987, 'wrapS': 10497, 'wrapT': 10497}], 'textures': [{'sampler': 0, 'extensions': {'EXT_texture_webp': {'source': 0}}}], 'buffers': [{'byteLength': len(B)}]}
    J = json.dumps(g, separators=(',', ':')).encode(); J += b' ' * (-len(J) % 4); open(out, 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(J) + len(B)) + struct.pack('<I4s', len(J), b'JSON') + J + struct.pack('<I4s', len(B), b'BIN\0') + B); return (28 + len(J) + len(B)) // 1024
def principal():
    os.makedirs(SAIDA, exist_ok=True)
    for nome in sys.argv[2:] or ('rua', 'scooter', 'eletrica'):
        j, b = le(f'{sys.argv[1]}/{"rua" if nome == "rua" else "scooter"}.glb'); pr = j['meshes'][0]['primitives'][0]; P, N, U, I = (dados(j, b, k) for k in (pr['attributes']['POSITION'], pr['attributes']['NORMAL'], pr['attributes']['TEXCOORD_0'], pr['indices'])); I = I.ravel().astype(int)
        m = j['materials'][pr['material']]; tx = j['textures'][m['pbrMetallicRoughness']['baseColorTexture']['index']]; iv = j['bufferViews'][j['images'][tx['source']]['bufferView']]; o = iv.get('byteOffset', 0); im = Image.open(io.BytesIO(bytes(b[o:o + iv['byteLength']]))).convert('RGB')
        P, N = (np.stack([Q[:, 2], Q[:, 1], -Q[:, 0]], 1).astype('f4') for Q in (P, N)) # a frente vai para +z
        roda = P[np.abs(P[:, 2]) > .25][:, 1].min(); P = (P - [(P[:, 0].min() + P[:, 0].max()) / 2, roda, (P[:, 2].min() + P[:, 2].max()) / 2]) / np.ptp(P[:, 2]); P[:, 1] = np.maximum(P[:, 1], 0) # as rodas no chão; o pé do cavalete, que descia mais, encosta nele
        pos, nor = mapas(P, N, U, I, im.size[0]); T = pinta(nome, np.array(im), pos, nor); T = Image.merge('RGBA', [Image.fromarray(T[..., c]).resize((LADO, LADO), Image.LANCZOS) for c in range(4)])
        # solda os pontos iguais: a malha vem com os cantos soltos, e a simplificação abriria buracos
        reduz = lambda p, n, u, i, meta: json.loads(subprocess.run(['node', 'scripts/ecologico/simplifica.mjs'], input=json.dumps(dict(p=p.ravel().tolist(), n=n.ravel().tolist(), u=u.ravel().tolist(), i=i.tolist(), metas=[meta])), capture_output=True, text=True, check=True).stdout)[0]
        N = lisas(P, I).astype('f4'); P, U, I = P[I], U[I], np.arange(len(I)); ch = np.concatenate([np.round(P * 2e4), np.round(N * 40), np.round(U * 4e3)], 1); _, um, inv = np.unique(ch, axis=0, return_index=True, return_inverse=True); I = inv.ravel()[I]; P, N, U = P[um], N[um], U[um];
        antes = len(I) // 3; grupos = separa(P, I) if nome == 'eletrica' else [I]; I = np.concatenate(grupos)
        meta = [10000] if nome == 'rua' else [8000] if nome == 'scooter' else [5200, 900, 900]; malhas = [reduz(P, N, U, G, [n, .006, False]) for G, n in zip(grupos, meta)]; us, todos = np.unique(np.concatenate([m['i'] for m in malhas]), return_inverse=True); inteiras = np.split(todos, np.cumsum([len(m['i']) for m in malhas])[:-1])
        # de longe: malha própria, reduzida pela forma e pela cor, e cada face recebe a cor de um ponto só (sem isso a textura borra nas emendas)
        cor = np.array(T)[np.clip((U[:, 1] * LADO).astype(int), 0, LADO - 1), np.clip((U[:, 0] * LADO).astype(int), 0, LADO - 1), :3] / 255; _, up, ip = np.unique(np.round(P * 2e4), axis=0, return_index=True, return_inverse=True); ip = ip.ravel(); cm = np.stack([np.bincount(ip, cor[:, c]) for c in range(3)], 1) / np.bincount(ip)[:, None]; il = ip[I].reshape(-1, 3); il = il[(il[:, 0] != il[:, 1]) & (il[:, 1] != il[:, 2]) & (il[:, 0] != il[:, 2])]
        l = reduz(P[up], cm, np.zeros((len(up), 2)), il.ravel(), [1300, .12, True]); t = P[up][np.array(l['i']).reshape(-1, 3)]; n = np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]); area = np.linalg.norm(n, axis=1); t, n = t[area > 1e-9], (n / np.maximum(area, 1e-12)[:, None])[area > 1e-9]
        o = P[I.reshape(-1, 3)]; no = np.cross(o[:, 1] - o[:, 0], o[:, 2] - o[:, 0]); no /= np.linalg.norm(no, axis=1, keepdims=True) + 1e-12; _, v = cKDTree(np.concatenate([o.mean(1), no * .06], 1)).query(np.concatenate([t.mean(1), n * .06], 1)); uv = U[I.reshape(-1, 3)[v]].mean(1)
        PP = np.concatenate([P[us], t.reshape(-1, 3)]); NN = np.concatenate([N[us], np.repeat(n, 3, 0)]); UU = np.concatenate([U[us], np.repeat(uv, 3, 0)]); niveis = [inteiras[0].astype('<u2'), (len(us) + np.arange(len(t) * 3)).astype('<u2'), *(q.astype('<u2') for q in inteiras[1:])]; s = io.BytesIO(); T.save(s, 'WEBP', quality=82, method=6, exact=True)
        kb = grava(f'{SAIDA}/{nome}.glb', nome, PP, NN, UU, niveis, s.getvalue(), ('perto', 'longe', 'rodaF', 'rodaT')[:len(niveis)]); print(nome, antes, '->', [len(q) // 3 for q in niveis], 'triângulos;', len(PP), 'pontos;', kb, 'KB; altura', round(float(PP[:, 1].max()), 3), 'largura', round(float(np.ptp(PP[:, 0])), 3), 'erro', [round(m['e'], 4) for m in malhas], round(l['e'], 4))
if __name__ == '__main__': principal()
