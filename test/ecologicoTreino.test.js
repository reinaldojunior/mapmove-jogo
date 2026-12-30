import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { TREINO, SEM_SALTO, corpoNaTextura } from '../ecologico/treino.js'; import { PASSEIOS } from '../ecologico/passeio.js';
const le = (f) => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'), j = JSON.parse(le('public/modelos/torcida/gente.json')), buf = fs.readFileSync(new URL('../public/modelos/torcida/gente.bin', import.meta.url)), ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length);
test('roupa de treino: ninguém do parque fica de roupa social', () => {
  const ja = new Set(['m026', 'cm012']); for (const p of j.pessoas) assert.ok(TREINO[p.id] || SEM_SALTO[p.id] || ja.has(p.id), `${p.id} sem roupa de treino`); for (const [de, para] of Object.entries(SEM_SALTO)) assert.ok(!SEM_SALTO[para] && TREINO[para], de);
  for (const [, , id] of PASSEIOS) assert.ok(!SEM_SALTO[id], id); for (const f of ['ecologico/eletricas.js', 'ecologico/futebol.js']) for (const id of Object.keys(SEM_SALTO)) assert.ok(!le(f).includes(`'${id}'`), f);
});
test('roupa de treino: a pintura acha a perna de cada modelo, da cintura até a barra', () => {
  for (const id of Object.keys(TREINO)) { const p = j.pessoas.find((q) => q.id === id), l = p.lod[0], v = new Int16Array(ab, l.v, l.nv * 4), u = new Uint16Array(ab, l.u, l.nv * 2), pos = new Float32Array(l.nv * 3); for (let i = 0; i < l.nv; i++) for (let k = 0; k < 3; k++) pos[i * 3 + k] = v[i * 4 + k] / 32767 * 2; const { P, O } = corpoNaTextura(pos, Float32Array.from(u, (k) => k / 65535), new Uint8Array(ab, l.j, l.nv * 4), new Uint16Array(ab, l.t, l.nt * 3)); let n = 0, alto = 0, baixo = 9; for (let i = 0; i < O.length; i++) if ([16, 17, 20, 21].includes(O[i])) { n++; alto = Math.max(alto, P[i * 3 + 1]); baixo = Math.min(baixo, P[i * 3 + 1]); } assert.ok(n > 9000, `${id}: ${n} pontos`); assert.ok(alto > 0.6 && baixo < 0.3, `${id}: ${baixo.toFixed(2)} a ${alto.toFixed(2)}`); }
});
