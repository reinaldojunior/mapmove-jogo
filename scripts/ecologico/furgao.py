#!/usr/bin/env python3
"""Prepara o furgão camper do Meshy: recorta as duas portas de trás na própria lataria (viram malhas soltas, para ficarem abertas), abre os vidros delas e apaga o que não presta na pintura.
Uso: python3 scripts/ecologico/furgao.py <van.glb>  ->  public/modelos/motorhomes/furgao.glb"""
import io, json, os, struct, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from motorhomes import LADO, dados, le
# medidas na unidade do modelo (comprimento 1, chão em 0), vistas de trás: vão das portas e vidro de cada uma, em polígonos convexos no sentido anti-horário
def vao(e=0.0): return [(-0.1505 + e, 0.1245 + e), (0.1505 - e, 0.1245 + e), (0.1235 - e, 0.374), (0.112, 0.3835 - e), (-0.112, 0.3835 - e), (-0.1235 + e, 0.374)]
VIDRO = [(0.02, 0.270), (0.123, 0.270), (0.1305, 0.277), (0.1165, 0.350), (0.108, 0.359), (0.02, 0.359), (0.012, 0.351), (0.012, 0.278)]
espelho = lambda P: [(-x, y) for x, y in reversed(P)]
def pinta(im, P, U, I, sinal, onde, cor):
    A = np.array(im); H, W = A.shape[:2]; n = 0
    for t in I.reshape(-1, 3):
        p, u = P[t], U[t] * [W, H]; k = np.cross(p[1] - p[0], p[2] - p[0]); L = np.linalg.norm(k)
        if L < 1e-12 or k[2] / L * sinal < 0.5: continue
        x0, y0 = np.floor(u.min(0)).astype(int) - 1; x1, y1 = np.ceil(u.max(0)).astype(int) + 1; X, Y = np.meshgrid(np.arange(max(0, x0), min(W, x1)), np.arange(max(0, y0), min(H, y1))); M = np.array([[u[0, 0] - u[2, 0], u[1, 0] - u[2, 0]], [u[0, 1] - u[2, 1], u[1, 1] - u[2, 1]]])
        if not X.size or abs(np.linalg.det(M)) < 1e-9: continue
        q = np.linalg.inv(M) @ np.stack([X.ravel() + 0.5 - u[2, 0], Y.ravel() + 0.5 - u[2, 1]]); b = np.stack([q[0], q[1], 1 - q.sum(0)]); f = (b.min(0) > -0.02) & onde(b.T @ p)
        if cor is None: amostra.append(A[Y.ravel()[f], X.ravel()[f]]); continue # só colhe a cor
        A[Y.ravel()[f], X.ravel()[f]] = cor; n += f.sum()
    return Image.fromarray(A), n
amostra = []
def dentro(P, folga=0.0):
    def f(p):
        r = np.ones(len(p), bool)
        for (ax, ay), (bx, by) in zip(P, P[1:] + P[:1]): l = np.hypot(bx - ax, by - ay); r &= ((bx - ax) * (p[:, 1] - ay) - (by - ay) * (p[:, 0] - ax)) / l > -folga
        return r
    return f
caixa = lambda x0, x1, y0, y1: lambda p: (p[:, 0] > x0) & (p[:, 0] < x1) & (p[:, 1] > y0) & (p[:, 1] < y1)
j, b = le(sys.argv[1]); pr = j['meshes'][0]['primitives'][0]; P, N, U, I = (dados(j, b, k) for k in (pr['attributes']['POSITION'], pr['attributes']['NORMAL'], pr['attributes']['TEXCOORD_0'], pr['indices'])); I = I.ravel()
m = j['materials'][pr['material']]; tx = j['textures'][m['pbrMetallicRoughness']['baseColorTexture']['index']]; iv = j['bufferViews'][j['images'][tx['source']]['bufferView']]; o = iv.get('byteOffset', 0); im = Image.open(io.BytesIO(bytes(b[o:o + iv['byteLength']]))).convert('RGB')
c = (P.min(0) + P.max(0)) / 2; P = (P - [c[0], P[:, 1].min(), c[2]]) / (P[:, 2].max() - P[:, 2].min())
# borrão vermelho e chapa escura no meio da traseira somem; o resto do vidro vira moldura preta; a placa da frente fica lisa
pinta(im, P, U, I, -1, caixa(0.062, 0.11, 0.185, 0.245), None); cinza = np.median(np.concatenate(amostra), 0); print('cor da lataria', cinza)
for sinal, onde, cor in ((-1, caixa(-0.0605, 0.0605, 0.181, 0.2485), cinza), (-1, dentro([(-0.1345, 0.2635), (0.1345, 0.2635), (0.1185, 0.364), (-0.1185, 0.364)]), (17, 19, 20)), (1, caixa(-0.055, 0.055, 0.109, 0.1335), (222, 224, 225))): im, n = pinta(im, P, U, I, sinal, onde, cor); print('  pintados', n)
# recorte
V = np.concatenate([P, N, U], 1)
def corta(T, a, b): # separa o triângulo pela reta a-b: (pedaços do lado de dentro, pedaços do lado de fora)
    d = [(b[0] - a[0]) * (v[1] - a[1]) - (b[1] - a[1]) * (v[0] - a[0]) for v in T]; L = [[], []]
    for i in range(len(T)):
        u, w, x, y = T[i], T[(i + 1) % len(T)], d[i], d[(i + 1) % len(T)]; L[0 if x >= 0 else 1].append(u)
        if (x >= 0) != (y >= 0): q = u + (w - u) * (x / (x - y)); L[0].append(q); L[1].append(q)
    return L
def separa(T, G): # polígono T contra o convexo G: (dentro, [fora])
    fora = []
    for a, b2 in zip(G, G[1:] + G[:1]):
        T, f = corta(T, a, b2)
        if len(f) > 2: fora.append(f)
        if len(T) < 3: return None, fora
    return T, fora
casca, portas, viradas = [], {1: [], -1: []}, 0
for t in I.reshape(-1, 3):
    T = [V[k] for k in t]; q = np.mean(T, 0); k = np.cross(T[1][:3] - T[0][:3], T[2][:3] - T[0][:3])
    if k @ q[3:6] < 0 and np.linalg.norm(k) > 1e-9 and k @ q[3:6] < -0.3 * np.linalg.norm(k) * np.linalg.norm(q[3:6]): T = [T[0], T[2], T[1]]; k = -k; viradas += 1 # face do avesso (vidro de um retrovisor)
    # os frisos do meio da tampa (faces viradas para cima ou para baixo) vão junto com as portas
    if q[2] > -0.40 or (k[2] / (np.linalg.norm(k) + 1e-12) > -0.3 and not dentro(vao(), -0.004)(q[None, :3])[0]): casca.append(T); continue
    d, f = separa(T, vao()); casca += f
    if d is None: continue
    for s, G in ((1, [(0.0012, -1), (1, -1), (1, 1), (0.0012, 1)]), (-1, [(-1, -1), (-0.0012, -1), (-0.0012, 1), (-1, 1)])):
        e, _ = separa(d, G)
        if e is None: continue
        e, _ = separa(e, vao(0.0012))
        if e is not None: portas[s] += separa(e, VIDRO if s > 0 else espelho(VIDRO))[1]
vert, ind, partes = [], {}, []
def junta(L):
    r = []
    for T in L:
        k = [ind.setdefault(tuple(np.round(v, 6)), len(ind)) for v in T]
        for v, i in zip(T, k):
            if i == len(vert): vert.append(v)
        for i in range(1, len(k) - 1):
            if len({k[0], k[i], k[i + 1]}) == 3: r += [k[0], k[i], k[i + 1]]
    return np.array(r, '<u2')
idx = [junta(casca), junta(portas[1]), junta(portas[-1])]; vert = np.array(vert); assert len(vert) < 65536; print(viradas, 'faces desviradas;', len(vert), 'pontos;', [len(i) // 3 for i in idx], 'triângulos: casca, porta esquerda, porta direita')
nn = vert[:, 3:6] / np.maximum(1e-9, np.linalg.norm(vert[:, 3:6], axis=1, keepdims=True)); s = io.BytesIO(); im.resize((LADO, LADO), Image.LANCZOS).save(s, 'WEBP', quality=84, method=6)
D = [vert[:, :3].astype('<f4').tobytes(), np.pad(np.round(nn * 127).astype('i1'), ((0, 0), (0, 1))).tobytes(), np.clip(np.round(vert[:, 6:] * 65535), 0, 65535).astype('<u2').tobytes(), *[i.tobytes() for i in idx], s.getvalue()]; bv, B = [], b''
for i, p in enumerate(D): bv.append({'buffer': 0, 'byteOffset': len(B), 'byteLength': len(p), **({'target': 34962} if i < 3 else {'target': 34963} if i < 6 else {}), **({'byteStride': 4} if i == 1 else {})}); B += p + b'\0' * (-len(p) % 4)
q = vert[:, :3].astype('<f4'); n = len(vert); Q = ['KHR_mesh_quantization', 'EXT_texture_webp']; nomes = ['casca', 'porta esquerda', 'porta direita']
g = {'asset': {'version': '2.0'}, 'extensionsUsed': Q, 'extensionsRequired': Q, 'scene': 0, 'scenes': [{'nodes': [0, 1, 2]}], 'nodes': [{'mesh': i, 'name': k} for i, k in enumerate(nomes)], 'meshes': [{'primitives': [{'attributes': {'POSITION': 0, 'NORMAL': 1, 'TEXCOORD_0': 2}, 'indices': 3 + i, 'material': 0}]} for i in range(3)],
     'accessors': [{'bufferView': 0, 'componentType': 5126, 'count': n, 'type': 'VEC3', 'min': q.min(0).tolist(), 'max': q.max(0).tolist()}, {'bufferView': 1, 'componentType': 5120, 'normalized': True, 'count': n, 'type': 'VEC3'}, {'bufferView': 2, 'componentType': 5123, 'normalized': True, 'count': n, 'type': 'VEC2'}] + [{'bufferView': 3 + i, 'componentType': 5123, 'count': len(k), 'type': 'SCALAR'} for i, k in enumerate(idx)],
     'bufferViews': bv, 'images': [{'bufferView': 6, 'mimeType': 'image/webp'}], 'samplers': [{'magFilter': 9729, 'minFilter': 9987, 'wrapS': 10497, 'wrapT': 10497}], 'textures': [{'sampler': 0, 'extensions': {'EXT_texture_webp': {'source': 0}}}], 'materials': [{'pbrMetallicRoughness': {'baseColorTexture': {'index': 0}, 'metallicFactor': 0, 'roughnessFactor': 0.4}}], 'buffers': [{'byteLength': len(B)}]}
J = json.dumps(g, separators=(',', ':')).encode(); J += b' ' * (-len(J) % 4); out = 'public/modelos/motorhomes/furgao.glb'; T = 28 + len(J) + len(B)
open(out, 'wb').write(struct.pack('<4sII', b'glTF', 2, T) + struct.pack('<I4s', len(J), b'JSON') + J + struct.pack('<I4s', len(B), b'BIN\0') + B); print(out, T // 1024, 'KB')
