# Ouvido do robô dos sons (robo.mjs): lê cada som e acusa o que foge do normal. Só mede; quem decide é quem escuta.
#  lata      som que devia ser seco (madeira, borracha, chão) e fica tinindo com nota fina: quanto sobra de nota acima de 900 Hz depois da batida
#  estouro   amostras coladas no teto          estalo   pulo brusco no começo, no fim ou na emenda do laço
#  atraso    silêncio antes da batida          mudo     quase nada para ouvir
#  nota fixa água ou vento com um assobio parado no meio     parado   água ou vento que não varia, igual a televisão fora do ar
#  curto     laço de ambiente curto demais, que se repete na cara de quem ouve
import json, subprocess, sys
import numpy as np
from scipy.ndimage import median_filter
from scipy.signal import stft
SR = 32000
def le(f):
    b = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(b, np.float32).astype(float)
db = lambda v: 10 * np.log10(np.maximum(v, 1e-12))
def batidas(d):
    n = 160; e = np.sqrt(np.convolve(d ** 2, np.ones(n) / n, 'same')); h = e[::n]; B = []; teto = h.max()
    for i in range(1, len(h)):
        antes = h[max(0, i - 12):i].max() if i else 0
        if h[i] > teto * 0.12 and h[i] > antes * 1.9 + 1e-4 and (not B or i - B[-1] > 12): B.append(i)
    return [max(0, (i - 1) * n) for i in B] or [int(np.argmax(np.abs(d)))]
def tinido(d, metal=()):  # dB da nota fina que sobra 30 a 130 ms depois da batida, comparada com a batida inteira (0 a 30 ms)
    pior = -99.0
    for b in batidas(d):
        if any(a <= b / SR <= z for a, z in metal): continue
        x, r = d[b:b + int(0.03 * SR)], d[b + int(0.03 * SR):b + int(0.13 * SR)]
        if len(r) < 1600: continue
        P = np.abs(np.fft.rfft(r * np.hanning(len(r)), 8192)) ** 2; f = np.fft.rfftfreq(8192, 1 / SR); k = (f > 900) & (f < 9000); Q = P[k]; fundo = median_filter(Q, 161, mode='nearest') + Q.max() * 1e-7; nota = np.where(Q > fundo * 14, Q, 0).sum()  # só ponta fina conta: chiado, mesmo colorido, não passa de 14 vezes o vizinho
        ref = (np.abs(np.fft.rfft(x * np.hanning(len(x)), 8192)) ** 2).sum(); pior = max(pior, float(db(nota / (ref + 1e-12))))
    return pior
def mede(q):
    d = le(q['arquivo']); A = []; n = len(d); pico = float(np.abs(d).max()) if n else 0
    if n < 200 or pico < 0.004: return dict(q, avisos=['mudo'], pico=pico, seg=n / SR, rms=-99)
    v = np.abs(d); teto = v >= pico * 0.999; seq = np.max(np.diff(np.flatnonzero(np.diff(np.r_[0, teto.view(np.int8), 0])))[::2], initial=0)
    if pico > 0.985 and seq >= 6: A.append('estouro')
    dif = np.abs(np.diff(d)); tipico = np.percentile(dif, 99.5) + 1e-6
    if q.get('laco') and not q.get('gravacao') and not q.get('jogo'):
        if abs(d[0] - d[-1]) > max(dif.max(), 0.02): A.append('estalo na emenda')
    elif not q.get('jogo') and not q.get('gravacao'):
        if v[-1] > 0.02: A.append('estalo no fim')
    e = np.sqrt(np.convolve(d ** 2, np.ones(320) / 320, 'same'))
    ini = float(np.argmax(e > e.max() * 0.06) / SR)
    if not q.get('laco') and not q.get('jogo') and q['tipo'] in ('seco', 'metal') and ini > 0.12: A.append(f'atraso de {ini:.2f} s')
    r = dict(q, pico=pico, seg=n / SR, rms=float(db(np.mean(d ** 2))))
    if q['tipo'] == 'seco':
        if q.get('laco'):
            P = np.median(np.abs(stft(d, SR, nperseg=2048)[2]) ** 2, axis=1); f = np.linspace(0, SR / 2, len(P)); k = (f > 900) & (f < 9000); L = db(P); liso = np.array([np.median(L[max(0, i - 24):i + 25]) for i in range(len(L))]); r['tinido'] = float((L - liso)[k].max()); ruim = r['tinido'] > 11
        else: r['tinido'] = tinido(d, q.get('metal', ())); ruim = r['tinido'] > (-20 if q.get('jogo') else -24)
        if ruim: A.append('lata')
    if q['tipo'] in ('agua', 'vento') and n > SR:
        Z = np.abs(stft(d, SR, nperseg=2048)[2]) ** 2; P = np.median(Z, axis=1); L = db(P); liso = np.array([np.median(L[max(0, i - 24):i + 25]) for i in range(len(L))]); f = np.linspace(0, SR / 2, len(P)); k = (f > 200) & (f < 9000); r['nota'] = float((L - liso)[k].max())
        if r['nota'] > 12: A.append('nota fixa')
        faixas = [db(Z[(f >= a) & (f < b)].sum(axis=0)) for a, b in ((200, 700), (700, 2000), (2000, 6000))]; vivo = float(np.mean([np.std(b[2:-2]) for b in faixas])); r['varia'] = vivo
        if vivo < 1.1: A.append('parado')
    if q.get('laco') and q['tipo'] in ('agua', 'vento') and n / SR < 4 and not q.get('jogo'): A.append('curto')
    return dict(r, avisos=A)
if __name__ == '__main__':
    R = [mede(q) for q in json.load(open(sys.argv[1]))]; json.dump([{k: v for k, v in r.items() if k != 'arquivo'} for r in R], open(sys.argv[1].replace('lista', 'resultado'), 'w'), ensure_ascii=False, indent=1)
    for r in sorted(R, key=lambda r: (not r['avisos'], r['nome'])): print(f"{'! ' if r['avisos'] else '  '}{r['nome']:38} {r['tipo']:7} {r['seg']:6.1f} s  pico {r['pico']:.2f}  nível {r['rms']:6.1f} dB" + (f"  tinido {r['tinido']:6.1f}" if 'tinido' in r else '') + (f"  nota {r['nota']:5.1f} varia {r['varia']:4.1f}" if 'nota' in r else '') + ('   <<< ' + ', '.join(r['avisos']) if r['avisos'] else ''))
    print(f"\n{len(R)} sons ouvidos, {sum(bool(r['avisos']) for r in R)} suspeitos.")
