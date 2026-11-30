# apaga logos/relógio da textura de cor de um GLB com esqueleto (posições de repouso em metros, pés em y=0, frente +z)
# regiões: (nome, xmin, xmax (|x| se simetrico), ymin, ymax, lado z ('frente','costas',None), simetrico, criterio)
import sys, json, struct, io
import numpy as np
from PIL import Image
ent, sai = sys.argv[1], sys.argv[2]
REG = json.loads(open(sys.argv[3]).read())
d = open(ent, 'rb').read(); L = struct.unpack('<I', d[12:16])[0]; j = json.loads(d[20:20 + L]); b0 = 20 + L
BL = struct.unpack('<I', d[b0:b0 + 4])[0]; binc = bytearray(d[b0 + 8:b0 + 8 + BL])
def bv(i):
  v = j['bufferViews'][i]; o = v.get('byteOffset', 0); return bytes(binc[o:o + v['byteLength']])
TIPOS = {5126: np.float32, 5123: np.uint16, 5125: np.uint32, 5121: np.uint8}
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
def acc(i):
  a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0)
  n = a['count'] * NC[a['type']]; arr = np.frombuffer(bytes(binc[o:o + n * np.dtype(TIPOS[a['componentType']]).itemsize]), TIPOS[a['componentType']])
  return arr.reshape(a['count'], NC[a['type']]) if NC[a['type']] > 1 else arr
prim = j['meshes'][0]['primitives'][0]
P = acc(prim['attributes']['POSITION']).astype(np.float64); UV = acc(prim['attributes']['TEXCOORD_0']).astype(np.float64)
F = acc(prim['indices']).reshape(-1, 3)
mat = j['materials'][prim.get('material', 0)]; ti = mat['pbrMetallicRoughness']['baseColorTexture']['index']; ii = j['textures'][ti]['source']
img = np.asarray(Image.open(io.BytesIO(bv(j['images'][ii]['bufferView']))).convert('RGB'), np.float32) / 255; H, W = img.shape[:2]
print('triângulos', len(F), 'textura', W, H, 'y', P[:, 1].min().round(3), P[:, 1].max().round(3))
def criterio(nome, px):
  r, g, b = px[..., 0], px[..., 1], px[..., 2]; mn = px.min(-1); mx = px.max(-1)
  if nome == 'claro': return (mn > 0.55) & (mx - mn < 0.3)
  if nome == 'amarelo': return (r > 0.45) & (g > 0.5) & (b < 0.45) & (g - b > 0.2)
  if nome == 'escuro': return mx < 0.33
  raise ValueError(nome)
total = 0
for reg in REG:
  nome, x0, x1, y0, y1, lado, sim, crit = reg
  C = P[F].mean(1); cx = np.abs(C[:, 0]) if sim else C[:, 0]
  sel = (cx >= x0) & (cx <= x1) & (C[:, 1] >= y0) & (C[:, 1] <= y1)
  if lado == 'frente': sel &= C[:, 2] > 0
  if lado == 'costas': sel &= C[:, 2] < 0
  area = np.zeros((H, W), bool)
  for f in np.nonzero(sel)[0]:
    t = UV[F[f]] * [W, H]
    xa, ya = np.floor(t.min(0)).astype(int); xb, yb = np.ceil(t.max(0)).astype(int)
    xa, ya = max(xa, 0), max(ya, 0); xb, yb = min(xb, W - 1), min(yb, H - 1)
    if xb < xa or yb < ya: continue
    xs, ys = np.meshgrid(np.arange(xa, xb + 1) + 0.5, np.arange(ya, yb + 1) + 0.5)
    a, b, c = t; den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
    if abs(den) < 1e-12: continue
    l0 = ((b[1] - c[1]) * (xs - c[0]) + (c[0] - b[0]) * (ys - c[1])) / den; l1 = ((c[1] - a[1]) * (xs - c[0]) + (a[0] - c[0]) * (ys - c[1])) / den
    dentro = (l0 >= -0.05) & (l1 >= -0.05) & (1 - l0 - l1 >= -0.05)
    area[ys[dentro].astype(int), xs[dentro].astype(int)] = True
  if crit == 'cinza':
    # logo branco/cinza e a borda suavizada dele: pouca saturação e mais claro que o tecido (pele e tecido colorido não entram)
    lum = img.mean(-1); sat = img.max(-1) - img.min(-1); med = np.median(lum[area])
    marca = area & (sat < 0.16) & (lum > med + 0.07)
  elif crit == 'claro_azulado':
    # texto claro sobre tecido azul: mais claro que o tecido e azulado (a pele, alaranjada, fica de fora)
    lum = img.mean(-1); med = np.median(lum[area])
    marca = area & (lum > med + 0.1) & (img[..., 2] >= img[..., 0])
  elif crit in ('mais_claro', 'mais_escuro'):
    # em relação à cor dominante da região (pega também a borda suavizada do logo)
    lum = img.mean(-1); med = np.median(lum[area])
    marca = area & ((lum > med + 0.1) if crit == 'mais_claro' else (lum < med - 0.12))
  else:
    marca = area & criterio(crit, img)
  # alarga 2 px (dentro da região) para não sobrar contorno
  for _ in range(2):
    m2 = marca.copy(); m2[1:] |= marca[:-1]; m2[:-1] |= marca[1:]; m2[:, 1:] |= marca[:, :-1]; m2[:, :-1] |= marca[:, 1:]
    marca = m2 & area
  fundo = area & ~marca
  if not fundo.any(): print(nome, 'sem fundo'); continue
  cor_fundo = np.median(img[fundo], 0)
  # cada texel marcado recebe a mediana dos texels de fundo da mesma região num raio de 8 px (ou a da região)
  ys, xs = np.nonzero(marca); fy, fx = np.nonzero(fundo)
  for y, x in zip(ys, xs):
    m = (np.abs(fy - y) <= 8) & (np.abs(fx - x) <= 8)
    img[y, x] = np.median(img[fy[m], fx[m]], 0) if m.sum() >= 3 else cor_fundo
  # e uma borda de 1 px em volta (anti-aliasing do logo)
  print(f'{nome}: {area.sum()} texels na região, {marca.sum()} apagados, cor {np.round(cor_fundo * 255).astype(int)}')
  total += marca.sum()
out = io.BytesIO(); Image.fromarray((img * 255).clip(0, 255).astype(np.uint8)).save(out, 'JPEG', quality=90); novo_img = out.getvalue()
# regrava o GLB com a imagem nova no fim do buffer
vi = j['images'][ii]['bufferView']
while len(binc) % 4: binc.append(0)
j['bufferViews'][vi] = {'buffer': 0, 'byteOffset': len(binc), 'byteLength': len(novo_img)}; binc += novo_img
while len(binc) % 4: binc.append(0)
j['buffers'][0]['byteLength'] = len(binc)
js = json.dumps(j, separators=(',', ':')).encode()
while len(js) % 4: js += b' '
open(sai, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(binc)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(binc), 0x004E4942) + bytes(binc))
print(sai, 'texels apagados', total)
