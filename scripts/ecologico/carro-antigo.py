#!/usr/bin/env python3
"""Prepara o carro antigo do estacionamento do velódromo (corpo gerado no Meshy) para o jogo.
Tira as rodas (o jogo põe outras, feitas em código), abre o para-brisa, calcula os vidros pelas aberturas das janelas, separa a lataria no canal alfa da textura, tira a linha amarela do capô e simplifica em três níveis.
Uso: python3 -I scripts/ecologico/carro-antigo.py <carro.glb> [pasta do relatório]  ->  public/modelos/carro-antigo.glb
Medidas em metros: nariz para +z, chão em y = 0."""
import io, json, struct, subprocess, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
sys.path.insert(0, 'scripts/ecologico')
from motorhomes import le, dados
from carros import mapas, suave
COMP, LADO, NIVEIS = 4.03, 2048, [[20000, .002, False], [9000, .0045, False], [1500, .06, True]]
RODAS = dict(raio=.318, frente=1.33, tras=-1.112, x=.665)
suv = lambda a, b, x: suave(a, b, x)

def raster(A, B, D, tri, a0, b0, passo, na, nb):
    """mapa de profundidade: para cada ponto (a, b) o maior D entre os triângulos"""
    Z = np.full((nb, na), -9., 'f4')
    a = (A - a0) / passo; b = (B - b0) / passo
    for t in tri:
        x, y, d = a[t], b[t], D[t]; x0, x1 = max(0, int(np.ceil(x.min()))), min(na - 1, int(np.floor(x.max()))); y0, y1 = max(0, int(np.ceil(y.min()))), min(nb - 1, int(np.floor(y.max())))
        if x1 < x0 or y1 < y0: continue
        det = (y[1] - y[2]) * (x[0] - x[2]) + (x[2] - x[1]) * (y[0] - y[2])
        if abs(det) < 1e-9: continue
        X, Y = np.meshgrid(np.arange(x0, x1 + 1), np.arange(y0, y1 + 1)); u = ((y[1] - y[2]) * (X - x[2]) + (x[2] - x[1]) * (Y - y[2])) / det; v = ((y[2] - y[0]) * (X - x[2]) + (x[0] - x[2]) * (Y - y[2])) / det; w = 1 - u - v
        f = (u > -1e-6) & (v > -1e-6) & (w > -1e-6); q = u * d[0] + v * d[1] + w * d[2]; s = Z[y0:y1 + 1, x0:x1 + 1]; s[f] = np.maximum(s[f], q[f])
    return Z

def vidro(Z, a0, b0, passo, caixa, funda=.035, recuo=.011, cresce=.014, grau=3):
    """acha as aberturas dentro da caixa [a0, a1, b0, b1] e estende sobre cada uma uma chapa que acompanha a curva da lataria em volta"""
    nb, na = Z.shape; AA, BB = np.meshgrid(a0 + np.arange(na) * passo, b0 + np.arange(nb) * passo); dentro = (AA > caixa[0]) & (AA < caixa[1]) & (BB > caixa[2]) & (BB < caixa[3]); sa, sb = (caixa[0] + caixa[1]) / 2, (caixa[2] + caixa[3]) / 2
    base = lambda A, B: np.stack([(A - sa) ** i * (B - sb) ** j for i in range(grau + 1) for j in range(grau + 1 - i)], -1); ok = dentro & (Z > -8); pontos = ok.copy(); c = None
    lab, _ = nd.label(Z < -8); borda = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]])); ceu = nd.binary_dilation(np.isin(lab, borda[borda > 0]), iterations=10) # fora do carro não é janela
    for _ in range(14): # ajusta a curva à pele de fora, largando o que fica fundo
        c = np.linalg.lstsq(base(AA[pontos], BB[pontos]), Z[pontos], rcond=None)[0]; r = Z - base(AA, BB) @ c; pontos = ok & (r > -.012) & (r < .02)
    furo = dentro & ~ceu & (Z < base(AA, BB) @ c - funda); lab, n = nd.label(nd.binary_opening(furo, iterations=2)); saida = []
    for k in range(1, n + 1):
        m = lab == k
        if m.sum() * passo * passo < .02: continue
        m = nd.binary_closing(m, iterations=6); beira = contorno(m, AA, BB, c, base); m = nd.binary_dilation(m, iterations=round(cresce / passo)); saida.append((beira, m, [AA[m].min(), AA[m].max(), BB[m].min(), BB[m].max()], c, base))
    return saida, AA, BB, recuo

def contorno(m, AA, BB, c, base, n=64):
    """beira da abertura vista do meio dela, alisada: por aqui passa a borracha preta"""
    b0, a0 = BB[m].mean(), AA[m].mean(); an, r = np.arctan2(BB[m] - b0, AA[m] - a0), np.hypot(BB[m] - b0, AA[m] - a0); k = ((an + np.pi) / (2 * np.pi) * n).astype(int) % n; R = np.array([r[k == i].max() if (k == i).any() else np.nan for i in range(n)]); R = np.where(np.isnan(R), np.nanmean(R), R); R = nd.gaussian_filter1d(R, 1.1, mode='wrap'); t = (np.arange(n) + .5) / n * 2 * np.pi - np.pi; A, B = a0 + R * np.cos(t), b0 + R * np.sin(t); return np.stack([A, B, base(A, B) @ c], 1)

def chapa(m, AA, BB, c, base, recuo, pulo=12):
    """grade fina cortada pelo contorno da abertura"""
    V, F, idx = [], [], {}
    def p(i, j):
        if (i, j) not in idx: idx[i, j] = len(V); A, B = AA[0, j], BB[i, 0]; V.append([A, B, float(base(np.array(A), np.array(B)) @ c) - recuo])
        return idx[i, j]
    nb, na = m.shape
    for i in range(0, nb - pulo, pulo):
        for j in range(0, na - pulo, pulo):
            q = m[i:i + pulo + 1, j:j + pulo + 1]
            if q.mean() > .5: a, b, d, e = p(i, j), p(i, j + pulo), p(i + pulo, j + pulo), p(i + pulo, j); F += [[a, b, d], [a, d, e]]
    return np.array(V), np.array(F)

def componentes(P, t):
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    _, w = np.unique(np.round(P * 1e4).astype(int), axis=0, return_inverse=True); f = w.ravel()[t]; n = f.max() + 1; return connected_components(coo_matrix((np.ones(len(f) * 2), (np.r_[f[:, 0], f[:, 1]], np.r_[f[:, 1], f[:, 2]])), (n, n)), directed=False)[1][f[:, 0]]

def principal():
    j, b = le(sys.argv[1]); pr = j['meshes'][0]['primitives'][0]; P, N, U, I = (dados(j, b, k) for k in (pr['attributes']['POSITION'], pr['attributes']['NORMAL'], pr['attributes']['TEXCOORD_0'], pr['indices'])); I = I.ravel().astype(int)
    iv = j['bufferViews'][j['images'][j['textures'][j['materials'][pr['material']]['pbrMetallicRoughness']['baseColorTexture']['index']]['source']]['bufferView']]; o = iv.get('byteOffset', 0); im = np.array(Image.open(io.BytesIO(bytes(b[o:o + iv['byteLength']]))).convert('RGB'))
    P = np.stack([P[:, 2], P[:, 1], -P[:, 0]], 1); N = np.stack([N[:, 2], N[:, 1], -N[:, 0]], 1); P = (P - [(P[:, 0].min() + P[:, 0].max()) / 2, P[:, 1].min(), (P[:, 2].min() + P[:, 2].max()) / 2]) * COMP / np.ptp(P[:, 2])
    t = I.reshape(-1, 3); T = im.shape[0]; pos, nor = mapas(P, N, U, I, T); A = im.astype('f4') / 255; r, g, bl = A[..., 0], A[..., 1], A[..., 2]; mx, mn = A.max(-1), A.min(-1); x, y, z = np.abs(pos[..., 0]), pos[..., 1], pos[..., 2]
    # ── lataria: o verde-petróleo (azul e verde bem acima do vermelho)
    k = (np.minimum(g, bl) - r) / np.maximum(mx, .02); lata = suv(.14, .32, k) * suv(.1, .17, mx); fresta = nd.grey_closing(lata, 11) * (mx < .2) * (mx - mn < .12); lata = np.maximum(lata, fresta); # fresta de porta e capô é lataria no escuro: senão a divisa fica dentada
    ref = np.median(mx[(k > .4) & (y > .3) & (nor[..., 1] > -.2)]); valor = np.clip(mx / ref, .16, 1.1)
    amarelo = (r > .45) & (g > .42) & (bl < np.minimum(r, g) * .84) & (np.abs(r - g) < .25); capo = (x < .34) & (z > .55) & (y > .5); some = nd.binary_dilation((r > .3) & (g > .3) & (bl < .95 * np.minimum(r, g)) & capo, iterations=9) | (x < .05) & (z > .74) & (y > .6) & (nor[..., 1] > .2); lata[some] = 1; valor[some] = 1
    lado = amarelo & ~capo & (y > .72) & (y < .87) & (x > .45) & (z > -1.12) & (z < 1.34); curva = np.polyfit(z[lado], y[lado], 4); za, zb = np.percentile(z[lado], [.5, 99.5]); print('linha: z', za.round(2), zb.round(2), 'y', np.polyval(curva, [za, 0, zb]).round(3))
    some = nd.binary_dilation(lado, iterations=6); lata[some] = 1; valor[some] = 1 # apaga a linha grossa e borrada; a fina entra adiante
    liso = nd.gaussian_filter(valor, 5); claro = suv(.5, .92, valor); valor = valor * (1 - claro) + (.25 * valor + .15 * liso + .6) * claro; valor = nd.gaussian_filter(valor, .8) # alisa a mancha da pintura e deixa as frestas
    # ── por dentro do carro não há pintura: forro escuro
    cima = raster(P[:, 0], P[:, 2], P[:, 1], t, -.8, -2.05, .008, 201, 513); abaixo = y < cima[np.clip(((pos[..., 2] + 2.05) / .008).round().astype(int), 0, 512), np.clip(((pos[..., 0] + .8) / .008).round().astype(int), 0, 200)] - .035
    dentro = (y > .62) & (((nor[..., 0] * np.sign(pos[..., 0]) < -.15) & (x > .3)) | ((nor[..., 1] < -.2) & (y > 1)) | ((z < -.2) & (z > -1.2) & (y < 1.16) & (y > .75) & (x < .55) & (nor[..., 1] > .55) & abaixo)) & (z > -1.35) & (z < .78); f = suv(.2, .6, nd.gaussian_filter(dentro.astype('f4'), 1.2)); A = A * (1 - f[..., None]) + np.array([.085, .086, .09]) * f[..., None]; lata *= 1 - f
    def mede(nome, q): print(nome, q.sum(), pos[q].mean(0).round(3), pos[q].min(0).round(3), pos[q].max(0).round(3)) if q.any() else print(nome, 'nada')
    ambar = (r > .5) & (bl < .45 * r) & (g > .3 * r) & (x > .4); mede('pisca', ambar & (z > 1) & (pos[..., 0] > 0)); mede('lanterna âmbar', ambar & (z < -1.4) & (pos[..., 0] > 0)); mede('lanterna vermelha', (r > .4) & (g < .3) & (bl < .35) & (z < -1.5) & (pos[..., 0] > .3)); mede('puxador', (mx < .2) & (x < .1) & (z > 1.4) & (y > .4) & (y < .85)); mede('ponteira', (mn > .3) & (mx - mn < .1) & (z < -1.7) & (y < .4) & (x < .4))
    rim = (np.hypot(x - .525, y - .556) < .16) & (z > 1.5) & (mx < .24) | (x < .1) & (z > 1.4) & (y > .5) & (y < .85) & (mx < .24) | (x > .4) & (x < .68) & (z > 1.0) & (z < 1.62) & (y > .7) & ((mx < .24) | ambar | (lata < .5)); rim |= (np.hypot(x - .572, y - .528) < .16) & (z < -1.42) & (y > .37)
    respiro = (x < .36) & (y > .84) & (y < .955) & (z < -1.2) & (nor[..., 2] < -.15); rim |= respiro; lata[rim] = 1; valor[rim] = .95; tampa = (x < .24) & (z < -1.4) & (y > .455) & (y < .82) & ((mx < .24) | (mx - mn < .14)); lata[tampa] = 1; valor[tampa] = .95; d = np.minimum(np.minimum(.006 - np.abs((x / .0235) % 1 - .5) * .0235, .315 - x), np.minimum(y - .868 - .25 * x * x, .922 + .1 * x * x - y)); fenda = respiro * suv(-.0018, .0018, d); valor = valor * (1 - fenda) + .02 * fenda # em volta do farol, do pisca e do puxador é da cor do carro
    print('para-choque de trás, altura:', [(a, b, round(float(cima[round((b + 2.05) / .008), round((a + .8) / .008)]), 3)) for a in (-.3, .08) for b in (-1.9, -1.94, -1.97, -2.0)])
    # placa lisa, sem nada escrito; escapamento, farol e lanterna ficam como vieram
    placa = (z < -1.6) & (x < .2) & (y > .45) & (y < .85) & (mn > .5) & (mx - mn < .12); A[placa] = (.78, .79, .8)
    px, pz = pos[..., 0], pos[..., 2]; d = np.hypot(np.maximum(0, np.abs(pz - .93) - .055), np.maximum(0, np.abs(y - .672) - .055)) - .03; risco = (1 - suv(.0016, .0036, np.abs(d))) * (px < -.4) * (nor[..., 0] < -.3); valor = valor * (1 - risco * .85 * (lata > .5)) # portinhola do tanque, só do lado direito
    C = np.clip(A, 0, 1) * (1 - lata[..., None]) + (valor * .88)[..., None] * lata[..., None]; tex = (np.clip(np.dstack([C, .5 + lata / 2]), 0, 1) * 255).round().astype('u1')
    # ── rodas: saem do corpo; as da frente vieram soltas e as de trás, grudadas
    R = RODAS; c = P[t].mean(1); fora = np.zeros(len(t), bool)
    for zz in (R['tras'],):
        d = np.hypot(P[t][:, :, 1] - R['raio'], P[t][:, :, 2] - zz).max(1); fora |= (d < R['raio'] + .027) & (np.abs(c[:, 0]) > .5) & (np.abs(c[:, 0]) < .8)
    cu = (U[t].mean(1) * T).astype(int) % T; rc = np.hypot(c[:, 1] - R['raio'], c[:, 2] - R['tras']); fora &= (lata[cu[:, 1], cu[:, 0]] < .3) & ((lata[np.clip((U[t] * T).astype(int), 0, T - 1)[:, :, 1], np.clip((U[t] * T).astype(int), 0, T - 1)[:, :, 0]].max(1) < .5) | (rc < .295) | (mx[cu[:, 1], cu[:, 0]] > .55)); solta = componentes(P, t); q = np.array([(solta == k).sum() for k in range(solta.max() + 1)]); fora |= (lata[cu[:, 1], cu[:, 0]] < .3) & (c[:, 1] < .2) & (np.abs(c[:, 0]) > .5) & (np.abs(c[:, 2] - R['tras']) < .42); fora |= (solta != q.argmax()) & (np.abs(c[:, 2] - R['frente']) < .4) # as da frente são peças soltas
    antes = len(t); t = t[~fora]; print('rodas:', fora.sum(), 'triângulos fora')
    # ── para-brisa: o miolo cinza sai e vira vidro; limpador e borracha ficam
    cu = (U[t].mean(1) * T).astype(int) % T; cor = im[cu[:, 1], cu[:, 0]].astype(float); cin = (np.ptp(cor, 1) < 26) & (cor.mean(1) > 48) & (cor.mean(1) < 165); c = P[t].mean(1); n = np.cross(P[t[:, 1]] - P[t[:, 0]], P[t[:, 2]] - P[t[:, 0]]); n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-12
    pb = cin & (c[:, 1] > .86) & (c[:, 1] < 1.4) & (c[:, 2] > .1) & (c[:, 2] < 1.) & (np.abs(c[:, 0]) < .62) & (n[:, 2] > .35) & (n[:, 1] > -.1); print('para-brisa:', pb.sum(), 'caixa', c[pb].min(0).round(2), c[pb].max(0).round(2)); vpb = P[np.unique(t[pb])]; t = t[~pb]
    bpb = lambda A, B: np.stack([np.ones_like(A), A * A, B, B * B, A * A * B], -1); cpb = np.linalg.lstsq(bpb(vpb[:, 0], vpb[:, 1]), vpb[:, 2], rcond=None)[0]; q = P[t]; r2 = q[:, :, 2] - bpb(q[:, :, 0], q[:, :, 1]) @ cpb; c2 = q.mean(1); dupla = (r2 > -.05).all(1) & (r2 < .004).all(1) & (np.abs(c2[:, 0]) < .55) & (c2[:, 1] > .88) & (c2[:, 1] < 1.3) & cin[~pb] & (np.abs(n[~pb][:, 2]) > .3); print('camada de dentro:', dupla.sum()); t = t[~dupla]; n = n[~pb][~dupla]
    c = P[t].mean(1); fundo = (n[:, 1] < -.8) & (P[t][:, :, 1].max(1) < .3); t = t[~fundo]; print('fundo:', fundo.sum())
    # ── vidros
    passo = .004; vid, bor, fios = [], [], []; G = lambda e, a, b: round((b - a) / passo) + 1
    for s in (1, -1):
        Z = raster(P[:, 2], P[:, 1], s * P[:, 0], t, -1.4, .7, passo, G(0, -1.4, 1.45), G(0, .7, 1.45)); L, AA, BB, rec = vidro(Z, -1.4, .7, passo, [-1.02, .62, .86, 1.34])
        zl = np.linspace(za, zb, 34); yl = np.polyval(curva, zl); xl = np.array([Z[round((b - .7) / passo) - 1:round((b - .7) / passo) + 2, round((a + 1.4) / passo)].max() for a, b in zip(zl, yl)]); xl = nd.gaussian_filter1d(nd.median_filter(xl, 3, mode='nearest'), .8, mode='nearest'); fios.append(np.stack([s * (xl + .0012), yl, zl], 1))
        for beira, m, cx, cc, base in L: bor.append(np.stack([s * beira[:, 2], beira[:, 1], beira[:, 0]], 1)); V, F = chapa(m, AA, BB, cc, base, rec); print('lado', s, np.round(cx, 2), len(F)); vid.append((np.stack([s * V[:, 2], V[:, 1], V[:, 0]], 1), F if s < 0 else F[:, ::-1]))
    for s, y0, y1 in ((1, .86, 1.33), (-1, .945, 1.33)):
        Z = raster(P[:, 0], P[:, 1], s * P[:, 2], t, -.8, .7, passo, G(0, -.8, .8), G(0, .7, 1.45)); nb, na = Z.shape; AA, BB = np.meshgrid(-.8 + np.arange(na) * passo, .7 + np.arange(nb) * passo); dentro = (np.abs(AA) < .6) & (BB > y0) & (BB < y1)
        base = lambda A, B: np.stack([np.ones_like(A), A * A, B, B * B, A * A * B], -1); frente = Z > nd.maximum_filter(Z, (1, 260)) - .3; pontos = dentro & frente & (np.abs(AA) > .3) & (Z > -8)
        if s > 0: cc = np.linalg.lstsq(base(vpb[:, 0], vpb[:, 1]), vpb[:, 2], rcond=None)[0]; r = Z - base(AA, BB) @ cc; pontos = np.abs(r) < .01
        else:
            for _ in range(25): cc = np.linalg.lstsq(base(AA[pontos], BB[pontos]), Z[pontos], rcond=None)[0]; r = Z - base(AA, BB) @ cc; pontos = dentro & (r > -.02) & (r < .03)
        if len(sys.argv) > 2: Image.fromarray(np.clip((np.where(Z < -8, -2.2, Z) + 2.2) * 60, 0, 255).astype('u1')[::-1]).save(sys.argv[2] + f'/z{s}.png'); Image.fromarray(np.clip(r * 300 + 128, 0, 255).astype('u1')[::-1]).save(sys.argv[2] + f'/r{s}.png')
        lab, _ = nd.label(Z < -8); q = np.unique(np.concatenate([lab[-1], lab[:, 0], lab[:, -1]])); ceu = nd.binary_dilation(np.isin(lab, q[q > 0]), iterations=5); furo = nd.binary_opening(dentro & ~ceu & (r < -.05), iterations=3); lab, _ = nd.label(furo); q = lab[(np.abs(AA) < .4) & (BB > .97) & (BB < 1.22)]; meio = np.bincount(q[q > 0]).argmax(); m = lab == meio; m |= m[:, ::-1]; m = nd.binary_closing(m, iterations=5); q = contorno(m, AA, BB, cc, base, 96); bor.append(np.stack([q[:, 0], q[:, 1], s * q[:, 2]], 1)); m = nd.binary_dilation(m, iterations=4); V, F = chapa(m, AA, BB, cc, base, .008); print('frente' if s > 0 else 'trás', meio, AA[m].min().round(2), AA[m].max().round(2), BB[m].min().round(2), BB[m].max().round(2), 'ajuste', np.abs(r[pontos]).mean().round(4), pontos.sum(), len(F)); vid.append((np.stack([V[:, 0], V[:, 1], s * V[:, 2]], 1), F if s > 0 else F[:, ::-1]))
    # ── reflexo liso: a lataria do gerador vem ondulada; alisa os painéis sem passar por cima dos vincos
    uv = np.clip((U * T).astype(int), 0, T - 1); tinta = lata[uv[:, 1], uv[:, 0]] > .5; _, w = np.unique(np.round(P * 2e4).astype(int), axis=0, return_inverse=True); w = w.ravel(); nw = w.max() + 1; soma = lambda a: np.stack([np.bincount(w, a[:, q], nw) for q in range(3)], 1); unit = lambda a: a / (np.linalg.norm(a, axis=1, keepdims=True) + 1e-12)
    cont = np.bincount(w, minlength=nw); ehT = np.bincount(w, tinta, nw) / cont > .5; f = w[t]; E = np.unique(np.sort(np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]), 1), axis=0); E = E[(E[:, 0] != E[:, 1]) & ehT[E].all(1)]
    def vizinhos(a, liga): m = np.bincount(np.r_[E[:, 0], E[:, 1]], np.r_[liga, liga], nw); return np.stack([np.bincount(E[:, 0], liga * a[E[:, 1], q], nw) + np.bincount(E[:, 1], liga * a[E[:, 0], q], nw) for q in range(3)], 1), m
    NW = unit(soma(N)) # só as normais: mexer na forma rasga as emendas de farol, lanterna e paralama
    for passa in range(9): liga = suv(.87, .97, (NW[E[:, 0]] * NW[E[:, 1]]).sum(1)); S, m = vizinhos(NW, liga); NW = unit(NW + S)
    muda = ehT[w]; N = np.where(muda[:, None], NW[w], N)
    for s in (1, -1): q = (pos[..., 0] * s > .3) & (z > 1.6) & (y > .36) & (y < .85) & (mn > .6) & (np.abs(pos[..., 0] * s - .53) < .13); print('farol', s, pos[q].mean(0).round(3), pos[q].min(0).round(3), pos[q].max(0).round(3), nor[q].mean(0).round(2))
    for nome, a, b in (('capô', P[:, 2], [(0, v) for v in (.42, .46, .5, .54, .58)]), ('tampa', -P[:, 2], [(0, .5), (0, .56), (0, .62), (0, .68), (0, .74), (.18, .56), (.18, .68), (.53, .47), (.62, .47)]), ('paralama', P[:, 2], [(.42, .7), (.42, .76), (.527, .64)])):
        Z = raster(P[:, 0], P[:, 1], a, t, -.8, .3, .01, 161, 120); print(nome, [(q, round(float(Z[round((q[1] - .3) / .01), round((q[0] + .8) / .01)]), 3)) for q in b])
    # ── três níveis de malha
    S = json.loads(subprocess.run(['node', 'scripts/ecologico/simplifica.mjs'], input=json.dumps(dict(p=P.ravel().tolist(), n=N.ravel().tolist(), u=U.ravel().tolist(), i=t.ravel().tolist(), metas=NIVEIS)), capture_output=True, text=True, check=True).stdout)
    usados = np.unique(np.concatenate([q['i'] for q in S])); novo = np.zeros(len(P), int); novo[usados] = np.arange(len(usados)); P, N, U = P[usados], N[usados], U[usados]; idx = [novo[q['i']] for q in S]
    VP = np.concatenate([v for v, _ in vid]); VF = np.concatenate([f + sum(len(v) for v, _ in vid[:i]) for i, (_, f) in enumerate(vid)]); VN = np.zeros_like(VP); fn = np.cross(VP[VF[:, 1]] - VP[VF[:, 0]], VP[VF[:, 2]] - VP[VF[:, 0]])
    for q in range(3): np.add.at(VN, VF[:, q], fn)
    VN /= np.linalg.norm(VN, axis=1, keepdims=True) + 1e-12
    s = io.BytesIO(); Image.merge('RGBA', [Image.fromarray(tex[..., q]) for q in range(4)]).resize((LADO, LADO), Image.LANCZOS).save(s, 'WEBP', quality=84, method=6, exact=True)
    i8 = lambda n: np.pad(np.clip(np.round(n * 127), -127, 127).astype('i1'), ((0, 0), (0, 1))).tobytes(); partes = [P.astype('<f4').tobytes(), i8(N), np.clip(np.round(U * 65535), 0, 65535).astype('<u2').tobytes(), *(q.astype('<u2').tobytes() for q in idx), VP.astype('<f4').tobytes(), i8(VN), VF.astype('<u2').tobytes(), s.getvalue()]; bv, o, B = [], 0, b''; assert len(P) < 65536
    for i, p in enumerate(partes): bv.append({'buffer': 0, 'byteOffset': o, 'byteLength': len(p), **({'byteStride': 4} if i in (1, 7) else {})}); p += b'\0' * (-len(p) % 4); B += p; o += len(p)
    v3 = lambda q, a: {'bufferView': q, 'componentType': 5126, 'count': len(a), 'type': 'VEC3', 'min': a.min(0).astype('f4').tolist(), 'max': a.max(0).astype('f4').tolist()}; nn = lambda q, a: {'bufferView': q, 'componentType': 5120, 'normalized': True, 'count': len(a), 'type': 'VEC3'}; ii = lambda q, n: {'bufferView': q, 'componentType': 5123, 'count': n, 'type': 'SCALAR'}
    at = {'POSITION': 0, 'NORMAL': 1, 'TEXCOORD_0': 2}; nomes = ['perto', 'meio', 'longe', 'vidros']
    gl = {'asset': {'version': '2.0'}, 'extensionsUsed': ['KHR_mesh_quantization', 'EXT_texture_webp'], 'extensionsRequired': ['KHR_mesh_quantization', 'EXT_texture_webp'], 'scene': 0, 'scenes': [{'nodes': [0, 1, 2, 3]}], 'nodes': [{'mesh': i, 'name': n, **({'extras': {'borrachas': [np.round(b, 4).ravel().tolist() for b in bor], 'fios': [np.round(b, 4).ravel().tolist() for b in fios]}} if n == 'vidros' else {})} for i, n in enumerate(nomes)],
          'meshes': [*({'primitives': [{'attributes': at, 'indices': 3 + q, 'material': 0}]} for q in range(3)), {'primitives': [{'attributes': {'POSITION': 6, 'NORMAL': 7}, 'indices': 8, 'material': 1}]}], 'materials': [{'name': 'corpo', 'pbrMetallicRoughness': {'baseColorTexture': {'index': 0}, 'metallicFactor': 0, 'roughnessFactor': .4}}, {'name': 'vidro'}],
          'accessors': [v3(0, P), nn(1, P), {'bufferView': 2, 'componentType': 5123, 'normalized': True, 'count': len(P), 'type': 'VEC2'}, *(ii(3 + q, len(idx[q])) for q in range(3)), v3(6, VP), nn(7, VP), ii(8, VF.size)],
          'bufferViews': bv, 'images': [{'bufferView': 9, 'mimeType': 'image/webp'}], 'samplers': [{'magFilter': 9729, 'minFilter': 9987, 'wrapS': 10497, 'wrapT': 10497}], 'textures': [{'sampler': 0, 'extensions': {'EXT_texture_webp': {'source': 0}}}], 'buffers': [{'byteLength': len(B)}]}
    J = json.dumps(gl, separators=(',', ':')).encode(); J += b' ' * (-len(J) % 4); out = 'public/modelos/carro-antigo.glb'; open(out, 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(J) + len(B)) + struct.pack('<I4s', len(J), b'JSON') + J + struct.pack('<I4s', len(B), b'BIN\0') + B)
    print(antes, '->', [len(q) // 3 for q in idx], 'triângulos;', len(P), 'pontos; vidros', len(VF), '; textura', len(s.getvalue()) // 1024, 'KB; arquivo', (28 + len(J) + len(B)) // 1024, 'KB; medidas', np.ptp(P, 0).round(3), 'erro', [round(q['e'], 4) for q in S])
    if len(sys.argv) > 2: Image.fromarray(tex[..., :3]).resize((1000, 1000)).save(sys.argv[2] + '/tex-nova.png'); Image.fromarray(tex[..., 3]).resize((1000, 1000)).save(sys.argv[2] + '/tex-alfa.png')
if __name__ == '__main__': principal()
