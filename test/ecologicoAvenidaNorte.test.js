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
test('dá para atravessar a avenida e seguir pela calçada de lá sem entrar em muro nem subir degrau alto', async () => {
  const { ARVORES } = await import('../ecologico/entorno.js'), { TOCOS_NORTE } = await import('../ecologico/norte.js'), presos = [...N.TOCOS_AVENIDA, ...TOCOS_NORTE, ...ARVORES.map(([x, z, r]) => [x, z, r > 4 ? 0.65 : 0.4])];
  for (let x = -56; x < 655; x += 1) { const lim = N.limiteNorte(x); assert.ok(x < -36 || x > 478 || lim < guiaNorte(x) - 2.7, 'calçada fechada em ' + x); let passa = 0; for (let z = lim + 0.1; z < lim + 6; z += 0.2) if (presos.every(([a, b, r]) => Math.hypot(a - x, b - z) > r + 0.25)) passa++; assert.ok(passa > 6, 'preso em ' + x); for (let z = lim + 0.1; z < lim + 18; z += 0.3) assert.ok(Math.abs(N.pisoDaAvenida(x, z) + soloLonge(x, z) - N.pisoDaAvenida(x, z + 0.3) - soloLonge(x, z + 0.3)) < 0.35, `degrau em ${x}, ${z.toFixed(1)}`); }
  const g = criarAvenidaNorte({}, 2); g.traverse((o) => { if (!o.isMesh) return; const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); if (x < 108 && x > -36 ? false : x > 112 && x < 476) { const h = p.getY(i) - soloLonge(x, z); if (h > 0.35 && h < 1.9 && z > N.limiteNorte(x) + 0.05 && z < guiaNorte(x)) assert.ok(N.TOCOS_AVENIDA.some(([a, b]) => Math.hypot(a - x, b - z) < 0.6), `no caminho: ${[x, h, z - guiaNorte(x)].map((v) => v.toFixed(2))}`); } } });
});
test('lâmpadas na ponta do braço, a mais de 7 m do chão, e jardim sem touceira no caminho', async () => {
  const { lampadas } = await import('../ecologico/noite.js'), { solo } = await import('../ecologico/relevo.js'), { CAMINHO_JARDIM_N } = await import('../ecologico/alca-lugares.js'), L = lampadas(solo);
  for (const x of N.BARCOS_N) assert.ok(L.filter((l) => Math.abs(l[0] - x) < 1 && l[1] - solo(l[0], l[2]) > 10).length >= 2, 'poste apagado ou baixo: ' + x);
  for (const x of N.POSTES_LUZ) assert.ok(L.some((l) => l[0] === x && l[1] - solo(x, l[2]) > 7), 'luminária: ' + x);
  for (const [x, z] of N.TOUCEIRAS) for (let i = 1; i < CAMINHO_JARDIM_N.length; i++) { const [a, b] = [CAMINHO_JARDIM_N[i - 1], CAMINHO_JARDIM_N[i]], t = Math.max(0, Math.min(1, (x - a[0]) / (b[0] - a[0]))); assert.ok(Math.hypot(x - a[0] - (b[0] - a[0]) * t, z - a[1] - (b[1] - a[1]) * t) > 1.7, 'no caminho: ' + x); }
});
test('supermercado: carros no pátio, fora da calçada e da rampa, sem encostar um no outro; casa de arcos e árvores do oeste fora das ruas', () => {
  const P = N.CARROS_MERCADO; P.forEach(([x, z], i) => { assert.ok(z + 2.25 < N.limiteNorte(x) - 0.9, 'carro na calçada: ' + x); assert.ok(x > N.MERCADO.x0 + 1 && x < N.MERCADO.muro[1] - 1); assert.ok(!(x > N.MERCADO.escada[0] - 1.2 && x < N.MERCADO.escada[1] + 1.2), 'carro na escada: ' + x); assert.ok(x < N.MERCADO.rampa[0] - 1 || x > N.MERCADO.rampa[1] + 1, 'carro na rampa: ' + x); if (i) assert.ok(x - P[i - 1][0] > 2.4, 'carros encostados: ' + x); });
  const { x0, x1, z0, z1 } = N.CASA_ARCOS; for (const x of [x0, x1]) for (const z of [z0, z1]) assert.ok(N.longeDaRuaN(x, z) > 2.4, 'casa na calçada');
});
test('quem senta com o cotovelo no joelho apoia o braço na coxa', async () => {
  const { SENTADOS } = await import('../ecologico/orquestra-poses.js'); for (const g of ['m', 'f']) for (let t = 0; t < 6.3; t += 0.7) { const p = SENTADOS.apoiado(g, t); assert.ok(p.cotovelo.coxa > 0.7 && p.cotovelo.coxa < 0.9 && p.cotovelo.alto < 0.12); }
});
test('o terreno do lado de lá segue o satélite: sobe logo depois da calçada e o pátio do supermercado fica acima da avenida', async () => {
  const { altoLonge, altoNorte } = await import('../ecologico/alturas.js');
  for (let x = 60; x <= 540; x += 10) { const z = N.beiraDoMorro(x) - 15; assert.ok(Math.abs(soloLonge(x, z) - altoLonge(x, z)) < 0.9, `longe do satélite em ${x}: ${soloLonge(x, z).toFixed(1)} e ${altoLonge(x, z).toFixed(1)}`); }
  for (let x = -230; x <= 700; x += 5) { const b = N.beiraDoMorro(x); if (x > -66 && x < 700) assert.ok(Math.abs(soloLonge(x, b + 0.5) - soloLonge(x, b + 2)) < 0.2, 'calçada torta em ' + x); if (x < 661) for (let d = 0; d < 30; d++) assert.ok(Math.abs(soloLonge(x, b - d) - soloLonge(x, b - d - 1)) < (x > 640 ? 1.1 : 0.75) /* dali para o leste é muro de arrimo */, `degrau em ${x}, ${d}`); }
  assert.ok(soloLonge(580, -210) - altoNorte(580) > 1.4 && soloLonge(640, -210) - altoNorte(640) > 0.5); for (const [x, z] of N.CARROS_MERCADO) assert.ok(Math.abs(soloLonge(x, z - 2) - soloLonge(x, z + 2)) < 0.25, 'carro no barranco: ' + x);
});
test('a avenida de lá segue descendo depois do supermercado, como no satélite, e o pátio acompanha', async () => {
  const { altoNorte } = await import('../ecologico/alturas.js'), h = (x) => soloLonge(x, N.guiaLa(x) - 7); assert.ok(h(620) - h(690) > 0.7 && h(690) - h(735) > 0.4, 'avenida plana a leste');
  for (let x = 630; x < 738; x += 2) { assert.ok(h(x) >= h(x + 2) - 0.02 && h(x) - h(x + 2) < 0.08, 'lombada em ' + x); for (const d of [-1, -5, -10, -14]) assert.ok(Math.abs(soloLonge(x, N.guiaLa(x) + d) - h(x)) < 0.05, `asfalto torto em ${x}, ${d}`); }
  const muro = (x) => N.patioMercado(x) - altoNorte(x); assert.ok(muro(585) > 1.3 && muro(585) < 1.9 && muro(695) > 2 && muro(695) < 2.7, 'o pátio é plano e o muro cresce para o leste, como nas fotos'); for (const [x, z] of N.CARROS_MERCADO) assert.ok(Math.abs(soloLonge(x, z) - N.patioMercado(x)) < 0.05, 'carro fora do nível do pátio: ' + x);
});
test('avenida norte: os oito cantos de rua são redondos e a calçada não invade a rua', () => { assert.equal(N.CANTOS_N.length, 8); for (const [i, s, xa, xe, g, r, w] of N.CANTOS_N) { const [P, l] = N.RUAS_N[i]; assert.ok(Math.sign(xe - xa) === -s && r < w && Math.abs(xe - xa) > 2); assert.ok(Math.abs(Math.abs(xe - P[0][0]) - l) < 0.6, `rua ${i}`); if (!g || i === 0) continue; assert.equal(N.pisoDaAvenida(xe + s * 0.15, g(xe) - 0.4), 0.1, 'a ponta virou asfalto'); assert.ok(N.pisoDaAvenida(xa + s * 0.5, g(xa) - 0.6) > 0.2, 'calçada inteira antes da curva'); assert.ok(N.pisoDaAvenida(xe + s * 0.3, g(xe) - r - 0.4) > 0.2, 'e depois dela'); } });
test('avenida a oeste da ponte no lugar do mapa aberto e do satélite, sem rua, muro ou casa em cima dela', () => {
  // meio entre a pista principal e a faixa que vem da ponte, no mapa aberto (OpenStreetMap), levado para as medidas do jogo
  const REAL = [[-140, -98.7], [-155, -95.4], [-170, -90.8], [-200, -81]], meio = (x) => { const P = N.AVENIDA_O; let i = 1; while (P[i][0] > x) i++; const [a, b] = [P[i - 1], P[i]]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); };
  for (const [x, z] of REAL) assert.ok(Math.abs(meio(x) - z) < 2.5, `avenida em ${x}: ${meio(x).toFixed(1)} e ${z}`);
  for (let x = -72; x > -230; x -= 2) { const d = (meio(x - 2) - meio(x)) / 2; assert.ok(Math.abs(d) < 0.62, `cotovelo em ${x}`); assert.ok(Math.abs(N.acerto(x) - N.acerto(x - 2)) < 0.5); }
  const L = N.AVENIDA_O.map(([x, z], i) => [x, z - N.MEIA_O[i]]), guia = (x) => { let i = 1; while (i < L.length - 1 && L[i][0] > x) i++; const [a, b] = [L[i - 1], L[i]]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); };
  for (const x of [N.CASA_ARCOS.x0, N.CASA_ARCOS.x1]) assert.ok(N.CASA_ARCOS.z1 < guia(x) - 2.8, 'casa de arcos em cima da calçada');
});
test('sombra dos fios: com menos triângulos, a fita continua no mesmo lugar, guia e degrau também', async () => {
  const { fitasDosFios, enxugaFitas } = await import('../ecologico/sombraFios.js'), sol = { x: -0.29, y: 0.63, z: 0.72 }, piso = (x) => (x > 12 ? 0.15 : 0) + (x > 20 ? (x - 20) * 0.03 : 0);
  const g = fitasDosFios([[[0, 9, 0], [34, 9, 2], 0.03], [[0, 7, 5], [34, 7, 5], 0.02]], sol, piso), n = enxugaFitas(g), p = n.attributes.position, I = n.index.array; assert.ok(I.length < g.index.count / 3, `${I.length} de ${g.index.count}`);
  const meio = (a, x) => { let m = null; for (let i = 0; i < a.index.count; i += 12) { const q = a.attributes.position, L = [...a.index.array.slice(i, i + 12)], u = Math.min(...L) + 1, v = Math.max(...L) - 1; if (Math.min(q.getX(u), q.getX(v)) <= x && Math.max(q.getX(u), q.getX(v)) >= x) { const t = (x - q.getX(u)) / (q.getX(v) - q.getX(u) || 1); m = [q.getY(u) + (q.getY(v) - q.getY(u)) * t, q.getZ(u) + (q.getZ(v) - q.getZ(u)) * t]; break; } } return m; };
  for (let x = 6; x < 32; x += 0.37) { const a = meio(g, x), b = meio(n, x); assert.ok(a && b && Math.abs(a[0] - b[0]) < 0.012 && Math.abs(a[1] - b[1]) < 0.02, `em ${x}: ${a} e ${b}`); } assert.ok(p.count < g.attributes.position.count / 3);
});
test('ponte: a água sai por vãos abertos, corre por cima da laje, cai no lago, e ninguém entra ali', async () => {
  const THREE = await import('three');
  const { doMuro, avanco, alturaDaLaje, criarBocaDaPonte, MUROS_BOCA, VAOS, PASSO, PILAR, SOLEIRA } = await import('../ecologico/boca-da-ponte.js'), { NIVEL_LAGO } = await import('../ecologico/lago.js'), { NIVEL_OESTE } = await import('../ecologico/lago-oeste-lugares.js'), { MURETA } = await import('../ecologico/norte.js');
  const G = criarBocaDaPonte({ value: 0 }), muro = G.getObjectByName('muro da ponte'), R = new THREE.Raycaster(); G.updateMatrixWorld(true); assert.ok(NIVEL_OESTE > SOLEIRA && SOLEIRA > NIVEL_LAGO);
  const bate = (s, y) => { const [x, z] = doMuro(s, 3), [a, b] = doMuro(s, 0); R.set(new THREE.Vector3(x, y, z), new THREE.Vector3(a - x, 0, b - z).normalize()); return R.intersectObject(muro).length > 0; };
  for (let i = 0; i < VAOS; i++) { assert.ok(!bate(PILAR + (i + 0.45) * PASSO, SOLEIRA + 0.6), `vão ${i} fechado`); assert.ok(bate(PILAR / 2 + i * PASSO, SOLEIRA + 0.6), `sem pilar ${i}`); } assert.ok(bate(5, -1.5));
  const agua = G.getObjectByName('água da ponte').geometry.attributes, p = agua.position, c = agua.corre; for (let i = 0; i < p.count; i++) { const s = c.getX(i), d = c.getY(i); assert.ok(p.getY(i) >= NIVEL_LAGO, 'água abaixo do lago'); if (d < 0 && d > -2) assert.ok(p.getY(i) > alturaDaLaje(s, d) - 0.02, 'água dentro da laje'); } assert.ok(avanco(1) > 5 && avanco(9) < 2);
  assert.ok(Math.hypot(MUROS_BOCA[0][0][0] - MURETA[0][0], MUROS_BOCA[0][0][1] - MURETA[0][1]) < 0.5); MUROS_BOCA.slice(1).forEach(([a], i) => assert.deepEqual(a, MUROS_BOCA[i][1]));
});
test('atrás do supermercado: nenhum prédio, torre, casa ou loja em cima das ruas do mapa', async () => {
  const { PREDIOS } = await import('../ecologico/predios.js'), { TORRES_PERTO } = await import('../ecologico/torres.js'), ruas = N.RUAS_N.slice(-4); assert.equal(ruas.length, 4);
  const perto = (P, x, z) => Math.min(...P.slice(1).map((b, i) => { const a = P[i], u = b[0] - a[0], v = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * u + (z - a[1]) * v) / (u * u + v * v))); return Math.hypot(x - a[0] - u * t, z - a[1] - v * t); }));
  const caixas = [...PREDIOS.map(([x, z, w, d]) => [x, z, w, d, 0]), ...TORRES_PERTO.map(([x, z, w, d]) => [x, z, w, d, 0]), ...N.CASAS_M.map(([x, z, w, d]) => [x, z, w, d, 0])];
  for (const [x, z, w, d] of caixas) if (x > 500 && x < 780 && z < -240 && z > -470) for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) { const px = x + a * w / 2 * 0.95, pz = z + b * d / 2 * 0.95; for (const [P, meia] of ruas) if (pz < -262) assert.ok(perto(P, px, pz) > meia - 0.6, `prédio de ${x},${z} na rua em ${px.toFixed(0)},${pz.toFixed(0)}`); }
});
