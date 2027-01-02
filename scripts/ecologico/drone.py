#!/usr/bin/env python3
"""Prepara o drone de corrida da pista de aeromodelismo (corpo gerado no Meshy a partir de imagem) para o jogo: nariz para +x, medida certa, laranja separado no canal alfa (cada piloto tem uma cor), normais suaves e três níveis.
As hélices ficam de fora: o jogo põe as que giram (ecologico/drone-modelo.js). Uso: python3 -I scripts/ecologico/drone.py <drone.glb>  ->  public/modelos/drone-corrida.glb"""
import io, json, subprocess, sys
import numpy as np
from PIL import Image
sys.path.insert(0, 'scripts/ecologico')
from motorhomes import le, dados
from motos import lisas, grava
K, LADO, PE = .2, 512, .033 # K: o modelo vem com perto de 1,9 de largura; vira 38 cm de ponta a ponta. PE: do meio do drone até o pé
j, b = le(sys.argv[1]); pr = j['meshes'][0]['primitives'][0]; P, U, I = (dados(j, b, k) for k in (pr['attributes']['POSITION'], pr['attributes']['TEXCOORD_0'], pr['indices'])); I = I.ravel().astype(int)
iv = j['bufferViews'][j['images'][0]['bufferView']]; o = iv.get('byteOffset', 0); T = np.array(Image.open(io.BytesIO(bytes(b[o:o + iv['byteLength']]))).convert('RGB')).astype('f4') / 255
P = np.stack([-P[:, 0], P[:, 1] - P[:, 1].min(), -P[:, 2]], 1).astype('f4') * K; P[:, 1] -= PE # a câmera do modelo olha para −x
# laranja = muito vermelho e pouco azul; vira cinza claro com a máscara no alfa, e a cor de cada piloto entra por cima
m = np.clip((T[..., 0] - T[..., 2] - .22) / .2, 0, 1); claro = np.clip(T.max(-1) * 1.02, 0, 1)[..., None]; C = T * (1 - m[..., None]) + claro * m[..., None]; A = np.dstack([C, .5 + .5 * m]); A = Image.fromarray((A * 255 + .5).astype('u1'), 'RGBA').resize((LADO, LADO), Image.LANCZOS)
N = lisas(P / K, I).astype('f4'); P, U, I = P[I], U[I], np.arange(len(I)); ch = np.concatenate([np.round(P / K * 2e4), np.round(N * 40), np.round(U * 4e3)], 1); _, um, inv = np.unique(ch, axis=0, return_index=True, return_inverse=True); I = inv.ravel()[I]; P, N, U = P[um], N[um], U[um]
R = json.loads(subprocess.run(['node', 'scripts/ecologico/simplifica.mjs'], input=json.dumps(dict(p=(P / K).ravel().tolist(), n=N.ravel().tolist(), u=U.ravel().tolist(), i=I.tolist(), metas=[[6000, .01, False], [2000, .06, True], [600, .2, True]])), capture_output=True, text=True, check=True).stdout)
us, t = np.unique(np.concatenate([r['i'] for r in R]), return_inverse=True); niveis = [q.astype('<u2') for q in np.split(t.ravel(), np.cumsum([len(r['i']) for r in R])[:-1])]; s = io.BytesIO(); A.save(s, 'WEBP', quality=84, method=6, exact=True)
kb = grava('public/modelos/drone-corrida.glb', 'drone de corrida', P[us], N[us], U[us], niveis, s.getvalue(), ('perto', 'meio', 'longe')); print([len(q) // 3 for q in niveis], 'triângulos;', len(us), 'pontos;', kb, 'KB; medidas', np.ptp(P, 0).round(3), 'erro', [round(r['e'], 4) for r in R], 'laranja', round(float(m.mean()), 3))
