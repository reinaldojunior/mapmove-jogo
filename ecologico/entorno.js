// O que fica em volta do Skate Park do Parque Ecológico: cerca, jardim, arquibancadas, quadra, academia, estacionamento, painéis solares, ciclovia e avenida.
// Mesmo quadro da pista (skatepark.js): metros, x para a direita da foto de cima, z para baixo, origem no canto de cima à esquerda da foto.
// Fontes: foto de drone de cima e foto mais recente de drone (cores e itens em volta); Street View de abril de 2025. Fotos só como referência, nenhuma entra no jogo.
// APROXIMADO (sem Mini World): tamanho e posição da quadra, da academia, do estacionamento e da arquibancada pequena; altura das árvores; número de carros.
import * as THREE from 'three';
import { V, pinta, caixa, barra, tubo, juntar, matPecas } from '../taquaral/pecas.js';
import { m, COR } from './skatepark.js';

export const CORES = { grama: 0x5f9a33, asfalto: 0x4b4d52, asfaltoClaro: 0x7a7773, ciclo: 0x2e3030, vermelho: 0xb3453c, quadra: 0x3f7bbf, quadraLinha: 0xeaf2fb, quadraMuro: 0x7fc4ef, verde: 0x2e6b46, rosa: 0xb98a86, amarelo: 0xf2b72a, terra: 0xa0603b, degraus: 0x5aaee6, concreto: 0xb9bbb5, painel: 0x23304a };

const cx = (r) => (r.x0 + r.x1) / 2, cz = (r) => (r.z0 + r.z1) / 2;
const cax = (r, h, cor, y0 = 0) => caixa(r.x1 - r.x0, h - y0, r.z1 - r.z0, [cx(r), y0 + (h - y0) / 2, cz(r)], cor);
const rect = (x0, z0, x1, z1) => ({ x0, z0, x1, z1 });
const rnd = (i, k = 0) => { const v = Math.sin((i + 1) * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

// ─── medidas (metros) ───
export const CERCA = rect(m(15), m(25), m(1245), m(795)); // alambrado branco em volta da pista
export const ARQUIB = rect(13.3, 49.8, 55.7, 58.1); // arquibancada comprida junto da avenida (degraus azuis)
export const QUADRA = rect(-13, 29, -0.8, 43.5); // quadra de basquete azul (aprox.)
export const ACADEMIA = rect(-25, 30, -13.6, 42); // piso rosado e aparelhos amarelos
export const ESTAC = rect(-38, 10, -14, 29); // estacionamento ao norte da quadra (aprox.)
export const SOLAR = rect(75, 17, 86.5, 35); // cerca dos painéis
export const CICLO = { z0: 59.8, z1: 62.8 }, AV = { z0: 63.2, z1: 86 };

function degraus(r, n, hTotal, sobeParaZ, cor, corLado) {
  const out = [], p = r.z1 - r.z0;
  for (let i = 0; i < n; i++) { const a = i / n * p, b = (i + 1) / n * p, z0 = sobeParaZ > 0 ? r.z0 + a : r.z1 - b, z1 = sobeParaZ > 0 ? r.z0 + b : r.z1 - a; out.push(cax(rect(r.x0, z0, r.x1, z1), hTotal * (i + 1) / n, i % 2 ? cor : 0x86bfe6)); }
  return out;
}
const mourao = (a, b, h, r = 0.04, cor = 0xf1f3f2) => barra(V(a[0], h, a[1]), V(b[0], h, b[1]), r, cor);
function poste(lista, x, z, alt = 8, cor = 0xd9dde0, para = [0, 0]) {
  lista.push(barra(V(x, 0, z), V(x, alt, z), 0.09, cor, 0.07, 6));
  const dx = para[0] - x, dz = para[1] - z, L = Math.hypot(dx, dz) || 1, ox = dx / L * 0.8, oz = dz / L * 0.8;
  lista.push(barra(V(x, alt, z), V(x + ox, alt + 0.15, z + oz), 0.05, cor)); for (const k of [-0.55, 0, 0.55]) lista.push(caixa(0.45, 0.14, 0.3, [x + ox + k * (-(dz / L)), alt + 0.22, z + oz + k * (dx / L)], 0xf2f2f2));
}

export function criarEntorno() {
  const g = new THREE.Group(), L = [], vidro = [];
  // ── asfalto: faixa de pedestres/ciclovia/avenida ao sul, e caminho de manutenção entre a cerca e a arquibancada
  L.push(cax(rect(-40, 44.2, 110, 49.4), 0.04, CORES.asfaltoClaro, 0.0)); // caminho de asfalto liso ao longo da cerca
  L.push(cax(rect(-40, CICLO.z0, 110, CICLO.z1), 0.05, CORES.ciclo)); for (const z of [CICLO.z0, CICLO.z1 - 0.3]) L.push(cax(rect(-40, z, 110, z + 0.3), 0.06, CORES.vermelho));
  for (let x = -38; x < 108; x += 4) L.push(cax(rect(x, 61.15, x + 2, 61.4), 0.065, 0xe6b800)); // tracejado amarelo da ciclovia
  L.push(cax(rect(-40, 63.6, 110, AV.z1), 0.04, CORES.asfalto)); for (let x = -38; x < 108; x += 6) L.push(cax(rect(x, 74.7, x + 3, 74.95), 0.05, 0xe6b800)); // avenida
  L.push(cax(rect(-40, 63.2, 110, 63.7), 0.07, CORES.concreto)); // canteiro/meio-fio
  // ── arquibancada comprida: degraus baixos que sobem para a avenida, muretas azuis nos lados, corrimão na frente
  L.push(...degraus(ARQUIB, 5, 1.0, 1, CORES.degraus));
  for (const x of [ARQUIB.x0 - 0.35, ARQUIB.x1]) L.push(cax(rect(x, ARQUIB.z0, x + 0.35, ARQUIB.z1), 1.2, 0xb6d8ee));
  L.push(mourao([ARQUIB.x0, ARQUIB.z0 + 0.4], [ARQUIB.x1, ARQUIB.z0 + 0.4], 1.05)); for (let x = ARQUIB.x0; x <= ARQUIB.x1; x += 3) L.push(barra(V(x, 0.0, ARQUIB.z0 + 0.4), V(x, 1.05, ARQUIB.z0 + 0.4), 0.03, 0xf1f3f2));
  // ── cerca branca (alambrado) em volta da pista
  const C = CERCA; for (const [a, b] of [[[C.x0, C.z0], [C.x1, C.z0]], [[C.x0, C.z1], [C.x1, C.z1]], [[C.x0, C.z0], [C.x0, C.z1]], [[C.x1, C.z0], [C.x1, C.z1]]]) {
    L.push(mourao(a, b, 1.15, 0.03)); L.push(mourao(a, b, 0.2, 0.025)); const n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2.4);
    for (let i = 0; i <= n; i++) { const x = a[0] + (b[0] - a[0]) * i / n, z = a[1] + (b[1] - a[1]) * i / n; L.push(barra(V(x, 0, z), V(x, 1.2, z), 0.03, 0xf1f3f2)); }
    vidro.push([a, b]);
  }
  // ── jardim ao norte da pista: caminho de concreto em curva, canteiro de terra vermelha, bancos e árvores (aprox.)
  const caminho = [[m(60), m(72)], [m(300), m(80)], [m(440), m(98)], [m(520), m(150)], [m(700), m(172)], [m(860), m(176)], [m(1050), m(205)], [m(1235), m(232)]];
  for (let i = 1; i < caminho.length; i++) { const a = caminho[i - 1], b = caminho[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]); const gg = new THREE.BoxGeometry(d, 0.03, 2.4); gg.rotateY(-Math.atan2(b[1] - a[1], b[0] - a[0])); gg.translate((a[0] + b[0]) / 2, 0.02, (a[1] + b[1]) / 2); L.push(pinta(gg, COR.caminho)); }
  L.push(cax(rect(m(640), m(176), m(1010), m(244)), 0.03, CORES.terra), cax(rect(m(480), m(110), m(540), m(235)), 0.03, CORES.terra));
  for (const [px, pz, a] of [[250, 60, 0], [520, 120, 0], [850, 150, 0], [1100, 200, 0]]) { L.push(caixa(1.6, 0.4, 0.5, [m(px), 0.22, m(pz)], 0x666b70), caixa(1.6, 0.4, 0.07, [m(px), 0.6, m(pz) - 0.3], 0x666b70)); }
  // ── quadra de basquete (3x3): piso azul com linhas, muro azul-claro do lado da avenida, alambrado verde, duas tabelas
  L.push(cax(QUADRA, 0.04, CORES.quadra)); const q = QUADRA, qw = q.x1 - q.x0, qd = q.z1 - q.z0;
  L.push(cax(rect(q.x0 + 0.5, q.z0 + 0.5, q.x1 - 0.5, q.z0 + 0.58), 0.05, CORES.quadraLinha), cax(rect(q.x0 + 0.5, q.z1 - 0.58, q.x1 - 0.5, q.z1 - 0.5), 0.05, CORES.quadraLinha), cax(rect(q.x0 + 0.5, q.z0 + 0.5, q.x0 + 0.58, q.z1 - 0.5), 0.05, CORES.quadraLinha), cax(rect(q.x1 - 0.58, q.z0 + 0.5, q.x1 - 0.5, q.z1 - 0.5), 0.05, CORES.quadraLinha));
  L.push(cax(rect(q.x0, q.z1 + 0.05, q.x1, q.z1 + 0.35), 1.1, CORES.quadraMuro)); // muro da frente (lado da avenida)
  for (const [a, b] of [[[q.x0, q.z0], [q.x1, q.z0]], [[q.x0, q.z0], [q.x0, q.z1]], [[q.x1, q.z0], [q.x1, q.z1]]]) { L.push(mourao(a, b, 3.0, 0.03, CORES.verde)); const n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2.5); for (let i = 0; i <= n; i++) { const x = a[0] + (b[0] - a[0]) * i / n, z = a[1] + (b[1] - a[1]) * i / n; L.push(barra(V(x, 0, z), V(x, 3.0, z), 0.04, CORES.verde)); } }
  for (const x of [q.x0 + 1.2, q.x1 - 1.2]) { L.push(barra(V(x, 0, cz(q) - 0.0), V(x, 3.05, cz(q)), 0.05, 0x888d92)); L.push(caixa(0.05, 0.9, 1.3, [x, 3.0, cz(q)], 0xf0f0f0)); }
  // ── academia ao ar livre: piso rosado, aparelhos amarelos
  L.push(cax(ACADEMIA, 0.04, CORES.rosa)); for (let i = 0; i < 6; i++) { const x = ACADEMIA.x0 + 1.8 + (i % 3) * 3.5, z = ACADEMIA.z0 + 2.2 + Math.floor(i / 3) * 4.2; L.push(caixa(0.2, 1.5, 1.4, [x, 0.8, z], CORES.amarelo), caixa(1.2, 0.2, 0.2, [x, 1.4, z + 0.3], 0x3a3f46)); }
  // ── estacionamento: asfalto, vagas pintadas e alguns carros
  L.push(cax(ESTAC, 0.04, CORES.asfaltoClaro)); for (let i = 0; i < 10; i++) { const x = ESTAC.x0 + 1.2 + i * 2.35; L.push(cax(rect(x, ESTAC.z0 + 1, x + 0.1, ESTAC.z0 + 6), 0.05, 0xdddddd), cax(rect(x, ESTAC.z1 - 6, x + 0.1, ESTAC.z1 - 1), 0.05, 0xdddddd)); }
  const carros = [0x2b2f36, 0xc9ccd0, 0x8b1e1e, 0x9aa0a6, 0x233b66, 0xe6e7e8]; for (let i = 0; i < 12; i++) { const x = ESTAC.x0 + 2.3 + (i % 9) * 2.35, z = i < 9 ? ESTAC.z0 + 3.5 : ESTAC.z1 - 3.5; if (rnd(i) < 0.35) continue; L.push(caixa(1.75, 0.65, 4.1, [x, 0.45, z], carros[i % 6]), caixa(1.6, 0.55, 2.2, [x, 1.0, z], 0x20262c)); }
  // ── painéis solares: 4 fileiras inclinadas dentro de uma cerca
  L.push(cax(SOLAR, 0.03, 0x7a8a5b)); for (let i = 0; i < 4; i++) { const x = SOLAR.x0 + 1.4 + i * 2.6, gg = new THREE.BoxGeometry(2.0, 0.05, 14.4); gg.rotateX(0); gg.rotateZ(-0.35); gg.translate(x, 0.9, cz(SOLAR)); L.push(pinta(gg, CORES.painel)); L.push(barra(V(x, 0, SOLAR.z0 + 3), V(x, 0.8, SOLAR.z0 + 3), 0.04, 0x888d92), barra(V(x, 0, SOLAR.z1 - 3), V(x, 0.8, SOLAR.z1 - 3), 0.04, 0x888d92)); }
  for (const [a, b] of [[[SOLAR.x0, SOLAR.z0], [SOLAR.x1, SOLAR.z0]], [[SOLAR.x1, SOLAR.z0], [SOLAR.x1, SOLAR.z1]], [[SOLAR.x1, SOLAR.z1], [SOLAR.x0, SOLAR.z1]], [[SOLAR.x0, SOLAR.z1], [SOLAR.x0, SOLAR.z0]]]) L.push(mourao(a, b, 1.8, 0.03, 0x5f666c));
  // ── postes de luz (4 em volta da pista) e da avenida
  // postes de 3 refletores: os dois do sul ficam na cerca (base lida pelo fim da sombra na foto de cima: sombra de 10,7 m → poste de ~9 m); os do norte, no jardim (aprox.)
  for (const [px, pz] of [[237, 763], [690, 790], [330, 40], [800, 62], [1150, 92]]) poste(L, m(px), m(pz), 9.5, 0xd9dde0, [33, 22]);
  for (let x = -30; x <= 100; x += 24) poste(L, x, 63.0, 9, 0xe3e6e8, [x, 75]);
  g.add(juntar(L.map((q) => (q.index ? q.toNonIndexed() : q))));
  return g;
}

// árvores: copas redondas simples, só para dar massa (posições aproximadas, lidas na foto de cima)
export function criarArvores() {
  const troncos = [], copas = [], pts = [
    [610, 150, 52], [735, 150, 40], [830, 168, 30], [940, 110, 45], [1190, 165, 38], [60, 30, 55], [380, 20, 60], [-60, 330, 70], [-130, 280, 60],
  ].map(([x, z, r]) => [m(x), m(z), m(r)]);
  // árvores grandes em volta da quadra, do estacionamento e do caminho (aprox.)
  for (const [x, z, r] of [[-6, 24, 4.8], [-20, 28, 5.2], [-40, 36, 6], [-4, 12, 5], [70, 44, 4.8], [62, 50, 3.5], [-2, 60, 3.5], [20, 67, 2.2], [48, 67, 2.2], [76, 8, 5], [90, 40, 5.5], [100, 20, 6]]) pts.push([x, z, r]);
  pts.forEach(([x, z, r], i) => {
    const h = 5 + r * 0.9 + rnd(i) * 2;
    troncos.push(barra(V(x, 0, z), V(x, h * 0.55, z), 0.18 + r * 0.03, 0x5a3f2a, 0.14 + r * 0.04, 6));
    for (let k = 0; k < 4; k++) { const a = rnd(i, k + 1) * 6.28, d = r * 0.35 * rnd(i, k + 7), s = r * (0.7 + 0.35 * rnd(i, k + 3)), gg = new THREE.IcosahedronGeometry(s, 1); gg.scale(1, 0.8, 1); gg.translate(x + Math.cos(a) * d, h * 0.7 + (k % 2) * r * 0.25, z + Math.sin(a) * d); copas.push(pinta(gg, [0x2f6b2a, 0x3b7a2e, 0x28602a, 0x447f2f][(i + k) % 4])); }
  });
  const g = new THREE.Group(); g.add(juntar(troncos.map((q) => (q.index ? q.toNonIndexed() : q)))); g.add(juntar(copas.map((q) => (q.index ? q.toNonIndexed() : q)))); return g;
}
