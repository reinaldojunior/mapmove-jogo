// os itens que faltavam da ronda de 29/12/2026: palco oco, lixeiras, sombra dos fios, poste da arquibancada, terra do barranco, casca dos guapuruvus
import test from 'node:test'; import assert from 'node:assert/strict'; import * as THREE from 'three';
const ctx = new Proxy({}, { get: (o, k) => (/Gradient/.test(k) ? () => ({ addColorStop() {} }) : k === 'measureText' ? () => ({ width: 100 }) : /ImageData/.test(k) ? (w, h) => ({ data: new Uint8ClampedArray((w || 1) * (h || 1) * 4) }) : () => {}), set: () => true });
globalThis.document ??= { createElement: () => ({ getContext: () => ctx }) };
const { lixeira } = await import('../ecologico/lixeira.js'), { criarPalco, PALCO } = await import('../ecologico/estacionamento.js'), { criarEntorno, ARQUIB_PEQ } = await import('../ecologico/entorno.js'), { guapuruvus, GUAPURUVUS } = await import('../ecologico/ruina.js'), { detalhesArvores } = await import('../ecologico/detalhesArvores.js'), { fitasDosFios, forcaDaSombra } = await import('../ecologico/sombraFios.js'), { linhasDosCabos } = await import('../ecologico/fachadasOeste.js');
const nomes = ['grama', 'asfalto', 'concreto', 'terra', 'terraSolta', 'velho', 'liso', 'parede', 'bloquete'], mats = Object.fromEntries(nomes.map((n) => [n, Object.assign(new THREE.MeshStandardMaterial(), { name: n })]));

test('lixeira: tambor redondo ao lado do pilarete, com a boca na altura da mão', () => {
  const b = new THREE.Box3(); for (const g of lixeira(10, 20, 1.5, 0)) { g.computeBoundingBox(); b.union(g.boundingBox); }
  assert.ok(b.max.y - 1.5 > 0.9 && b.max.y - 1.5 < 1.15, 'altura'); assert.ok(b.min.y < 1.5, 'fincada no chão'); assert.ok(b.max.x - b.min.x < 0.7, 'largura');
});
test('debaixo do palco há andaime em toda a fundura, e nenhum passa do piso', () => {
  const chao = 0.4, g = criarPalco(() => chao), fundo = new Set(); let furou = 0;
  g.traverse((o) => { const p = o.isMesh && o.geometry.attributes.color && o.geometry.attributes.position; if (!p) return; for (let i = 0; i < p.count; i++) { const z = p.getZ(i) - PALCO.z, y = p.getY(i) - chao; if (y > 0.3 && y < 1 && z < -1 && z > -10 && Math.abs(p.getX(i) - PALCO.x) < 13) fundo.add(Math.round(z)); if (y < 0.0 - 0.6) furou++; } });
  assert.ok(fundo.size >= 4, `só ${fundo.size} fileiras`); assert.equal(furou, 0);
});
test('fio da rua não entra no mapa de sombras (serrilha); o resto da rua entra', () => {
  const g = criarEntorno(mats), fios = g.children.find((o) => o.name === 'fios da rua'); assert.ok(fios, 'malha dos fios'); assert.equal(fios.castShadow, false); assert.equal(fios.material, mats.liso); assert.ok(g.children.some((o) => o.material === mats.velho), 'asfalto antigo do estacionamento'); assert.ok(g.children.some((o) => o !== fios && o.castShadow));
});
test('o poste perto da arquibancada pequena não encosta nela', () => { const [x, r] = [-15.5, 0.11]; assert.ok(x - r - ARQUIB_PEQ.x1 > 0.3); });
test('terra batida com a superfície de terra e luz contínua na ladeira', () => {
  const g = detalhesArvores({ nivel: 0, mats }), t = g.children.find((o) => o.name === 'terra batida'); assert.equal(t.material, mats.terraSolta); const n = t.geometry.attributes.normal; for (let i = 0; i < n.count; i++) assert.ok(n.getY(i) > 0.5, 'normal para cima');
});
test('tronco do guapuruvu: pé enterrado, mais largo embaixo e sem falha', () => {
  const { troncos } = guapuruvus(() => 0), g = troncos[0], p = g.attributes.position, [x, z] = GUAPURUVUS[0]; let baixo = 0, alto = 0, min = 9; for (let i = 0; i < p.count; i++) { const y = p.getY(i), d = Math.hypot(p.getX(i) - x, p.getZ(i) - z); assert.ok(Number.isFinite(y + d)); min = Math.min(min, y); if (y < 0.05) baixo = Math.max(baixo, d); if (y > 1.5 && y < 2) alto = Math.max(alto, d); } assert.ok(min < -0.2); assert.ok(baixo > alto * 1.1, `${baixo} ${alto}`);
});
test('a sombra do fio cai no chão, no lugar que o sol manda, fina e sem degrau', () => {
  const sai = {}; criarEntorno(mats, sai); assert.ok(sai.fios.length > 300, `${sai.fios.length} pedaços de fio`); for (const [a, b] of sai.fios) assert.ok(a.concat(b).every(Number.isFinite));
  const sol = new THREE.Vector3(-33, 72, 83).normalize(), g = fitasDosFios([[[0, 10, 0], [8, 10, 0], 0.018]], sol, (x) => (x > 8 ? 0.15 : 0)), p = g.attributes.position, z = -10 * 83 / 72; assert.ok(Math.abs(p.getX(1) - 10 * 33 / 72) < 0.05 && Math.abs(p.getZ(1) - z) < 0.05); // fio de 8 m a 10 m de altura
  for (let i = 0; i < p.count; i += 3) { const l = Math.hypot(p.getX(i) - p.getX(i + 2), p.getZ(i) - p.getZ(i + 2)); assert.ok(l > 0.1 && l < 0.25, `largura ${l}`); assert.ok(p.getY(i) < 0.2 && p.getY(i) > 0); }
});
test('os cabos baixos das lojas também entram na conta da sombra', () => {
  const sai = {}; criarEntorno(mats, sai); const L = linhasDosCabos(() => 0); assert.equal(L.length, 12 * 5 * 6); for (const [a, b, r] of L) { assert.ok(a.concat(b).every(Number.isFinite)); assert.ok(r > 0.01 && r < 0.03); assert.ok(sai.fios.some((f) => Math.abs(f[0][0] - a[0]) < 1e-6 && Math.abs(f[0][2] - a[2]) < 1e-6 && f[2] === r)); }
});
test('fio rente a muro: a sombra sobe pela parede, na altura que o sol manda, e cai no chão onde não há muro', async () => {
  const { fitasNasFaces } = await import('../ecologico/sombraFios.js'), sol = new THREE.Vector3(-33, 72, 83).normalize(), mat = new THREE.MeshBasicMaterial();
  const muro = new THREE.Mesh(new THREE.BoxGeometry(20, 20, 0.2).translate(10, 10, -4.1), mat), chao = new THREE.Mesh(new THREE.PlaneGeometry(200, 200).rotateX(-Math.PI / 2), mat), g = fitasNasFaces([[[4, 10, 0], [36, 10, 0], 0.02]], [muro, chao], sol), p = g.attributes.position; let naParede = 0, noChao = 0;
  for (let i = 1; i < p.count; i += 3) { if (Math.abs(p.getZ(i) + 3.965) < 0.01) { naParede++; assert.ok(Math.abs(p.getY(i) - (10 - 4 * 72 / 83)) < 0.01, 'altura ' + p.getY(i)); } else { noChao++; assert.ok(Math.abs(p.getY(i) - 0.035) < 0.001 && Math.abs(p.getZ(i) + 10 * 83 / 72) < 0.01, 'chão ' + p.getZ(i)); } }
  assert.ok(naParede > 30 && noChao > 30, `${naParede} na parede, ${noChao} no chão`);
  const { criarAvenidaNorte } = await import('../ecologico/avenida-norte.js'), av = criarAvenidaNorte(mats), f = av.children.find((o) => o.userData.eFio); assert.ok(f && !f.castShadow && av.userData.fios.length > 400);
});
test('de noite a Lua também faz a sombra dos fios', async () => {
  const { mistura } = await import('../ecologico/noite.js'), f = (n) => { const m = mistura(n); return forcaDaSombra(m.v(5), m.v(6)); }; assert.ok(Math.abs(f(0) - 1) < 0.001); assert.ok(f(1) > 0.75, `noite ${f(1)}`); for (let n = 0; n <= 1; n += 0.05) assert.ok(f(n) > 0.6 && f(n) <= 1, `${n} ${f(n)}`);
});
