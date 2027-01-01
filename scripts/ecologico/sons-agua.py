#!/usr/bin/env python3
"""Água do parque a partir de duas gravações CC0 que já estão no jogo (chafariz e remada; origem em public/taquaral/sons/LICENCAS.md).
Uso: python3 sons-agua.py <pasta com chafariz.mp3 e bracada.mp3> <pasta de saída>. Precisa de numpy, scipy e ffmpeg.
aguaCorre.mp3: água passando por baixo das ruas. aguaBeira.mp3: água do lago batendo de leve na beira.
As bolhas seguem a física da bolha de ar na água (tom = 3 / raio, que sobe enquanto ela some)."""
import subprocess, sys
import numpy as np
from scipy.signal import butter, sosfiltfilt
SR, DE, PARA = 32000, sys.argv[1], sys.argv[2]
sorte = np.random.default_rng(34)


def le(n):
    b = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f'{DE}/{n}.mp3', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(b, '<f4').astype(float)


def grava(n, d, alvo):
    d = np.tanh(d / np.sqrt((d ** 2).mean()) * alvo * 1.03) / 1.03
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-map_metadata', '-1', '-c:a', 'libmp3lame', '-b:a', '64k', f'{PARA}/{n}.mp3'], input=d.astype('<f4').tobytes(), check=True)


lento = lambda d, k: np.interp(np.arange(0, len(d) - 1, k), np.arange(len(d)), d)  # k < 1: mais devagar e mais grave
faixa = lambda d, a, b: sosfiltfilt(butter(3, [a, b], 'band', fs=SR, output='sos'), d)
nivel = lambda d: d / np.sqrt((d ** 2).mean())


def passeio(n, hz):  # curva sorteada lisa, média 0 e desvio 1
    k = int(n / SR * hz) + 4; return nivel(np.interp(np.linspace(1, k - 2, n), np.arange(k), np.convolve(sorte.normal(size=k), [0.25, 0.5, 0.25], 'same')))


def bolhas(d, quantas, r0, r1, forca):
    for _ in range(quantas):
        r = r0 * (r1 / r0) ** sorte.random() ** 1.3; f, cai = 3 / r, 0.13 / r + 0.0072 * r ** -1.5; em = sorte.integers(0, len(d)); t = np.arange(min(int(SR * 6 / cai), len(d) - em)) / SR
        d[em:em + len(t)] += forca * (r / r1) ** 1.1 * sorte.random() ** 2.5 * np.sin(2 * np.pi * f * (1 + sorte.random() * 0.1 * cai * t) * t) * np.exp(-cai * t) * np.minimum(1, t * 1500)
    return d


fonte, remo = le('chafariz')[SR // 2:-SR // 2], le('bracada')
# correndo: a gravação mais grave, e cada faixa incha e murcha por conta própria (é isso que faz o ouvido ouvir água andando, e não chiado parado)
n = 15 * SR; base = lento(fonte, 0.74)[:n]; corre = np.zeros(n)
for a, b, k, hz, fundo in ((130, 380, 0.34, 2.1, 0.3), (380, 800, 0.78, 4.3, 0.42), (800, 1600, 1.0, 6.1, 0.42), (1600, 3600, 0.8, 7.7, 0.38), (3600, 9000, 0.48, 9.0, 0.4)):
    corre += k * nivel(faixa(base, a, b)) * np.exp(fundo * passeio(n, hz))
grava('aguaCorre', corre + 1.25 * nivel(bolhas(np.zeros(n), 15 * 150, 0.0013, 0.0075, 1)) * np.exp(0.3 * passeio(n, 1.3)), 0.17)
# na beira: marolinhas espaçadas, feitas da remada mais devagar e abafada, com umas bolhas depois de cada uma
n = 19 * SR; beira = 0.1 * nivel(faixa(lento(fonte, 0.7)[:n], 160, 2200)) * np.exp(0.5 * passeio(n, 0.7)); em = 0.3
while em < 17:
    o = lento(remo, 0.5 + sorte.random() * 0.22); o = nivel(faixa(o, 150, 2400 + sorte.random() * 1200)) * np.hanning(len(o)) ** 0.7 * (0.3 + 0.7 * sorte.random()); i = int(em * SR); o = o[:n - i]; beira[i:i + len(o)] += o * 0.9
    k = i + len(o) // 3; b = beira[k:k + SR]; bolhas(b, sorte.integers(3, 9), 0.0028, 0.0085, 0.9); em += 1.3 + sorte.random() * 1.6
grava('aguaBeira', beira, 0.13)
