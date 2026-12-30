// O lado de lá da avenida da margem norte (supermercado até a esquina da ponte)
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
globalThis.document ??= { createElement: () => ({ width: 0, height: 0, getContext: () => new Proxy({}, { get: () => () => {}, set: () => true }) }) };
await import('../ecologico/entorno.js');
const N = await import('../ecologico/avenida-norte-lugares.js'), { guiaNorte, guiaSul, zCiclo } = await import('../ecologico/norte.js'), { criarAvenidaNorte } = await import('../ecologico/avenida-norte.js'), { soloLonge } = await import('../ecologico/relevo.js');

test('avenida: largura de três faixas em toda a extensão e nunca em cima da ciclovia', () => {
  for (let x = 112; x < 478; x += 4) { const w = guiaSul(x) - guiaNorte(x); assert.ok(w > 9.4 && w < 12.6, `largura ${w.toFixed(1)} em ${x}`); assert.ok(zCiclo(x) - guiaSul(x) > 2.6, 'canteiro em ' + x); }
});
test('árvores, postes e ciprestes ficam do lado de lá da guia e fora das ruas', () => {
  for (const [x, z, , , , , e] of N.ARVORES_NORTE) { assert.ok(x > 480 ? z < -200 : z <= guiaNorte(x) - 1, 'árvore na avenida: ' + [x, z]); assert.ok(N.longeDaRuaN(x, z) > 0.2, 'árvore na rua: ' + [x, z, e]); }
  for (const x of N.POSTES_LUZ) { assert.ok(N.zPoste(x) < guiaNorte(x)); assert.ok(N.longeDaRuaN(x, N.zPoste(x)) > 0, 'poste na rua: ' + x); }
});
test('torres dentro dos muros, sem encostar uma na outra nem na rua', () => {
  const T = [...N.TORRES_AMARELAS, N.TORRE_BRANCA]; for (const [x, z, w, d] of T) { assert.ok(z + d / 2 < guiaNorte(x) - 4, 'torre na calçada: ' + x); for (const s of [-1, 1]) assert.ok(N.longeDaRuaN(x + s * w / 2, z) > 0, 'torre na rua: ' + x); }
  for (let i = 0; i < T.length; i++) for (let k = i + 1; k < T.length; k++) assert.ok(Math.abs(T[i][0] - T[k][0]) > (T[i][2] + T[k][2]) / 2);
});
test('tudo no chão do satélite, sem número quebrado; nada invade a pista na altura de quem passa', () => {
  const g = criarAvenidaNorte({}, 2); let n = 0; g.traverse((o) => { if (!o.isMesh) return; const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); assert.ok(Number.isFinite(x + y + z), o.name); n++; const h = soloLonge(x, z); assert.ok(y > h - 7 /* fundo de prédio entra na ladeira */, `enterrado: ${o.name} ${[x, y - h, z].map((v) => v.toFixed(1))}`); if (x > 112 && x < 470 && z > guiaNorte(x) + 0.4 && z < guiaSul(x) - 0.4) assert.ok(y - h < 0.3 || y - h > 4.4, `na pista: ${o.name} ${[x, y - h, z].map((v) => v.toFixed(1))}`); } });
  assert.ok(n > 20000 && n < 420000, 'vértices: ' + n); assert.ok(g.userData.pontos.length > 3000);
});
test('sem nome de loja, de rua ou de pessoa no desenho', () => {
  for (const f of ['avenida-norte.js', 'avenida-norte-lugares.js']) assert.ok(!/fillText|strokeText/.test(readFileSync(new URL('../ecologico/' + f, import.meta.url), 'utf8')), f);
});
