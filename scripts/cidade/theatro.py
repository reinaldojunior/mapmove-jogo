"""Theatro Municipal de São Paulo, modelado por código a partir da planta do OpenStreetMap (w46927931 e w421318690) e de
medidas tiradas de fotos (docs/graficos/theatro.md). Nenhum modelo, textura ou imagem de terceiros entra no arquivo.

Eixos: u = largura (direita de quem olha a fachada principal; a prova passa do lado +u), v = profundidade (0 na frente, 88 nos
fundos), y = altura sobre o piso de referência. Três níveis de detalhe: 2 (perto), 1 (médio), 0 (longe, também usado na sombra).

  python3 scripts/cidade/theatro.py <saida.json> [malha.npz]
  node scripts/cidade/exportar.mjs theatro <saida.json> public/cidade/<slug>/theatro.glb
"""
import math, sys
import numpy as np
from shapely.geometry import Polygon, box, LineString
from shapely.ops import unary_union
from malha3d import *

PEDRA, FAIXA, GRANITO, METAL, VIDRO = 9, 10, 11, 12, 13  # camadas novas de src/cidade/materiais.js
PAR, BAN, ORN, COR = linear((226, 205, 163)), linear((229, 209, 168)), linear((200, 173, 128)), linear((212, 188, 143))
GRA, VER, COB, BRO, ZIN = linear((150, 146, 142)), linear((118, 62, 50)), linear((126, 160, 146)), linear((66, 72, 62)), linear((134, 138, 136))
MAD, FER, VID, LAJ, ESC = linear((86, 56, 38)), linear((44, 46, 44)), np.array((.62, .68, .74)), linear((176, 172, 162)), linear((40, 36, 32))

ACE = np.array((1., .8, .5))

GR0, GR1 = 2.62, 2.96        # topo do granito (começo e fim do chanfro)
CI0, CI1 = 9.5, 10.12        # cordão entre o térreo e o andar nobre
CO0, CO1 = 20.75, 21.95      # cornija principal
PB = 23.35                   # topo da platibanda
CHAO = -6.2                  # o embasamento desce até aqui: o terreno do jogo cai 6 m na volta do prédio
FRIO = 0                     # as faixas do térreo ficam no plano da parede: a junta é da textura

# contorno do corpo principal, em sentido anti-horário (frente, lado +u, fundos, lado -u)
PLANTA = [(-7.4, 1.5), (8.0, 1.5), (8.0, .3), (16.6, .3), (16.6, 3.4), (21.7, 3.4), (21.7, 25.3), (20.85, 25.3), (20.85, 45.6), (21.7, 45.6), (21.7, 60.6), (20.85, 60.6), (20.85, 78.5), (21.5, 78.5), (21.5, 88), (11.6, 88), (11.6, 86.8),
          (-12.7, 86.8), (-12.7, 88), (-22.2, 88), (-22.2, 78.4), (-21.3, 78.4), (-21.3, 60.5), (-22.2, 60.5), (-22.2, 45.3), (-21.3, 45.3), (-21.3, 25.1), (-22.2, 25.1), (-22.2, 3.4), (-16.7, 3.4), (-16.7, .3), (-7.4, .3)]
ALAS = [[(21.7, 4.8), (27.25, 4.8), (27.25, 11.2), (21.7, 11.2)], [(-22.2, 4.7), (-22.2, 11.1), (-27.25, 11.1), (-27.25, 4.7)]]
PALCO = (-16.3, 54.5, 15.6, 80.2); CUPULA = (-.3, 43.0)

# perfis (sai, altura) de baixo para cima
P_CORNIJA = {2: [(0, 0), (.1, 0), (.1, .16), (.24, .3), (.24, .42), (.78, .48), (.78, .74), (.86, .76), (.98, 1.02), (1.02, 1.2), (-.5, 1.26)], 1: [(0, 0), (.22, .3), (.78, .48), (.98, 1.02), (1.02, 1.2), (-.5, 1.26)], 0: [(0, .1), (.9, .5), (1, 1.2), (-.5, 1.26)]}
P_CORDAO = {2: [(0, 0), (.1, .06), (.1, .2), (.22, .32), (.22, .5), (.28, .54), (.28, .62), (0, .66)], 1: [(0, 0), (.1, .2), (.26, .4), (.26, .62), (0, .66)], 0: [(0, .1), (.24, .4), (.24, .62), (0, .66)]}
P_FRISO = [(0, 0), (.09, .05), (.09, .17), (.16, .24), (.16, .3), (0, .34)]
P_JAN = {2: [(0, .1), (.05, .16), (.24, .16), (.28, .06), (.28, 0)], 1: [(0, .1), (.26, .14), (.28, 0)]}  # guarnição de janela: (para fora do vão, saliência)
P_FRONTAO = [(0, 0), (0, .16), (.12, .34), (.2, .34), (.24, 0)]


class Obra:
    def __init__(self, det): self.m, self.det, self.moldes = Malha(), det, {}
    @property
    def perto(self): return self.det == 2

    # ─── vãos ───
    def vidro(self, F, g, z, w=.55, h=.6):
        """vidro com caixilhos na textura: cada repetição da textura são 2 × 2 vidros"""
        x0, y0, x1, y1 = g.bounds; a, b = max(1, round((x1 - x0) / w)) / 2, max(1, round((y1 - y0) / h)) / 2; m = self.m; k = len(m.uv)
        # cor do vidro: amarelada = janela acesa (o material soma um brilho discreto); azulada = apagada. Porão e janelinhas do ático ficam apagados
        c = F.p((x0 + x1) / 2, y0, 0); aceso = y1 - y0 > 1.15 and x1 - x0 > .9 and math.sin(c[0] * 12.9 + c[1] * 78.2 + y0 * 37.7) * 43758.5 % 1 < .74; cap(m, F, g, z, ACE if aceso else VID, VIDRO)
        for i in range(k, len(m.uv)): m.uv[i] = np.c_[(m.uv[i][:, 0] - x0) / (x1 - x0) * a + round(x0 * 1.7) * .5, (m.uv[i][:, 1] - y0) / (y1 - y0) * b]
    def janela(self, F, c, w, y0, y1, z, fundo=.36, arc=False, guarn=0, moldura_=MAD, cor=ORN, vidro=(.55, .6), folhas=2, travessa=None):
        """abre um vão, com caixilho; devolve o polígono para recortar a parede. guarn: largura da guarnição"""
        m, n = self.m, (10 if w > 2.4 else 8) if self.perto else 5; g = arco(c, w, y0, y1 - w / 2, n) if arc else retang(c, w, y0, y1)
        vao(m, F, g, z, z - fundo, cor * .92, PEDRA); self.vidro(F, g, z - fundo + .02, *vidro)
        if self.perto and w > 1.2 and y1 - y0 > 1.2:
            b = .085; d = g.buffer(-b, join_style=2); vao(m, F, d, z - fundo + .1, z - fundo, moldura_, PEDRA); cap(m, F, g.difference(d), z - fundo + .1, moldura_, PEDRA)
            for i in range(1, folhas): s = c - w / 2 + w * i / folhas; caixa(m, F, s - .045, s + .045, y0 + b, (y1 if not arc else y1 - w / 2 + math.sqrt(max(0, (w / 2) ** 2 - (s - c) ** 2))) - b * .5, z - fundo, z - fundo + .1, moldura_, PEDRA, 'fe' if folhas < 4 or i % 2 == 0 else 'f')
            if travessa: caixa(m, F, c - w / 2 + b, c + w / 2 - b, travessa - .06, travessa + .06, z - fundo, z - fundo + .12, moldura_, PEDRA, 'ftb')
        if guarn and self.det:
            k = guarn / .28; pf = [(a * k, h) for a, h in P_JAN[self.det]]
            if arc: moldura(m, F, linha_arco(c, w / 2, y0, y1 - w / 2, 12 if self.perto else 7), pf, cor, PEDRA, z)
            else: moldura(m, F, [(c + w / 2, y0), (c + w / 2, y1), (c - w / 2, y1), (c - w / 2, y0)], pf, cor, PEDRA, z)
        return g
    def frontao(self, F, c, w, y, z, tipo='tri', cor=ORN):
        """cornija da janela + frontão triangular ou curvo"""
        m = self.m
        if not self.det: return
        caixa(m, F, c - w / 2 + .12, c + w / 2 - .12, y, y + .3, z, z + .12, cor, PEDRA, 'feb'); caixa(m, F, c - w / 2, c + w / 2, y + .3, y + .46, z, z + .34, cor, PEDRA, 'fetb'); h = w * .27; y += .46
        if tipo == 'tri': L = [(c + w / 2, y), (c, y + h), (c - w / 2, y)]
        else: r = (w * w / 4 + h * h) / 2 / h; a = math.asin(w / 2 / r); L = [(c + r * math.sin(t), y + h - r + r * math.cos(t)) for t in np.linspace(a, -a, 9 if self.perto else 5)]
        cap(m, F, Polygon(L), z + .1, PAR, PEDRA); n = len(L); fora = [(0, 0), (0, .34), (.2, .4), (.2, 0)] if self.perto else [(0, .1), (0, .36), (.2, .36), (.2, 0)]
        moldura(m, F, L, [(a - .02, b) for a, b in fora], cor, PEDRA, z, pontas=self.perto)
        if self.perto:
            for s in (-1, 1): self.cola('mensula', F, c + s * (w / 2 - .22), y - .3, z, .8)
            if tipo != 'tri': self.cola('cartela', F, c, y + h * .45, z + .16, .62)

    # ─── peças repetidas ───
    def molde(self, nome):
        """peças pequenas feitas uma vez só, olhando para a frente (s para a direita, y para cima, z para fora)"""
        if nome in self.moldes: return self.moldes[nome]
        m = Malha(); F = Face((0, 0), (1, 0)); p = self.perto
        if nome == 'mensula':
            pf = [(0, -.5), (.1, -.42), (.12, -.2), (.3, -.06), (.32, 0)]  # (sai, y): console em S
            for s in (-.11, .11):
                q = Polygon([(0, 0)] + pf); v = np.array(q.exterior.coords)[:-1]; from malha3d import _earcut; vv, t = _earcut(q); P = np.array([F.p(s, b, a) for a, b in vv]); nn = F.dir(np.sign(s), 0, 0)
                t = np.array([[a, b, c] if np.cross(P[b] - P[a], P[c] - P[a]) @ nn > 0 else [a, c, b] for a, b, c in t]); m.junta(P, np.tile(nn, (len(P), 1)), t, ORN, PEDRA, vv)
            G = [[F.p(s, b, a) for a, b in pf] for s in (-.11, .11)]; grade(m, G, [[(s, i * .15) for i in range(len(pf))] for s in (-.11, .11)], ORN, PEDRA)
        elif nome == 'cartela':  # escudo com volutas
            v = Volume(.05).bola((0, .04, 0), (.56, .12, .72)).bola((0, -.03, -.02), (.31, .2, .42)); an = [(.5 * math.sin(a), .62 * math.cos(a)) for a in np.linspace(.5, 2 * math.pi - .5, 11)]
            for q, r in zip(an, an[1:]): v.tubo((q[0], -.05, q[1]), (r[0], -.05, r[1]), .085)
            for q in (-.42, -.21, 0, .21, .42): v.tubo((q * .5, -.05, .56), (q, -.09, .98 - abs(q) * .5), .07, .1)
            for q in (-1, 1): v.bola((q * .56, -.07, .42), .15).bola((q * .52, -.07, -.42), .13)
            v.bola((0, -.05, -.78), (.2, .15, .2)); q = v.malha(320 if p else 130, ORN, PEDRA, .045); tira_costas(q); self.moldes[nome] = q; return q
        elif nome == 'cartelinha':
            v = Volume(.06).bola((0, .03, 0), (.52, .13, .66)).bola((0, -.05, -.02), (.32, .2, .42)).bola((0, -.07, .7), (.34, .17, .22)).bola((-.46, -.06, .38), .15).bola((.46, -.06, .38), .15).bola((-.42, -.06, -.4), .13).bola((.42, -.06, -.4), .13).bola((0, -.05, -.72), (.18, .14, .18)); q = v.malha(90 if p else 56, ORN, PEDRA, .05); tira_costas(q); self.moldes[nome] = q; return q
        elif nome == 'antefixa':  # palmeta sobre a cornija
            C = [(-.4, 0), (.4, 0), (.46, .16), (.3, .26), (.44, .44), (.3, .54), (.3, .72), (.14, .72), (0, .95), (-.14, .72), (-.3, .72), (-.3, .54), (-.44, .44), (-.3, .26), (-.46, .16)] if p else [(-.4, 0), (.4, 0), (.4, .45), (0, .92), (-.4, .45)]
            n = len(C)
            for z, k in ((.17, 1), (-.1, -1)):
                v = np.array([F.p(0, .36, z)] + [F.p(a, b, 0) for a, b in C]); T_ = [(0, i + 1, (i + 1) % n + 1)[::k] for i in range(n)]; nn = np.array([F.dir(0, 0, k)] + [F.dir(a * .9, (b - .36) * .9, k * .75) for a, b in C]); m.junta(v, nn, T_, ORN, PEDRA, [(0, 0)] * (n + 1))
        elif nome == 'capitel':  # folhas em sino e volutas nos cantos, para coluna de raio 1
            torno(m, (0, 0), 0, [(1, 0), (1.14, .06), (1.02, .14), (1.32, .78), (1.12, .95), (1.5, 1.75)], 10 if p else 5, ORN, PEDRA, onda=(lambda a, h: 1 + (.13 * abs(math.cos(a * 4)) if .3 < h < 1.6 else 0)) if p else None)
            for i in range(4) if p else ():
                a = math.pi / 4 + i * math.pi / 2; m.cola(esfera(.34, ORN, 5), em=(math.cos(a) * 1.55, math.sin(a) * 1.55, 1.62))
            for f in lados(1.5, 0): caixa(m, f, -1.5, 1.5, 1.75, 2.15, 0, 0, ORN, PEDRA, 'f')
            for y in (1.75, 2.15): piso(m, box(-1.5, -1.5, 1.5, 1.5), y, ORN, PEDRA, baixo=y < 2)
        elif nome == 'capitelinho':
            torno(m, (0, 0), 0, [(1, 0), (1.15, .1), (1.05, .25), (1.55, 1.75)], 7 if p else 5, ORN, PEDRA)
            for f in lados(1.42, 0): caixa(m, f, -1.42, 1.42, 1.75, 2.15, 0, 0, ORN, PEDRA, 'f')
            piso(m, box(-1.42, -1.42, 1.42, 1.42), 1.75, ORN, PEDRA, baixo=True)
        elif nome == 'capitelp':  # capitel de pilastra, largura 1: colarinho, folhas em leque e volutas
            caixa(m, F, -.56, .56, 0, .1, 0, .24, ORN, PEDRA, 'fetb'); grade(m, [[tuple(F.p(a * (1 if h < .5 else 1.18), h, z)) for a, z in ((-.5, 0), (-.5, .2 + .16 * (h > .5)), (.5, .2 + .16 * (h > .5)), (.5, 0))] for h in (.1, .5, .86)][::-1], [[(a, h) for a in range(4)] for h in range(3)], ORN, PEDRA); caixa(m, F, -.66, .66, .86, 1.05, 0, .44, ORN, PEDRA, 'fetb')
            for a in (-.32, 0, .32) if p else (): m.cola(esfera(.17, ORN, 5), em=tuple(F.p(a, .42, .22)), escala=(1, .7, 1.7))
            for a in (-.52, .52) if p else (): m.cola(esfera(.17, ORN, 6), em=tuple(F.p(a, .72, .32)))
        elif nome == 'balaustre3': torno(m, (0, 0), 0, [(.055, 0), (.115, .22), (.055, .66)], 3, COR, PEDRA, a0=-math.pi / 2, a1=1.5 * math.pi)
        elif nome == 'balaustre': torno(m, (0, 0), 0, [(.055, 0), (.1, .2), (.05, .52), (.075, .66)], 4, COR, PEDRA, a0=math.pi / 4, a1=math.pi / 4 + 2 * math.pi)
        elif nome == 'medalhao':  # moldura oval com coroa de folhas e busto em relevo
            t = np.linspace(0, 2 * math.pi, 12 if p else 8, endpoint=False); a = np.c_[.62 * np.cos(t), .8 * np.sin(t)]
            moldura(m, F, a, [(-.1, .06), (.04, .22), (.2, 0)] if p else [(-.1, .08), (.18, 0)], ORN, PEDRA, fechado=True); cap(m, F, Polygon(a), .07, PAR * .94, PEDRA)
            if p:
                v = Volume(.06).bola((0, 0, .16), (.2, .17, .24)).bola((0, .02, -.26), (.36, .13, .22)).bola((0, -.06, .86), (.3, .15, .16)).bola((0, -.06, -.86), (.22, .13, .14)).tubo((-.62, -.04, -.6), (-.2, -.05, -.9), .1, .07).tubo((.62, -.04, -.6), (.2, -.05, -.9), .1, .07); q = v.malha(120, ORN, PEDRA, .05); tira_costas(q); m.cola(q)
        elif nome == 'pinaculo':  # remate de canto: pedestal, vaso e folhas
            for f in lados(.62, 0): caixa(m, f, -.62, .62, 0, 1.0, 0, 0, COR, PEDRA, 'f')
            piso(m, box(-.62, -.62, .62, .62), 0, COR, PEDRA, baixo=True)
            cornija(m, [(-.62, -.62), (.62, -.62), (.62, .62), (-.62, .62)], [(0, 0), (.16, .12), (.16, .24), (-.55, .28)], .9, COR, PEDRA, fechado=True)
            torno(m, (0, 0), 1.15, [(.5, 0), (.34, .12), (.3, .3), (.62, .75), (.66, 1.05), (.4, 1.35), (.46, 1.55), (.24, 1.9), (.26, 2.15), (0, 2.5)] if p else [(.5, 0), (.62, .9), (0, 2.5)], 10 if p else 5, ORN, PEDRA, onda=(lambda a, h: 1 + (.14 * abs(math.cos(a * 2.5)) if .5 < h < 1.6 else 0)) if p else None)
        r = self.moldes[nome] = m.fecha(); return r
    def cola(self, nome, F, s, y, z, k=1, espelho=False):
        q = F.p(s, y, z); self.m.cola(self.molde(nome), giro=math.atan2(F.d[1], F.d[0]), em=(q[0], q[1], q[2]), escala=(-k if espelho else k, k, k))

    def balaustrada(self, F, s0, s1, y, z, h=1.0, cor=COR, postes=True, passo=.38, lados_=(0, 0)):
        """peitoril com balaústres: sapata, corrimão e pilaretes nas pontas. lados_: volta até a parede em cada ponta (m)"""
        m = self.m; e = .13; p = self.det
        L = [(s0, z - lados_[0])] * bool(lados_[0]) + [(s0, z), (s1, z)] + [(s1, z - lados_[1])] * bool(lados_[1])
        for (a, za), (b, zb) in zip(L, L[1:]):
            c = math.hypot(b - a, zb - za); A = F.p(a, 0, za); B = F.p(b, 0, zb); f = Face(A[:2], (B - A)[:2] / c)
            if p == 2:
                caixa(m, f, 0, c, y, y + .14, -e, e, cor, PEDRA, 'ftbr'); caixa(m, f, 0, c, y + h - .18, y + h, -e - .03, e + .03, cor, PEDRA, 'ftb'); g = Face(f.p(c, 0, 0)[:2], -f.d); caixa(m, g, 0, c, y + h - .18, y + h, 0, e + .03, cor, PEDRA, 'f'); alto = y > 15 or y < 9.8; n = max(1, round((c - .5) / (.42 if alto else passo))); k = (h - .32) / .66
                for i in range(n): q = f.p(.25 + (c - .5) * (i + .5) / n, y + .14, 0); m.cola(self.molde('balaustre3' if alto else 'balaustre'), giro=math.atan2(f.d[1], f.d[0]), em=tuple(q), escala=(1.05, 1.05, k), cor=cor)
            elif p == 1 and y < 15:  # nível médio: menos balaústres, de três lados
                for g in (f, Face(f.p(c, 0, 0)[:2], -f.d)): caixa(m, g, 0, c, y + h - .2, y + h, 0, e, cor, PEDRA, 'ftb')
                caixa(m, f, 0, c, y, y + .14, -e, e, cor, PEDRA, 'ft'); n = max(1, round((c - .4) / .5))
                for i in range(n): q = f.p(.2 + (c - .4) * (i + .5) / n, y + .14, 0); m.cola(self.molde('balaustre3'), giro=math.atan2(f.d[1], f.d[0]), em=tuple(q), escala=(1.25, 1.25, (h - .34) / .66), cor=cor)
            elif p == 1: caixa(m, f, 0, c, y, y + h * .82, -e * .6, e * .6, cor * .72, PEDRA, 'fr'); caixa(m, f, 0, c, y + h * .82, y + h, -e, e, cor, PEDRA, 'ftbr')
            else: caixa(m, f, 0, c, y, y + h, -e, e, cor * .8, PEDRA, 'ft')
        if postes and p:
            for s in (s0, s1): caixa(m, F, s - .19, s + .19, y, y + h + .08, z - .19, z + .19, cor, PEDRA, 'fetr')
    def balcao(self, F, c, w, y, z, sai, h=1.0, mens=(), curvo=False):
        """laje moldurada sobre mísulas, com balaustrada. y = piso"""
        m = self.m; s0, s1 = c - w / 2, c + w / 2
        if self.det == 0: return caixa(m, F, s0, s1, y - .4, y + h, z, z + sai, COR * .85, PEDRA, 'fetb')
        L = [F.plano(s0, z), F.plano(s0, z + sai - .15), F.plano(s1, z + sai - .15), F.plano(s1, z)]
        cornija(m, L, [(-.12, 0), (0, .05), (.05, .18), (.15, .22), (.15, .4), (-.1, .42)] if self.perto else [(-.1, 0), (.12, .2), (.12, .4), (-.1, .42)], y - .42, COR, PEDRA)
        piso(m, Polygon([F.plano(s0, z), F.plano(s0, z + sai - .15), F.plano(s1, z + sai - .15), F.plano(s1, z)]), y, LAJ, PEDRA); piso(m, Polygon([F.plano(s0, z), F.plano(s0, z + sai - .15), F.plano(s1, z + sai - .15), F.plano(s1, z)]), y - .42, COR, PEDRA, baixo=True)
        self.balaustrada(F, s0 + .16, s1 - .16, y, z + sai - .16, h, lados_=(sai - .16, sai - .16))
        for s in mens: self.cola('mensula', F, c + s, y - .42, z, min(2.4, sai * 2.1))
    def coluna(self, c, y0, h, r, cor=VER, faixas=False, cap_=True, cam=GRANITO, lado=0):
        """coluna com base ática, fuste com êntase e capitel; faixas: blocos de pedra alternados (térreo)"""
        m = self.m; n = {2: 12 if r > .3 else 8, 1: 6, 0: 4}[self.det]; hc = 2.15 * r if cap_ else .3 * r; f = h - hc
        if self.perto: torno(m, c, y0, [(r * 1.42, 0), (r * 1.42, r * .3), (r * 1.18, r * .42), (r, r * .8)], n, ORN, PEDRA)
        b = r * .8 if self.perto else 0
        if faixas and self.perto:
            k = max(3, round((f - b) / .62)); d = (f - b) / k; pf = []
            for i in range(k): e = 1.2 if i % 2 == 0 else 1.0; pf += [(r * e, b + d * i + .03), (r * e, b + d * (i + 1) - .03)]
            torno(m, c, y0, pf, n, cor, cam)
        else: torno(m, c, y0, [(r, b), (r, f * .35), (r * .86, f)] if self.det else [(r, 0), (r * .9, h)], n, cor, cam)
        if cap_ and self.det: m.cola(self.molde('capitel' if r > .3 else 'capitelinho'), em=(c[0], c[1], y0 + f), escala=(r * .86, r * .86, r))
        elif self.det:
            for g in lados(r * 1.3, 0, c): caixa(m, g, -r * 1.3, r * 1.3, y0 + f, y0 + h, -r, 0, ORN, PEDRA, 'fb')
    def pilastra(self, F, c, w, y0, y1, z, sai=.16, capitel=True, cor=COR):
        m = self.m; hc = w * 1.05 if capitel else 0
        if not self.det: return
        caixa(m, F, c - w / 2, c + w / 2, y0, y1 - hc, z, z + sai, cor, PEDRA, 'fe'); 
        if self.perto: caixa(m, F, c - w / 2 - .07, c + w / 2 + .07, y0, y0 + .32, z, z + sai + .07, cor, PEDRA, 'fet')
        if capitel:
            q = F.p(c, y1 - hc, z); self.m.cola(self.molde('capitelp'), giro=math.atan2(F.d[1], F.d[0]), em=tuple(q), escala=(w, w * .8, hc / 1.05))

    # ─── panos de parede ───
    def faixas(self, F, g, y0, y1, z, passo=.5, retas=(), cor=BAN):
        """térreo em faixas horizontais com junta em V: a junta (cor e relevo) está na camada FAIXA, com uma volta a cada 4 faixas"""
        m = self.m; n = max(1, round((y1 - y0) / passo)); h = (y1 - y0) / n; k = len(m.uv); cap(m, F, g.intersection(box(-99, y0, 99, y1)), z + FRIO * .5, cor, FAIXA, {2: 2.6, 1: 5, 0: None}[self.det])
        for i in range(k, len(m.uv)): m.uv[i] = np.c_[m.uv[i][:, 0], (m.uv[i][:, 1] - y0) / h * .5]
    def liso(self, F, g, z, cor=PAR): cap(self.m, F, g, z, cor, PEDRA, {2: 1.7, 1: 4, 0: None}[self.det])
    def granito(self, F, g, z, y0=CHAO, pontas=(0, 0), sai=.22, y1=GR0):
        """embasamento de granito: pano com as juntas na textura. pontas: +1 quina para fora, -1 quina para dentro (esquerda, direita)"""
        x0, _, x1, _ = g.bounds; q = g.intersection(box(-99, y0, 99, y1)); e = [box(x0 - sai, y0, x0, y1)] * (pontas[0] > 0) + [box(x1, y0, x1 + sai, y1)] * (pontas[1] > 0); q = unary_union([q] + e) if e else q
        for k, b in ((0, box(x0 - 1, y0, x0 + sai, y1)), (1, box(x1 - sai, y0, x1 + 1, y1))): q = q.difference(b) if pontas[k] < 0 else q
        cap(self.m, F, q, z + sai, GRA, GRANITO, {2: 2.4, 1: 6, 0: None}[self.det])
    def topo_granito(self, L, cortes=()):
        """moldura no alto do granito, interrompida em (ponto, meia largura) onde há porta ou galeria"""
        l = LineString(L); pf = [(.22, 0), (.27, .05), (.27, .14), (0, GR1 - GR0)] if self.det else [(.22, 0), (0, GR1 - GR0)]
        for (x, y), r in cortes: l = l.difference(Polygon([(x - r, y - r), (x + r, y - r), (x + r, y + r), (x - r, y + r)]))
        for q in getattr(l, 'geoms', [l]):
            if q.length > .05: cornija(self.m, list(q.coords), pf, GR0, GRA * .92, PEDRA, pontas=self.det > 0)
    def dentes(self, F, s0, s1, y, z, passo=.62, w=.26, h=.3, sai=.5, cor=COR):
        if not self.perto: return
        n = max(1, int((s1 - s0) / passo)); d = (s1 - s0) / n
        for i in range(n): c = s0 + d * (i + .5); caixa(self.m, F, c - w / 2, c + w / 2, y, y + h, z, z + sai, cor, PEDRA, 'feb')


def lados(r, _, c=(0, 0)): return [Face((c[0], c[1] - r), (1, 0)), Face((c[0] + r, c[1]), (0, 1)), Face((c[0], c[1] + r), (-1, 0)), Face((c[0] - r, c[1]), (0, -1))]
def esfera(r, cor, n=6, cam=PEDRA): m = Malha(); a = np.linspace(-math.pi / 2, math.pi / 2, max(3, n // 2 + 1)); torno(m, (0, 0), 0, [(r * math.cos(x) if abs(x) < 1.5 else 0, r * math.sin(x)) for x in a], n, cor, cam); return m.fecha()
def tira_costas(q, v=.02):
    """apaga os triângulos encostados na parede (atrás de v): ninguém vê"""
    c = q['v'][q['t']][:, :, 1].min(1); fica = c < v; q['t'], q['g'] = q['t'][fica], q['g'][fica]


# ─── esculturas de bronze ───
def figura(v, x, y, z, k=1, braco=None, sentada=False, vira=0):
    """pessoa estilizada somada ao volume: pés em (x, y, z), k = escala (1 = 1,8 m). braco: ponto alto da mão levantada, relativo ao ombro"""
    c, s = math.cos(vira), math.sin(vira); q = lambda a, b, h: (x + (a * c - b * s) * k, y + (a * s + b * c) * k, z + h * k)
    if sentada: v.bola(q(0, .05, .5), (.3 * k, .3 * k, .24 * k)).tubo(q(-.13, 0, .55), q(-.15, -.45, .5), .12 * k, .1 * k).tubo(q(.13, 0, .55), q(.16, -.45, .52), .12 * k, .1 * k).tubo(q(-.15, -.45, .5), q(-.15, -.42, .02), .1 * k, .07 * k).tubo(q(.16, -.45, .52), q(.18, -.5, .02), .1 * k, .07 * k); t = .55
    else: v.tubo(q(-.1, 0, 0), q(-.09, 0, .85), .16 * k, .14 * k).tubo(q(.12, .02, 0), q(.09, 0, .85), .17 * k, .14 * k).tubo(q(.2, .1, 0), q(.12, .06, .9), .15 * k, .1 * k); t = .9
    v.tubo(q(0, 0, t), q(0, .02, t + .45), .17 * k, .19 * k).tubo(q(-.19, .02, t + .5), q(.19, .02, t + .5), .1 * k).tubo(q(0, 0, t + .55), q(0, 0, t + .68), .065 * k).bola(q(0, -.01, t + .78), (.105 * k, .12 * k, .14 * k))
    b = braco or (.32, -.15, -.45); v.tubo(q(.22, .02, t + .5), q(.22 + b[0] * .5, .02 + b[1] * .5, t + .5 + b[2] * .5), .07 * k, .06 * k).tubo(q(.22 + b[0] * .5, .02 + b[1] * .5, t + .5 + b[2] * .5), q(.22 + b[0], .02 + b[1], t + .5 + b[2]), .06 * k, .05 * k)
    v.tubo(q(-.22, .02, t + .5), q(-.34, -.08, t + .22), .07 * k, .06 * k).tubo(q(-.34, -.08, t + .22), q(-.16, -.26, t + .12), .06 * k, .05 * k); return v

def grupo_torre(det, lado):
    """as três figuras de bronze sobre cada torre da frente: uma de pé com o braço erguido e duas sentadas"""
    if not det: v = Volume(.3).tubo((0, 0, 0), (0, 0, 3.4), .7, .3).bola((-1.2, 0, .8), .7).bola((1.2, 0, .8), .7); return v.malha(60, BRO, METAL, .3)
    v = Volume(.09).bola((0, 0, .1), (1.9, .6, .4)); figura(v, 0, .05, .4, 2.1, (.16 * lado, -.05, .72)); figura(v, -1.15, -.1, .1, 1.45, (-.1, -.2, .5), True, .5); figura(v, 1.15, -.1, .1, 1.45, (.25, -.25, .1), True, -.5)
    v.tubo((-.75, .15, 1.1), (-1.05, .1, 3.2), .13, .05); return v.malha(1500 if det == 2 else 520, BRO, METAL, .085)
def grupo_atico(det):
    v = Volume(.07).bola((0, 0, .05), (.7, .5, .25)); figura(v, -.12, 0, .15, 1.35, (.2, -.2, .25), True, .25); figura(v, .45, .1, .1, .85, (-.3, -.1, .2), True, -.4); return v.malha(460 if det == 2 else 220, BRO, METAL, .06)
def atlante(det):
    v = Volume(.08); q = v.tubo; q((-.15, -.05, .9), (-.2, -.1, 2.1), .2, .26); q((.17, -.02, .9), (.16, -.1, 2.1), .2, .26); v.bola((0, -.1, 2.25), (.42, .3, .35)); q((0, -.12, 2.3), (0, -.2, 3.3), .34, .42); q((-.4, -.2, 3.45), (.4, -.2, 3.45), .2)
    v.bola((0, -.38, 3.85), (.2, .24, .27)); q((-.48, -.2, 3.45), (-.72, -.2, 3.95), .15, .13); q((-.72, -.2, 3.95), (-.3, -.2, 4.35), .13, .1); q((.48, -.2, 3.45), (.72, -.2, 3.95), .15, .13); q((.72, -.2, 3.95), (.3, -.2, 4.35), .13, .1); v.bola((0, -.12, 1.95), (.5, .34, .3)); return v.malha(460 if det == 2 else 200, ORN, PEDRA, .08)


def texto(o, F, frase, c, y, h, z, cor=BRO):
    """letras em relevo (contornos de uma fonte livre, Liberation Serif, só na geração)"""
    if o.det != 2: return
    from fontTools.ttLib import TTFont
    from fontTools.pens.recordingPen import DecomposingRecordingPen
    f = TTFont('/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf'); gs, cm, hm = f.getGlyphSet(), f.getBestCmap(), f['hmtx']; k = h / 1341; x, pol = 0, []
    for ch in frase:
        if ch == ' ': x += 700; continue
        g = cm[ord(ch)]; pen = DecomposingRecordingPen(gs); gs[g].draw(pen); an, cur = [], []
        for op, a in pen.value:
            if op == 'moveTo': cur = [a[0]]
            elif op == 'lineTo': cur.append(a[0])
            elif op == 'qCurveTo':
                p = [cur[-1]] + list(a)
                for i in range(1, len(p) - 1): fim = p[i + 1] if i == len(p) - 2 else ((p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2); cur.append(tuple(.25 * cur[-1][j] + .5 * p[i][j] + .25 * fim[j] for j in (0, 1))); cur.append(fim)
            elif op in ('closePath', 'endPath'): an.append(cur)
        g2 = None
        for a in sorted((Polygon(a) for a in an if len(a) > 2), key=lambda q: -q.area): g2 = a if g2 is None else g2.symmetric_difference(a)
        pol.append((g2, x)); x += hm[g][0] + 230
    x -= 230
    from shapely import affinity
    for g, dx in pol:
        q = affinity.translate(affinity.scale(g, k, k, origin=(0, 0)), c + (dx - x / 2) * k, y).simplify(.022); cap(o.m, F, q, z + .06, cor, METAL)


# ─── lado (os dois flancos usam o mesmo desenho, espelhado) ───
def flanco(o, lado):
    """lado = +1 (praça, por onde a prova passa) ou -1 (rua Conselheiro Crispiniano)"""
    E = lado > 0; ref = 20.85 if E else -21.3; F = Face((ref, 0), (0, 1) if E else (0, -1)); X = (lambda v: v) if E else (lambda v: -v); B = lambda v0, v1, y0, y1: box(min(X(v0), X(v1)), y0, max(X(v0), X(v1)), y1); m, det, perto = o.m, o.det, o.perto
    zt, zp = (.65, .85) if E else (.9, .9); v = dict(torre=(78.45, 88, zt), centro=(60.55, 78.45, 0), pav1=(45.45, 60.55, zp), log=(25.2, 45.45, 0), pav2=(3.4, 25.2, zp))
    P = lambda s, z: F.plano(X(s), z)
    # torre dos fundos
    a, b, z = v['torre']; c = (a + b) / 2; g = B(a, b, CHAO, CO0 + .1); ab = torre_janela(o, F, X(c), z)
    por = o.janela(F, X(c), 1.8, 1.55, 2.42, z + .22, .4, moldura_=FER, vidro=(.45, .45), folhas=4); q = o.janela(F, X(c), 1.95, 8.2, 9.02, z + FRIO, .35, vidro=(.5, .8), folhas=3); parede_torre(o, F, X(c), (b - a) / 2, z, g, ab, por, q)
    # trecho recuado: parede cega embaixo, quatro janelas com frontão, medalhões
    a, b, z = v['centro']; meio = (a + b) / 2; J = [meio + d for d in (-6.3, -2.1, 2.1, 6.3)]; M = [meio + d for d in (-8.2, -4.2, 0, 4.2, 8.2)]; pano = B(a, b, CHAO, CO0 + .1); furos = []
    por = [o.janela(F, X(c), 1.75, 1.55, 2.42, z + .22, .4, moldura_=FER, vidro=(.45, .45), folhas=4) for c in M]
    for c in J: furos.append(o.janela(F, X(c), 1.7, 11.15, 14.5, z, .38, guarn=.3, folhas=2, travessa=13.35, vidro=(.42, .55))); o.frontao(F, X(c), 2.9, 14.85, z); 
    for c in J:
        if det: caixa(m, F, X(c) - 1.25, X(c) + 1.25, 10.85, 11.1, z, z + .26, ORN, PEDRA, 'fetb')
        furos += [o.janela(F, X(c) + d, .8, 19.62, 20.36, z, .25, vidro=(.4, .4), folhas=1) for d in (-.75, .75)]
    for c in M:
        if det: o.cola('medalhao', F, X(c), 17.55, z)
        if perto: o.cola('cartelinha', F, X(c), 20.0, z + .03, .55)
    furos_u = unary_union(furos); o.granito(F, pano.difference(unary_union(por)), z, pontas=(-1, -1)); o.faixas(F, pano, GR1, CI0, z); o.liso(F, pano.intersection(box(-99, CI1, 99, 99)).difference(furos_u), z); friso(o, F, X(a), X(b), z)
    # os dois pavilhões
    pavilhao(o, F, X, v['pav1'], (v['pav1'][0] + v['pav1'][1]) / 2, 4.05, B)
    pavilhao(o, F, X, v['pav2'], 18.15, 3.8, B, sobra=7.3, y_min=9.0)
    galeria(o, F, X, v['log'], B, E)
    # quinas entre os planos (o ressalto de cada corpo)
    for p, z1, quem in ((78.45, zt, -1), (60.55, zp, 1), (45.45, zp, -1), (25.2, zp, 1)):  # quem: para que lado do v o ressalto olha
        for sai, y0, y1, tipo in ((.22, CHAO, GR0, 0), (0, GR1, CI0, 1), (0, CI1, CO0 + .1, 1)):
            A, C2 = np.array(P(p, sai)), np.array(P(p, z1 + sai)); d = (C2 - A) / z1; q = Face(A, d); q = q if q.n[1] * quem > 0 else Face(C2, -d); o.faixas(q, box(0, y0, z1, y1), y0, y1, 0) if tipo else cap(m, q, box(0, y0, z1, y1), sai, GRA, GRANITO)
    ala(o, lado)


def friso(o, F, s0, s1, z, y=18.95):
    s0, s1 = min(s0, s1), max(s0, s1)
    if o.det: moldura(o.m, F, [(s1, y), (s0, y)], [(-.0, 0), (-.0, .1), (.14, .16), (.3, .1), (.3, 0)], ORN, PEDRA, z)

def torre_janela(o, F, c, z, meia_=4.8):
    """janelão da torre dos fundos: nicho em arco, janela, cartela, balcão sobre mísulas e janelinha do ático"""
    m = o.m; w, y0, nasc = 4.0, 10.62, 15.95; g = arco(c, w, y0, nasc, 14 if o.perto else 7); f = .5
    if o.det: moldura(m, F, linha_arco(c, w / 2, y0, nasc, 14 if o.perto else 7), [(0, .14), (.06, .2), (.36, .2), (.42, .1), (.5, .08), (.5, 0)] if o.perto else [(0, .16), (.48, 0)], ORN, PEDRA, z)
    vao(m, F, g, z, z - f, PAR, PEDRA); j = o.janela(F, c, 1.75, y0 + .05, 14.55, z - f, .3, guarn=.3, travessa=13.3, vidro=(.44, .55)); lun = arco(c, 2.3, 16.0, 16.0, 8); lun = lun if lun.is_valid else lun.buffer(0)
    vao(m, F, lun, z - f, z - f - .25, ORN, PEDRA); o.vidro(F, lun, z - f - .23, .5, .5); cap(m, F, g.difference(j).difference(lun), z - f, PAR, PEDRA, 1.4 if o.perto else None)
    if o.det:
        caixa(m, F, c - 1.5, c + 1.5, 14.9, 15.3, z - f, z - f + .34, ORN, PEDRA, 'fetb'); o.cola('cartela', F, c, 15.75, z - f + .22, 1.15)
        if o.perto:
            for s in (-1, 1): o.cola('mensula', F, c + s * 1.22, 14.9, z - f, 1.0); caixa(m, F, c + s * 1.62 - .16, c + s * 1.62 + .16, y0, 14.6, z - f, z - f + .14, ORN, PEDRA, 'fe')
            o.cola('cartelinha', F, c, 17.75, z + .16, .55)
    o.balcao(F, c, 5.5, 10.62, z, 1.15, 1.0, mens=(-2.1, 2.1)); j2 = o.janela(F, c, 1.3, 19.62, 20.36, z, .25, guarn=.16 if o.perto else 0, vidro=(.4, .4), folhas=2); return [g, j2]

def parede_torre(o, F, c, w, z, g, ab, por, q, pontas=(1, 1)):
    u = unary_union(ab + ([q] if q is not None else [])); e = (c - w, c + w); o.granito(F, g.difference(por), z, pontas=pontas); o.faixas(F, g.difference(u), GR1, CI0, z, retas=e)
    cunha = 1.75
    for s0, s1 in ((c - w, c - w + cunha), (c + w - cunha, c + w)): o.faixas(F, box(s0, CI1, s1, CO0 + .1).difference(u), CI1, CO0 + .1, z, retas=e)
    o.liso(F, box(c - w + cunha, CI1, c + w - cunha, CO0 + .1).difference(u), z)

def pavilhao(o, F, X, faixa, c, d, B, sobra=None, y_min=None):
    a, b, z = faixa; m, perto = o.m, o.perto; pano = B(a, b, CHAO, CO0 + .1); terreo, nobre = [], []; e = tuple(sorted((X(a), X(b)))); cunha = 1.8
    por = [o.janela(F, X(c + k * d), 1.75, 1.55, 2.42, z + .22, .4, moldura_=FER, vidro=(.45, .45), folhas=4) for k in (-1, 0, 1)]
    for k in (-1, 0, 1):
        s = X(c + k * d); terreo.append(o.janela(F, s, 2.0, 3.35, 7.5, z + FRIO, .5, arc=True, guarn=.2 if o.det else 0, folhas=2, travessa=6.45, vidro=(.5, .6), cor=COR))
        if perto: o.cola('cartelinha', F, s, 7.62, z + .12, .42)
    J = [(c + k * d, k) for k in (-1, 0, 1)] + ([(sobra, 1)] if sobra else [])
    for v, k in J:
        s = X(v); nobre.append(o.janela(F, s, 1.65, 10.45, 13.7, z, .38, guarn=.3, travessa=12.75, vidro=(.42, .55))); o.frontao(F, s, 2.75, 14.05, z, 'tri' if k else 'curvo')
        nobre.append(o.janela(F, s, 1.3, 16.35, 17.65, z, .3, guarn=.26, vidro=(.42, .5)))
        if o.det: caixa(m, F, s - .95, s + .95, 16.0, 16.2, z, z + .24, ORN, PEDRA, 'fetb'); caixa(m, F, s - .95, s + .95, 17.92, 18.1, z, z + .28, ORN, PEDRA, 'fetb')
        if perto: o.cola('cartelinha', F, s, 18.3, z + .05, .48); [o.cola('mensula', F, s + q, 16.0, z, .7) for q in (-.7, .7)]
    if perto:
        for k in (-.5, .5): o.cola('medalhao', F, X(c + k * d), 17.0, z, .55)
    por_, te, no = unary_union(por), unary_union(terreo), unary_union(nobre); baixo = pano if y_min is None else pano.difference(B(3.4, 11.2, CHAO, y_min)); o.granito(F, baixo.difference(por_), z, pontas=(1, 1) if y_min is None else (0, 1) if e[0] >= 0 else (1, 0)); o.faixas(F, baixo.difference(te), GR1, CI0, z, retas=e)
    for v0, v1 in ((a, a + cunha), (b - cunha, b)): o.faixas(F, B(v0, v1, CI1, CO0 + .1).difference(no), CI1, CO0 + .1, z, retas=e)
    o.liso(F, B(a + cunha, b - cunha, CI1, CO0 + .1).difference(no), z); friso(o, F, X(a + cunha), X(b - cunha), z)
    o.balcao(F, X(c), 2 * d + 3.6, CI1 + .02, z, 1.05, 1.0, mens=(-d - 1.3, -d + 1.3, d - 1.3, d + 1.3) if o.det else ()); 

def galeria(o, F, X, faixa, B, E):
    """as duas galerias abertas entre os pavilhões: pilares em faixas, colunas pares de granito vermelho e arcada alta"""
    a, b, z = faixa; m, perto, det = o.m, o.perto, o.det; c = (a + b) / 2; d = 3.95; V = [c + k * d for k in (-2, -1, 0, 1, 2)]; w, fu = 2.85, 3.3; pano = B(a, b, CHAO, CO0 + .1); piso_t = 1.45
    # embasamento: do lado da praça o chão cai, e aparece a arcada do porão; do outro, a escadaria
    arcos = [arco(X(v), 2.5, -3.6, -1.15, 8 if perto else 5) for v in V] if E else []
    for g in arcos: vao(m, F, g, z + .22, z - .5, GRA, GRANITO); o.vidro(F, g, z - .48, .32, .32); (moldura(m, F, linha_arco((g.bounds[0] + g.bounds[2]) / 2, 1.25, -3.6, -1.15, 8), [(0, .06), (.32, .06), (.32, 0)], GRA * 1.12, GRANITO, z + .22) if perto else None)
    o.granito(F, pano.difference(unary_union(arcos)) if E else pano, z, pontas=(-1, -1), y1=piso_t); piso(m, box(*sorted((X(a), X(b))), 0, 0) if False else Polygon([F.plano(X(a), z), F.plano(X(a), z + .22), F.plano(X(b), z + .22), F.plano(X(b), z)]), piso_t, GRA * 1.1, GRANITO)
    if not E:
        n = 17; al, pr = (piso_t + 2.0) / n, .3
        for v in V if det else ():
            for i in range(n if perto else n // 3): k = 1 if perto else 3; caixa(m, F, X(v) - 1.45, X(v) + 1.45, piso_t - al * (i + 1) * k, piso_t - al * i * k, z, z + .22 + pr * (i + 1) * k, GRA * 1.1, GRANITO, 'ft')
            for s in (-1.62, 1.62): caixa(m, F, X(v) + s - .17, X(v) + s + .17, CHAO + 2, piso_t + .1, z, z + .5 + pr * n * .5, GRA, GRANITO, 'fet')
    # térreo
    vaos_t = [retang(X(v), w, piso_t, 8.5) for v in V]; frente = pano.intersection(box(-99, piso_t, 99, CI0)).difference(unary_union(vaos_t)); o.faixas(F, frente, piso_t, CI0, z, passo=.56)
    for g in vaos_t: vao(m, F, g, z, z - .75, BAN * .95, PEDRA)
    if E:
        for v in V: o.balaustrada(F, X(v) - w / 2, X(v) + w / 2, piso_t, z - .25, 1.0, postes=False)
    # andar nobre: laje, colunas pares, arquitrave com sacadas, arcada
    yo, yc, ya = CI1, 14.75, 15.3; altos = [arco(X(v), w, ya, 17.0, 10 if perto else 6) for v in V]; vn = [retang(X(v), w + .5, yo, yc) for v in V]
    alto = pano.intersection(box(-99, ya, 99, 99)).difference(unary_union(altos)); o.liso(F, alto, z)
    for g, v in zip(altos, V):
        vao(m, F, g, z, z - .6, PAR, PEDRA)
        if det: moldura(m, F, linha_arco(X(v), w / 2, 17.0, 17.0, 10 if perto else 6), [(0, .1), (.05, .16), (.3, .16), (.36, .05), (.36, 0)] if perto else [(0, .12), (.34, 0)], ORN, PEDRA, z)
        if perto: o.cola('cartelinha', F, X(v), 18.72, z + .14, .5)
        o.balaustrada(F, X(v) - w / 2, X(v) + w / 2, ya, z - .2, .85, postes=False)
    caixa(m, F, min(X(a), X(b)), max(X(a), X(b)), yc, ya, z - .75, z + .02, COR, PEDRA, 'ftb')
    if det: moldura(m, F, [(max(X(a), X(b)), yc + .3), (min(X(a), X(b)), yc + .3)], [(-.0, 0), (-.0, .12), (.18, .2), (.25, .2), (.25, 0)], COR, PEDRA, z)
    cheios = [a + .001] + [(p + q) / 2 for p, q in zip(V, V[1:])] + [b - .001]
    for i, v in enumerate(cheios):
        ponta = i in (0, len(cheios) - 1); larg = (V[0] - w / 2 - .25 - a) if ponta else 1.1 - .5
        if ponta: q = B(a, a + larg, yo, yc) if i == 0 else B(b - larg, b, yo, yc); caixa(m, F, q.bounds[0], q.bounds[2], yo, yc, z - .7, z, COR, PEDRA, 'fe')
        for s in ((larg + .3 if i == 0 else -larg - .3,) if ponta else (-.31, .31)): o.coluna(F.plano(X(v + s), z - .38), yo + 1.0, yc - yo - 1.0, .24)
        if not ponta: caixa(m, F, X(v) - .68, X(v) + .68, yo, yo + 1.0, z - .75, z + .03, COR, PEDRA, 'fet')
        if perto: o.cola('medalhao', F, X(v + (1.0 if i == 0 else -1.0 if ponta else 0)), 17.9, z, .62)
    for v in V: o.balaustrada(F, X(v) - (w + .2) / 2 - .1, X(v) + (w + .2) / 2 + .1, yo, z - .3, .98, postes=False)
    friso(o, F, X(a), X(b), z, 19.35)
    # interior: pisos, tetos, parede do fundo com portas
    L = [F.plano(X(a), z), F.plano(X(a), z - fu), F.plano(X(b), z - fu), F.plano(X(b), z)]; chao = Polygon(L)
    for y, baixo, cor in ((piso_t, False, LAJ), (8.5, True, PAR), (yo, False, LAJ), (yc, True, PAR), (ya, False, LAJ), (18.8, True, PAR)): piso(m, chao, y, cor, PEDRA, baixo=baixo)
    portas = [o.janela(F, X(v), 1.7, piso_t + .02, 6.4, z - fu, .2, arc=True, guarn=.24, folhas=2, travessa=5.4) for v in V] + [o.janela(F, X(v), 1.7, yo + .02, 13.9, z - fu, .2, arc=True, guarn=.24, folhas=2, travessa=12.9) for v in V] + [o.janela(F, X(v), 1.5, ya + .5, 18.0, z - fu, .2, arc=True, folhas=2) for v in V]
    cap(m, F, pano.intersection(box(-99, piso_t, 99, 18.8)).difference(unary_union(portas)), z - fu, PAR * .92, PEDRA, 1.7 if perto else None)
    for v, s in ((a, 1), (b, -1)):
        A, Bq = np.array(F.plano(X(v), z)), np.array(F.plano(X(v), z - fu)); dd = (Bq - A) / fu; q = Face(A, dd); alvo = np.array(F.plano(X(c), z)) - A
        if q.n @ alvo < 0: q = Face(Bq, -dd)
        cap(m, q, box(0, piso_t, fu, 18.8), 0, PAR * .95, PEDRA, 1.7 if perto else None)


def ala(o, lado):
    """ala térrea da frente, com terraço: portão em arco, faixas e balaustrada"""
    E = lado > 0; m, perto = o.m, o.perto; u0, u1 = (21.7, 27.25) if E else (22.2, 27.25); v0, v1 = 4.75, 11.2; larg = u1 - u0
    frente = Face((u0 if E else -u1, v0), (1, 0)); lat = Face((u1, v0), (0, 1)) if E else Face((-u1, v1), (0, -1)); tras = Face((u1 if E else -u0, v1), (-1, 0))
    for F, w, arc in ((frente, larg, larg * (.5 if E else .5)), (lat, v1 - v0, (v1 - v0) / 2), (tras, larg, larg / 2)):
        g = box(0, CHAO, w, 9.0); a = arco(arc, 2.7, 2.3, 5.9, 12 if perto else 6); vao(m, F, a, FRIO, -.7, BAN * .9, PEDRA); o.vidro(F, a, -.68, .45, .45)
        if o.det: moldura(m, F, linha_arco(arc, 1.35, 2.3, 5.9, 12 if perto else 6), [(0, .1), (.06, .18), (.4, .18), (.46, 0)] if perto else [(0, .14), (.44, 0)], ORN, PEDRA, FRIO)
        o.granito(F, g.difference(a), 0, pontas=(1, 1)); o.faixas(F, g.difference(a), GR1, 8.55, 0, retas=(0, w))
        if perto: o.cola('cartelinha', F, arc, 7.55, .2, .62); grade_ferro(o, F, a, -.5)
        o.balaustrada(F, .2 if F is not frente or not E else 0, w - .2, 9.32, -.12, .95)
    L = [(u0, v0), (u1, v0), (u1, v1), (u0, v1)] if E else [(-u0, v1), (-u1, v1), (-u1, v0), (-u0, v0)]
    o.topo_granito(L, [(((L[0][0] + L[1][0]) / 2, L[0][1]), 1.8), (((L[1][0] + L[2][0]) / 2, (L[1][1] + L[2][1]) / 2), 1.8), (((L[2][0] + L[3][0]) / 2, L[2][1]), 1.8)] + ([] if E else [(((L[0][0] + L[1][0]) / 2, L[0][1]), 1.8)])); cornija(m, L, [(a, b * .8) for a, b in P_CORDAO[o.det]], 8.55, COR, PEDRA); piso(m, Polygon([(u0, v0), (u1, v0), (u1, v1), (u0, v1)] if E else [(-u1, v0), (-u0, v0), (-u0, v1), (-u1, v1)]), 9.05, LAJ, PEDRA)

def grade_ferro(o, F, g, z):
    """portão de ferro: barras verticais e duas travessas"""
    x0, y0, x1, y1 = g.bounds; c, r = (x0 + x1) / 2, (x1 - x0) / 2
    for i in range(1, 12): s = x0 + (x1 - x0) * i / 12; caixa(o.m, F, s - .022, s + .022, y0, y1 - r + math.sqrt(max(0, r * r - (s - c) ** 2)), z, z + .04, FER, METAL, 'f')
    for y in (y0 + .9, y1 - r): caixa(o.m, F, x0, x1, y - .05, y + .05, z, z + .07, FER, METAL, 'ft')


# ─── fundos ───
def fundos(o):
    F = Face((0, 86.8), (-1, 0)); m, det, perto = o.m, o.det, o.perto; a, b = -11.6, 12.7; c = (a + b) / 2; d = (b - a) / 5; V = [a + d * (i + .5) for i in range(5)]; pano = box(a, CHAO, b, CO0 + .1); por, furos = [], []
    for k, (c0, meia_) in enumerate(((-16.55, 4.95), (17.45, 4.75))):  # torres: a da praça (k = 0) e a da rua
        z = 1.2; g = box(c0 - meia_, CHAO, c0 + meia_, CO0 + .1); ab = torre_janela(o, F, c0, z); soleira = .3 if k == 0 else 1.2; q = o.janela(F, c0, 1.95, 8.2, 9.02, z + FRIO, .35, vidro=(.5, .8), folhas=3)
        porta = arco(c0, 2.7, soleira, 4.75, 12 if perto else 6); vao(m, F, porta, z + .22, z - .55, ORN, PEDRA); p2 = arco(c0, 2.7, 4.75, 4.75, 12 if perto else 6).buffer(0); o.vidro(F, p2, z - .5, .45, .45)
        folha = box(c0 - 1.35, soleira, c0 + 1.35, 4.75); cap(m, F, folha, z - .5, MAD, PEDRA)
        if det: moldura(m, F, linha_arco(c0, 1.35, soleira, 4.75, 12 if perto else 6), [(0, .2), (.08, .3), (.5, .3), (.56, .2), (.56, .06)] if perto else [(0, .28), (.54, .06)], ORN, PEDRA, z)
        if perto:
            caixa(m, F, c0 - 1.35, c0 + 1.35, 4.66, 4.86, z - .5, z - .36, MAD, PEDRA, 'ftb'); o.cola('cartela', F, c0, 6.3, z + .3, .8)
            for s in (-1, 1):
                for y0, y1 in ((.35, 1.35), (1.6, 3.9)): placa(m, F, retang(c0 + s * .67, .95, soleira + y0 * (4.45 - soleira) / 4.2, soleira + y1 * (4.45 - soleira) / 4.2), z - .5, z - .43, MAD * 1.25, PEDRA, .05)
            texto_ = None
        parede_torre(o, F, c0, meia_, z, g, ab + [porta], porta, q)
        for s in (c0 - meia_, c0 + meia_):  # ressalto da torre sobre o corpo central
            if abs(s - a) < .1 or abs(s - b) < .1: f = Face((-s, 86.8), (0, 1)) if s < 0 else Face((-s, 88), (0, -1)); f = f if f.n @ np.array((s - c, 0)) > 0 else Face(f.o + f.d * 1.2, -f.d); q0 = .22 if f.d[1] > 0 else -.22; cap(m, f, box(q0, CHAO, 1.2 + q0, GR0), .22, GRA, GRANITO); o.faixas(f, box(0, GR1, 1.2, CO0 + .1), GR1, CI0, 0, retas=(0, 1.2)); o.faixas(f, box(0, CI1, 1.2, CO0 + .1), CI1, CO0 + .1, 0, retas=(0, 1.2))
        if k == 0: escada_fundos(o, F, c0, soleira)
    for v in V:
        por.append(o.janela(F, v, 1.75, 1.55, 2.42, .22, .4, moldura_=FER, vidro=(.45, .45), folhas=4)); furos += [o.janela(F, v + s, .95, 4.6, 6.55, FRIO, .35, vidro=(.45, .5), folhas=2, travessa=5.9) for s in (-.85, .85)]
        for s in (-.85, .85):
            for y0, y1 in ((8.35, 9.85), (10.3, 11.8), (12.25, 13.6)): furos.append(o.janela(F, v + s, 1.15, y0, y1, 0, .32, vidro=(.38, .5), folhas=2))
            if perto: [placa(m, F, retang(v + s, 1.0, y, y + .3), 0, .06, ORN, PEDRA, .03) for y in (9.92, 11.87)]
        furos.append(o.janela(F, v, 3.0, 15.25, 17.95, 0, .42, arc=True, guarn=.42, folhas=4, travessa=16.45, vidro=(.5, .5)))
        furos += [o.janela(F, v + s, .8, 19.62, 20.36, 0, .25, vidro=(.4, .4), folhas=1) for s in (-.75, .75)]
        if perto: o.cola('cartelinha', F, v, 18.15, .12, .5)
    u = unary_union(furos); o.granito(F, pano.difference(unary_union(por)), 0, pontas=(-1, -1)); o.faixas(F, pano.difference(u), GR1, 7.15, 0); o.liso(F, pano.intersection(box(-99, 7.15, 99, 99)).difference(u), 0)
    if det:
        moldura(m, F, [(b, 7.15), (a, 7.15)], [(0, 0), (0, .1), (.3, .22), (.55, .22), (.62, .1), (.62, 0)], COR, PEDRA); moldura(m, F, [(b, 14.15), (a, 14.15)], [(0, 0), (0, .24), (.32, .26), (.46, .42), (.66, .5), (.74, .5), (.78, 0)] if perto else [(0, .24), (.7, .5), (.78, 0)], COR, PEDRA)
    for i in range(6):
        s = a + d * i; s = s + .5 if i == 0 else s - .5 if i == 5 else s; o.pilastra(F, s, .92, 7.75, 14.15, 0, .2)
        if perto: o.pilastra(F, a + d * min(i, 4) + d / 2, .34, 7.75, 14.15, 0, .1, False)
        if det and 0 < i < 5: o.cola('medalhao', F, s, 17.35, 0, .8)
    friso(o, F, a, b, 0, 18.95)

def escada_fundos(o, F, c, soleira):
    """do lado da praça o chão do jogo fica 3 m abaixo da porta: patamar e escada de granito encostados na parede"""
    m = o.m; z0, z1 = 1.42, 3.2
    if not o.det: return
    caixa(m, F, c - 2.1, c + 2.1, CHAO, soleira, z0, z1, GRA, GRANITO, 'fet'); n = 15 if o.perto else 5; al, pr = 2.55 / n, 4.8 / n  # desce para o meio da fachada (s cresce)
    for i in range(n): caixa(m, F, c + 2.1 + pr * i, c + 2.1 + pr * (i + 1), CHAO, soleira - al * (i + 1), z0, z1 - .3, GRA * 1.08, GRANITO, 'ftb'); caixa(m, F, c + 2.1 + pr * i, c + 2.1 + pr * i, soleira - al * (i + 1), soleira - al * i, z0, z1 - .3, GRA, GRANITO, 'd')
    o.balaustrada(F, c - 1.95, c + 1.95, soleira, z1 - .18, .95, GRA * 1.15)
    A = F.p(c + 2.1, 0, z1 - .15); G = [[tuple(F.p(c + 2.1 + 4.9 * t, soleira + h - 2.55 * t, z)) for h, z in ((-3, z1), (.75, z1), (.75, z1 - .3), (-.6, z1 - .3))] for t in (0, .5, 1)]; grade(m, G, [[(t * 5, h) for h in (0, 3.7, 4, 5)] for t in (0, .5, 1)], GRA * 1.05, GRANITO)
    caixa(m, F, c + 6.98, c + 7.2, CHAO, soleira - 1.7, z1 - .36, z1 + .04, GRA * 1.1, GRANITO, 'fet')


# ─── fachada principal ───
def frente(o):
    F = Face((0, 1.5), (1, 0)); m, det, perto = o.m, o.det, o.perto; YP, YB = 2.3, 9.72; centro = box(-7.4, YP, 8.0, CO0 + .1); c0 = .3; V = [c0 - 5.1, c0, c0 + 5.1]; furos = []; N = 14 if perto else 7
    for v in V:  # portas de ferro e vidro e janelões
        g = arco(v, 2.1, YP, 5.95, N); furos.append(g); vao(m, F, g, FRIO, -.6, ORN, PEDRA); o.vidro(F, g, -.55, .5, .95)
        if perto: grade_ferro(o, F, g, -.5); o.cola('cartelinha', F, v, 7.35, .12, .5)
        if det: moldura(m, F, linha_arco(v, 1.05, YP, 5.95, N), [(0, .1), (.06, .16), (.3, .16), (.34, 0)] if perto else [(0, .12), (.32, 0)], ORN, PEDRA, FRIO)
        g = o.janela(F, v, 3.2, YB + .02, 16.05, 0, .7, arc=True, folhas=4, travessa=14.45, vidro=(.4, .75)); furos.append(g)
        if det: moldura(m, F, linha_arco(v, 1.6, 14.45, 14.45, N), [(0, .1), (.08, .24), (.22, .24), (.26, .16), (.66, .2), (.72, .3), (.86, .3), (.9, 0)] if perto else [(0, .2), (.86, .2), (.9, 0)], ORN, PEDRA)
        for s in (-1.95, 1.95) if det else (): o.coluna(F.plano(v + s, .22), YB + .9, 3.7, .2); caixa(m, F, v + s - .36, v + s + .36, YB, YB + .9, 0, .55, COR, PEDRA, 'fet'); caixa(m, F, v + s - .36, v + s + .36, 14.32, 14.62, 0, .55, ORN, PEDRA, 'fetb')
        if perto: o.cola('cartelinha', F, v, 16.75, .26, .62)
    u = unary_union(furos); cap(m, F, box(-7.4, CHAO, 8.0, YP + .6).difference(u), .1, GRA, GRANITO, 2 if perto else None); o.faixas(F, centro.difference(u), YP + .6, 8.55, 0); o.liso(F, centro.intersection(box(-99, 8.55, 99, 99)).difference(u), 0)
    if det:
        for s in (c0 - 2.55, c0 + 2.55): o.cola('medalhao', F, s, 17.25, 0, .92)
        for y in (18.45, 20.05): moldura(m, F, [(8.0, y), (-7.4, y)], [(0, 0), (0, .12), (.18, .2), (.26, .2), (.3, 0)], ORN, PEDRA)
    texto(o, F, 'THEATRO MVNICIPAL', c0, 19.02, .74, 0)
    # colunata em faixas do térreo, com o balcão corrido por cima
    zc = 1.55
    for s in (c0 - 7.0, c0 - 3.1, c0 - 2.0, c0 + 2.0, c0 + 3.1, c0 + 7.0): o.coluna(F.plano(s, zc), YP + 1.0, 8.5 - YP - 1.0, .4, COR, True, False, PEDRA)
    for s, w in ((c0 - 7.0, .6), (c0 - 2.55, 1.15), (c0 + 2.55, 1.15), (c0 + 7.0, .6)): caixa(m, F, s - w, s + w, CHAO, YP + 1.0, 0, zc + .6, GRA, GRANITO, 'fet')
    caixa(m, F, -7.4, 8.0, 8.5, 9.3, 0, zc + .45, COR, PEDRA, 'fb'); o.balcao(F, c0, 15.3, YB, 0, zc + 1.0, 1.08)
    if perto: o.dentes(F, -7.2, 7.8, 9.0, zc + .45, .5, .2, .24, .22)
    torre_frente(o, -12.05, 4.65, -1, YP, YB); torre_frente(o, 12.3, 4.3, 1, YP, YB)
    # recuo entre as torres e os pavilhões laterais (v = 3,4), com portão de ferro no térreo
    for s0, s1 in ((-22.2, -16.7), (16.6, 21.7)):
        G = Face((0, 3.4), (1, 0)); c = (s0 + s1) / 2; g = box(s0, CHAO, s1, CO0 + .1); p = arco(c, 2.6, YP, 6.1, N); j = o.janela(G, c, 1.65, 10.45, 13.7, 0, .38, guarn=.3, travessa=12.75, vidro=(.42, .55)); o.frontao(G, c, 2.7, 14.05, 0); j2 = o.janela(G, c, 1.3, 16.35, 17.65, 0, .3, guarn=.26, vidro=(.42, .5))
        vao(m, G, p, FRIO, -.6, ORN, PEDRA); o.vidro(G, p, -.58, .4, .5); u = unary_union([p, j, j2]); cap(m, G, g.intersection(box(-99, CHAO, 99, YP + .6)).difference(u), .1, GRA, GRANITO, 2 if perto else None); o.faixas(G, g.difference(u), YP + .6, CI0, 0, retas=(s0, s1)); o.liso(G, g.intersection(box(-99, CI1, 99, 99)).difference(u), 0); friso(o, G, s0, s1, 0)
        if perto: grade_ferro(o, G, p, -.5)
        if det: moldura(m, G, linha_arco(c, 1.3, YP, 6.1, N), [(0, .1), (.06, .16), (.36, .16), (.4, 0)] if perto else [(0, .12), (.38, 0)], ORN, PEDRA, FRIO)
    escadaria(o, YP); 
    for s in (-1, 1): lampadario(o, (22.9 * s, -5.6), -2.2 if s < 0 else -2.6)

def torre_frente(o, c, w, lado, YP, YB):
    F = Face((0, .3), (1, 0)); m, det, perto = o.m, o.det, o.perto; N = 14 if perto else 7; g = arco(c, 2.2, YP, 6.0, N); furos = [g]; vao(m, F, g, FRIO, -.7, ORN, PEDRA); o.vidro(F, g, -.65, .5, .95)
    if perto: grade_ferro(o, F, g, -.55)
    if det:
        moldura(m, F, linha_arco(c, 1.1, YP, 6.0, N), [(0, .1), (.06, .16), (.3, .16), (.34, 0)] if perto else [(0, .12), (.32, 0)], ORN, PEDRA, FRIO); q = o.moldes.setdefault('atlante', atlante(det))
        for s in (-2.15, 2.15): m.cola(q, em=(*F.plano(c + s, .55), YP + 1.9), escala=(1, 1, 1.0)); caixa(m, F, c + s - .62, c + s + .62, CHAO, YP + 2.0, 0, 1.1, COR * .98, PEDRA, 'fet'); caixa(m, F, c + s - .55, c + s + .55, 8.45, 8.75, 0, 1.0, ORN, PEDRA, 'feb')
        o.cola('cartela', F, c, 7.7, .15, .85)
    j = o.janela(F, c, 2.8, YB + .02, 16.05, 0, .6, arc=True, folhas=3, travessa=14.65, vidro=(.46, .75)); furos.append(j); u = unary_union(furos); pano = box(c - w, YP, c + w, CO0 + .1); e = (c - w, c + w)
    cap(m, F, box(c - w, CHAO, c + w, YP + .6).difference(u), .1, GRA, GRANITO, 2 if perto else None); o.faixas(F, pano.difference(u), YP + .6, 8.75, 0, retas=e); o.liso(F, pano.intersection(box(-99, 8.75, 99, 99)).difference(u), 0)
    if det:
        moldura(m, F, linha_arco(c, 1.4, 14.65, 14.65, N), [(0, .1), (.08, .22), (.5, .22), (.56, .1), (.62, .1), (.62, 0)] if perto else [(0, .2), (.6, 0)], ORN, PEDRA); o.cola('cartela', F, c, 17.35, .3, 1.5)
        for s in (-1.72, 1.72): o.coluna(F.plano(c + s, .2), YB + .9, 3.9, .19); caixa(m, F, c + s - .34, c + s + .34, YB, YB + .9, 0, .5, COR, PEDRA, 'fet'); caixa(m, F, c + s - .34, c + s + .34, 14.52, 14.8, 0, .5, ORN, PEDRA, 'fetb')
        placa(m, F, retang(c, 4.2, 18.75, 19.75), 0, .1, PAR, PEDRA, .05)
        if perto:
            for s in (-1.9, 1.9): o.cola('cartela', F, c + s, 16.9, .1, .75)
    texto(o, F, 'MVSICA' if lado < 0 else 'DRAMA', c, 18.98, .54, .1)
    # colunas colossais de granito vermelho, sobre pedestais, com o entablamento ressaltado
    for s in (-w + .95, w - .95):
        o.coluna(F.plano(c + s, .72), YB + 1.3, 19.0 - YB - 1.3, .44); caixa(m, F, c + s - .72, c + s + .72, CHAO, YB + 1.3, 0, 1.42, COR, PEDRA, 'fet'); caixa(m, F, c + s - .66, c + s + .66, 19.0, CO0 + .05, 0, 1.3, COR, PEDRA, 'feb')
        if perto: [caixa(m, F, c + s - .76, c + s + .76, YP + .6 + k * .56, YP + .6 + k * .56 + .46, 1.42, 1.5, BAN, PEDRA, 'fetb') for k in range(11)]
    o.balcao(F, c, 2 * w - 3.4, YB, 0, 1.25, 1.08); s0 = Face((c - w, 3.4 if lado < 0 else 1.5), (0, -1)); s1 = Face((c + w, .3), (0, 1))
    for G, L in ((s0, 3.1 if lado < 0 else 1.2), (s1, 1.2 if lado < 0 else 3.1)): cap(m, G, box(0, CHAO, L, YP + .6), .1, GRA, GRANITO); o.faixas(G, box(0, YP + .6, L, 8.75), YP + .6, 8.75, 0, retas=(0, L)); o.liso(G, box(0, 8.75, L, CO0 + .1), 0)
    # remate: frontão curvo interrompido, brasão oval e o grupo de bronze
    y = CO1; zf = .55
    if det:
        for s in (-1, 1):
            n = 7 if perto else 4; t = np.linspace(0, 1, n); L = [(c + s * (w + .75 - 2.75 * k), y + .15 + 1.75 * math.sin(k * math.pi / 2)) for k in t]; pol = Polygon(L + [(L[-1][0], y), (L[0][0], y)]); placa(m, F, pol.buffer(0), -1.6, zf, COR, PEDRA); L = L[::-1] if s < 0 else L
            moldura(m, F, L, [(0, 0), (0, .18), (.22, .34), (.34, .34), (.34, -2.1)], ORN, PEDRA, zf, pontas=True)
            if perto: o.cola('cartela', F, c + s * 3.05, y + .75, zf + .1, .75)
        corpo_ = [(-1.55, y), (1.55, y), (1.55, y + 2.6), (1.15, y + 3.5), (.6, y + 4.0), (-.6, y + 4.0), (-1.15, y + 3.5), (-1.55, y + 2.6)]; placa(m, F, Polygon([(c + a, b) for a, b in corpo_]), -1.6, zf + .25, COR, PEDRA, .06)
        moldura(m, F, [(c + a, b) for a, b in corpo_[1:][:7]], [(-.08, 0), (0, .16), (.18, .28), (.26, .28), (.26, -1.9)], ORN, PEDRA, zf + .25, pontas=True); cap(m, Face((c + 1.55, F.o[1] + 1.6), (-1, 0)), Polygon([(1.55 - a, b) for a, b in corpo_]), 0, COR, PEDRA)
        o.cola('medalhao', F, c, y + 2.0, zf + .25, 1.35); [o.cola('mensula', F, c + s * 1.3, y + .9, zf + .25, 1.6) for s in (-1, 1)]
        costas = Face((c + w, F.o[1] + 1.6), (-1, 0)); cap(m, costas, box(0, y, 2 * w, y + 1.5), 0, COR, PEDRA)
    else: caixa(m, F, c - 3.6, c + 3.6, y, y + 1.8, -1.6, zf, COR, PEDRA, 'fet'); caixa(m, F, c - 1.5, c + 1.5, y, y + 4, -1.6, zf + .2, COR, PEDRA, 'fet')
    m.cola(grupo_torre(det, lado), em=(c, F.o[1] + .45, y + 4.0), escala=(1.0, 1.0, 1.06))

def escadaria(o, YP):
    """escadaria de granito em três lados, do patamar ao chão da praça, com muretas"""
    m = o.m; u0, u1, v0 = -16.9, 16.8, -1.9; prof = 4.55; n = 24 if o.perto else 8 if o.det else 3; al = prof / n; pr = 7.4 / n; F = Face((0, v0), (1, 0)); piso(m, Polygon([(u0, v0), (u1, v0), (u1, 3.4), (u0, 3.4)]), YP, GRA * 1.1, GRANITO)
    for i in range(n): caixa(m, F, u0, u1, YP - al * (i + 1), YP - al * i, 0, pr * i, GRA * 1.12, GRANITO, 'f'); piso(m, box(u0, v0 - pr * (i + 1), u1, v0 - pr * i), YP - al * (i + 1), GRA * 1.12, GRANITO)
    for s0, s1 in ((u0 - .9, u0), (u1, u1 + .9)): 
        for lado, x in ((-1, s0), (1, s1)):
            G = Face((x, 3.4), (0, -1)) if lado < 0 else Face((x, v0 - 7.7), (0, 1)); L = 3.4 - v0 + 7.7; pl = [(0, CHAO), (L, CHAO), (L, YP - prof + .55), (L - .6, YP - prof + .55), (3.4 - v0, YP + .7), (0, YP + .7)]; pl = pl if lado < 0 else [(L - a, b) for a, b in pl][::-1]; cap(m, G, Polygon(pl), 0, GRA, GRANITO, 2.2 if o.perto else None)
        grade(m, [[(s0, v, y), (s1, v, y)] for v, y in ((3.4, YP + .7), (v0, YP + .7), (v0 - 7.1, YP - prof + .55), (v0 - 7.7, YP - prof + .55), (v0 - 7.7, CHAO))], [[(v, 0), (v, .9)] for v in (0, 5, 13, 14, 17)], GRA * 1.1, GRANITO)

def lampadario(o, c, y):
    """lampadário de ferro e bronze da praça, em frente a cada lado da escadaria"""
    m, n = o.m, 8 if o.perto else 5
    if not o.det: return
    cor = COB * .62
    for f in lados(.7, 0, c): caixa(m, f, -.7, .7, y - 2, y + 1.15, 0, 0, GRA, GRANITO, 'f')
    piso(m, Polygon([(c[0] - .7, c[1] - .7), (c[0] + .7, c[1] - .7), (c[0] + .7, c[1] + .7), (c[0] - .7, c[1] + .7)]), y + 1.15, GRA, GRANITO)
    torno(m, c, y + 1.15, [(.6, 0), (.5, .35), (.26, .6), (.4, 1.1), (.3, 1.6), (.16, 1.9), (.13, 4.6), (.24, 4.8), (.12, 5.1), (.1, 7.0), (.22, 7.2), (.05, 7.35)] if o.perto else [(.5, 0), (.3, 1.2), (.13, 2), (.1, 7.2)], n, cor, METAL)
    m.cola(esfera(.36, linear((236, 240, 222)), n + 2), em=(c[0], c[1], y + 8.75))
    for i in range(4):
        a = math.pi / 4 + i * math.pi / 2; p = [(math.cos(a) * r, math.sin(a) * r, h) for r, h in ((.1, 6.0), (.6, 5.7), (1.15, 6.1), (1.25, 6.6))]
        for q, r in zip(p, p[1:]):
            q, r = np.array(q), np.array(r); d = (r - q) / np.linalg.norm(r - q); l = np.cross(d, (0, 0, 1.)); l /= np.linalg.norm(l); k = np.cross(l, d); G = [[tuple(np.array((c[0], c[1], y + 1.15)) + b + (l * math.cos(t) + k * math.sin(t)) * .055) for b in (q, r)] for t in (0, 2.09, 4.19)]; grade(m, G, [[(0, 0), (0, 1)]] * 4, cor, METAL, volta=True)
        m.cola(esfera(.26, linear((236, 240, 222)), n), em=(c[0] + p[3][0], c[1] + p[3][1], y + 1.15 + 6.85))


# ─── coroamento: cornija, platibanda, telhados, caixa do palco e cúpula ───
def desloca(P, d): return [tuple(q) for q in np.array(Polygon(P).buffer(d, join_style=2).exterior.coords)[:-1]]
def cobertura(o):
    m, det, perto = o.m, o.det, o.perto; cornija(m, PLANTA, P_CORNIJA[det], CO0, COR, PEDRA, fechado=True)
    if det:
        L = PLANTA + PLANTA[:1]
        for a, b in zip(L, L[1:]):
            d = np.array(b) - a; w = np.linalg.norm(d); F = Face(a, d / w); o.dentes(F, .1, w - .1, CO0 + .18, .2, .78, .3, .26, .5) if w > 1.3 else None
        i, j = PLANTA.index((16.6, 3.4)), PLANTA.index((-12.7, 86.8)); cornija(m, PLANTA[i:j], P_CORDAO[det], CI0, COR, PEDRA); cornija(m, PLANTA[j:-2], P_CORDAO[det], CI0, COR, PEDRA)
    base = [p for p in PLANTA if p[1] > 11.5]; base = [(21.7, 11.2)] + [p for p in PLANTA if p[1] > 12 and p[0] > 0] + [p for p in PLANTA if p[1] > 12 and p[0] < 0] + [(-22.2, 11.1)]
    o.topo_granito([p for p in base if p[0] > 0 and p[1] < 26], ()); o.topo_granito([p for p in base if p[1] > 45] , (((16.55, 88), 1.9), ((-17.45, 88), 1.9))); o.topo_granito([p for p in base if p[0] < 0 and p[1] < 26], ())
    # platibanda: mureta com pedestais e trechos de balaústres
    dentro = desloca(PLANTA, -.25); D = Polygon(dentro); L = [tuple(q) for q in np.array(orient(D, 1).exterior.coords)]; r2 = orient(Polygon(desloca(PLANTA, -.62)), 1); torre = lambda u, v: v < 3 and abs(u - .3) > 7.5
    for a, b in zip(L, L[1:]):
        d = np.array(b) - a; w = np.linalg.norm(d); F = Face(a, d / w); mu, mv = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2; y0 = CO1
        if torre(mu, mv) and mv < 1: continue  # as torres da frente têm remate próprio
        if w < 3 or not det: caixa(m, F, 0, w, y0, PB, -.37, 0, COR, PEDRA, 'ftr'); caixa(m, F, -.05, w + .05, PB - .16, PB, -.42, .08, COR, PEDRA, 'fetbr') if det else None; continue
        vazada = w < 11 or mv < 3; n = max(1, round(w / 4.2)); ped = .95; vao_ = (w - ped * (n + 1)) / n
        for i in range(n + 1):
            s = i * (vao_ + ped); caixa(m, F, s, s + ped, y0 - .02, PB + .06, -.44, .06, COR, PEDRA, 'fetr')
            if perto: placa(m, F, box(s + .18, y0 + .3, s + ped - .18, PB - .28), .06, .1, ORN, PEDRA, .03)
            if i == n: continue
            if vazada: o.balaustrada(F, s + ped, s + ped + vao_, y0 + .06, -.18, PB - y0 - .1, postes=False)
            else:
                caixa(m, F, s + ped, s + ped + vao_, y0, PB, -.37, -.06, COR, PEDRA, 'ftr')
                if perto: placa(m, F, box(s + ped + .22, y0 + .28, s + ped + vao_ - .22, PB - .34), -.06, .0, PAR, PEDRA, .05); caixa(m, F, s + ped, s + ped + vao_, PB - .16, PB, -.06, .03, COR, PEDRA, 'fb')
        if w > 11:
            for i in range(n): o.cola('antefixa', F, ped / 2 + i * (vao_ + ped) + (vao_ + ped) / 2, CO1 - .02, .62, 1.0) if perto else None
    for u, v in ((21.2, 87.7), (-21.9, 87.7), (11.95, 87.7), (-13.05, 87.7), (21.35, 60.2), (21.35, 45.9), (21.35, 24.9), (-21.85, 60.2), (-21.85, 45.6), (-21.85, 24.8), (21.35, 3.8), (-21.85, 3.8)):
        if det: m.cola(o.molde('pinaculo'), em=(u, v, PB), escala=(.62, .62, .52))
    # laje de cobertura, com o telhado de zinco da frente
    p0, q0, p1, q1 = PALCO; palco = box(p0, q0, p1, q1); disco = Polygon([(CUPULA[0] + 15.6 * math.cos(t), CUPULA[1] + 15.6 * math.sin(t)) for t in np.linspace(0, 2 * math.pi, 40 if perto else 16, endpoint=False)]); foyer = box(-14.5, 5.2, 14.5, 23.6); pesc = box(-7.1, 23.6, 7.1, 29.5)
    cap_plano(m, r2.difference(unary_union([palco, disco, foyer, pesc])), 22.15, LAJ * .9, PEDRA, 5 if perto else None); telhado_quatro(m, (-14.5, 5.2, 14.5, 23.6), 22.15, 23.0, 27.0, det); telhado_quatro(m, (-7.1, 21.5, 7.1, 30), 22.15, 27.6, 28.8, det)
    if perto:
        for v in (30, 38, 48): [claraboia(m, s * 18.7, v) for s in (-1, 1)]
    # figuras de bronze do ático central e pedestais
    for s in (-2.45, 3.05):
        F = Face((s, 1.5), (1, 0)); caixa(m, F, -.85, .85, CO1, PB + .35, -.9, .12, COR, PEDRA, 'fetr') if det else None; m.cola(grupo_atico(det), em=(s, 1.9, PB + .3), escala=(1.25, 1.25, 1.25)) if det else None
    caixa_palco(o); cupula(o)

def cap_plano(m, g, y, cor, cam, passo):
    if not passo: return piso(m, g, y, cor, cam)
    x0, y0, x1, y1 = g.bounds
    for i in range(math.ceil((x1 - x0) / passo)):
        for j in range(math.ceil((y1 - y0) / passo)): piso(m, g.intersection(box(x0 + i * passo, y0 + j * passo, x0 + (i + 1) * passo, y0 + (j + 1) * passo)), y, cor, cam)

def claraboia(m, u, v):
    for f in (Face((u - .9, v - 1.6), (1, 0)), Face((u + .9, v - 1.6), (0, 1)), Face((u + .9, v + 1.6), (-1, 0)), Face((u - .9, v + 1.6), (0, -1))): cap(m, f, box(0, 22.15, 1.8 if abs(f.d[0]) else 3.2, 22.75), 0, ZIN, METAL)
    for s in (-1, 1): p = [(u + s * .9, v - 1.6, 22.75), (u + s * .9, v + 1.6, 22.75), (u, v + 1.6, 23.2), (u, v - 1.6, 23.2)]; p = p if s > 0 else p[::-1]; n = np.cross(np.subtract(p[1], p[0]), np.subtract(p[2], p[0])); m.junta(p, np.tile(n, (4, 1)), [(0, 1, 2), (0, 2, 3)], VID, VIDRO, [(0, 0), (1.5, 0), (1.5, .5), (0, .5)])

def telhado_quatro(m, r, y0, y1, y2, det):
    """telhado de quatro águas em chapa, sobre uma mureta"""
    a, b, c, d = r; P = [(a, b), (c, b), (c, d), (a, d)]
    for p, q in zip(P, P[1:] + P[:1]): w = math.dist(p, q); cap(m, Face(p, np.subtract(q, p) / w), box(0, y0, w, y1), 0, PAR, PEDRA, 4 if det == 2 else None)
    k = min(c - a, d - b) / 2; e = ([(a + k, (b + d) / 2), (c - k, (b + d) / 2)] if c - a > d - b else [((a + c) / 2, b + k), ((a + c) / 2, d - k)]); s = .35; Q = [(a - s, b - s), (c + s, b - s), (c + s, d + s), (a - s, d + s)]
    aguas = [[Q[0], Q[1], e[1], e[0]], [Q[1], Q[2], e[1]], [Q[2], Q[3], e[0], e[1]], [Q[3], Q[0], e[0]]] if c - a > d - b else [[Q[0], Q[1], e[0]], [Q[1], Q[2], e[1], e[0]], [Q[2], Q[3], e[1]], [Q[3], Q[0], e[0], e[1]]]
    for f in aguas:
        v = np.array([(x, y, y2 if (x, y) in e else y1) for x, y in f]); n = np.cross(v[1] - v[0], v[2] - v[0]); n /= np.linalg.norm(n); t = (v[1] - v[0]) / np.linalg.norm(v[1] - v[0]); w = np.cross(n, t); m.junta(v, np.tile(n, (len(v), 1)), [(0, i, i + 1) for i in range(1, len(v) - 1)], ZIN, METAL, np.c_[v @ t, v @ w])
    if det: cornija(m, P, [(0, 0), (.25, .1), (.35, .3), (.35, .36)], y1 - .34, COR, PEDRA, fechado=True)

def caixa_palco(o):
    """caixa do palco: ático com janelas nos lados, empena com cornija rampante, palmetas e remates"""
    m, det, perto = o.m, o.det, o.perto; a, b, c, d = PALCO; cu = (a + c) / 2; w = (c - a) / 2; yb, yc, yt, cume = 22.15, 29.35, 30.75, 38.0; L = d - b
    P = [(a, b), (c, b), (c, d), (a, d)]; incl = (cume - yt) / w
    for F in (Face((c, b), (0, 1)), Face((a, d), (0, -1))):
        J = [L / 2 + k * 4.55 for k in (-2, -1, 0, 1, 2)]; furos = [o.janela(F, s, 2.1, 27.35, 28.3, 0, .35, guarn=.22 if perto else 0, vidro=(.5, .5), folhas=4) for s in J]; o.liso(F, box(0, yb, L, yc).difference(unary_union(furos)), 0)
        if det:
            for s in [L / 2 + k * 4.55 for k in (-2.5, -1.5, -.5, .5, 1.5, 2.5)]: o.pilastra(F, s, .95, 25.2, yc, 0, .16, False); (o.cola('cartelinha', F, s, 28.75, .16, .5) if perto else None)
            moldura(m, F, [(L, 24.75), (0, 24.75)], [(0, 0), (0, .12), (.2, .24), (.4, .24), (.46, 0)], COR, PEDRA)
            for k in (-2.5, -1.5, -.5, .5, 1.5, 2.5): o.cola('antefixa', F, L / 2 + k * 4.55 * .9, yt + .02, .75, 1.5)
        o.dentes(F, .2, L - .2, yc + .28, .1, .8, .32, .3, .5)
    for F, tras in ((Face((c, d), (-1, 0)), True), (Face((a, b), (1, 0)), False)):  # empenas (a dos fundos é a que a prova vê)
        W = 2 * w; pol = Polygon([(0, yb), (W, yb), (W, yt - .2), (w, cume - .2), (0, yt - .2)])
        if tras and det:
            pain = [box(s - 2.6, 24.2, s + 2.6, 28.4) for s in (4.6, W - 4.6)] + [box(w - 5.6, 24.2, w + 5.6, 28.4), Polygon([(4.4, 30.2), (W - 4.4, 30.2), (w, 30.2 + (w - 4.4) * incl)])]
            for q in pain: placa(m, F, q.difference(q.buffer(-.28, join_style=2)), 0, .1, ORN, PEDRA, .04 if perto else 0)
            o.cola('cartela', F, w, 32.6, .1, 2.3 if perto else 2)
        o.liso(F, pol, 0); s_ = .02; rampa = [(W, yt - .75), (w, cume - .75), (0, yt - .75)]
        if det: moldura(m, F, rampa, [(0, 0), (0, .14), (.2, .24), (.34, .3), (.42, .8), (.72, .86), (.95, 1.02), (1.08, 1.04), (1.12, 0)] if perto else [(0, .2), (.42, .8), (1.0, 1.02), (1.12, 0)], COR, PEDRA)
        else: moldura(m, F, rampa, [(0, .4), (1.0, 1), (1.12, 0)], COR, PEDRA)
        if perto:
            for lado in (-1, 1):
                n = 20; h = math.hypot(w, cume - yt)
                for i in range(n): t = (i + .5) / n; s = w + lado * w * t; y = cume - .42 - (cume - yt) * t; caixa(m, F, s - .17, s + .17, y - .02, y + .3, .2, .74, COR, PEDRA, 'feb')
                for i in range(7): t = (i + .6) / 7.2; o.cola('antefixa', F, w + lado * w * t, cume + .42 - (cume - yt) * t, .55, 1.25)
    cornija(m, [(c, b), (c, d)], P_CORNIJA[det], yc + .1, COR, PEDRA); cornija(m, [(a, d), (a, b)], P_CORNIJA[det], yc + .1, COR, PEDRA)
    for s in (-1, 1):  # duas águas de chapa
        e = cu + s * (w + .95); y = cume + .47 - incl * (w + .95); p = [(e, b, y), (e, d, y), (cu, d, cume + .47), (cu, b, cume + .47)]; p = p if s > 0 else p[::-1]; n = np.cross(np.subtract(p[1], p[0]), np.subtract(p[2], p[0])); h = math.hypot(w, cume - yt); m.junta(p, np.tile(n, (4, 1)), [(0, 1, 2), (0, 2, 3)], ZIN, METAL, [(0, 0), (L, 0), (L, h), (0, h)] if s > 0 else [(0, h), (L, h), (L, 0), (0, 0)])
    if det:
        for u in (a - .1, c + .1):  # quina onde a cornija do lado encontra a rampante
            for v in (b - .1, d + .1):
                for f in lados(.98, 0, (u, v)): caixa(m, f, -.98, .98, yc + .55, yt + .12, 0, 0, COR, PEDRA, 'f')
                piso(m, box(u - .98, v - .98, u + .98, v + .98), yt + .12, COR, PEDRA); piso(m, box(u - .98, v - .98, u + .98, v + .98), yc + .55, COR, PEDRA, baixo=True)
        for u in (a + .35, c - .35):
            for v in (b + .5, d - .1): m.cola(o.molde('pinaculo'), em=(u, v, yt + .05), escala=(1.15, 1.15, 1.02))
        m.cola(o.molde('pinaculo'), em=(cu, d - .1, cume - .1), escala=(1.2, 1.0, 1.05)); [o.cola('cartela', Face((c, d), (-1, 0)), w + s * 1.15, cume + 1.0, .5, .8) for s in (-1, 1)] if perto else None
    if perto: caixa(m, Face((cu, b), (0, 1)), .4, L - .8, cume + .3, cume + .55, -.18, .18, ZIN * .9, METAL, 'fet'); caixa(m, Face((cu, d), (0, -1)), .8, L - .4, cume + .3, cume + .55, 0, .18, ZIN * .9, METAL, 'f')

def cupula(o):
    m, det, perto = o.m, o.det, o.perto; c = CUPULA; n = {2: 40, 1: 20, 0: 12}[det]; R = 15.6; r00 = 14.55
    torno(m, c, 22.15, [(R, 0), (R, 2.6), (R, 5.75)], n, PAR, PEDRA)
    if det:
        torno(m, c, 27.6, [(R, 0), (R + .12, .1), (R + .12, .3), (R + .3, .42), (R + .8, .5), (R + .8, .72), (R + 1.0, .98), (R + 1.0, 1.14), (R - .6, 1.2)] if perto else [(R, 0), (R + .3, .4), (R + 1, 1.14), (R - .6, 1.2)], n, COR, PEDRA); torno(m, c, 28.75, [(R - .55, 0), (R - .55, 1.75), (R - .3, 1.85), (R - .3, 2.05), (r00 - .1, 2.2)], n, PAR, PEDRA)
        for i in range(24):  # pilastras e janelas do tambor, só onde a caixa do palco não cobre
            t = 2 * math.pi * i / 24; u, v = c[0] + R * math.cos(t), c[1] + R * math.sin(t)
            if v > 53.8 or (v < 30.5 and abs(u) < 7.8): continue
            dd = (-math.sin(t), math.cos(t)); F = Face((u, v), dd); o.pilastra(F, 0, .8, 23.6, 27.6, -.02, .17, False)
            t2 = t + math.pi / 24; q = Face((c[0] + (R - .02) * math.cos(t2), c[1] + (R - .02) * math.sin(t2)), (-math.sin(t2), math.cos(t2)))
            if c[1] + R * math.sin(t2) > 53.8 or (c[1] + R * math.sin(t2) < 30.5 and abs(q.o[0]) < 8.5): continue
            g = elipse(0, 25.6, .62, .8, 12 if perto else 8); cap(m, q, g, .03, VID, VIDRO); moldura(m, q, np.array(g.exterior.coords)[:-1], [(0, .05), (.06, .18), (.26, .18), (.32, 0)] if perto else [(0, .12), (.28, 0)], ORN, PEDRA, fechado=True)
            if perto: placa(m, Face((c[0] + (R - .55) * math.cos(t2) , c[1] + (R - .55) * math.sin(t2)), q.d), retang(0, 2.6, 29.1, 30.2), 0, .07, ORN, PEDRA, .04)
    else: torno(m, c, 27.6, [(R, 0), (R + .9, .5), (R + .9, 1.1), (R - .5, 1.2), (R - .5, 3.2), (14.4, 3.35)], n, COR, PEDRA)
    H = 5.55; r0 = r00; k = {2: 9, 1: 5, 0: 3}[det]; pf = [(r0 * math.cos(x), H * math.sin(x)) for x in np.linspace(0, math.pi / 2, k + 1)]; pf[-1] = (0, H)
    torno(m, c, 30.95, [(r0 + .3, 0), (r0 + .3, .12)] + [(a, b + .12) for a, b in pf], n, COB, METAL)
    if det:
        for i in range(24 if perto else 12):  # nervuras
            t = 2 * math.pi * (i + .5) / (24 if perto else 12); dl = np.array((-math.sin(t), math.cos(t), 0)); G = []
            for s, e in ((-.13, .02), (-.09, .15), (.09, .15), (.13, .02)): G.append([tuple(np.array((c[0] + math.cos(t) * (a + e * a / r0), c[1] + math.sin(t) * (a + e * a / r0), 31.07 + b + e * (b / H * .8 + .2))) + dl * s * (.35 + .65 * a / r0)) for a, b in pf[:-1]])
            grade(m, G, [[(q * .15, j) for j in range(len(pf) - 1)] for q in range(4)], COB * .92, METAL)
        torno(m, c, 31.0 + H, [(1.9, -.1), (1.9, .35), (1.55, .5), (1.4, 1.5), (1.65, 1.62), (1.65, 1.8), (.9, 2.25), (.25, 2.55), (.3, 2.9), (0, 3.4)] if perto else [(1.9, 0), (1.5, 1.5), (0, 2.8)], 12 if perto else 6, COB * .95, METAL)


def fazer(det):
    o = Obra(det)
    for f in (fundos, frente, cobertura): f(o)
    for lado in (1, -1): flanco(o, lado)
    r = o.m.fecha(); ar = np.linalg.norm(np.cross(r['v'][r['t'][:, 1]] - r['v'][r['t'][:, 0]], r['v'][r['t'][:, 2]] - r['v'][r['t'][:, 0]]), axis=1); r['t'] = r['t'][ar > 1e-6]
    r['g'] = grupos(r); return r

def sombra():
    """volume simples que só faz a sombra projetada: corpo, cornija, alas, caixa do palco, cúpula, balcões e remates. Fica 25 cm para dentro
    da parede de verdade, para não manchar a própria fachada"""
    o = Obra(0); m = o.m; f = lambda P, y0, y1, d=-.25: [(cap(m, Face(a, np.subtract(b, a) / math.dist(a, b)), box(0, y0, math.dist(a, b), y1), 0, PAR, PEDRA)) for L in [list(orient(Polygon(P).buffer(d, join_style=2), 1).exterior.coords)] for a, b in zip(L, L[1:])] + [piso(m, Polygon(P).buffer(d, join_style=2), y1, PAR, PEDRA)]
    f(PLANTA, CHAO, PB - .1); cornija(m, PLANTA, [(-.3, .3), (.9, .5), (.95, 1.15), (-.3, 1.2)], CO0, PAR, PEDRA, fechado=True); [f(A, CHAO, 10.1) for A in ALAS]; a, b, c, d = PALCO; f([(a, b), (c, b), (c, d), (a, d)], 22, 30.7); cu = (a + c) / 2
    for s in (-1, 1): p = [(cu + s * 16.6, b, 30.6), (cu + s * 16.6, d, 30.6), (cu, d, 38.3), (cu, b, 38.3)]; p = p if s > 0 else p[::-1]; m.junta(p, np.tile((0, 0, 1.), (4, 1)), [(0, 1, 2), (0, 2, 3)], ZIN, METAL, [(0, 0)] * 4)
    for v, k in ((b, 1), (d, -1)): F = Face((a if k > 0 else c, v), (k, 0)); cap(m, F, Polygon([(0, 30), (c - a, 30), ((c - a) / 2, 38)]), 0, PAR, PEDRA)
    torno(m, CUPULA, 22, [(15.4, 0), (15.4, 6), (16.3, 6.4), (16.3, 7), (14.6, 8.9), (12.6, 11.9), (8, 13.6), (0, 14.5)], 14, PAR, PEDRA); E, W, R = Face((20.85, 0), (0, 1)), Face((-21.3, 0), (0, -1)), Face((0, 86.8), (-1, 0))
    for F, k in ((E, 1), (W, -1)):
        for v, w, z in ((83.2, 5.5, .8), (53, 11.7, .9), (18.15, 11.2, .9)): caixa(m, F, k * v - w / 2, k * v + w / 2, 10.15, 11.5, z - .3, z + 1.0, PAR, PEDRA, 'fetb')
    for s in (-16.55, 17.45): caixa(m, R, s - 2.7, s + 2.7, 10.2, 11.5, .9, 2.3, PAR, PEDRA, 'fetb')
    F = Face((0, .3), (1, 0)); caixa(m, F, -7.4, 8, 9.2, 10.7, -2, 1.2, PAR, PEDRA, 'fetb')
    for c in (-12.05, 12.3): caixa(m, F, c - 3.6, c + 3.6, CO1, CO1 + 1.8, -1.6, .4, PAR, PEDRA, 'fetr'); caixa(m, F, c - 1.5, c + 1.5, CO1, CO1 + 4, -1.6, .5, PAR, PEDRA, 'fetr'); m.cola(grupo_torre(0, 1), em=(c, .75, CO1 + 4)); [caixa(m, F, c + s - .6, c + s + .6, CHAO, 20.7, 0, 1.2, PAR, PEDRA, 'fe') for s in (-3.5, 3.5)]
    r = m.fecha(); r['g'] = np.full(len(r['t']), T_); return r

# R fundos, E lado da praça, T coroamento, F frente, W lado da rua: o jogo desenha só o que dá para ver
R_, E_, T_, F_, W_ = range(5)
def grupos(r):
    c = r['v'][r['t']].mean(1); L = np.array(PLANTA); d = np.full((len(c), 4), 1e9)
    lado = lambda a, b: F_ if (max(a[1], b[1]) < 3.5) else R_ if min(a[1], b[1]) > 86.5 else E_ if a[0] > 0 else W_
    for a, b in zip(L, np.roll(L, -1, 0)):
        e = b - a; t = np.clip(((c[:, :2] - a) @ e) / (e @ e), 0, 1); q = np.hypot(*(c[:, :2] - a - t[:, None] * e).T); k = lado(a, b); j = (R_, E_, F_, W_).index(k); d[:, j] = np.minimum(d[:, j], q)
    g = np.array([R_, E_, F_, W_])[d.argmin(1)]; g[(c[:, 1] < 4.9) & (np.abs(c[:, 0]) > 21.6)] = F_; g[(c[:, 1] < 3.3)] = F_
    n = np.cross(r['v'][r['t'][:, 1]] - r['v'][r['t'][:, 0]], r['v'][r['t'][:, 2]] - r['v'][r['t'][:, 0]]); g[(c[:, 2] > 21.2) & ((d.min(1) > 1.6) | (c[:, 2] > 23.9)) & ~((g == F_) & (c[:, 1] < 3.3))] = T_
    return g


def empacota(niveis):
    """junta os níveis num arquivo só: vértices de 20 bytes (0,5 cm) e uma lista de triângulos em que tudo que se vê junto fica junto.
    Eixos do jogo: x = u, y = altura, z = -v. Ordem de cada nível: fundos, praça, coroamento, frente, rua, coroamento, fundos"""
    pos, nor, uv, cor, cam, idx, faixas_, n0 = [], [], [], [], [], [], {}, 0
    for det, r in niveis:
        ao = np.clip(.26 + .86 * r['s'], 0, 1)[:, None]; P = np.round(r['v'][:, [0, 2, 1]] * (200, 200, -200)).astype(np.int16); N = np.round(r['n'][:, [0, 2, 1]] * (127, 127, -127)).astype(np.int8)
        U = np.clip(np.round(r['uv'] * 100), -32000, 32000).astype(np.int16); C = np.round(np.clip(r['c'] * ao, 0, 1) * 255).astype(np.uint8); K = r['cam'].astype(np.uint8)
        L = np.c_[P, U, N, C, K].astype(np.int32); _, um, inv = np.unique(L, axis=0, return_index=True, return_inverse=True); inv = inv.reshape(-1); T = inv[r['t']]
        P2 = P[um].astype(np.int64); q = P2[T]; vale = (np.linalg.norm(np.cross(q[:, 1] - q[:, 0], q[:, 2] - q[:, 0]).astype(float), axis=1) > 0); T, g = T[vale], r['g'][vale]
        seq = [(g == k) for k in ((R_, E_, T_, F_, W_, T_, R_) if det > 0 else ())] or [np.ones(len(g), bool)]; faixas_[det] = []
        lista = [T[k] for k in seq]; ini = sum(map(len, idx)); 
        for l in lista: faixas_[det].append([ini * 3, len(l) * 3]); idx.append(l); ini += len(l)
        # vértices na ordem em que aparecem
        ordem = np.concatenate([l.reshape(-1) for l in lista]); u, prim = np.unique(ordem, return_index=True); novo = np.full(len(um), -1); v = u[np.argsort(prim)]; novo[v] = np.arange(len(v)) + n0
        for i in range(len(idx) - len(lista), len(idx)): idx[i] = novo[idx[i]]
        s = um[v]; pos.append(P[s]); nor.append(N[s]); uv.append(U[s]); cor.append(C[s]); cam.append(K[s]); n0 += len(v)
    return dict(n=n0, pos=np.vstack(pos), nor=np.vstack(nor), uv=np.vstack(uv), cor=np.vstack(cor), cam=np.concatenate(cam), idx=np.vstack(idx).astype(np.uint32), faixas=faixas_)


if __name__ == '__main__':
    import base64, json, time
    saida, niveis = {}, []
    for det in (2, 1, 0, -1):
        t0 = time.time(); r = fazer(det) if det >= 0 else sombra(); r['s'] = contato(r, raios=48 if det == 2 else 24, chao=-1.6); niveis.append((det, r)); print(f"nível {det if det >= 0 else 'sombra'}: {len(r['t'])} triângulos, por lado (fundos, praça, coroamento, frente, rua) {[int((r['g'] == k).sum()) for k in range(5)]}, {time.time() - t0:.1f} s")
        for k, a in r.items(): saida[f'{k}{det}'] = a
    if len(sys.argv) > 2: np.savez_compressed(sys.argv[2], **saida)
    p = empacota(niveis); b = lambda a: base64.b64encode(a.tobytes()).decode(); P4 = np.zeros((p['n'], 4), np.int16); P4[:, :3] = p['pos']; N4 = np.zeros((p['n'], 4), np.int8); N4[:, :3] = p['nor']; C4 = np.full((p['n'], 4), 255, np.uint8); C4[:, :3] = p['cor']; K4 = np.zeros((p['n'], 4), np.uint8); K4[:, 0] = p['cam']
    json.dump(dict(n=p['n'], pos=b(P4), nor=b(N4), uv=b(p['uv']), cor=b(C4), cam=b(K4), idx=b(p['idx']), faixas={str(k): v for k, v in p['faixas'].items()}), open(sys.argv[1], 'w')); print('vértices', p['n'], 'índices', p['idx'].size)
