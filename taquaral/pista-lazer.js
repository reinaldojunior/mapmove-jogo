// O antigo kartódromo como é hoje: pista de caminhada com a ciclovia pintada na borda de dentro, postes, palmeiras, mudas e a cerca do ParCão.
// Medido na vista de cima e em fotos de 12/2021 e de uma foto sem data (o parque fechado); a corrida de kart fica em kart.js e só aparece quando alguém corre.
import * as THREE from 'three';
import { V, barra, malhaDe, juntar, pinta } from './pecas.js';
import { vestir, CAM, noPoligono } from './mundo.js';
import { alambrado } from './construcao.js';

export const FAIXA = 1.9; // largura da ciclovia, dentro do asfalto
// das ruas do miolo que a corrida não usa, só a diagonal tem ciclovia (1 = à direita do sentido em que foi medida)
export const LADO = { 2: 1 };
// nos cruzamentos o rosa é cheio; no resto são só as duas linhas sobre o asfalto: x, z, alcance
export const CHEIO = [[-896, 226, 17], [-918.5, 262, 17], [-907.6, 272.5, 10], [-914.8, 300, 15], [-930.5, 337, 13], [-844.5, 244, 14], [-830.4, 288, 15]];
export const PALMEIRAS = [[-854.6, 222.4, 3.1], [-858, 211, 3], [-857.5, 204.2, 3.3], [-868.7, 200.9, 2.8], [-866, 195.4, 3], [-859.7, 235.6, 2.7]];
export const POSTES = [[-858.6, 198.6], [-884.7, 241.2], [-877.1, 275.1], [-859.4, 273.8], [-899.6, 255.2], [-918.9, 277.8], [-940, 322.5], [-950.4, 289.4], [-949.3, 362.5]];
const MUDAS = [[[-915.3, 326.9], [-909.1, 331.6], [-900, 334], [-890.5, 331.9], [-884.8, 325.7], [-882.4, 322.4], [-886.7, 335.7], [-892.9, 345.3], [-898.1, 352.4], [-904.8, 352.9], [-911.4, 349.1], [-919, 345.7], [-923.3, 345.3]],
  [[-880.4, 296.8], [-874.7, 289], [-864.7, 286.8], [-856.1, 286.8], [-837.6, 287.5], [-831.9, 292.5], [-831.1, 298.2], [-836.1, 303.9], [-843.3, 304.7], [-850.4, 299.7], [-859, 296.1], [-867.6, 297.5], [-874.7, 304], [-879, 306.8]]];
const SETAS = [289, 392, 520, 60, 160]; // pontos da volta de fora com seta no asfalto; a primeira é a da foto

// projeção numa rua aberta ou fechada: distância com sinal (+ = direita do sentido) e se caiu no meio dela
function projeta(r, x, z) { let m = 1e9, lado = 0, dentro = false; const p = r.p, n = p.length - (r.fechada ? 0 : 1); for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % p.length], ex = b[0] - a[0], ez = b[1] - a[1], q = ex * ex + ez * ez; if (!q) continue; const t = ((x - a[0]) * ex + (z - a[1]) * ez) / q, k = Math.max(0, Math.min(1, t)), dx = x - a[0] - ex * k, dz = z - a[1] - ez * k, d = Math.hypot(dx, dz); if (d < m) { m = d; lado = ex * dz - ez * dx < 0 ? -d : d; dentro = r.fechada || !((i === 0 && t < 0) || (i === n - 1 && t > 1)); } } return { d: m, lado, dentro }; }
export const naFaixa = (r, l, folga = 0) => r.lado && l * r.lado > r.h - FAIXA + folga && l * r.lado < r.h - folga;

// ruas: [{ p: pontos, h: meia largura, lado: lado da ciclovia (0 = sem), fechada }]; a primeira é a volta de fora
export function criarPistaLazer({ ruas, nivel = 0 }) {
  const g = new THREE.Group(), rosa = [], linhas = [], PASSO = nivel ? 1.6 : 1.1;
  const estica = ([a, b], [c, d], m = 5) => { const L = Math.hypot(a - c, b - d); return [a + (a - c) / L * m, b + (b - d) / L * m]; }; // a faixa entra um pouco na outra rua, para as duas se juntarem
  const fina = ruas.map((r) => { const pts = r.lado && !r.fechada ? [estica(r.p[0], r.p[1]), ...r.p, estica(r.p.at(-1), r.p.at(-2))] : r.p, c = new THREE.CatmullRomCurve3(pts.map(([x, z]) => V(x, 0, z)), !!r.fechada, 'centripetal'), n = Math.max(6, Math.round(c.getLength() / PASSO)), p = r.densa ? pts : c.getSpacedPoints(n).map((v) => [v.x, v.z]); if (r.fechada && !r.densa) p.pop(); return { ...r, p }; });
  const em = (r, i, l) => { const n = r.p.length, a = r.p[r.fechada ? (i + n - 1) % n : Math.max(0, i - 1)], b = r.p[r.fechada ? (i + 1) % n : Math.min(n - 1, i + 1)], q = r.p[i % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [q[0] - (b[1] - a[1]) / L * l, q[1] + (b[0] - a[0]) / L * l]; };
  // tira de uma rua entre duas distâncias do eixo, só nos pedaços que passam no teste
  const tira = (r, l0, l1, y, cor, vale, destino) => { const n = r.p.length, ate = r.fechada ? n : n - 1; let ini = -1; const fecha = (fim) => { if (ini >= 0 && fim > ini) { const de = ini; const geo = malhaDe((u, v) => { const [x, z] = em(r, (de + Math.round(v * (fim - de))) % n, l0 + (l1 - l0) * u); return V(x, y, z); }, 1, fim - de), nm = geo.attributes.normal; for (let i = 0; i < nm.count; i++) nm.setXYZ(i, 0, 1, 0); destino.push(cor === null ? geo : pinta(geo, cor)); } ini = -1; }; for (let i = 0; i <= ate; i++) { const [x, z] = em(r, i % n, (l0 + l1) / 2); if (vale(x, z)) { if (ini < 0) ini = i; } else fecha(i - 1); } fecha(ate); };
  // asfalto livre de outra rua (fora da ciclovia dela): ali a faixa desta rua não passa
  const noAsfalto = (k, x, z) => fina.some((r, j) => { if (j === k || !r.lado) return false; const q = projeta(r, x, z); return q.dentro && q.lado * r.lado > -r.h && q.lado * r.lado < r.h - FAIXA; }), noRosa = (k, x, z) => fina.some((r, j) => { if (j === k || !r.lado) return false; const q = projeta(r, x, z); return q.dentro && naFaixa(r, q.lado, 0.07); }), emRua = (k, x, z) => fina.some((r, j) => { if (j === k) return false; const q = projeta(r, x, z); return q.dentro && q.d < r.h + 0.02; });
  const cheio = (x, z) => CHEIO.some(([a, b, r]) => Math.hypot(a - x, b - z) < r);
  fina.forEach((r, k) => {
    if (r.lado) { const s = r.lado, a = s * (r.h - FAIXA), b = s * r.h, l = (de, ate) => [Math.min(de, ate), Math.max(de, ate)], livre = (x, z) => !k || (!noAsfalto(k, x, z) && !noRosa(k, x, z));
      tira(r, ...l(a, b), 0.062, null, (x, z) => cheio(x, z) && livre(x, z), rosa);
      for (const [c, w] of [[a, 0.13], [b - s * 0.07, 0.12]]) tira(r, ...l(c - w / 2, c + w / 2), 0.068, 0xdcc8b8, (x, z) => !(k && noAsfalto(k, x, z)) && !noRosa(k, x, z), linhas); }
    for (const s of [-1, 1]) if (s !== r.lado) tira(r, s * r.h - 0.05, s * r.h + 0.05, 0.066, 0xb9ae9f, (x, z) => !emRua(k, x, z), linhas); });
  // setas brancas gastas no asfalto e bicicletas nos trechos rosa
  const R = fina[0], plana = (pts, x, z, ang, y, cor) => { const s = new THREE.ShapeGeometry(new THREE.Shape(pts.map(([u, v]) => new THREE.Vector2(u, v)))).rotateX(-Math.PI / 2).rotateY(ang).translate(x, y, z); return pinta(s, cor); };
  for (const f of SETAS) { const i = Math.round(f / 740 * R.p.length) % R.p.length, [x, z] = em(R, i, -0.6), [a, b] = em(R, (i + 1) % R.p.length, -0.6); linhas.push(plana([[-1.5, -0.09], [0.35, -0.09], [0.35, -0.34], [1.5, 0], [0.35, 0.34], [0.35, 0.09], [-1.5, 0.09]], x, z, -Math.atan2(b - z, a - x), 0.067, 0xcfcabf)); }
  { const anel = (cx) => { const s = new THREE.Shape(); s.absarc(cx, 0, 0.3, 0, 6.283); const h = new THREE.Path(); h.absarc(cx, 0, 0.22, 0, 6.283); s.holes.push(h); return s; }, risco = (a, b, c, d) => { const L = Math.hypot(c - a, d - b), u = -(d - b) / L * 0.04, v = (c - a) / L * 0.04; return new THREE.Shape([[a + u, b + v], [c + u, d + v], [c - u, d - v], [a - u, b - v]].map(([x, y]) => new THREE.Vector2(x, y))); };
    const sim = () => new THREE.ShapeGeometry([anel(-0.45), anel(0.45), risco(-0.45, 0, -0.18, 0.42), risco(-0.18, 0.42, 0.3, 0.42), risco(0.3, 0.42, 0, 0), risco(0, 0, -0.18, 0.42), risco(-0.45, 0, 0, 0), risco(0.45, 0, 0.27, 0.58), risco(0.27, 0.58, 0.47, 0.6), risco(-0.32, 0.55, -0.08, 0.55)], nivel ? 8 : 14).rotateX(-Math.PI / 2);
    for (const [cx, cz] of CHEIO) { let m = 1e9, i = 0; R.p.forEach(([x, z], j) => { const d = Math.hypot(x - cx, z - cz); if (d < m) { m = d; i = j; } }); const n = R.p.length, j = (i + Math.round(6 / PASSO)) % n, [x, z] = em(R, j, R.h - FAIXA / 2), [a, b] = em(R, (j + 1) % n, R.h - FAIXA / 2); if (cheio(x, z)) linhas.push(pinta(sim().rotateY(-Math.atan2(b - z, a - x) + Math.PI / 2).translate(x, 0.069, z), 0xeee6dc)); } }
  const limpa = (q) => { const r = q.index ? q.toNonIndexed() : q; for (const n of Object.keys(r.attributes)) if (!['position', 'normal', 'color', 'uv'].includes(n)) r.deleteAttribute(n); return r; }, chao = (lista, mat) => { const m = juntar(lista.map(limpa), mat); m.castShadow = false; m.matrixAutoUpdate = false; g.add(m); return m; };
  chao(rosa, vestir(new THREE.MeshStandardMaterial({ color: 0xcb8276, roughness: 1, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1 }), CAM.asfalto, 1.5, { forca: 0.45, relevo: 0.6 }));
  chao(linhas, vestir(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 }), CAM.asfalto, 1.1, { forca: 0.4, relevo: 0.4 }));

  // postes brancos de dois braços em Y, da foto
  const fixo = new THREE.Group(), pec = []; for (const [i, [x, z]] of POSTES.entries()) { const a = i * 0.7, c = Math.cos(a), s = Math.sin(a), B = 0xd9dad6; pec.push(barra(V(x, 0, z), V(x, 7, z), 0.09, B, 0.06, 8)); for (const k of [-1, 1]) { const u = V(x + c * k * 1.25, 7.75, z + s * k * 1.25); pec.push(barra(V(x, 6.9, z), u, 0.045, B, 0.035, 6), pinta(new THREE.BoxGeometry(0.62, 0.09, 0.24).rotateY(-a).translate(u.x + c * k * 0.25, u.y + 0.02, u.z + s * k * 0.25), 0xc4c8c8)); } }
  // mudas plantadas em fileiras: tronco fino e uma copa pequena
  const livreDe = (x, z, f) => fina.every((r) => projeta(r, x, z).d > r.h + f), lugares = []; for (const P of MUDAS) { const xs = P.map((p) => p[0]), zs = P.map((p) => p[1]), S = 2.7; for (let a = -40; a < 40; a++) for (let b = -40; b < 40; b++) { const r = Math.sin(a * 91.7 + b * 37.1) * 4375.5, q = r - Math.floor(r), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cz = (Math.min(...zs) + Math.max(...zs)) / 2, x = cx + (a * 0.86 - b * 0.5) * S + (q - 0.5) * 0.5, z = cz + (a * 0.5 + b * 0.86) * S; if (q > 0.1 && noPoligono(x, z, P) && livreDe(x, z, 1.5)) lugares.push([x, z, 1.05 + q * 0.6, q]); } }
  const tufos = [[0, 0.95, 0, 0.42], [0.27, 0.72, 0.1, 0.36], [-0.24, 0.75, 0.16, 0.35], [0.02, 0.66, -0.28, 0.36], [-0.05, 1.3, 0.03, 0.27]].map(([x, y, z, r], i) => { const b = new THREE.IcosahedronGeometry(r, nivel ? 1 : 2), q = b.attributes.position, n = b.attributes.normal; for (let k = 0; k < q.count; k++) { const [X, Y, Z] = [q.getX(k), q.getY(k), q.getZ(k)], h = Math.hypot(X, Y, Z), m = 1 + 0.17 * Math.sin(X * 23 + i * 2) * Math.cos(Y * 19 + Z * 21), a = 0.45 * Math.sin(X * 37 + Z * 31); n.setXYZ(k, X / h + a, Y / h + 0.3, Z / h - a); q.setXYZ(k, X * m + x, Y * m + y, Z * m + z); } return pinta(b, [0x3f6826, 0x4b782d, 0x375c22][i % 3]); });
  const muda = juntar([barra(V(0, 0, 0), V(0, 0.7, 0), 0.03, 0x6b5239, 0.022, 5), ...tufos].map(limpa)), M = new THREE.InstancedMesh(muda.geometry, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }), Math.max(1, lugares.length)), o = new THREE.Object3D(), cor = new THREE.Color(); lugares.forEach(([x, z, e, q], i) => { o.position.set(x, 0, z); o.rotation.y = q * 6.28; o.scale.setScalar(e); o.updateMatrix(); M.setMatrixAt(i, o.matrix); M.setColorAt(i, cor.setRGB(0.85 + q * 0.3, 0.92 + q * 0.16, 0.8)); }); M.castShadow = nivel === 0; M.receiveShadow = true; g.add(M);
  // cerca de mourões do ParCão, acompanhando a pista pelo lado de fora, com um vão para entrar
  const trechos = [], N = R.p.length, i0 = Math.round(455 / 740 * N), i1 = Math.round(628 / 740 * N), vao = Math.round(566 / 740 * N), pulo = Math.max(1, Math.round(2.6 / (557.6 / N))); for (let i = i0; i + pulo <= i1; i += pulo) if (Math.abs(i + pulo / 2 - vao) > pulo) trechos.push([em(R, i, -R.h - 3.4), em(R, i + pulo, -R.h - 3.4)]);
  const cerca = alambrado(trechos, 1.7); fixo.add(juntar(pec), cerca.g);
  return { g, fixo, caixas: cerca.caixas, obst: POSTES.map(([x, z]) => [x, z, 0.4]), mudas: lugares, volta: R.p.map((_, i) => em(R, i, R.h - FAIXA / 2)).concat([em(R, 0, R.h - FAIXA / 2)]), tem: { rosa: rosa.length, linhas: linhas.length }, arvores: PALMEIRAS.map(([x, z, h]) => Object.assign([x, z, 1.7, 5], { alto: -h / 8 })) };
}
