#!/usr/bin/env python3
"""Prepara os motorhomes do Meshy para o jogo: textura menor em WebP e a traseira do grande sem os relevos que pareciam letras.
Uso: python3 scripts/ecologico/motorhomes.py <pasta com menor.glb, media.glb, maior.glb>  ->  public/modelos/motorhomes/"""
import io, json, struct, sys
import numpy as np
from PIL import Image
LADO = 1536
def le(p):
    d = open(p, 'rb').read(); n = struct.unpack('<I', d[12:16])[0]; return json.loads(d[20:20 + n]), bytearray(d[28 + n:])
def dados(j, b, i):
    a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; t = {5126: '<f4', 5125: '<u4', 5123: '<u2'}[a['componentType']]; c = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]
    o = v.get('byteOffset', 0) + a.get('byteOffset', 0); s = v.get('byteStride'); assert not s or s == c * np.dtype(t).itemsize
    return np.frombuffer(b, t, a['count'] * c, o).reshape(-1, c)
def limpa(im, P, U, I, caixa):
    """pinta de cinza liso os pontos da textura cuja posição no modelo cai na caixa (x0, x1, y0, y1), só nas faces viradas para trás"""
    A = np.array(im); H, W = A.shape[:2]; alvo = np.zeros((H, W), bool)
    for t in I.reshape(-1, 3):
        p, u = P[t], U[t] * [W, H]; n = np.cross(p[1] - p[0], p[2] - p[0]); L = np.linalg.norm(n)
        if L < 1e-12 or n[2] / L > -0.7: continue
        x0, y0 = np.floor(u.min(0)).astype(int) - 1; x1, y1 = np.ceil(u.max(0)).astype(int) + 1; X, Y = np.meshgrid(np.arange(max(0, x0), min(W, x1)), np.arange(max(0, y0), min(H, y1)))
        if not X.size: continue
        M = np.array([[u[0, 0] - u[2, 0], u[1, 0] - u[2, 0]], [u[0, 1] - u[2, 1], u[1, 1] - u[2, 1]]])
        if abs(np.linalg.det(M)) < 1e-9: continue
        q = np.linalg.inv(M) @ np.stack([X.ravel() + 0.5 - u[2, 0], Y.ravel() + 0.5 - u[2, 1]]); k = np.stack([q[0], q[1], 1 - q.sum(0)]); f = k.min(0) > -0.02; pos = k.T @ p
        f &= (pos[:, 0] > caixa[0]) & (pos[:, 0] < caixa[1]) & (pos[:, 1] > caixa[2]) & (pos[:, 1] < caixa[3]); alvo[Y.ravel()[f], X.ravel()[f]] = True
    cor = np.median(A[alvo][:, :3], 0); A[alvo, :3] = cor; print('  limpos', alvo.sum(), 'pontos', cor); return Image.fromarray(A)
def principal():
    for nome in ('menor', 'media', 'maior'):
        j, b = le(f'{sys.argv[1]}/{nome}.glb'); pr = j['meshes'][0]['primitives'][0]; assert len(j['meshes']) == 1 and len(j['meshes'][0]['primitives']) == 1
        P, N, U, I = (dados(j, b, k) for k in (pr['attributes']['POSITION'], pr['attributes']['NORMAL'], pr['attributes']['TEXCOORD_0'], pr['indices'])); I = I.ravel()
        m = j['materials'][pr['material']]; tx = j['textures'][m['pbrMetallicRoughness']['baseColorTexture']['index']]; iv = j['bufferViews'][j['images'][tx['source']]['bufferView']]; im = Image.open(io.BytesIO(bytes(b[iv.get('byteOffset', 0):iv.get('byteOffset', 0) + iv['byteLength']]))).convert('RGB')
        print(nome, im.size, len(I) // 3, 'triângulos', [n.get('matrix') or n.get('rotation') or n.get('scale') for n in j['nodes']])
        if nome == 'maior': im = limpa(im, P, U, I, (-0.112, 0.112, -0.129, -0.022))
        s = io.BytesIO(); im.resize((LADO, LADO), Image.LANCZOS).save(s, 'WEBP', quality=84, method=6)
        # frente +z, chão em y = 0, comprimento 1; posições e normais em inteiros curtos
        c = (P.min(0) + P.max(0)) / 2; P = (P - [c[0], P[:, 1].min(), c[2]]) / (P[:, 2].max() - P[:, 2].min()); NN = np.clip(np.round(N * 127), -127, 127).astype('i1')
        partes = [P.astype('<f4').tobytes(), np.pad(NN, ((0, 0), (0, 1))).tobytes(), np.clip(np.round(U * 65535), 0, 65535).astype('<u2').tobytes(), I.astype('<u2').tobytes(), s.getvalue()]; assert P.shape[0] < 65536
        bv, o, B = [], 0, b''
        for i, p in enumerate(partes): bv.append({'buffer': 0, 'byteOffset': o, 'byteLength': len(p), **({'target': 34963 if i == 3 else 34962} if i < 4 else {}), **({'byteStride': 4} if i == 1 else {})}); p += b'\0' * (-len(p) % 4); B += p; o += len(p)
        n = len(P); g = {'asset': {'version': '2.0'}, 'extensionsUsed': ['KHR_mesh_quantization', 'EXT_texture_webp'], 'extensionsRequired': ['KHR_mesh_quantization', 'EXT_texture_webp'], 'scene': 0, 'scenes': [{'nodes': [0]}], 'nodes': [{'mesh': 0, 'name': 'motorhome ' + nome}], 'meshes': [{'primitives': [{'attributes': {'POSITION': 0, 'NORMAL': 1, 'TEXCOORD_0': 2}, 'indices': 3, 'material': 0}]}],
             'accessors': [{'bufferView': 0, 'componentType': 5126, 'count': n, 'type': 'VEC3', 'min': P.min(0).tolist(), 'max': P.max(0).tolist()}, {'bufferView': 1, 'componentType': 5120, 'normalized': True, 'count': n, 'type': 'VEC3'}, {'bufferView': 2, 'componentType': 5123, 'normalized': True, 'count': n, 'type': 'VEC2'}, {'bufferView': 3, 'componentType': 5123, 'count': len(I), 'type': 'SCALAR'}],
             'bufferViews': bv, 'images': [{'bufferView': 4, 'mimeType': 'image/webp'}], 'samplers': [{'magFilter': 9729, 'minFilter': 9987, 'wrapS': 10497, 'wrapT': 10497}], 'textures': [{'sampler': 0, 'extensions': {'EXT_texture_webp': {'source': 0}}}], 'materials': [{'pbrMetallicRoughness': {'baseColorTexture': {'index': 0}, 'metallicFactor': 0, 'roughnessFactor': 0.4}}], 'buffers': [{'byteLength': len(B)}]}
        J = json.dumps(g, separators=(',', ':')).encode(); J += b' ' * (-len(J) % 4); out = f'public/modelos/motorhomes/{nome}.glb'
        open(out, 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(J) + len(B)) + struct.pack('<I4s', len(J), b'JSON') + J + struct.pack('<I4s', len(B), b'BIN\0') + B); print('  ', out, (28 + len(J) + len(B)) // 1024, 'KB', P.min(0), P.max(0))
if __name__ == '__main__': principal()
