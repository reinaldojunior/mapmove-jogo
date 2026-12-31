#!/usr/bin/env python3
"""Prepara os carros comuns do Meshy para o jogo. Eles vêm pintados de verde puro: aqui o verde vira cinza neutro e o canal alfa diz onde é lataria, então o jogo troca a cor sem mexer em vidro, farol, roda e placa.
Também tira o fundo do carro, simplifica a malha em dois níveis (perto e longe) e encolhe a textura.
Uso: python3 scripts/ecologico/carros.py <pasta com hatch.glb, seda.glb, suv.glb, picape.glb, antigo.glb, minivan.glb> [nomes]  ->  public/modelos/carros-parque/"""
import io, json, struct, subprocess, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
sys.path.insert(0, 'scripts/ecologico')
from motorhomes import le, dados
LADO = 1024
CINTO = dict(hatch=.225, seda=.205, suv=.235, picape=.215, antigo=.225, minivan=.225)  # altura em que começam os vidros, com o carro medindo 1 de comprimento
def mapas(P, N, U, I, T):
    """posição e normal do modelo em cada ponto da textura (fora dos triângulos vale o ponto mais próximo)"""
    pos = np.zeros((T, T, 3), 'f4'); nor = np.zeros((T, T, 3), 'f4'); tem = np.zeros((T, T), bool)
    for t in I.reshape(-1, 3):
        u = U[t] * T; x0, y0 = np.maximum(0, np.floor(u.min(0)).astype(int)); x1, y1 = np.minimum(T, np.ceil(u.max(0)).astype(int) + 1); X, Y = np.meshgrid(np.arange(x0, x1), np.arange(y0, y1)); M = np.array([[u[0, 0] - u[2, 0], u[1, 0] - u[2, 0]], [u[0, 1] - u[2, 1], u[1, 1] - u[2, 1]]])
        if not X.size or abs(np.linalg.det(M)) < 1e-9: continue
        q = np.linalg.inv(M) @ np.stack([X.ravel() + .5 - u[2, 0], Y.ravel() + .5 - u[2, 1]]); k = np.stack([q[0], q[1], 1 - q.sum(0)]); f = k.min(0) > -.01; x, y = X.ravel()[f], Y.ravel()[f]; pos[y, x] = k.T[f] @ P[t]; nor[y, x] = k.T[f] @ N[t]; tem[y, x] = True
    j = nd.distance_transform_edt(~tem, return_distances=False, return_indices=True); return pos[j[0], j[1]], nor[j[0], j[1]]
suave = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def pinta(nome, A, pos, nor):
    """devolve cor neutra + máscara da lataria (alfa de 0,5 = nada a 1 = tinta; nunca zero, para a cor não se perder ao encolher ou abrir a imagem)"""
    A = A.astype('f4') / 255; r, g, b = A[..., 0], A[..., 1], A[..., 2]; x, y, z = np.abs(pos[..., 0]), pos[..., 1], pos[..., 2]; m = np.maximum(r, b); k = (g - m) / np.maximum(g, .02)
    ref = np.median(g[(k > .4) & (y > .12) & (nor[..., 1] > -.3) & (g > .3)]); lata = suave(.14, .34, k); valor = np.clip(g / ref, 0, 1.12)
    lata *= suave(.2, .42, valor); lata *= 1 - suave(.55, .8, -nor[..., 1]) * (y < .12); lata[y < .045] = 0 # fundo, caixa de roda e chão do carro não levam tinta
    resto = A.copy(); resto[..., 1] = np.minimum(g, m); resto[(k > .14) & (lata < .5)] *= .8
    vidro = (y > CINTO[nome]) & (resto.max(-1) > .2) & (lata < .5) & (resto.max(-1) - resto.min(-1) < .2); f = suave(CINTO[nome] - .004, CINTO[nome] + .004, y) * nd.gaussian_filter(vidro.astype('f4'), 1); L = resto.mean(-1, keepdims=True); escuro = np.concatenate([L * .30 + .018, L * .34 + .024, L * .36 + .03], -1); resto = resto * (1 - f[..., None]) + escuro * f[..., None]
    def bloco(q, cor, l=0.): resto[q] = cor; lata[q] = l
    tras = nor[..., 2] < -.45
    if nome == 'seda': # o vidro de trás saiu borrado: refeito com borda reta, contorno preto e cantos
        s = (z - -.4) / .165; w = .152 - .014 * np.clip(s, 0, 1); q = (nor[..., 1] > .3) & (np.abs(nor[..., 0]) < .55) & (y > .2) & (z < -.15) & (x < .172); d = np.maximum(np.abs(s - .5) * .165 - .0825, x - w)
        zona = q & (z > -.43) & (z < -.17); neutro = zona & (d > .004); lata[neutro] = 1; valor[neutro] = 1; bloco(q & (d <= .004) & (d > -.004), (.02, .02, .022)); bloco(q & (d <= -.004), (.075, .09, .1))
    # placas lisas (x até 0,05; faixa de altura) e o que não é do carro: o losango do hatch e o quadradinho da minivan
    def lisa(q): lata[q] = 1; valor[q] = 1
    if nome == 'hatch': lisa(tras & (x < .1) & (y > .168) & (y < .218))
    if nome == 'minivan': lisa(tras & (x < .024) & (y > .222) & (y < .258)); lisa(tras & (x < .066) & (y > .17) & (y < .212))
    if nome == 'antigo': lisa(tras & (x < .06) & (y > .165) & (y < .213))
    for alvo, y0, y1 in {'hatch': [(tras, .178, .208)], 'seda': [(tras, .188, .218)], 'suv': [(nor[..., 2] > .35, .106, .134), (tras, .172, .2)], 'antigo': [(tras, .172, .204)], 'minivan': [(tras, .177, .206)]}.get(nome, []):
        bloco(alvo & (x < .053) & (y > y0 - .003) & (y < y1 + .003), (.05, .05, .055)); bloco(alvo & (x < .05) & (y > y0) & (y < y1), (.74, .74, .73))
    # linha fina de porta e capô continua sendo lataria (só mais escura); na divisa com vidro e borracha fica um fio escuro, senão carro escuro ganharia contorno claro
    fina = (valor < .6) & (resto.max(-1) < .3); lata = np.where(fina, np.maximum(lata, nd.grey_closing(lata, 11)), lata); valor = np.where(fina & (lata > .5), np.clip(valor, .1, .5), valor); valor *= suave(.6, .97, nd.gaussian_filter(lata, 1.6))
    C = resto * (1 - lata[..., None]) + (valor * .88)[..., None] * lata[..., None]; return (np.clip(np.dstack([C, .5 + lata / 2]), 0, 1) * 255).round().astype('u1')
def principal():
    for nome in sys.argv[2:] or CINTO:
        j, b = le(f'{sys.argv[1]}/{nome}.glb'); pr = j['meshes'][0]['primitives'][0]; P, N, U, I = (dados(j, b, k) for k in (pr['attributes']['POSITION'], pr['attributes']['NORMAL'], pr['attributes']['TEXCOORD_0'], pr['indices'])); I = I.ravel()
        m = j['materials'][pr['material']]; tx = j['textures'][m['pbrMetallicRoughness']['baseColorTexture']['index']]; iv = j['bufferViews'][j['images'][tx['source']]['bufferView']]; o = iv.get('byteOffset', 0); im = Image.open(io.BytesIO(bytes(b[o:o + iv['byteLength']]))).convert('RGB')
        P = (P - [(P[:, 0].min() + P[:, 0].max()) / 2, P[:, 1].min(), (P[:, 2].min() + P[:, 2].max()) / 2]) / np.ptp(P[:, 2]); pos, nor = mapas(P, N, U, I, im.size[0]); T = pinta(nome, np.array(im), pos, nor); T = Image.merge('RGBA', [Image.fromarray(T[..., c]).resize((LADO, LADO), Image.LANCZOS) for c in range(4)])
        # o fundo do carro, virado para o chão, não aparece nunca
        t = I.reshape(-1, 3); n = np.cross(P[t[:, 1]] - P[t[:, 0]], P[t[:, 2]] - P[t[:, 0]]); n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-12; antes = len(t); t = t[~((n[:, 1] < -.85) & (P[t][:, :, 1].max(1) < .13))]
        R = json.loads(subprocess.run(['node', 'scripts/ecologico/simplifica.mjs'], input=json.dumps(dict(p=P.ravel().tolist(), n=N.ravel().tolist(), u=U.ravel().tolist(), i=t.ravel().tolist(), metas=[[2200, .02, False], [700, .08, True]])), capture_output=True, text=True, check=True).stdout)
        usados = np.unique(np.concatenate([r['i'] for r in R])); novo = np.zeros(len(P), int); novo[usados] = np.arange(len(usados)); P, N, U = P[usados], N[usados], U[usados]; perto, longe = (novo[r['i']].astype('<u2') for r in R)
        s = io.BytesIO(); T.save(s, 'WEBP', quality=82, method=6, exact=True); NN = np.clip(np.round(N * 127), -127, 127).astype('i1')
        partes = [P.astype('<f4').tobytes(), np.pad(NN, ((0, 0), (0, 1))).tobytes(), np.clip(np.round(U * 65535), 0, 65535).astype('<u2').tobytes(), perto.tobytes(), longe.tobytes(), s.getvalue()]; bv, o, B = [], 0, b''
        for i, p in enumerate(partes): bv.append({'buffer': 0, 'byteOffset': o, 'byteLength': len(p), **({'target': 34963 if i > 2 else 34962} if i < 5 else {}), **({'byteStride': 4} if i == 1 else {})}); p += b'\0' * (-len(p) % 4); B += p; o += len(p)
        c = len(P); A = {'POSITION': 0, 'NORMAL': 1, 'TEXCOORD_0': 2}; g = {'asset': {'version': '2.0'}, 'extensionsUsed': ['KHR_mesh_quantization', 'EXT_texture_webp'], 'extensionsRequired': ['KHR_mesh_quantization', 'EXT_texture_webp'], 'scene': 0, 'scenes': [{'nodes': [0, 1]}], 'nodes': [{'mesh': 0, 'name': 'perto'}, {'mesh': 1, 'name': 'longe'}],
             'meshes': [{'primitives': [{'attributes': A, 'indices': q, 'material': 0}]} for q in (3, 4)], 'materials': [{'name': nome, 'pbrMetallicRoughness': {'baseColorTexture': {'index': 0}, 'metallicFactor': 0, 'roughnessFactor': .4}}],
             'accessors': [{'bufferView': 0, 'componentType': 5126, 'count': c, 'type': 'VEC3', 'min': P.min(0).tolist(), 'max': P.max(0).tolist()}, {'bufferView': 1, 'componentType': 5120, 'normalized': True, 'count': c, 'type': 'VEC3'}, {'bufferView': 2, 'componentType': 5123, 'normalized': True, 'count': c, 'type': 'VEC2'}, *({'bufferView': q, 'componentType': 5123, 'count': len(v), 'type': 'SCALAR'} for q, v in ((3, perto), (4, longe)))],
             'bufferViews': bv, 'images': [{'bufferView': 5, 'mimeType': 'image/webp'}], 'samplers': [{'magFilter': 9729, 'minFilter': 9987, 'wrapS': 10497, 'wrapT': 10497}], 'textures': [{'sampler': 0, 'extensions': {'EXT_texture_webp': {'source': 0}}}], 'buffers': [{'byteLength': len(B)}]}
        J = json.dumps(g, separators=(',', ':')).encode(); J += b' ' * (-len(J) % 4); out = f'public/modelos/carros-parque/{nome}.glb'
        open(out, 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(J) + len(B)) + struct.pack('<I4s', len(J), b'JSON') + J + struct.pack('<I4s', len(B), b'BIN\0') + B); print(nome, antes, '->', len(perto) // 3, 'e', len(longe) // 3, 'triângulos;', c, 'pontos; textura', len(s.getvalue()) // 1024, 'KB; arquivo', (28 + len(J) + len(B)) // 1024, 'KB; altura', round(float(P[:, 1].max()), 3), 'erro', [round(r['e'], 4) for r in R])
if __name__ == '__main__': principal()
