# recomprime as imagens de um GLB em WebP (EXT_texture_webp): cor q86, relevo q88, brilho q75
import sys, json, struct, io
from PIL import Image
ent, sai = sys.argv[1], sys.argv[2]
d = open(ent, 'rb').read(); L = struct.unpack('<I', d[12:16])[0]; j = json.loads(d[20:20 + L]); b0 = 20 + L
binc = d[b0 + 8:b0 + 8 + struct.unpack('<I', d[b0:b0 + 4])[0]]
papel = {}
m = j['materials'][0]; pb = m.get('pbrMetallicRoughness', {})
fonte = lambda t: j['textures'][t['index']].get('source')
if 'baseColorTexture' in pb: papel[fonte(pb['baseColorTexture'])] = 86
if 'normalTexture' in m: papel[fonte(m['normalTexture'])] = 88
if 'metallicRoughnessTexture' in pb: papel[fonte(pb['metallicRoughnessTexture'])] = 75
imgviews = {im['bufferView']: k for k, im in enumerate(j['images'])}
novo = bytearray(); views = []
for i, v in enumerate(j['bufferViews']):
  raw = binc[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]
  if i in imgviews:
    k = imgviews[i]; im = Image.open(io.BytesIO(raw)).convert('RGB'); o = io.BytesIO(); im.save(o, 'WEBP', quality=papel.get(k, 80), method=6); raw = o.getvalue()
    j['images'][k]['mimeType'] = 'image/webp'
  while len(novo) % 4: novo.append(0)
  v = dict(v); v['byteOffset'] = len(novo); v['byteLength'] = len(raw); novo += raw; views.append(v)
while len(novo) % 4: novo.append(0)
j['bufferViews'] = views; j['buffers'][0]['byteLength'] = len(novo)
for t in j['textures']:
  s = t.pop('source'); t['extensions'] = {'EXT_texture_webp': {'source': s}}
for k in ('extensionsUsed', 'extensionsRequired'): j[k] = sorted(set(j.get(k, [])) | {'EXT_texture_webp'})
js = json.dumps(j, separators=(',', ':')).encode()
while len(js) % 4: js += b' '
open(sai, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(novo)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(novo), 0x004E4942) + bytes(novo))
print(sai, len(d), '->', 28 + len(js) + len(novo), 'bytes')
