// O quarteirão do Lago dos Pedalinhos, da Rua Miguel Domingues até pouco depois da ponte onde começa a raia de remo. Só dados e contas; quem monta é pedalinhos.js e quem dá a altura é pedalinhos-relevo.js.
// MEDIDO: contornos do OpenStreetMap (pedalinhos-mapa.js) e alturas do satélite Copernicus, um ponto a cada 30 m. APROXIMADO: níveis de cada quadra e prédio (o do satélite no meio deles), largura dos caminhos, vertedouro entre o lago e a raia,
// espécie e lugar das árvores. PROVISÓRIO até chegarem as fotos do dono: prédios, quiosques, brinquedos, piscina e pontes entram como volumes lisos.
import * as M from './pedalinhos-mapa.js';
import * as Q from './quarteirao-lugares.js';
import * as K from './crianca-lugares.js';
import * as C from './ciaei-lugares.js';
const { acaso, ate, beira, dentroDe, macia, paralela, sv } = Q;
export { M, K, C };

const lisa = (P, n) => macia([...P, P[0]], n).slice(0, -1), em = (P, x) => { let i = 1; while (i < P.length - 1 && P[i][0] < x) i++; const [a, b] = [P[i - 1], P[i]], t = (x - a[0]) / (b[0] - a[0] || 1); return a[1] + (b[1] - a[1]) * Math.max(0, Math.min(1, t)); };
export const naLinha = em;

// ─── emenda com o quarteirão do velódromo: a beira de fora da calçada da Rua Miguel Domingues; dali para a frente quem desenha é este arquivo ───
// Do outro lado das avenidas o bairro que já existia continua valendo até x = ATE_V; depois dele o resto é daqui.
export const ATE_V = 1316;
const COSTURA = [[-900, 1196], [-368, 1196], [-358, 1187], [-345, 1181.4], ...Q.PISTA_L.filter(([, z]) => z > -342 && z < -46).map(([x, z]) => [z, x + 7.4]).sort((a, b) => a[0] - b[0]), [-44, 1184], [900, 1184]];
export const costura = (z) => { let i = 1; while (i < COSTURA.length - 1 && COSTURA[i][0] < z) i++; const [a, b] = [COSTURA[i - 1], COSTURA[i]]; return a[1] + (b[1] - a[1]) * Math.max(0, Math.min(1, (z - a[0]) / (b[0] - a[0]))); };

// ─── água ───
export const NIVEL_LAGO = -10.75, NIVEL_RAIA = -14.25; // meio de 845 e 1.064 pontos do satélite dentro de cada água
/** a ponta de cá é a da Rua Miguel Domingues, que já estava feita */
export const LAGO = lisa([...M.LAGO.slice(0, 2), [1190, -240], [1183.4, -252], [1184, -269.6], ...M.LAGO.slice(6)], 4), RAIA = lisa(M.RAIA.filter(([x]) => x < 2300), 5);
/** vertedouro debaixo da segunda ponte: a água do lago passa por cima da soleira e cai 3,5 m até a raia (APROXIMADO: falta foto) */
export const VERTE = { x0: 1652.6, x1: 1668, z0: -322.5, z1: -307.5, topo: NIVEL_LAGO - 0.06 };

// ─── avenidas ───
const passo = (x0, x1, n, f) => Array.from({ length: Math.round((x1 - x0) / n) + 1 }, (_, i) => { const x = x0 + (x1 - x0) * i / Math.round((x1 - x0) / n); return [x, f(x)]; });
/** meio da avenida do sul: sai da linha do quarteirão do velódromo e chega à do mapa em 60 m */
export const EIXO_O = macia(passo(1178, 2290, 12, (x) => { const k = sv((x - 1186) / 60); return em(Q.EIXO_S, Math.min(1338, x)) * (1 - k) + em(M.AV_O, x) * k; }), 4);
/** guia do lado do parque da avenida de lá, e o meio dela (10,9 m de guia a guia) */
export const GUIA_L = macia(passo(1186, 2214, 12, (x) => { const k = sv((x - 1190) / 60); return em(Q.GUIA_N, Math.min(1338, x)) * (1 - k) + (em(M.AV_L, x) + 5.45) * k; }), 4), EIXO_L = paralela(GUIA_L, -5.45);
/** beira de fora das calçadas de fora: [avenida do sul, avenida de lá] */
const SUL = EIXO_O.map(([x, z]) => [x, z + 9.2]), NORTE = GUIA_L.map(([x, z]) => [x, z - 14.2]);
export const beiraSul = (x) => em(SUL, x), beiraNorte = (x) => em(NORTE, x);
export const noNovoP = (x, z, folga = 0) => x > 1160 && x > costura(z) + folga && (x > ATE_V + folga || z < beiraSul(x) - folga && z > beiraNorte(x) + folga);
/** afasta uma linha da outra até `m` metros, para o lado em que ela está */
const afasta = (P, O, m, lado) => P.map(([x, z]) => { const [d, px, pz, l] = ate(O, x, z); if (d >= m && l === lado) return [x, z]; const i = Math.max(1, O.findIndex((p) => p[0] >= px)), [a, b] = [O[i - 1], O[i]], u = b[0] - a[0], v = b[1] - a[1], L = Math.hypot(u, v) || 1; return [px - v / L * m * lado, pz + u / L * m * lado]; });
/** ciclovias dos dois lados, pelo mapa; onde o mapa as encosta na avenida, 7,9 m do meio dela */
export const CICLO_O = macia(afasta(M.CICLO_O.slice(1).filter(([x]) => x < 2280), EIXO_O, 7.9, -1), 4), CICLO_L = macia(afasta(M.CICLO_L.filter(([x]) => x > 1190 && x < 2200), EIXO_L, 8.1, 1), 4);
/** calçada da avenida do sul na frente da Secretaria de Educação, onde não há ciclovia */
export const CALCADA_O = paralela(EIXO_O, -6.9).filter(([x]) => x > 1184 && x < 1372);

// ─── caminhos do parque: [linha, meia largura, piso] ───
const L_ = (o) => Object.entries(o), semCurto = L_(M.CAMINHOS);
const LARGO = { A_1502519670: 1.25, A_506316665: 1.3, A_506470210: 1.3, A_1512614917: 1.3, A_506470203: 1.2, A_506316664: 1.1, A_506316662: 1.1, A_1509787315: 1.1, L_1502519673: 1.2, L_1018830040: 1.25, L_870591305: 1.2, L_506470216: 1.2 };
export const CAMINHOS = [...semCurto.filter(([k]) => !['A_1414052885', 'A_1414052886', 'A_1414052887', 'A_1414052888', 'A_1539057743', 'A_1502519672', 'A_1502519671'].includes(k)), ...L_(M.CAMINHOS_L).filter(([k]) => !['L_1502535041', 'L_1527655875'].includes(k))].map(([k, P]) => ({ k, P: macia(P.filter(([x]) => x < 2240), 2.5), m: LARGO[k] ?? 0.9 })).filter(({ P }) => P.length > 1);
/** ligações com o que já existe: a calçada da Rua Miguel Domingues */
CAMINHOS.push({ k: 'liga1', P: macia([[1163.6, -165.4], [1167, -168], [1176, -176], [1190, -180.9]], 2.5), m: 1 }, { k: 'liga2', P: macia([[1168.2, -201], [1172, -195], [1179, -187], [1190, -180.9]], 2.5), m: 1 });
export const PONTES = M.PONTES.map(([a, b], i) => ({ a, b, m: [1.25, 1.5][i], l: Math.hypot(b[0] - a[0], b[1] - a[1]) }));
/** [metros ao longo, metros para o lado] de um ponto em relação à ponte */
export const naPonte = (p, x, z) => { const u = (p.b[0] - p.a[0]) / p.l, v = (p.b[1] - p.a[1]) / p.l, dx = x - p.a[0], dz = z - p.a[1]; return [dx * u + dz * v, -dx * v + dz * u]; };
/** os dois lances de escada do mapa: pontas e meia largura */
export const DEGRAUS = [...M.DEGRAUS.map(([a, b]) => ({ a, b, m: 1.3, l: Math.hypot(b[0] - a[0], b[1] - a[1]) })), C.ESCADA_C];

// ─── ruas de serviço e estacionamentos ───
export const SERVICO = [...L_(M.SERVICO_O), ...L_(M.SERVICO_L)].map(([k, P]) => ({ k, P: macia(k === '891855669' ? P.filter(([x]) => x < 1900) : P, 2.5), m: k === '665003275' ? 2.7 : 2.5 }));
export const VAGAS = Object.entries(M.VAGAS).map(([k, P]) => ({ k, P }));
/** ruas do lado de fora: [linha, largura] */
const fora = (o) => Object.values(o).map((P) => [macia(P, 6), 7]);
export const RUAS_P = [...fora(M.RUAS_O).map(([P, l]) => [P.filter(([, z]) => z < 380), l]), ...fora(M.RUAS_L).map(([P, l]) => [P.filter(([, z]) => z > -700), l]), ...Object.entries(M.VIA_O).map(([k, P]) => [macia(P, 4), /^servico/.test(k) ? 5.5 : 7.4]), [macia(M.SOSTER, 4), 7]].filter(([P]) => P.length > 1);

// ─── níveis planos: [contorno, folga plana em volta, metros para sumir, altura certa (sem ela, a do satélite no meio)] ───
/** estes quatro prédios do mapa são do Parque da Criança: níveis e desenho em crianca-lugares.js */
export const DA_CRIANCA = ['criancaA', 'criancaB', 'criancaC', 'sanitarios'];
export const PLANOS = { ...Object.fromEntries(Object.entries(M.QUADRAS).map(([k, P]) => [k, [P, 1.6, 5]])), bichos: [M.BRINCAR.bichos, 1.2, 5], areia: [M.BRINCAR.areia, 1, 4], areiaS2: [M.BRINCAR.areiaS, 1, 4], fonte: [M.FONTES.chao, 1, 4], praca: [M.PRACA, 0.6, 5], ...Object.fromEntries(Object.entries(M.PREDIOS).filter(([k]) => !DA_CRIANCA.includes(k) && !/ciaei/.test(k)).map(([k, P]) => [k, [P, 1.5, 6]])), ...Object.fromEntries(Object.entries(M.VIZINHOS).map(([k, P]) => ['v' + k, [P, 1.5, 6]])), posto: [M.POSTO, 6, 7], ciaei: [C.PLANO_C, 0, 13, C.CHAO_C], ciaeiBaixo: [C.PATIO_B, 0, 4, C.CHAO_B] };

// ─── até onde se anda: das guias das duas avenidas, da rua que já existia até a raia de remo ───
export const FIM = 1748; // dali para a frente é a raia de remo, o próximo trecho
const PO = Q.PISTA_O.map(([x, z]) => [z, x]).sort((a, b) => a[0] - b[0]);
export const limiteSulP = (x) => (x < 1186 ? em(Q.EIXO_S, x) : em(EIXO_O, x)) - 5.55, limiteNorteP = (x) => (x < 1186 ? em(Q.GUIA_N, x) : em(GUIA_L, x)) + 0.35;
export const noLimiteP = (x, z) => x > 1120 && x < FIM && x > em(PO, z) - 9 /* por cima do limite de lá: sem isso sobrava um degrau sem dono na esquina */ && z < limiteSulP(x) && z > limiteNorteP(x);

// ─── postes: [x, z, giro] ao longo das ciclovias e do calçadão da frente da Secretaria ───
const longeDe = (L, d) => ([x, z]) => L.every(([P, m]) => ate(P, x, z)[0] > m + d);
const CRUZA = [...SERVICO.map(({ P, m }) => [P, m]), ...RUAS_P.map(([P, l]) => [P, l / 2])];
export const POSTES_O = [...Q.emLinha(CALCADA_O, 34, 1.5, 12), ...Q.emLinha(CICLO_O, 34, 2.9, 20)].filter(([x]) => x < 1900).filter(longeDe(CRUZA, 1.5)), POSTES_L = Q.emLinha(CICLO_L, 34, -2.9, 18).filter(([x]) => x < 1900).filter(longeDe(CRUZA, 1.5));
/** postes baixos nos caminhos principais de dentro do parque */
export const POSTES_P = CAMINHOS.filter(({ m, k }) => m > 1.05 && !/^liga/.test(k)).flatMap(({ P, m }, i) => Q.emLinha(P, 30, m + 0.7, 9 + (i * 7) % 12)).filter(([x]) => x < FIM).filter((p, i, L) => L.findIndex((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 14) === i);

// ─── árvores: [x, z, raio, altura, 0, , espécie]. MEDIDO: as do mapa e os quadrinhos de 10 m que o satélite dá como copa fechada; APROXIMADO: as soltas do gramado, a espécie e o tamanho de todas ───
const T = (x, z, r, h, n) => [x, z, r, h, 0, undefined, n], LONGE = [...CAMINHOS.map(({ P, m }) => [P, m + 0.9]), ...CRUZA.map(([P, m]) => [P, m + 2.2]), [EIXO_O, 9.6], [EIXO_L, 9.2], [CICLO_O, 3.4], [CICLO_L, 3.4], ...PONTES.map(({ a, b }) => [[a, b], 4])], CAIXAS = LONGE.map(([P, m]) => [P, m, Math.min(...P.map((p) => p[0])) - m, Math.max(...P.map((p) => p[0])) + m, Math.min(...P.map((p) => p[1])) - m, Math.max(...P.map((p) => p[1])) + m]);
const AREAS = [...Object.values(PLANOS).map(([P, f]) => [P, f + 1]), ...VAGAS.map(({ P }) => [P, 1.6]), [LAGO, 2], [RAIA, 2.4], [C.GRAMADO_C, 1]];
/** lugar onde cabe um tronco */
export const cabe = (x, z, r = 0) => noNovoP(x, z, 1.5) && !K.naCercaK(x, z, 1) && !CAIXAS.some(([P, m, a, b, c, d]) => x > a && x < b && z > c && z < d && ate(P, x, z)[0] < m) && !AREAS.some(([P, m]) => beira(P, x, z) < m + r);
const noBairro = (x, z) => z > beiraSul(x) || z < beiraNorte(x);
export const copaEm = (x, z) => { const { x0, z0, p, nx, nz, h } = M.COPAS, i = Math.floor((x - x0) / p), j = Math.floor((z - z0) / p); return i >= 0 && j >= 0 && i < nx && j < nz && (parseInt(h[j][i >> 2], 16) >> (3 - (i & 3))) & 1; };
const DA_COPA = []; for (let j = 0; j < M.COPAS.nz; j++) for (let i = 0; i < M.COPAS.nx; i++) { const x = M.COPAS.x0 + i * 10 + 5, z = M.COPAS.z0 + j * 10 + 5; if (!copaEm(x, z)) continue; for (const k of noBairro(x, z) ? [0] : [0, 1]) { const n = i * 131 + j * 7 + k * 3001, u = x + (k ? 2.6 : -2.2) + (acaso(n, 1) - 0.5) * 5, v = z + (k ? -2.4 : 2.4) + (acaso(n, 2) - 0.5) * 5; if (cabe(u, v)) DA_COPA.push(T(u, v, 3.6 + acaso(n, 3) * 1.9, 7.4 + acaso(n, 4) * 3.6, ['mata', 'larga', 'sibipiruna', 'mangueira', 'tipuana', 'mata'][Math.floor(acaso(n, 5) * 6)])); } }
const SOLTAS = []; for (let z = -436; z < -24; z += 15) for (let x = 1190; x < 2240; x += 15) { const n = Math.round(x * 3 + z * 17), u = x + (acaso(n, 1) - 0.5) * 12, v = z + (acaso(n, 2) - 0.5) * 12; if (acaso(n, 7) > (x > FIM + 120 ? 0.3 : 0.4) || noBairro(u, v) || !cabe(u, v, 0.6) || copaEm(u, v)) continue; SOLTAS.push(T(u, v, 2.8 + acaso(n, 3) * 1.8, 5.8 + acaso(n, 4) * 3, ['sibipiruna', 'larga', 'tipuana', 'ipeRosa', 'larga', 'palmeira', 'ipeAmarelo', 'moca'][Math.floor(acaso(n, 5) * 8)])); }
export const ARVORES_P = [...M.ARVORES.filter(([x, z]) => cabe(x, z)).map(([x, z], i) => T(x, z, 3.6 + acaso(i, 41) * 1.2, 7 + acaso(i, 42) * 2, ['larga', 'sibipiruna', 'tipuana'][i % 3])), ...DA_COPA, ...SOLTAS].filter(([x, z], i, L) => !L.slice(0, i).some((q) => Math.hypot(q[0] - x, q[1] - z) < 4.2)).map((q) => (C.mudaNova(q[0], q[1]) ? [q[0], q[1], q[2] * 0.66, q[3] * 0.52, ...q.slice(4)] : q)); // entre o CIAEI e o lago as árvores ainda são baixas: a torre aparece por cima delas (foto do outro lado do lago)
/** árvores plantadas do Parque da Criança e do CIAEI, vistas nas fotos */
export const ARVORES_K = [...K.PALMEIRAS.map((q, i) => [q, 1.5 + acaso(i, 81) * 0.5, 3.6 + acaso(i, 82) * 1.5, 'palmeira']), ...K.PALMEIRAS_P.map((q, i) => [q, 1.7, 5 + acaso(i, 83) * 2, 'palmeira']), ...K.SIBIPIRUNAS.map((q, i) => [q, 3.4 + acaso(i, 84), 6.6 + acaso(i, 85) * 1.6, 'sibipiruna'])].map(([q, r, h, n]) => T(...K.daCrianca(...q), r, h, n)).filter(([x, z]) => noNovoP(x, z, 1)).concat(C.PALMEIRAS_C.map(([x, z, h]) => T(x, z, 1.8, h, 'palmeira')), C.MUDAS_C.map(([x, z, r, h]) => T(x, z, r, h, 'larga')));
/** fila de ciprestes atrás do parque da criança: [x, z, altura, raio] */
export const CIPRESTES_P = Q.emLinha(M.CIPRESTES, 2.6, 0, 1).filter(([x, z]) => !K.naCercaK(x, z, 1)).map(([x, z], i) => [x, z, 5.4 + acaso(i, 71) * 1.4, 0.95 + acaso(i, 72) * 0.2]);

// ─── lugares no mapa e de onde se olha cada um: [x, z de quem chega, x, z de para onde olha] ───
const meio = (P) => [P.reduce((s, p) => s + p[0], 0) / P.length, P.reduce((s, p) => s + p[1], 0) / P.length];
export const LUGARES_P = [['Lago dos Pedalinhos', 1430, -240, 70], ['Ponte do Lago', 1303, -216, 30], ['Parque da Criança', ...K.daCrianca(103, 78), 30], ['Labirinto', ...K.daCrianca(53, 76), 20], ['Piscina das Crianças', ...K.daCrianca(25, 15), 30], ['Toboágua', ...K.daCrianca(...K.doToboagua(4, 11)), 30], ['Playground dos Bichos', ...meio(M.BRINCAR.bichos), 24], ['Praça da Fonte', ...meio(M.PRACA), 22], ['Quadras de Areia', ...meio(M.QUADRAS.areiaN), 34], ['Quadra de Tênis', ...meio(M.QUADRAS.tenis), 24], ['Ponte da Raia', 1656, -314, 24], ['CIAEI', 1224.6, -101, 30], ['Secretaria de Educação', 1262, -113, 30]];
export const CREDITO = 'Lago dos Pedalinhos: contornos © colaboradores do OpenStreetMap (ODbL); alturas Copernicus DEM; copas ESA WorldCover';
