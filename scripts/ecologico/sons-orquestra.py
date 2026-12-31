#!/usr/bin/env python3
"""Corta as notas da orquestra do parque a partir da VSCO 2 Community Edition (Versilian Studios, CC0 1.0 = domínio público).
Uso: python3 sons-orquestra.py <pasta do repositório VSCO-2-CE> <pasta de saída>. Precisa de numpy e ffmpeg.
Sai um arquivo com os violinos (estéreo), um com o resto (mono) e o índice com começo, duração e altura exata de cada nota."""
import json, re, subprocess, sys
import numpy as np
SR, ORIG, SAI = 44100, sys.argv[1], sys.argv[2]
NOTAS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
V, C, W, T = 'Strings/Violin Section', 'Strings/Cello Section/susvib', 'Woodwinds/Clarinet/susLong', 'Brass/Trumpet/susvib'
vio = ['G2', 'B2', 'D3', 'F#3', 'A3', 'C4', 'E4', 'G4', 'B4', 'D5']  # na coleção o dó central é C3
PEDE = {'violinos': [('v', n, f'{V}/susVib/VlnEns_susVib_{n}_v2.wav', 2.7) for n in vio] + [('a', n, f'{V}/Spic/VlnEns_Spic_{n}_v2_rr{r}.wav', 0.6) for n in vio for r in (1, 2)],
        'resto': [('c', n, f'{C}/susvib_{n}_v3_1.wav', 2.5) for n in ['E1', 'G1', 'B1', 'D2', 'F2', 'A2', 'C3', 'E3', 'G3']] + [('l', n, f'{W}/DCClar_susLong_{n}_v2_rr1_sum.wav', 2) for n in ['D2', 'F2', 'A#2', 'D3', 'F3', 'A#3', 'D4', 'A#4']]
        + [('t', n, f'{T}/Sum_SHTrumpet_susvib_{n}_v1_rr1.wav', 2) for n in ['C3', 'F3', 'A#3', 'D4', 'A4']] + [('p', n, f'Percussion/Timpani/Timpani{k}_Hit_v3_rr1_Sum.wav', 1.8) for k, n in ((1, '1'), (3, '3'), (5, '5'))]}


def le(f):
    b = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f'{ORIG}/{f}', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(b, '<f4').reshape(-1, 2).astype(float)


def altura(m, f0, larg=70):  # quantos centésimos de semitom a gravação está fora de f0: centro de energia dos 4 primeiros harmônicos
    n = 1 << 19; F = np.abs(np.fft.rfft(m * np.hanning(len(m)), n)) ** 2; c = np.linspace(-larg, larg, 281); soma = peso = 0
    for h in range(1, 5):
        v = np.array([F[round(f0 * h * 2 ** (x / 1200) * n / SR)] for x in c]); w = np.sqrt(v.sum()); soma += w * (c * v).sum() / (v.sum() + 1e-12); peso += w
    return soma / peso


indice = {}
for nome, L in PEDE.items():
    partes, t = [], 0.0
    for tipo, n, f, dur in L:
        a = le(f); m = a.mean(1); e = np.sqrt(np.convolve(m ** 2, np.ones(441) / 441, 'same')); pk = np.percentile(e, 95)
        if tipo == 'v': ini = int(np.argmax(e > pk * 0.75)) + SR // 5  # sustentado: começa já com o som cheio; o ataque vem da nota curta
        else: ini = max(0, int(np.argmax(e > pk * 0.12)) - 300)
        x = a[ini:ini + int(dur * SR)].copy(); mm = x.mean(1)
        if tipo == 'p':
            F = np.abs(np.fft.rfft(mm[:SR] * np.hanning(min(len(mm), SR)), 1 << 18)); fr = np.arange(len(F)) * SR / (1 << 18); ok = (fr > 60) & (fr < 260); f0 = float(fr[ok][np.argmax(F[ok])])
        else:
            k = re.match(r'([A-G]#?)(\d)', n); f0 = 440 * 2 ** ((NOTAS.index(k[1]) - 9) / 12 + int(k[2]) + 1 - 4); f0 *= 2 ** (altura(mm[:int(1.6 * SR)], f0) / 1200)
        forca = np.sqrt((mm[:int(min(1.5, dur) * SR)] ** 2).mean()) if tipo != 'a' else np.sort(np.sqrt(np.convolve(mm ** 2, np.ones(2205) / 2205, 'same')))[-2205]
        x *= 0.11 / forca
        if tipo == 'v':  # tira o sobe e desce lento de volume da gravação
            g = np.sqrt(np.convolve(x.mean(1) ** 2, np.ones(SR // 2) / (SR // 2), 'same')); g[:SR // 4] = g[SR // 4]; g[-SR // 4:] = g[-SR // 4]; x *= np.clip(0.11 / g, 0.6, 1.7)[:, None]
        r = np.minimum(1, np.minimum(np.arange(len(x)) / 90, (len(x) - np.arange(len(x))) / 1800)); x *= r[:, None]; x = np.tanh(x * 1.1) / 1.1
        partes += [x, np.zeros((int(0.08 * SR), 2))]; indice.setdefault(tipo, []).append([nome[0], round(t, 4), round(len(x) / SR, 3), round(f0, 2)]); t += len(x) / SR + int(0.08 * SR) / SR
    y = np.concatenate(partes).astype('<f4')
    if nome == 'resto': y = y.mean(1).astype('<f4')
    ch = 1 if nome == 'resto' else 2
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', str(ch), '-i', '-', '-c:a', 'libmp3lame', '-b:a', '64k' if ch == 1 else '112k', '-map_metadata', '-1', f'{SAI}/orquestra-{nome}.mp3'], input=y.tobytes(), check=True)
    print(nome, round(t, 1), 's')
json.dump(indice, open(f'{SAI}/orquestra-notas.json', 'w'), separators=(',', ':')); print(json.dumps(indice)[:900])
