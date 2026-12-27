// O antigo kartódromo como é hoje: pista de caminhada com a ciclovia pintada na borda de dentro, postes, palmeiras, a pista infantil e a cerca do ParCão.
// Medido na vista de cima, em fotos de 12/2021, numa foto sem data (o parque fechado) e em quadros de um vídeo de drone; a corrida de kart fica em kart.js e só aparece quando alguém corre.
import * as THREE from 'three';
import { V, barra, malhaDe, juntar, pinta } from './pecas.js';
import { vestir, CAM, INFANTIL } from './mundo.js';
import { alambrado } from './construcao.js';

export const FAIXA = 1.9; // largura da ciclovia, dentro do asfalto
// das ruas do miolo que a corrida não usa, só a diagonal tem ciclovia (1 = à direita do sentido em que foi medida)
export const LADO = { 2: 1 };
// nos cruzamentos o rosa é cheio; no resto são só as duas linhas sobre o asfalto: x, z, alcance
export const CHEIO = [[-896, 226, 17], [-918.5, 262, 17], [-907.6, 272.5, 9], [-916.5, 300, 9.5], [-930.5, 337, 13], [-844.5, 244, 14], [-830.4, 288, 15]];
export const PALMEIRAS = [[-854.6, 222.4, 3.1], [-858, 211, 3], [-857.5, 204.2, 3.3], [-868.7, 200.9, 2.8], [-866, 195.4, 3], [-859.7, 235.6, 2.7]];
export const POSTES = [[-858.6, 198.6], [-884.7, 241.2], [-877.1, 275.1], [-859.4, 273.8], [-899.6, 255.2], [-918.9, 277.8], [-940, 322.5], [-950.4, 289.4], [-949.3, 362.5]];
const PEDESTRES = [150, 340, 480, 600]; // bonequinhos pintados no asfalto da caminhada, perto dos cruzamentos
const LAJE = 1.3; // da borda do asfalto até a mureta da cerca do ParCão
const SETAS = [289, 392, 520, 60, 160]; // pontos da volta de fora com seta no asfalto; a primeira é a da foto

// projeção numa rua aberta ou fechada: distância com sinal (+ = direita do sentido) e se caiu no meio dela
function projeta(r, x, z) { let m = 1e9, lado = 0, dentro = false; const p = r.p, n = p.length - (r.fechada ? 0 : 1); for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % p.length], ex = b[0] - a[0], ez = b[1] - a[1], q = ex * ex + ez * ez; if (!q) continue; const t = ((x - a[0]) * ex + (z - a[1]) * ez) / q, k = Math.max(0, Math.min(1, t)), dx = x - a[0] - ex * k, dz = z - a[1] - ez * k, d = Math.hypot(dx, dz); if (d < m) { m = d; lado = ex * dz - ez * dx < 0 ? -d : d; dentro = r.fechada || !((i === 0 && t < 0) || (i === n - 1 && t > 1)); } } return { d: m, lado, dentro }; }
export const naFaixa = (r, l, folga = 0) => r.lado && l * r.lado > r.h - FAIXA + folga && l * r.lado < r.h - folga;

// ruas: [{ p: pontos, h: meia largura, lado: lado da ciclovia (0 = sem), fechada }]; a primeira é a volta de fora
export function criarPistaLazer({ ruas, nivel = 0 }) {
  const g = new THREE.Group(), rosa = [], linhas = [], asfaltos = [], PASSO = nivel ? 1.6 : 1.1;
  const estica = ([a, b], [c, d], m = 5) => { const L = Math.hypot(a - c, b - d); return [a + (a - c) / L * m, b + (b - d) / L * m]; }; // a faixa entra um pouco na outra rua, para as duas se juntarem
  const fina = ruas.map((r) => { const pts = r.lado && !r.fechada ? [estica(r.p[0], r.p[1]), ...r.p, estica(r.p.at(-1), r.p.at(-2))] : r.p, c = new THREE.CatmullRomCurve3(pts.map(([x, z]) => V(x, 0, z)), !!r.fechada, 'centripetal'), n = Math.max(6, Math.round(c.getLength() / PASSO)), p = r.densa ? pts : c.getSpacedPoints(n).map((v) => [v.x, v.z]); if (r.fechada && !r.densa) p.pop(); return { ...r, p }; });
  const em = (r, i, l) => { const n = r.p.length, a = r.p[r.fechada ? (i + n - 1) % n : Math.max(0, i - 1)], b = r.p[r.fechada ? (i + 1) % n : Math.min(n - 1, i + 1)], q = r.p[i % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [q[0] - (b[1] - a[1]) / L * l, q[1] + (b[0] - a[0]) / L * l]; };
  // tira de uma rua entre duas distâncias do eixo, só nos pedaços que passam no teste
  const tira = (r, l0, l1, y, cor, vale, destino) => { const n = r.p.length, ate = r.fechada ? n : n - 1; let ini = -1; const fecha = (fim) => { if (ini >= 0 && fim > ini) { const de = ini; const geo = malhaDe((u, v) => { const [x, z] = em(r, (de + Math.round(v * (fim - de))) % n, l0 + (l1 - l0) * u); return V(x, y, z); }, 1, fim - de), nm = geo.attributes.normal; for (let i = 0; i < nm.count; i++) nm.setXYZ(i, 0, 1, 0); destino.push(cor === null ? geo : pinta(geo, cor)); } ini = -1; }; for (let i = 0; i <= ate; i++) { const [x, z] = em(r, i % n, (l0 + l1) / 2); if (vale(x, z)) { if (ini < 0) ini = i; } else fecha(i - 1); } fecha(ate); };
  // as ruas mais importantes vêm primeiro: a faixa desta não passa no asfalto livre delas nem por cima da ciclovia delas; as de menor ordem ela atravessa, como no vídeo
  const noAsfalto = (k, x, z) => fina.some((r, j) => { if (j >= k || !r.lado) return false; const q = projeta(r, x, z); return q.dentro && q.lado * r.lado > -r.h && q.lado * r.lado < r.h - FAIXA; }), noRosa = (k, x, z) => fina.some((r, j) => { if (j >= k || !r.lado) return false; const q = projeta(r, x, z); return q.dentro && naFaixa(r, q.lado, 0.07); });
  const cheio = (x, z) => CHEIO.some(([a, b, r]) => Math.hypot(a - x, b - z) < r);
  // onde uma faixa encosta na outra sobra uma cunha de grama entre as duas bordas: ela também é rosa
  const cunhas = []; fina.forEach((r, k) => { if (!k || !r.lado) return; const n = r.p.length, m = Math.round(9 / PASSO); for (const L of [[...Array(m).keys()], [...Array(m).keys()].map((i) => n - 1 - i)]) { let ant = null; for (const i of L) { const q = em(r, i, r.lado * r.h), v = projeta(fina[0], ...q), f = v.lado - fina[0].h; if (f < 0 || f > 2.4) { ant = null; continue; } let mi = 1e9, b = null; fina[0].p.forEach((_, j) => { const e = em(fina[0], j, fina[0].h), d = Math.hypot(e[0] - q[0], e[1] - q[1]); if (d < mi) { mi = d; b = e; } }); if (ant) { const [a0, b0] = ant, g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(((b0[0] - a0[0]) * (b[1] - a0[1]) - (b0[1] - a0[1]) * (b[0] - a0[0]) < 0 ? [a0, b0, b, a0, b, q] : [a0, b, b0, a0, q, b]).flatMap(([x, z]) => [x, 0.061, z]), 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Array(6).fill([0, 1, 0]).flat(), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(12).fill(0), 2)); rosa.push(g); cunhas.push(b); } ant = [q, b]; } } }); const naCunha = (x, z) => cunhas.some(([a, b]) => Math.hypot(a - x, b - z) < 0.9);
  fina.forEach((r, k) => {
    if (r.lado) { const s = r.lado, a = s * (r.h - FAIXA), b = s * r.h, l = (de, ate) => [Math.min(de, ate), Math.max(de, ate)], livre = (x, z) => !k || (!noAsfalto(k, x, z) && !noRosa(k, x, z));
      tira(r, ...l(a, b), 0.062, null, (x, z) => cheio(x, z) && livre(x, z), rosa);
      for (const [c, w] of [[a, 0.13], [b - s * 0.07, 0.12]]) tira(r, ...l(c - w / 2, c + w / 2), 0.068, 0xdcc8b8, (x, z) => !(k && noAsfalto(k, x, z)) && !noRosa(k, x, z) && !(k === 0 && c === b - s * 0.07 && naCunha(x, z)), linhas); } });
  // setas brancas gastas no asfalto e bicicletas nos trechos rosa
  const R = fina[0], plana = (pts, x, z, ang, y, cor) => { const s = new THREE.ShapeGeometry(new THREE.Shape(pts.map(([u, v]) => new THREE.Vector2(u, v)))).rotateX(-Math.PI / 2).rotateY(ang).translate(x, y, z); return pinta(s, cor); };
  for (const f of SETAS) { const i = Math.round(f / 740 * R.p.length) % R.p.length, [x, z] = em(R, i, -0.6), [a, b] = em(R, (i + 1) % R.p.length, -0.6); linhas.push(plana([[-1.5, -0.09], [0.35, -0.09], [0.35, -0.34], [1.5, 0], [0.35, 0.34], [0.35, 0.09], [-1.5, 0.09]], x, z, -Math.atan2(b - z, a - x), 0.067, 0xcfcabf)); }
  { const anel = (cx) => { const s = new THREE.Shape(); s.absarc(cx, 0, 0.3, 0, 6.283); const h = new THREE.Path(); h.absarc(cx, 0, 0.22, 0, 6.283); s.holes.push(h); return s; }, risco = (a, b, c, d) => { const L = Math.hypot(c - a, d - b), u = -(d - b) / L * 0.04, v = (c - a) / L * 0.04; return new THREE.Shape([[a + u, b + v], [c + u, d + v], [c - u, d - v], [a - u, b - v]].map(([x, y]) => new THREE.Vector2(x, y))); };
    const sim = () => new THREE.ShapeGeometry([anel(-0.45), anel(0.45), risco(-0.45, 0, -0.18, 0.42), risco(-0.18, 0.42, 0.3, 0.42), risco(0.3, 0.42, 0, 0), risco(0, 0, -0.18, 0.42), risco(-0.45, 0, 0, 0), risco(0.45, 0, 0.27, 0.58), risco(0.27, 0.58, 0.47, 0.6), risco(-0.32, 0.55, -0.08, 0.55)], nivel ? 8 : 14).rotateX(-Math.PI / 2);
    const feitas = []; for (const [cx, cz] of CHEIO) { let m = 1e9, i = 0; R.p.forEach(([x, z], j) => { const d = Math.hypot(x - cx, z - cz); if (d < m) { m = d; i = j; } }); const n = R.p.length, j = (i + Math.round(6 / PASSO)) % n, [x, z] = em(R, j, R.h - FAIXA / 2), [a, b] = em(R, (j + 1) % n, R.h - FAIXA / 2); if (cheio(x, z) && !feitas.some(([a, b]) => Math.hypot(a - x, b - z) < 9) && feitas.push([x, z])) linhas.push(pinta(sim().rotateY(-Math.atan2(b - z, a - x) + Math.PI / 2).translate(x, 0.069, z), 0xeee6dc)); } }
  const limpa = (q) => { const r = q.index ? q.toNonIndexed() : q; for (const n of Object.keys(r.attributes)) if (!['position', 'normal', 'color', 'uv'].includes(n)) r.deleteAttribute(n); return r; }, chao = (lista, mat, pai = g) => { const m = juntar(lista.map(limpa), mat); m.castShadow = false; m.matrixAutoUpdate = false; pai.add(m); return m; };
  chao(rosa, vestir(new THREE.MeshStandardMaterial({ color: 0x9c5a6b, roughness: 1, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1 }), CAM.asfalto, 1.5, { forca: 0.45, relevo: 0.6 }));
  { const boneco = [[-0.09, 0.62], [0.09, 0.62], [0.13, 0.4], [0.38, 0.12], [0.3, 0.05], [0.12, 0.22], [0.1, 0], [0.3, -0.62], [0.16, -0.66], [0, -0.16], [-0.16, -0.66], [-0.3, -0.62], [-0.1, 0], [-0.12, 0.22], [-0.3, 0.05], [-0.38, 0.12], [-0.13, 0.4]].map(([a, b]) => [b, a]);
    for (const f of PEDESTRES) { const i = Math.round(f / 740 * R.p.length) % R.p.length, [x, z] = em(R, i, -0.9), [a, b] = em(R, (i + 1) % R.p.length, -0.9), g0 = -Math.atan2(b - z, a - x), q = new THREE.CircleGeometry(0.15, 12).rotateX(-Math.PI / 2).translate(0.83, 0, 0).rotateY(g0).translate(x, 0.067, z); linhas.push(plana(boneco, x, z, g0, 0.067, 0xe6e4de), pinta(q, 0xe6e4de)); } }
  const tinta = vestir(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 }), CAM.asfalto, 1.1, { forca: 0.4, relevo: 0.4 }); chao(linhas, tinta);

  // postes brancos de dois braços em Y, da foto
  const fixo = new THREE.Group(), pec = []; for (const [i, [x, z]] of POSTES.entries()) { const a = i * 0.7, c = Math.cos(a), s = Math.sin(a), B = 0xd9dad6; pec.push(barra(V(x, 0, z), V(x, 7, z), 0.09, B, 0.06, 8)); for (const k of [-1, 1]) { const u = V(x + c * k * 1.25, 7.75, z + s * k * 1.25); pec.push(barra(V(x, 6.9, z), u, 0.045, B, 0.035, 6), pinta(new THREE.BoxGeometry(0.62, 0.09, 0.24).rotateY(-a).translate(u.x + c * k * 0.25, u.y + 0.02, u.z + s * k * 0.25), 0xc4c8c8)); } }
  const chaos = [];
  // pista infantil: quatro raias de 100 m, com linhas atravessadas a cada 10 m e um pátio de asfalto que a liga à reta
  { const { a, b, larg, raias } = INFANTIL, L = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / L, tz = (b[1] - a[1]) / L, giro = -Math.atan2(tz, tx), P = (s, l) => [a[0] + tx * s - tz * l, a[1] + tz * s + tx * l], ret = (s, l, c, w, y, cor) => { const [x, z] = P(s, l), q = new THREE.PlaneGeometry(c, w).rotateX(-Math.PI / 2).rotateY(giro).translate(x, y, z); return cor === null ? q : pinta(q, cor); }, B = 0xe9e8e3, riscos = [];
    for (let i = 0; i <= raias; i++) riscos.push(ret(L / 2, (i / raias - 0.5) * (larg - 0.2), L, 0.07, 0.05, B)); for (let s = 0; s <= 10; s++) riscos.push(ret(s * L / 10 + (s ? -0.04 : 0.04), 0, 0.07, larg - 0.13, 0.051, B));
    const patio = [P(0.5, -larg / 2), P(-4, -larg / 2 - 0.6), P(-6.5, 0), P(-5.5, -4), P(-5.5, -7), P(-9.5, -9.2), P(3.5, -9.2), P(0.5, -7), P(-0.6, -4.5)];
    asfaltos.push(ret(L / 2, 0, L, larg, 0.034, null)); chaos.push(patio); chao(riscos, tinta, fixo); }
  // cerca de mourões do ParCão, acompanhando a pista pelo lado de fora, com um vão para entrar
  const trechos = [], N = R.p.length, i0 = Math.round(455 / 740 * N), i1 = Math.round(690 / 740 * N), vao = Math.round(566 / 740 * N), pulo = Math.max(1, Math.round(2.6 / (557.6 / N))); for (let i = i0; i + pulo <= i1; i += pulo) if (Math.abs(i + pulo / 2 - vao) > pulo) trechos.push([i, i + pulo]);
  // hoje a cerca fica rente à pista, numa mureta branca; na corrida ela recua, para caber a área de escape e os pneus
  const cercaEm = (l) => alambrado(trechos.map(([i, j]) => [em(R, i, -R.h - l), em(R, j, -R.h - l)]), 1.7, 0xd8d6cf), cerca = cercaEm(LAJE), recuada = cercaEm(3.4), mureta = []; for (const [i, j] of trechos) { const [x, z] = em(R, i, -R.h - LAJE), [a, b] = em(R, j, -R.h - LAJE), L = Math.hypot(a - x, b - z); mureta.push(pinta(new THREE.BoxGeometry(L + 0.12, 0.24, 0.16).rotateY(-Math.atan2(b - z, a - x)).translate((a + x) / 2, 0.12, (b + z) / 2), 0xcfcdc4)); }
  fixo.add(juntar(pec)); g.add(cerca.g, juntar(mureta));
  return { g, fixo, recuada: recuada.g, asfaltos, chaos, caixas: cerca.caixas, obst: POSTES.map(([x, z]) => [x, z, 0.4]), volta: R.p.map((_, i) => em(R, i, R.h - FAIXA / 2)).concat([em(R, 0, R.h - FAIXA / 2)]), tem: { rosa: rosa.length, linhas: linhas.length }, arvores: PALMEIRAS.map(([x, z, h]) => Object.assign([x, z, 1.7, 5], { alto: -h / 8 })) };
}
