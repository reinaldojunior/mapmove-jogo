"""Ferramentas de modelagem por código usadas em theatro.py: tudo sai de medidas, nada de modelo pronto.

Eixos do prédio: u = largura (direita de quem olha a fachada principal), v = profundidade (da frente para os fundos), y = altura,
em metros. Uma Face é um plano vertical: s anda para a direita de quem olha de fora, y sobe, z sai da parede.
"""
import math
import numpy as np
import mapbox_earcut as earcut
from shapely.geometry import Polygon, box
from shapely.geometry.polygon import orient
from shapely.prepared import prep

LISO = math.cos(math.radians(38))  # faces com ângulo menor que isto são arredondadas (normais somadas); acima, quina viva


def linear(c):
    """cor de tela (0-255) para a cor linear que o jogo multiplica pela textura"""
    c = np.asarray(c, float) / 255
    return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)


class Malha:
    """vértices soltos + triângulos por grupo (fachada). cor é linear, 0 a 1"""
    def __init__(self): self.v, self.n, self.c, self.uv, self.cam, self.t, self.g, self.nv = [], [], [], [], [], [], [], 0; self.grupo = 0

    def junta(self, v, n, t, cor, cam, uv):
        v = np.asarray(v, float); n = np.asarray(n, float); t = np.asarray(t, int).reshape(-1, 3)
        if not len(t): return
        self.v.append(v); self.n.append(n); self.uv.append(np.asarray(uv, float)); self.c.append(np.broadcast_to(np.asarray(cor, float), (len(v), 3)).copy())
        self.cam.append(np.full(len(v), cam)); self.t.append(t + self.nv); self.g.append(np.full(len(t), self.grupo)); self.nv += len(v)

    def fecha(self):
        r = dict(v=np.vstack(self.v), n=np.vstack(self.n), c=np.vstack(self.c), uv=np.vstack(self.uv), cam=np.concatenate(self.cam), t=np.vstack(self.t), g=np.concatenate(self.g))
        r['n'] /= np.maximum(np.linalg.norm(r['n'], axis=1, keepdims=True), 1e-9); return r

    def cola(self, peca, f=None, giro=0, em=(0, 0, 0), escala=(1, 1, 1), cor=None):
        """repete uma peça pronta (dict de fecha) girada em torno do eixo vertical, escalada e posta em `em` (u, v, y)"""
        c, s = math.cos(giro), math.sin(giro); e = np.asarray(escala, float); v, n = peca['v'] * e, peca['n'] / e
        r = lambda a: np.c_[a[:, 0] * c - a[:, 1] * s, a[:, 0] * s + a[:, 1] * c, a[:, 2]]
        t = peca['t'][:, ::-1] if e.prod() < 0 else peca['t']; v = r(v) + em; n = r(n); n = n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)
        for k in np.unique(peca['cam']):
            q = peca['cam'] == k; novo = np.cumsum(q) - 1; tk = t[q[t[:, 0]]]
            self.junta(v[q], n[q], novo[tk], peca['c'][q] if cor is None else cor, int(k), peca['uv'][q])


class Face:
    def __init__(self, o, d): self.o, self.d = np.array(o, float), np.array(d, float); self.n = np.array([self.d[1], -self.d[0]])  # n = d × cima
    def p(self, s, y, z):
        s, y, z = np.broadcast_arrays(np.asarray(s, float), np.asarray(y, float), np.asarray(z, float))
        return np.stack([self.o[0] + self.d[0] * s + self.n[0] * z, self.o[1] + self.d[1] * s + self.n[1] * z, y], axis=-1)
    def dir(self, s, y, z): return np.array([self.d[0] * s + self.n[0] * z, self.d[1] * s + self.n[1] * z, y], float)
    def plano(self, s, z=0): q = self.p(s, 0, z); return (float(q[0]), float(q[1]))


def poligonos(g):
    if g is None or g.is_empty: return []
    return [orient(q, 1) for q in getattr(g, 'geoms', [g]) if q.geom_type == 'Polygon' and q.area > 1e-4]


def _earcut(p):
    an = [np.array(p.exterior.coords)[:-1]] + [np.array(a.coords)[:-1] for a in p.interiors]
    v = np.vstack(an); return v, earcut.triangulate_float64(v, np.cumsum([len(a) for a in an]).astype(np.uint32)).reshape(-1, 3).astype(int)


def cap(m, F, g, z, cor, cam, passo=None):
    """superfície plana paralela à parede; passo = grade (a sombra de contato mora nos vértices, então parede lisa precisa deles)"""
    for p in poligonos(g):
        if passo:
            x0, y0, x1, y1 = p.bounds; nx, ny = max(1, math.ceil((x1 - x0) / passo)), max(1, math.ceil((y1 - y0) / passo)); pp = prep(p); pedacos = []
            for i in range(nx):
                for j in range(ny):
                    q = box(x0 + (x1 - x0) * i / nx, y0 + (y1 - y0) * j / ny, x0 + (x1 - x0) * (i + 1) / nx, y0 + (y1 - y0) * (j + 1) / ny)
                    if pp.contains(q): pedacos.append(orient(q, 1))
                    elif pp.intersects(q): pedacos += poligonos(p.intersection(q))
        else: pedacos = [p]
        for q in pedacos:
            v, t = _earcut(q)
            a, b, c = v[t[:, 0]], v[t[:, 1]], v[t[:, 2]]; ar = (b[:, 0] - a[:, 0]) * (c[:, 1] - a[:, 1]) - (b[:, 1] - a[:, 1]) * (c[:, 0] - a[:, 0])
            t = np.where((ar < 0)[:, None], t[:, ::-1], t); m.junta(F.p(v[:, 0], v[:, 1], z), np.tile(F.dir(0, 0, 1), (len(v), 1)), t, cor, cam, v)


def _desloca(a, dist):
    """anel (sem repetir o último ponto) deslocado para dentro; dist por aresta"""
    n = len(a); d = np.roll(a, -1, 0) - a; l = np.maximum(np.hypot(*d.T), 1e-9)[:, None]; d = d / l; nrm = np.c_[-d[:, 1], d[:, 0]]; r = np.empty_like(a)
    for i in range(n):
        j = (i - 1) % n; p1 = a[i] + nrm[j] * dist[j]; p2 = a[i] + nrm[i] * dist[i]; x = d[j][0] * d[i][1] - d[j][1] * d[i][0]
        if abs(x) < .05: r[i] = (p1 + p2) / 2; continue
        t = ((p2[0] - p1[0]) * d[i][1] - (p2[1] - p1[1]) * d[i][0]) / x; r[i] = p1 + d[j] * t
    return r


def _faixa(m, F, a, za, b, zb, cor, cam, dentro=False):
    """anel de quadriláteros entre a curva a (profundidade za) e a curva b (zb); dentro = a face olha para o miolo do anel"""
    n = len(a); A, B = F.p(a[:, 0], a[:, 1], za), F.p(b[:, 0], b[:, 1], zb); i = np.arange(n); j = (i + 1) % n
    N = np.cross(A[j] - A[i], B[i] - A[i] + (B[j] - A[j])); l = np.linalg.norm(N, axis=1); ok = l > 1e-7; N[ok] /= l[ok][:, None]
    if dentro: N = -N
    comp = np.r_[0, np.cumsum(np.hypot(*(a[j] - a).T))]; v, nn, uv, t = [], [], [], []
    for k in range(n):
        if not ok[k]: continue
        q = (k - 1) % n, (k + 1) % n; n0 = N[k] + N[q[0]] if ok[q[0]] and N[k] @ N[q[0]] > LISO else N[k]; n1 = N[k] + N[q[1]] if ok[q[1]] and N[k] @ N[q[1]] > LISO else N[k]; c = len(v)
        v += [A[k], A[j[k]], B[j[k]], B[k]]; nn += [n0, n1, n1, n0]; uv += [(comp[k], za), (comp[k + 1], za), (comp[k + 1], zb), (comp[k], zb)]
        t += [(c, c + 2, c + 1), (c, c + 3, c + 2)] if dentro else [(c, c + 1, c + 2), (c, c + 2, c + 3)]
    if v: m.junta(v, np.array(nn) / np.linalg.norm(nn, axis=1)[:, None], t, cor, cam, uv)


def placa(m, F, g, z0, z1, cor, cam, chanfro=0, passo=None, retas=(), frente=True):
    """polígono da fachada em relevo, de z0 a z1, com chanfro. retas: valores de s em que a borda não leva chanfro (quina do prédio)"""
    for p in poligonos(g):
        an = [np.array(p.exterior.coords)[:-1]] + [np.array(a.coords)[:-1] for a in p.interiors]; novos = []
        for a in an:
            if chanfro:
                b = np.roll(a, -1, 0); d = np.array([0 if any(abs(x[0] - s) < 1e-4 and abs(y[0] - s) < 1e-4 for s in retas) else chanfro for x, y in zip(a, b)]); q = _desloca(a, d)
                if z1 - chanfro > z0 + 1e-6: _faixa(m, F, a, z0, a, z1 - chanfro, cor, cam)
                _faixa(m, F, a, max(z0, z1 - chanfro), q, z1, cor, cam); novos.append(q)
            else: _faixa(m, F, a, z0, a, z1, cor, cam); novos.append(a)
        if frente: q = Polygon(novos[0], novos[1:]); cap(m, F, q if q.is_valid else q.buffer(0), z1, cor, cam, passo)


def vao(m, F, g, z0, z1, cor, cam):
    """paredes internas de uma abertura, da face (z0) até o fundo (z1 < z0)"""
    for p in poligonos(g): a = np.array(p.exterior.coords)[:-1]; _faixa(m, F, a, z1, a, z0, cor, cam, dentro=True)


def grade(m, G, UV, cor, cam, volta=False, inverte=False):
    """superfície por grade de pontos G[i][j]; normais arredondadas onde o ângulo é pequeno. volta: o último i encosta no primeiro"""
    G = np.asarray(G, float); K, M = G.shape[:2]; I = K if volta else K - 1; a = G[:I, :-1]; b = G[(np.arange(I) + 1) % K][:, :-1]; c = G[(np.arange(I) + 1) % K][:, 1:]; d = G[:I, 1:]
    N = np.cross(c - a, d - b); l = np.linalg.norm(N, axis=2, keepdims=True); ok = l[..., 0] > 1e-8; N = np.where(l > 1e-8, N / np.maximum(l, 1e-12), 0)
    if inverte: N = -N
    chave, v, n, uv, t = {}, [], [], [], []
    def vert(i, j, qi, qj):
        s = N[qi, qj].copy()
        for x in (i - 1, i):
            for y in (j - 1, j):
                if volta: x %= I
                if (x, y) == (qi, qj) or not (0 <= x < I and 0 <= y < M - 1) or not ok[x, y]: continue
                if N[x, y] @ N[qi, qj] > LISO: s += N[x, y]
        s /= np.linalg.norm(s); k = (i, j, *np.round(s, 2)); r = chave.get(k)
        if r is None: r = chave[k] = len(v); v.append(G[i % K, j]); n.append(s); uv.append(UV[i][j])
        return r
    for i in range(I):
        for j in range(M - 1):
            if not ok[i, j]: continue
            q = [vert(i, j, i, j), vert(i + 1, j, i, j), vert(i + 1, j + 1, i, j), vert(i, j + 1, i, j)]
            for x, y, z in ((0, 1, 2), (0, 2, 3)):
                p = [v[q[x]], v[q[y]], v[q[z]]]
                if np.linalg.norm(np.cross(p[1] - p[0], p[2] - p[0])) > 1e-9: t.append([q[x], q[z], q[y]] if inverte else [q[x], q[y], q[z]])
    if t: m.junta(v, n, t, cor, cam, uv)


def _mitra(P, fechado):
    """vetor de deslocamento por ponto (normal à direita do caminho, com meia-esquadria)"""
    n = len(P); d = [np.array(P[(i + 1) % n], float) - P[i] for i in range(n if fechado else n - 1)]; d = [q / max(np.linalg.norm(q), 1e-9) for q in d]; r = []
    for i in range(n):
        a = d[i - 1] if (i or fechado) else d[0]; b = d[i] if i < len(d) else d[-1]; na, nb = np.array([a[1], -a[0]]), np.array([b[1], -b[0]]); s = na + nb; r.append(s / max(.25, 1 + na @ nb))
    return np.array(r)


def varre(m, P, perfil, mapa, cor, cam, fechado=False, inverte=False, pontas=False):
    """perfil [(sai, h)] arrastado pelo caminho P (2D) com cantos em meia-esquadria. mapa(a, b, h) → ponto do prédio"""
    P = np.asarray(P, float); W = _mitra(P, fechado); perfil = np.asarray(perfil, float)
    if fechado: P, W = np.vstack([P, P[:1]]), np.vstack([W, W[:1]])
    comp = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]; pc = np.r_[0, np.cumsum(np.hypot(*np.diff(perfil, axis=0).T))]
    G = np.array([[mapa(*(P[i] + W[i] * q[0]), q[1]) for q in perfil] for i in range(len(P))]); UV = [[(a, b) for b in pc] for a in comp]; grade(m, G, UV, cor, cam, inverte=inverte)
    if pontas:  # tampa as pontas de um caminho aberto
        pol = Polygon(perfil)
        if pol.is_valid and pol.area > 1e-5:
            v, t = _earcut(pol)
            for k, sinal in ((0, -1), (len(P) - 1, 1)):
                q = np.array([mapa(*(P[k] + W[k] * a[0]), a[1]) for a in v]); d = P[1] - P[0] if k == 0 else P[-1] - P[-2]; dd = np.array(mapa(*(P[k] + d), 0)) - np.array(mapa(*P[k], 0)); nn = dd / np.linalg.norm(dd) * sinal
                tt = np.array([[a, b, c] if np.cross(q[b] - q[a], q[c] - q[a]) @ nn > 0 else [a, c, b] for a, b, c in t]); m.junta(q, np.tile(nn, (len(q), 1)), tt, cor, cam, v)


def cornija(m, P, perfil, y0, cor, cam, **k): varre(m, P, perfil, lambda a, b, h: (a, b, y0 + h), cor, cam, **k)
def moldura(m, F, P, perfil, cor, cam, z=0, **k): varre(m, P, perfil, lambda a, b, h: tuple(F.p(a, b, z + h)), cor, cam, inverte=True, **k)


def torno(m, centro, y0, perfil, lados, cor, cam, a0=0, a1=2 * math.pi, onda=None):
    """sólido de revolução: perfil [(raio, h)] de baixo para cima. onda(ângulo, h) multiplica o raio (caneluras, folhas)"""
    volta = abs(a1 - a0 - 2 * math.pi) < 1e-6; k = lados if volta else lados + 1; A = a0 + (a1 - a0) * np.arange(k) / lados; perfil = np.asarray(perfil, float); pc = np.r_[0, np.cumsum(np.hypot(*np.diff(perfil, axis=0).T))]; rm = max(.05, perfil[:, 0].max())
    G = [[(centro[0] + math.cos(a) * r * (onda(a, h) if onda else 1), centro[1] + math.sin(a) * r * (onda(a, h) if onda else 1), y0 + h) for r, h in perfil] for a in A]
    AA = np.r_[A, a1] if volta else A; grade(m, G, [[(a * rm, b) for b in pc] for a in AA], cor, cam, volta=volta)


def caixa(m, F, s0, s1, y0, y1, z0, z1, cor, cam, faces='fetb', chanfro=0):
    """paralelepípedo encostado na parede: f frente, r costas, e dois lados, d só o direito, t topo, b embaixo"""
    if chanfro: return placa(m, F, box(s0, y0, s1, y1), z0, z1, cor, cam, chanfro)
    q = []
    if 'f' in faces: q.append(([(s0, y0, z1), (s1, y0, z1), (s1, y1, z1), (s0, y1, z1)], (0, 0, 1), s1 - s0, y1 - y0))
    if 'r' in faces: q.append(([(s1, y0, z0), (s0, y0, z0), (s0, y1, z0), (s1, y1, z0)], (0, 0, -1), s1 - s0, y1 - y0))
    if 'd' in faces: q.append(([(s1, y0, z1), (s1, y0, z0), (s1, y1, z0), (s1, y1, z1)], (1, 0, 0), z1 - z0, y1 - y0))
    if 'e' in faces: q += [([(s0, y0, z0), (s0, y0, z1), (s0, y1, z1), (s0, y1, z0)], (-1, 0, 0), z1 - z0, y1 - y0), ([(s1, y0, z1), (s1, y0, z0), (s1, y1, z0), (s1, y1, z1)], (1, 0, 0), z1 - z0, y1 - y0)]
    if 't' in faces: q.append(([(s0, y1, z1), (s1, y1, z1), (s1, y1, z0), (s0, y1, z0)], (0, 1, 0), s1 - s0, z1 - z0))
    if 'b' in faces: q.append(([(s0, y0, z0), (s1, y0, z0), (s1, y0, z1), (s0, y0, z1)], (0, -1, 0), s1 - s0, z1 - z0))
    for p, n, a, b in q: m.junta([F.p(*x) for x in p], np.tile(F.dir(*n), (4, 1)), [(0, 1, 2), (0, 2, 3)], cor, cam, [(0, 0), (a, 0), (a, b), (0, b)])


def piso(m, g, y, cor, cam, passo=None, baixo=False):
    """superfície horizontal: polígono em (u, v)"""
    for p in poligonos(g):
        v, t = _earcut(p); a, b, c = v[t[:, 0]], v[t[:, 1]], v[t[:, 2]]; ar = (b[:, 0] - a[:, 0]) * (c[:, 1] - a[:, 1]) - (b[:, 1] - a[:, 1]) * (c[:, 0] - a[:, 0]); t = np.where(((ar < 0) != baixo)[:, None], t[:, ::-1], t)
        m.junta(np.c_[v, np.full(len(v), y)], np.tile((0, 0, -1 if baixo else 1), (len(v), 1)), t, cor, cam, v)


# ─── formas da fachada (polígonos em s, y) ───
def retang(c, w, y0, y1): return box(c - w / 2, y0, c + w / 2, y1)
def arco(c, w, y0, nasc, n=12, r=None):
    """vão com verga em arco: reto até `nasc`, semicírculo dali para cima"""
    r = r or w / 2; a = np.linspace(0, math.pi, n + 1); return Polygon([(c - w / 2, y0), (c + w / 2, y0)] + [(c + r * math.cos(x), nasc + r * math.sin(x)) for x in a])
def elipse(c, y, a, b, n=16): t = np.linspace(0, 2 * math.pi, n, endpoint=False); return Polygon(np.c_[c + a * np.cos(t), y + b * np.sin(t)])
def linha_arco(c, r, y0, nasc, n=12):
    """caminho da moldura de um arco: sobe à direita, dá a volta e desce à esquerda (o lado de fora fica à direita)"""
    a = np.linspace(0, math.pi, n + 1); return [(c + r, y0)] + [(c + r * math.cos(x), nasc + r * math.sin(x)) for x in a] + [(c - r, y0)]


# ─── esculturas: volumes somados com transição macia, virando malha ───
class Volume:
    def __init__(self, macio=.06): self.p, self.k = [], macio
    def bola(self, c, r): self.p.append(('b', np.array(c, float), np.array(r if np.ndim(r) else (r, r, r), float))); return self
    def tubo(self, a, b, ra, rb=None): self.p.append(('t', np.array(a, float), np.array(b, float), ra, ra if rb is None else rb)); return self
    def d(self, X):
        r = None
        for q in self.p:
            if q[0] == 'b': e = (X - q[1]) / q[2]; l = np.linalg.norm(e, axis=-1); f = (l - 1) * q[2].min()
            else:
                ab = q[2] - q[1]; t = np.clip(((X - q[1]) @ ab) / (ab @ ab), 0, 1); f = np.linalg.norm(X - q[1] - t[..., None] * ab, axis=-1) - (q[3] + (q[4] - q[3]) * t)
            if r is None: r = f
            else: h = np.clip(.5 + .5 * (r - f) / self.k, 0, 1); r = r * (1 - h) + f * h - self.k * h * (1 - h)
        return r
    def malha(self, alvo, cor, cam, passo=.06, y_min=None):
        from skimage.measure import marching_cubes
        import fast_simplification
        pt = np.vstack([np.vstack([q[1] - q[2], q[1] + q[2]]) if q[0] == 'b' else np.vstack([np.minimum(q[1], q[2]) - max(q[3], q[4]), np.maximum(q[1], q[2]) + max(q[3], q[4])]) for q in self.p]); a, b = pt.min(0) - 3 * passo, pt.max(0) + 3 * passo
        if y_min is not None: a[2] = y_min - 2 * passo
        ex = [np.arange(a[i], b[i], passo) for i in range(3)]; X = np.stack(np.meshgrid(*ex, indexing='ij'), -1); D = self.d(X)
        if y_min is not None: D = np.maximum(D, y_min - X[..., 2])
        v, t, _, _ = marching_cubes(D, 0); v = v * passo + a
        if len(t) > alvo: v, t = fast_simplification.simplify(v.astype(np.float32), t.astype(np.int32), target_reduction=1 - alvo / len(t))
        v = np.asarray(v, float); h = .02; n = np.stack([self.d(v + np.eye(3)[i] * h) - self.d(v - np.eye(3)[i] * h) for i in range(3)], -1); n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)
        t = np.asarray(t, int); fn = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); vira = (fn * n[t].mean(1)).sum(1) < 0; t[vira] = t[vira][:, ::-1]
        m = Malha(); m.junta(v, n, t, cor, cam, np.c_[v[:, 0] + v[:, 1], v[:, 2]]); return m.fecha()


def contato(r, fora=None, raios=40, alcance=5.0, chao=0.0):
    """sombra de contato por vértice: fração de céu e de entorno que o ponto enxerga até `alcance` metros (traçado de raios, uma vez só, aqui)"""
    import trimesh
    from trimesh.ray.ray_pyembree import RayMeshIntersector
    V, T = r['v'], r['t']
    if fora is not None: T = np.vstack([T, fora['t'] + len(V)]); V = np.vstack([V, fora['v']])
    q = 400; V2 = np.vstack([V, [(-q, -q, chao), (q, -q, chao), (q, q, chao), (-q, q, chao)]]); k = len(V); T2 = np.vstack([T, [(k, k + 1, k + 2), (k, k + 2, k + 3)]])
    R = RayMeshIntersector(trimesh.Trimesh(V2, T2, process=False)); rng = np.random.default_rng(4); i = np.arange(raios) + .5; phi = i * math.pi * (3 - math.sqrt(5)); ct = np.sqrt(1 - i / raios); st = np.sqrt(1 - ct ** 2)
    L = np.c_[st * np.cos(phi), st * np.sin(phi), ct]; n = r['n']; a = np.where(np.abs(n[:, [2]]) < .9, [[0, 0, 1.]], [[1., 0, 0]]); t1 = np.cross(a, n); t1 /= np.linalg.norm(t1, axis=1, keepdims=True); t2 = np.cross(n, t1); S = np.zeros(len(n))
    base = r['v'] + n * .025
    for l in L:
        d = t1 * l[0] + t2 * l[1] + n * l[2]; loc, ir, _ = R.intersects_location(base, d, multiple_hits=False); dist = np.full(len(n), np.inf); dist[ir] = np.linalg.norm(loc - base[ir], axis=1); S += np.clip(dist / alcance, 0, 1) ** .6
    return S / raios
