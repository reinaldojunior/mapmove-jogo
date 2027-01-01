// Pisos e cor do chão do quarteirão do Lago dos Pedalinhos. Contornos e fontes em pedalinhos-lugares.js, alturas em pedalinhos-relevo.js. As ferramentas (fita, chapa, traço) são as do quarteirão do velódromo.
// APROXIMADO até as fotos chegarem: material e cor dos caminhos, das quadras, das praças e dos estacionamentos.
import * as P from './pedalinhos-lugares.js';
import * as Q from './quarteirao-lugares.js';
import { CORES } from './entorno.js';
import { corDoChao, denso, manchas, urbano } from './quarteirao-chao.js';
import * as THREE from 'three';

const { M } = P, { ate, beira, sv } = Q, BR = 0xe9e9e6, AM = 0xd8a93a, GUIA = 0xcfccc2, AREIA = 0xe2d3b4, CINZA = '#8d8f94', CLARO = '#d9cfc4', li = (t) => Math.max(0, Math.min(1, t));
export const bairroP = (x, z) => (x < 1186 ? urbano(x, z) : Math.max(li((z - P.beiraSul(x) + 0.6) / 2), li((P.beiraNorte(x) + 0.6 - z) / 2)));
const LAMA = new THREE.Color(0x5b5038), FOLHA = new THREE.Color(0x4b5230);
/** tinta do gramado: a mesma do resto do parque, com a beira da água úmida e folha caída debaixo da copa fechada */
export const corP = (c, x, z, alto) => { corDoChao(c, x, z, alto, bairroP); if (x > 1180 && z < -150 && z > -400) { const h = alto(x, z), n = x < 1656 ? P.NIVEL_LAGO : P.NIVEL_RAIA; if (h < n + 0.55) c.lerp(LAMA, 0.8 * sv((n + 0.55 - h) / 0.5)); } if (x > 1176 && P.copaEm(x, z) && z < P.beiraSul(x) && !P.K.naCercaK(x, z)) c.lerp(FOLHA, 0.55 * (0.6 + 0.4 * manchas(x / 5, z / 5))); return c; };

export function pisosDosPedalinhos(p) {
  const { fita, chapa, traco, risco, zebra } = p, A = CORES.asfalto, K = CORES.concreto, H = 0.09, dentro = (L) => L.filter(([x, z]) => P.noNovoP(x, z, -0.6));
  const TRAVESSAS = [...P.SERVICO.map(({ P: L, m }) => [L, m]), ...P.RUAS_P.map(([L, l]) => [L, l / 2])], naBoca = (folga = 0.3) => ([x, z]) => TRAVESSAS.some(([L, m]) => ate(L, x, z)[0] < m + folga) || P.VAGAS.some(({ P: V }) => beira(V, x, z) < 0.2);
  const boca = naBoca(), corta = (q) => boca(q), E = P.EIXO_O.filter(([x]) => x > 1182), N = P.EIXO_L.filter(([x]) => x > 1194);
  // avenida do sul: a mesma medida do trecho que já existe
  fita('asfalto', E, -5.4, 5.2, H, A, { mapa: CINZA }); { const D = denso(E, 1.5); for (const d of [-1.75, 1.75]) traco(D, d, 0.13, H + 0.014, BR, 3, 6); for (const d of [-5.1, 4.95]) { let L = []; for (const q of [...D, null]) if (q && !boca(q) && !TRAVESSAS.some(([R, m]) => ate(R, ...q)[0] < m + 5)) L.push(q); else { if (L.length > 1) traco(L, d, 0.14, H + 0.014, BR); L = []; } } }
  fita('concreto', denso(Q.paralela(E, 6.7), 0.9), -1.24, 1.2, 0.18, K, { mapa: CLARO, corta }); fita('concreto', denso(Q.paralela(E, 5.33), 0.9), -0.125, 0.125, 0.2, GUIA, { corta }); fita('concreto', denso(Q.paralela(E, -5.52), 0.9), -0.13, 0.13, 0.19, GUIA, { corta }); fita('concreto', denso(P.CALCADA_O, 0.9), -1.25, 1.25, 0.17, K, { mapa: CLARO, corta });
  // avenida de lá
  fita('asfalto', N, -5.45, 5.45, H, A, { mapa: CINZA }); { const D = denso(N, 1.5); traco(D, 0, 0.13, H + 0.014, AM); for (const d of [-2.8, 2.8]) traco(D, d, 0.12, H + 0.014, BR, 3, 6); } for (const d of [-5.58, 5.58]) fita('concreto', denso(Q.paralela(N, d), 0.9), -0.13, 0.13, 0.2, GUIA, { corta }); fita('concreto', denso(Q.paralela(N, -7.1), 0.9), -1.3, 1.3, 0.18, K, { mapa: CLARO, corta });
  // ciclovias de beiras vermelhas
  for (const L of [P.CICLO_O, P.CICLO_L]) { const a = dentro(L); fita('asfalto', a, -1.5, 1.5, 0.07, CORES.ciclo, { mapa: '#5f6065' }); for (const s of [-1, 1]) traco(a, s * 1.39, 0.2, 0.082, CORES.vermelho); traco(denso(a, 1.2), 0, 0.11, 0.084, AM, 1.6, 2.4); }
  for (const k of ['L_1502535041', 'L_1527655875']) { const L = dentro(Q.macia(M.CAMINHOS_L[k].filter(([x]) => x < 2240), 2.5)); fita('concreto', L, -0.9, 0.9, 0.1, K, { mapa: CLARO, corta, grama: 0.4 }); }
  // ruas do bairro
  for (const [L, l] of P.RUAS_P) { const R = dentro(L); if (R.length < 2) continue; fita('asfalto', R, -l / 2, l / 2, H - 0.012, A, { mapa: '#a9abb0' }); const naAv = (q) => ate(P.EIXO_O, ...q)[0] < 8.2 || ate(P.EIXO_L, ...q)[0] < 8.7 || TRAVESSAS.some(([T, m]) => T !== L && ate(T, ...q)[0] < m + 0.3); for (const s of [-1, 1]) fita('concreto', denso(Q.paralela(R, s * (l / 2 + 1)), 1.2), -0.95, 0.95, 0.17, K, { corta: naAv }); }
  // serviço e estacionamentos
  for (const { P: L, m } of P.SERVICO) fita('asfalto', dentro(L), -m, m, H - 0.014, 0x626268, { mapa: '#9a9ca1' }); for (const { P: V } of P.VAGAS) chapa('asfalto', V, 0.066, 0x66666b, { mapa: '#9a9ca1' });
  // caminhos do parque
  for (const { k, P: L, m } of P.CAMINHOS) { const preto = m > 1.05 && !/^L_/.test(k); fita(preto ? 'asfalto' : 'concreto', L, -m, m, preto ? 0.06 : 0.065, preto ? 0x5d5b5a : 0xb9b3a4, { mapa: preto ? '#5f6065' : '#f3e6cf', grama: /^liga/.test(k) ? 0 : 0.5, saia: 0.2, corta: ([x, z]) => P.VAGAS.some(({ P: V }) => beira(V, x, z) < 0) }); }
  // quadras, brinquedos e praças
  for (const [k, V] of Object.entries(M.QUADRAS)) chapa(k === 'tenis' ? 'pista' : 'terraSolta', V, k === 'tenis' ? 0.06 : 0.05, k === 'tenis' ? 0x5f8f74 : AREIA, { mapa: k === 'tenis' ? '#6fa58a' : '#ecd9ae' });
  for (const V of Object.values(M.BRINCAR)) chapa('terraSolta', V, 0.05, AREIA, { mapa: '#ecd9ae' }); chapa('bloquete', M.PRACA, 0.07, 0xa79a8c, { mapa: '#d0c3b2' }); chapa('bloquete', M.FONTES.chao, 0.08, 0x8f9aa2, { mapa: '#a9bccb' });
  // CIAEI: pátio de concreto com a descida da avenida, faixa de pedra marrom em volta do saguão, pátio de baixo e o caminho do portão
  { const C = P.C, LAJE = 0xb9b4a9; chapa('concreto', C.PATIO_C, 0.06, LAJE, { mapa: CLARO }); chapa('concreto', C.PATIO_B, 0.06, 0xb0aa9e, { mapa: CLARO }); chapa('terraSolta', C.ANEL_S, 0.05, 0xa98a6c, { mapa: '#c9a888' }); fita('concreto', denso(C.ROTA_PORTAO, 1.2), -1.7, 1.7, 0.065, LAJE, { mapa: CLARO }); zebra([1266.2, -119.4], [1271, -120.2]); }
  // faixas de pedestres da avenida: onde um caminho do parque chega na guia
  for (const x of [1378, 1562]) { const [, a, b] = ate(E, x, P.naLinha(P.EIXO_O, x)), i = Math.max(1, E.findIndex((q) => q[0] >= a)), u = E[i][0] - E[i - 1][0], v = E[i][1] - E[i - 1][1], l = Math.hypot(u, v); zebra([a + v / l * 5.2, b - u / l * 5.2], [a - v / l * 5, b + u / l * 5]); }
}
