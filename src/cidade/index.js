// Cidade nova (São Paulo): padrão na prova com `cidadePadrao: 'nova'` em PROVAS (só a Corrida da Virada). ?cidade=original volta ao
// cenário original, que continua inteiro; aqui ele apenas deixa de ser desenhado dentro da área.
// Nada de percurso, obstáculo, penalidade ou recorde passa por aqui. Documento: docs/graficos/arquitetura-final-piloto.md
import * as THREE from 'three';
import { baixarCidade, cidadePronta, montarBlocos } from './blocos.js';
import { materialDaCidade } from './materiais.js';
import { montarTheatro, gradeDoEvento } from './theatro.js';
import { criarMarcos, placasDosMarcos, geometriaDoMarco } from './marcos.js';
import { criarPraca } from './praca.js';
import { criarPontas } from './pontas.js';
import { apagarNaNeblina } from './leve.js';
import { montarFachadas, materialDasFachadas, mapaCalcado, luzNoChao } from './fachadas.js';
export { baixarCidade, cidadePronta };

export function modoCidade(busca = globalThis.location?.search || '') {
  try { const p = new URLSearchParams(busca).get('cidade'); return p === 'nova' || p === 'original' ? p : null; } catch { return null; }
}
// a prova usa a cidade nova? O endereço manda; sem nada escrito nele, vale o padrão da ficha da prova
export const usaCidadeNova = (cfg, pedida = modoCidade()) => !!cfg?.cidade3d && (pedida || cfg.cidadePadrao) === 'nova';
const sstep = (v, a, b) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

// distância (m) até a beira de um polígono convexo: positiva dentro, negativa fora. pts no sentido do arquivo
export function beiraConvexa(pts) {
  let a2 = 0; pts.forEach(([x, z], i) => { const [u, v] = pts[(i + 1) % pts.length]; a2 += x * v - u * z; });
  const s = Math.sign(a2) || 1, L = pts.map(([x, z], i) => { const [u, v] = pts[(i + 1) % pts.length], d = Math.hypot(u - x, v - z) || 1; return [-(v - z) / d * s, (u - x) / d * s, x, z]; });
  const f = (x, z) => { let m = Infinity; for (const [nx, nz, px, pz] of L) m = Math.min(m, (x - px) * nx + (z - pz) * nz); return m; };
  f.lados = L; return f;
}
// pedaços de uma linha [[x, z], ...] que ficam fora da área (corte na beira)
export function linhaFora(pts, dentro) {
  const saida = []; let atual = [];
  const corte = (a, b) => { let p = a, q = b; const da = dentro(...a); for (let k = 0; k < 24; k++) { const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; if (dentro(...m) === da) p = m; else q = m; } return p; };
  const fecha = () => { if (atual.length > 1) saida.push(atual); atual = []; };
  for (let i = 0; i < pts.length; i++) {
    if (i) { // passos curtos: a linha pode entrar e sair entre dois pontos
      const [a, b] = [pts[i - 1], pts[i]], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 6)); let p = a;
      for (let k = 1; k <= n; k++) { const q = k === n ? b : [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n], dp = dentro(...p), dq = dentro(...q); if (dp !== dq) { const c = corte(p, q); if (dq) { atual.push(c); fecha(); } else atual = [c]; } p = q; }
    }
    if (!dentro(...pts[i])) atual.push(pts[i]);
  }
  fecha(); return saida;
}

// terreno do piloto: o relevo de satélite mede o topo dos prédios (morros falsos de 15 m entre as ruas). Aqui o chão é
// preso à altura exata da pista (alturaPista; o relevo antigo é rebaixado ao lado dela nas ladeiras), às ruas em volta e ao vale, e à beira do relevo antigo (sem degrau na emenda); entre esses
// pontos ele é o mais liso possível (equação de Laplace numa grade de 5 m)
export function terrenoDoPiloto({ caixa, beira, alturaAntiga, alturaPista, distPista, amostrasPista, ruas, vale, desce }) {
  const PS = 5, [x0, z0, x1, z1] = caixa, W = Math.ceil((x1 - x0) / PS) + 3, H = Math.ceil((z1 - z0) / PS) + 3, X0 = x0 - PS, Z0 = z0 - PS;
  const h = new Float32Array(W * H), fixo = new Uint8Array(W * H), tipo = new Uint8Array(W * H);
  const idw = (x, z) => { let s = 0, w = 0; for (const [a, b, y] of amostrasPista) { const k = 1 / (((x - a) ** 2 + (z - b) ** 2) + 25) ** 2; s += y * k; w += k; } return s / w; };
  const riscar = (linhas, t) => { for (const l of linhas) for (let i = 1; i < l.length; i++) { const [ax, az] = l[i - 1], [bx, bz] = l[i], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 2.5)); for (let k = 0; k <= n; k++) { const j = Math.round((ax + (bx - ax) * k / n - X0) / PS), q = Math.round((az + (bz - az) * k / n - Z0) / PS); if (j >= 0 && q >= 0 && j < W && q < H) tipo[q * W + j] = t; } } };
  riscar(ruas, 1); riscar(vale, 2);
  for (let i = 0; i < H; i++) for (let j = 0; j < W; j++) {
    const k = i * W + j, x = X0 + j * PS, z = Z0 + i * PS, b = beira(x, z), d = distPista(x, z), ref = idw(x, z) - (tipo[k] === 2 ? desce : 0); h[k] = ref;
    if (b < PS * 1.5) { h[k] = alturaAntiga(x, z); fixo[k] = 1; }
    else if (d < 14 || tipo[k]) { const t = sstep(b, 5, d < 14 ? 30 : 45); h[k] = t >= 1 ? ref : alturaAntiga(x, z) * (1 - t) + ref * t; fixo[k] = 1; }
  }
  for (let it = 0; it < 260; it++) for (let i = 1; i < H - 1; i++) for (let j = 1; j < W - 1; j++) { const k = i * W + j; if (!fixo[k]) h[k] += 1.8 * ((h[k - 1] + h[k + 1] + h[k - W] + h[k + W]) / 4 - h[k]); }
  const grade = (x, z) => { const u = Math.min(W - 1.001, Math.max(0, (x - X0) / PS)), v = Math.min(H - 1.001, Math.max(0, (z - Z0) / PS)), j = u | 0, i = v | 0, a = u - j, b = v - i, k = i * W + j; return (h[k] * (1 - a) + h[k + 1] * a) * (1 - b) + (h[k + W] * (1 - a) + h[k + W + 1] * a) * b; };
  // na rua e na calçada da prova vale a altura exata da pista; dali o chão passa à grade (perto da beira da área, em poucos metros)
  return (x, z) => { const d = distPista(x, z), t = sstep(beira(x, z), 0, 30), w = 1 - sstep(d, 7.8 + t, 9.4 + 4 * t); return w <= 0 ? grade(x, z) : w >= 1 ? alturaPista(x, z) : alturaPista(x, z) * w + grade(x, z) * (1 - w); };
}

// altura da pista em volta dela: exata no asfalto; na calçada, a média dos pontos da pista mais perto. No lado de dentro de
// uma quina em ladeira o mesmo lugar pertence a metros diferentes da prova, com alturas diferentes: a média evita o degrau
export function alturaJuntoDaPista({ amostras, perto }) {
  const ini = amostras[0][3], passo = amostras[1][3] - ini;
  return (x, z) => {
    const p = perto(x, z), w = sstep(p.d, 3.6, 5); if (w <= 0) return p.y;
    const c = Math.round((p.s - ini) / passo), n = Math.ceil(24 / passo); let s = 0, q = 0;
    for (let i = Math.max(0, c - n); i <= Math.min(amostras.length - 1, c + n); i++) { const [a, b, y] = amostras[i], k = ((p.d * p.d + 1) / ((x - a) ** 2 + (z - b) ** 2 + 1)) ** 4; s += y * k; q += k; }
    return q ? p.y * (1 - w) + (s / q) * w : p.y;
  };
}

// a copa da árvore do jogo são bolas umas dentro das outras: tira os triângulos que ficam inteiros dentro de outra bola. O que se
// vê é exatamente o mesmo
export function semMiolo(geo) {
  const g = geo.index ? geo.toNonIndexed() : geo, P = g.attributes.position, n = P.count / 3, de = new Map(), pai = Array.from({ length: n }, (_, i) => i), raiz = (i) => { while (pai[i] !== i) i = pai[i] = pai[pai[i]]; return i; };
  for (let i = 0; i < P.count; i++) { const k = `${P.getX(i).toFixed(4)},${P.getY(i).toFixed(4)},${P.getZ(i).toFixed(4)}`, t = Math.floor(i / 3); if (de.has(k)) pai[raiz(t)] = raiz(de.get(k)); else de.set(k, t); }
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), solidos = new Map();
  for (let t = 0; t < n; t++) { a.fromBufferAttribute(P, t * 3); b.fromBufferAttribute(P, t * 3 + 1); c.fromBufferAttribute(P, t * 3 + 2); const r = raiz(t), pl = new THREE.Plane().setFromCoplanarPoints(a, b, c); if (!solidos.has(r)) solidos.set(r, []); if (Number.isFinite(pl.constant)) solidos.get(r).push(pl); }
  const fica = []; for (let t = 0; t < n; t++) { const r = raiz(t); let some = false; for (const [k, pls] of solidos) { if (k === r || pls.length < 12) continue; some = [0, 1, 2].every((e) => { a.fromBufferAttribute(P, t * 3 + e); return pls.every((p) => p.distanceToPoint(a) < -0.01); }); if (some) break; } if (!some) fica.push(t); }
  const s = new THREE.BufferGeometry(); for (const [k, at] of Object.entries(g.attributes)) { const m = at.itemSize, v = new at.array.constructor(fica.length * 3 * m); fica.forEach((t, i) => { for (let e = 0; e < 3 * m; e++) v[i * 3 * m + e] = at.array[t * 3 * m + e]; }); s.setAttribute(k, new THREE.BufferAttribute(v, m, at.normalized)); }
  return s;
}

export function criarCidade({ scene, renderer, mundo, pista, dados, nivel = 0 }) {
  const { indice } = dados, O = pista.paraLocal(...indice.origem), area = indice.area.map(([x, z]) => [O.x + x, O.z + z]), beira = beiraConvexa(area), cobre = (x, z) => beira(x, z) > 0;
  const noJogo = (l) => l.map(([x, z]) => [O.x + x, O.z + z]), caixa = [0, 1].map((e) => Math.min(...area.map((p) => p[e]))).concat([0, 1].map((e) => Math.max(...area.map((p) => p[e]))));
  const grupo = new THREE.Group(); grupo.name = 'cidade-nova'; const marcos = criarMarcos({ pista, altura: mundo.altura }), pontas = criarPontas(pista), nivelMasp = marcos.nivelar(mundo.alturaBase), praca = criarPraca({ pista, mundo, alem: (x, z, h) => nivelMasp(x, z, pontas.nivelar(x, z, h)), nivel }); let material = null, malhas = [], monumentos = [], arvores = null, altura = null, ms = 0, matPredios = null, conta = null, pisos = [], texCalcada = null, matLuz = null;
  // o chão antigo (satélite) é recortado dentro da área por planos de corte no material dele, sem mexer em src/mundoReal.js
  const planos = beira.lados.map(([nx, nz, px, pz]) => new THREE.Plane(new THREE.Vector3(-nx, 0, -nz), px * nx + pz * nz)), casinhas = [], cortados = new Set(), corteAntes = renderer.localClippingEnabled; let procurar = 40;
  function cortarChao() {
    scene.traverse((o) => { const m = o.material; if (o.isMesh && m?.onBeforeCompile && !cortados.has(m) && String(m.onBeforeCompile).includes('uSat')) { m.clippingPlanes = planos; m.clipIntersection = true; m.needsUpdate = true; cortados.add(m); } });
  }
  // trechos da pista (em s) dentro da área: ali a calçada é a da cidade nova
  const trechos = []; if (Number.isFinite(pista.total)) for (let s = 0, a = null; s <= pista.total + 1; s += 1) { const q = pista.em(Math.min(s, pista.total)), d = cobre(q.x, q.z) && s < pista.total; if (d && a === null) a = s; if (!d && a !== null) { trechos.push([a, s]); a = null; } }
  return {
    cobre, trechos, grupo, marcos, praca,
    naPonta: (x, z, folga) => pontas.dist(x, z) < folga, // na reta antes da largada ou depois da chegada
    placas: (lista) => placasDosMarcos(lista, pista),
    // onde não entra casa, árvore nem prédio genérico: a área nova e o contorno dos pontos turísticos
    ocupa: (x, z) => cobre(x, z) || pontas.dist(x, z) < 14 || marcos.ocupa(x, z) || praca.ocupa(x, z),
    // prédio do mapa antigo: sai quando a média dos cantos cai na área (a mesma regra do gerador)
    cobrePredio: (pts) => marcos.cobrePredio(pts) || cobre(pts.reduce((t, q) => t + q[0], 0) / pts.length, pts.reduce((t, q) => t + q[1], 0) / pts.length),
    // caixa dos monumentos que entram na calçada (geometria intacta; docs: opções para a quina do Theatro)
    monumentoEm: (x, z) => indice.interferencias.some((q) => { if (!q.monumento) return false; const p = pista.paraLocal(...q.lugar); return Math.hypot(p.x - x, p.z - z) < 8; }),
    // chão onde as coisas pisam (com a guia: 7 cm junto à pista, 15 cm na cidade); null fora da área
    altura(x, z) { if (!altura || !cobre(x, z)) return null; const p = mundo.perto(x, z), d = p.i < 0 ? 99 : p.d; return altura(x, z) + (d < 4 ? 0 : 0.07 + 0.08 * sstep(d, 11, 19)); },
    // quanto subir (ou descer) o DESENHO do corredor em relação ao asfalto quando ele corre na calçada (guia, e a rampa do lado de dentro
    // das quinas em ladeira). Só a imagem: posição, pulo, colisão, GPS e penalidade continuam no eixo da prova
    degrau(x, z, d, yPista) {
      const k = sstep(Math.abs(d), 2.6, 3.4); if (k <= 0 || !altura || !cobre(x, z)) return 0;
      const p = mundo.perto(x, z), h = altura(x, z) + sstep(p.d, 3.9, 4.3) * (0.07 + 0.08 * sstep(p.d, 11, 19)); // na quina fechada o asfalto sob o pé é o do trecho mais perto
      return k * Math.min(1, Math.max(-0.5, h - yPista));
    },
    // reconstrução urbana sem as ruas de dentro da área e do asfalto da praça (cópia: os dados originais ficam como estão)
    semAArea(urb) {
      const dentro = (X, Z) => cobre(...mundo.deDados(X, Z)), semRua = (X, Z) => { const q = mundo.deDados(X, Z); return cobre(...q) || praca.noAsfalto(...q) || pontas.noEixo(...q); }, centro = (p) => dentro(p.reduce((t, q) => t + q[0], 0) / p.length, p.reduce((t, q) => t + q[1], 0) / p.length);
      // a outra pista da avenida está no mapa como ponte (sobre o córrego): ia reta de ponta a ponta enquanto a da prova desce com o chão, e
      // entre as duas ficava uma parede de grama de até 3 m. Ponte que corre ao lado da prova acompanha o chão, como rua comum
      const aoLado = (l) => { let n = 0, k = 0; for (let i = 1; i < l.length; i++) { const [a, b] = l[i - 1], [c, d] = l[i], m = Math.max(1, Math.ceil(Math.hypot(c - a, d - b) / 8)); for (let j = 0; j < m; j++) { n++; if (pista.pertoDe(...mundo.deDados(a + (c - a) * j / m, b + (d - b) * j / m), 60).dist < 32) k++; } } return n > 3 && k / n > 0.6; };
      // elevado que passa por cima da prova (o Minhocão, 3,73 km): a rua do jogo não tem dois andares e ele descia em parede até a calçada.
      // Sai o pedaço que cruza; embaixo dele o mapa já tem a avenida do chão
      const cruza = (l) => l.some(([a, b], i) => { const [c, d] = l[i + 1] || [a, b], m = Math.max(1, Math.ceil(Math.hypot(c - a, d - b) / 6)); for (let j = 0; j <= m; j++) if (pista.pertoDe(...mundo.deDados(a + (c - a) * j / m, b + (d - b) * j / m), 40).dist < 18) return true; return false; });
      return { ...urb, ruas: (urb.ruas || []).filter((r) => !(r[3] && r[2] === 'trunk' && cruza(r[1]))).map((r) => (r[3] && aoLado(r[1]) ? [...r.slice(0, 3), 0, ...r.slice(4)] : r)).flatMap((r) => linhaFora(pontas.desviar(r[1].map(([X, Z]) => mundo.deDados(X, Z)), r[0]).map(([x, z]) => mundo.paraDados(x, z)), semRua).map((l) => [r[0], l, ...r.slice(2)])), aguas: (urb.aguas || []).filter((p) => !centro(p)), campos: (urb.campos || []).filter((p) => !centro(p)) };
    },
    // a qualidade caiu no meio da corrida: vale já para o detalhe do monumento (as texturas esperam a próxima largada)
    definirNivel(n) { for (const m of monumentos) m.userData.definirQualidade(n); },
    montar() {
      const t0 = performance.now(), am = []; for (const [a, b] of trechos) for (let s = Math.max(0, a - 40); s <= Math.min(pista.total, b + 40); s += 1) { const q = pista.em(s); am.push([q.x, q.z, q.y, s]); }
      const naPista = alturaJuntoDaPista({ amostras: am, perto: (x, z) => { const p = mundo.perto(x, z); return { d: p.d, s: p.s, y: p.ra - mundo.Y0 }; } });
      altura = terrenoDoPiloto({ caixa, beira, alturaAntiga: mundo.altura, alturaPista: naPista, distPista: (x, z) => { const p = mundo.perto(x, z); return p.i < 0 ? 999 : p.d; }, amostrasPista: am.filter((_, i) => i % 5 === 0), ruas: indice.ruas.map(noJogo), vale: indice.vale.linhas.map(noJogo), desce: indice.vale.desce });
      material = materialDaCidade(nivel); ({ malhas, pisos } = montarBlocos({ dados, O, altura, material })); grupo.add(...malhas);
      monumentos = dados.monumentos.map((q) => montarTheatro({ ...q, O, altura, material, qualidade: nivel })); if (monumentos.length) grupo.add(...monumentos); for (const f of indice.grades || []) grupo.add(gradeDoEvento({ pista, altura: (x, z) => altura(x, z), ficha: f, material }));
      marcos.montar(material); grupo.add(marcos.grupo);
      scene.add(grupo); renderer.localClippingEnabled = true; ms = Math.round(performance.now() - t0);
    },
    // prédios comuns da prova inteira. lista: [{ pts, h, t, s, d, dist }] do mapa (d = distância de cada canto à pista), fora da área; os de dentro vêm do indice.json (com partes,
    // furos e o piso de cada um). Fora, o piso é o chão do canto mais perto da pista (a calçada que o corredor vê) e a parede desce até o
    // ponto mais baixo embaixo do prédio. verdes: áreas do mapa que continuam com grama
    erguer(lista, verdes = [], noite = true) {
      const t0 = performance.now(), dist = ([x, z]) => pista.pertoDe(x, z).dist, menor = (v) => Math.min(...v);
      const fora = lista.map((b) => { const h = b.pts.map(([x, z]) => mundo.altura(x, z)), fundo = menor(h); return { ...b, aneis: [b.pts], fundo, rua: Math.min(h[b.d.indexOf(menor(b.d))], fundo + 6) }; });
      const aqui = indice.predios.map((q) => { const aneis = q.p.map(noJogo), p = aneis[0], c = pista.pertoDe(p.reduce((t, v) => t + v[0], 0) / p.length, p.reduce((t, v) => t + v[1], 0) / p.length); return { aneis, fundo: menor(p.map(([x, z]) => altura(x, z))), rua: pisos[q.k - 1], h: q.h, h0: q.h0, tipo: q.tipo, partes: q.partes, s: c.s, dist: menor(p.map(dist)) }; });
      const chao = (x, z) => this.altura(x, z) ?? mundo.altura(x, z), todos = fora.concat(aqui, marcos.vizinhos()), r = montarFachadas(todos, { chao, pertoDe: (x, z) => { const p = pista.pertoDe(x, z), e = pista.em(p.s); return { dist: p.dist, x: e.x, z: e.z }; } });
      matPredios ||= materialDasFachadas(nivel); const g = new THREE.Group(); g.name = 'fachadas';
      for (const geo of r.geometrias) { const m = new THREE.Mesh(geo, matPredios); m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; g.add(m); }
      if (noite) { const l = luzNoChao(r.luzes, chao); matLuz = l[0]?.material; if (l.length) g.add(...l.map(apagarNaNeblina)); }
      const c = mapaCalcado(todos.map((b) => b.aneis[0]), verdes); texCalcada?.dispose(); texCalcada = new THREE.DataTexture(c.dados, c.W, c.H, THREE.RedFormat); texCalcada.magFilter = texCalcada.minFilter = THREE.LinearFilter; texCalcada.unpackAlignment = 1; texCalcada.needsUpdate = true; mundo.calcar(texCalcada, c.info, praca.pintar()); praca.montar(grupo, geometriaDoMarco, material, noite);
      conta = { ...r.conta, quarteiroes: r.geometrias.length, triangulos: r.geometrias.reduce((t, q) => t + q.index.count / 3, 0), ms: Math.round(performance.now() - t0) }; return g;
    },
    // árvores do mapa dentro da área, num desenho só (o modelo é o do jogo)
    plantar(geometria, mat) {
      { const l = marcos.arvores(); if (l.length) { const o = new THREE.InstancedMesh(semMiolo(geometria), mat, l.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); l.forEach(([x, y, z], i) => { const k = 1.3 + ((i * 37) % 10) / 12; o.setMatrixAt(i, m4.compose(new THREE.Vector3(x, y, z), q.setFromEuler(e.set(0, i * 2.4, 0)), new THREE.Vector3(k, k * 1.1, k))); }); o.computeBoundingSphere(); o.name = 'arvores-do-masp'; grupo.add(o); } }
      if (!indice.arvores.length) return; const im = arvores = new THREE.InstancedMesh(semMiolo(geometria), mat, indice.arvores.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
      indice.arvores.forEach(([x, z], i) => { const X = O.x + x, Z = O.z + z, k = 1.1 + ((i * 37) % 10) / 14; m4.compose(new THREE.Vector3(X, altura(X, Z), Z), q.setFromEuler(e.set(0, i * 2.4, 0)), new THREE.Vector3(k, k * 1.1, k)); im.setMatrixAt(i, m4); });
      im.castShadow = true; im.computeBoundingSphere(); grupo.add(im);
    },
    // casinhas automáticas do satélite (8 mil, desenhadas sempre, com sombra): não existem no centro. Enquanto o corredor está
    // bem dentro da área elas ficam desligadas; na chegada e na saída, voltam. Os pedaços do chão antigo aparecem aos
    // poucos: procura o material deles nos primeiros quadros
    atualizar(x, z) {
      if (!casinhas.length) scene.getObjectByName('mundoReal')?.children.forEach((o) => { if (o.isInstancedMesh && o.castShadow && o.geometry.attributes.position.count <= 36) casinhas.push(o); });
      marcos.atualizar(x, z); praca.atualizar(x, z);
      if (arvores) arvores.castShadow = indice.arvores.some(([a, b]) => Math.hypot(O.x + a - x, O.z + b - z) < 45); // a sombra do jogo alcança 24 m em volta do corredor
      const dentro = beira(x, z) > 30; for (const o of casinhas) o.visible = !dentro;
      if (procurar > 0 && procurar-- % 4 === 0 || !cortados.size) cortarChao(); },
    info: () => ({ blocos: malhas.length, triangulos: Math.round(malhas.reduce((t, m) => t + m.geometry.index.count / 3, 0)), marcos: marcos.info(), praca: praca.info(), predios: conta, theatro: monumentos.map((m) => ({ chao: +m.userData.chao.toFixed(2), ...m.userData.escolha, triangulos: m.userData.triangulos() })), texturasMB: +(material.userData.bytes / 1048576).toFixed(1), montagemMs: ms, chaoCortado: cortados.size, trechos }),
    descartar() {
      scene.remove(grupo); matLuz?.dispose(); marcos.descartar(); praca.descartar(); grupo.traverse((m) => { if (m.isInstancedMesh) m.dispose(); else m.geometry?.dispose(); }); material?.userData.descartar(); matPredios?.userData.descartar(); texCalcada?.dispose();
      for (const o of casinhas) o.visible = true;
      for (const m of cortados) { m.clippingPlanes = null; m.clipIntersection = false; m.needsUpdate = true; } renderer.localClippingEnabled = corteAntes;
    }
  };
}
