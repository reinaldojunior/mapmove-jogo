// Torcida nova nas provas com `mundoVivo`: a gente do trecho de 50 m (src/gente.js) atrás da grade de sempre.
// Quem decide onde há grade continua sendo o cenário (posicionarCenario, em main.js: travessa, lago, surpresa, outra pista...).
// Aqui: quem fica em cada grade, na altura do chão daquele ponto; a grade acompanha a ladeira; ninguém fica no caminho entre
// a câmera e a pista que vem depois da curva; e a torcida se anima quando o corredor passa.
import * as THREE from 'three';
import { carregarGente, relogioDaGente } from './gente.js';

const BASE = '/modelos/torcida/';
// por qualidade (alta, média, baixa): até onde usa o modelo detalhado, até onde há gente e quantos por grade de 6,6 m
export const NIVEL = [{ perto: 18, longe: 190, gente: 6 }, { perto: 11, longe: 170, gente: 5 }, { perto: 6, longe: 150, gente: 4 }];
const CORES = [0xd93434, 0xf0b428, 0x2a78cf, 0x2a9d62, 0xef8426, 0x7e4cba, 0xf4f1ea, 0xe0588f, 0x20a6a6, 0x9fb62f].map((h) => new THREE.Color(h));
const CALMOS = ['claphands_01', 'claphands_02', 'wave_01', 'wave_02', 'idle_neutral_01', 'claphands_01', 'cell_phone_textmessage'], FESTA = ['cheer_01', 'cheer_02', 'cheer_03', 'cheer_04', 'cheer_05'];
// m: com o chão mais baixo que a rua além de DEGRAU, a torcida fica num tablado de evento na altura da calçada (dentro do buraco não se vê
// a prova); além de FUNDO, não há torcida
export const DEGRAU = 0.45, FUNDO = 1.9, CALCADA = 0.06;
export const ALTURA_GENTE = 1.85, ALTURA_CAMERA = 4.3, ATRAS_CAMERA = 7.6;

let gente = null, pedido = null;
export const generoDe = (id) => gente?.pessoas[id]?.g;
// baixa uma vez por sessão (2,2 MB); sem rede, quem chama fica com a torcida antiga
export function carregarTorcida(nivel = 0) {
  if (!pedido) pedido = carregarGente(BASE, { max: 64, aniso: nivel >= 2 ? 2 : 4 }).then((g) => { gente = g; return g; }).catch((e) => { pedido = null; throw e; });
  return pedido;
}
export const torcidaPronta = () => !!gente;

// sorteio fixo por grade: o mesmo metro mostra sempre as mesmas pessoas
export function sorteio(a) { let t = Math.imul(Math.round(a * 97) ^ 0x9e3779b9, 1540483477) >>> 0; return () => { t = (t + 0x6d2b79f5) >>> 0; let r = Math.imul(t ^ (t >>> 15), 1 | t); r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r; return ((r ^ (r >>> 14)) >>> 0) / 4294967296; }; }

// quem fica atrás de uma grade: `ao` = metros ao longo dela (−3,3 a 3,3), `fora` = metros para fora da pista
export function sortearGrade(s, lado, ids, quantos) {
  const R = sorteio(s * 2 + (lado > 0 ? 1 : 0)), L = [], frente = Math.min(4, quantos), usados = [];
  const quem = () => { let id, n = 0; do id = ids[Math.floor(R() * ids.length)]; while (usados.includes(id) && n++ < 20); usados.push(id); return id; };
  const por = (ao, fora) => L.push({ id: quem(), ao, fora, giro: (R() - 0.5) * 0.7, calmo: CALMOS[Math.floor(R() * CALMOS.length)], festa: FESTA[Math.floor(R() * FESTA.length)], cor: Math.floor(R() * CORES.length), vel: 0.88 + R() * 0.28, fase: R(), escala: 0.96 + R() * 0.08, sorte: R() });
  for (let i = 0; i < frente; i++) por(-2.75 + (5.5 / Math.max(1, frente - 1)) * i + (R() - 0.5) * 0.7, 0.5 + R() * 0.3);
  for (let i = frente; i < quantos; i++) por(-2.2 + 2.2 * (i - frente) + (R() - 0.5) * 1.2, 1.3 + R() * 0.7);
  return L;
}

// a pessoa em (x, y, z) fica entre a câmera e a pista à frente? `em(s)` = { x, y, z, ang }. Só importa na curva: na reta ela
// está sempre ao lado. Confere a câmera de 4 em 4 m, dos últimos 56 m até a própria pessoa, olhando de 8 a 40 m adiante
export function tapaVista(em, s, x, y, z, { ate = 56, raio = 0.45, meia = 2.6 } = {}) {
  let vira = 0; const a0 = em(s - ate).ang;
  for (let k = -ate; k <= 44; k += 8) { const d = em(s + k).ang - a0; vira = Math.max(vira, Math.abs(Math.atan2(Math.sin(d), Math.cos(d)))); }
  if (vira < 0.3) return false;
  for (let k = ate; k >= -2; k -= 4) {
    const q = em(s - k), cx = q.x - Math.sin(q.ang) * ATRAS_CAMERA, cz = q.z + Math.cos(q.ang) * ATRAS_CAMERA, cy = q.y + ALTURA_CAMERA;
    for (let f = 8; f <= 40; f += 4) {
      const p = em(s - k + f);
      for (const d of [-meia, 0, meia]) {
        const px = p.x + Math.cos(p.ang) * d, pz = p.z + Math.sin(p.ang) * d, dx = px - cx, dz = pz - cz, l2 = dx * dx + dz * dz || 1, t = ((x - cx) * dx + (z - cz) * dz) / l2;
        if (t <= 0.02 || t >= 0.98 || Math.hypot(cx + dx * t - x, cz + dz * t - z) > raio) continue;
        if (cy + (p.y + 0.3 - cy) * t < y + ALTURA_GENTE) return true; // a linha do olhar passa na altura do corpo
      }
    }
  }
  return false;
}

const eixoY = new THREE.Vector3(0, 1, 0), P = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Vector3(), M = new THREE.Matrix4(), MV = new THREE.Matrix4(), tronco = new THREE.Frustum(), bola = new THREE.Sphere();

// `faixas` = materiais das lonas; `geoGrade`/`matGrade` = a grade de sempre (src/objetos.js); `altura(x, z, y)` = chão no ponto; `livre(x, z)` = falso onde não
// pode haver torcida (entrada do posto de combustível)
export function criarTorcidaNova({ scene, faixas, geoGrade, matGrade, em, altura, nivel, livre = () => true, aoEixo = () => 99, naPista = null, extras = null }) {
  const grupo = new THREE.Group(); grupo.name = 'torcida-nova'; scene.add(grupo); grupo.add(gente.grupo);
  const TETO = 96, ids = Object.keys(gente.pessoas), itens = new Set(); let n = nivel;
  const inst = (geo, mat, sombra) => { const m = new THREE.InstancedMesh(geo, mat, TETO); m.count = 0; m.frustumCulled = false; m.castShadow = sombra; m.receiveShadow = true; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); grupo.add(m); return m; };
  const geoLona = new THREE.PlaneGeometry(6.6, 0.9).translate(0, 0.7, 0.03), grade = inst(geoGrade, matGrade, true), lonas = faixas.map((m) => inst(geoLona, m, false));
  const geoTablado = new THREE.BoxGeometry(2.4, 2, 6.6).translate(0, -1, 0); { const N = geoTablado.attributes.normal, c = new Float32Array(N.count * 3), piso = new THREE.Color(0x8f8a80), saia = new THREE.Color(0x24364f); for (let i = 0; i < N.count; i++) (N.getY(i) > 0.5 ? piso : saia).toArray(c, i * 3); geoTablado.setAttribute('color', new THREE.BufferAttribute(c, 3)); }
  const matTablado = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }), tablado = inst(geoTablado, matTablado, true);
  const lista = [];

  // chamado pelo cenário quando a grade vai para o metro s (item.s, item.d, item.obj já posicionados e item.obj.visible decidido)
  function posicionar(item) {
    itens.add(item); item.gente = null; if (!item.obj.visible) return;
    const lado = Math.sign(item.d), o = item.obj.position, q = em(item.s), fx = Math.sin(q.ang), fz = -Math.cos(q.ang), rx = Math.cos(q.ang), rz = Math.sin(q.ang);
    // a grade deita na ladeira: a altura nas duas pontas dá a inclinação
    let ya = altura(o.x + fx * 3, o.z + fz * 3, o.y), yb = altura(o.x - fx * 3, o.z - fz * 3, o.y); // (sem Mundo Real, as duas são a da pista)
    const baixo = q.y - (ya + yb) / 2, sobe = baixo > DEGRAU && baixo < FUNDO, livreAqui = [-3.3, 0, 3.3].every((a) => livre(o.x + fx * a + rx * lado, o.z + fz * a + rz * lado)
      && aoEixo(o.x + fx * a, o.z + fz * a) > 7.1); // por dentro da curva fechada ou ao lado da outra mão, a ponta da grade entrava na calçada da prova
    item.y = o.y; item.tablado = null;
    if (baixo >= FUNDO || baixo < -1.5 || !livreAqui) { item.gente = []; item.base = null; return; }
    if (sobe) { ya = em(item.s + 3).y + CALCADA; yb = em(item.s - 3).y + CALCADA; }
    const incl = Math.max(-0.35, Math.min(0.35, Math.atan2(ya - yb, 6))), yg = (ya + yb) / 2;
    item.base = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(incl, -q.ang, 0, 'YXZ')).setPosition(o.x, yg, o.z);
    if (sobe) item.tablado = item.base.clone().multiply(M.makeTranslation(lado * 1.13, 0, 0));
    item.lona = item.base.clone().multiply(M.makeRotationY(-lado * Math.PI / 2));
    item.faixa = Math.floor(sorteio(item.s + 7)() * lonas.length);
    item.gente = sortearGrade(item.s, lado, ids, NIVEL[0].gente).map((g, k) => {
      const f = g.fora * lado, x = o.x + rx * f + fx * g.ao, z = o.z + rz * f + fz * g.ao, y = sobe ? yg + (ya - yb) / 6 * g.ao : altura(x, z, o.y);
      if (naPista?.(x, z)) return null; // esquina: outro trecho da prova passa atrás da grade
      if (Math.abs(y - yg) > 0.7 || aoEixo(x, z) < 7.6 || tapaVista(em, item.s, x, y, z)) return null; // barranco, na calçada da prova ou no caminho do olhar na curva
      const gen = generoDe(g.id), ang = -q.ang - lado * Math.PI / 2 + g.giro;
      return { ...g, k, x, y, z, ang, m: new THREE.Matrix4(), clipe: `${gen}_${g.calmo}`, clipe2: `${gen}_${g.festa}`, mistura: 0, cor: CORES[g.cor], perto: 1 };
    }).filter(Boolean);
  }

  function atualizar(camera, corredor, t, dt) { // corredor = { s, x, z }
    relogioDaGente(t);
    const C = NIVEL[n], cx = camera.position.x, cz = camera.position.z; lista.length = 0; let g = 0, tb = 0; for (const l of lonas) l.count = 0;
    camera.updateMatrixWorld(); tronco.setFromProjectionMatrix(MV.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    for (const it of itens) {
      if (!it.obj.visible || !it.gente) continue;
      const o = it.obj.position; bola.center.set(o.x, it.y + 1, o.z); bola.radius = 6; if (!tronco.intersectsSphere(bola)) continue;
      const dg = Math.hypot(o.x - cx, o.z - cz); if (dg > 240) continue; // além disso a névoa já cobriu
      if (!it.base) continue;
      if (g < TETO) { grade.setMatrixAt(g, it.base); g++; const l = lonas[it.faixa]; l.setMatrixAt(l.count++, it.lona); if (it.tablado) tablado.setMatrixAt(tb++, it.tablado); }
      if (dg > C.longe + 4) continue;
      for (const p of it.gente) {
        if (p.k >= C.gente) continue;
        const d = Math.hypot(p.x - cx, p.z - cz), some = p.sorte < 0.45 ? C.longe * 0.55 : C.longe; // longe, metade das pessoas; quem sai encolhe aos poucos
        const e = Math.min(1, (some - d) / 14); if (e <= 0) continue;
        // o corredor chegando (uns 25 m antes, cada um no seu tempo) até passar: comemora; depois volta a bater palma
        const ds = it.s + p.ao - corredor.s, quer = ds < 20 + p.sorte * 14 && ds > -8 ? 1 : 0;
        if (p.mistura !== quer) p.mistura = quer ? Math.min(1, p.mistura + dt * 2.2) : Math.max(0, p.mistura - dt * 1.4);
        // perto, acompanha o corredor com o corpo (até uns 50° para cada lado)
        const dc = Math.hypot(corredor.x - p.x, corredor.z - p.z); let vira = 0;
        if (dc < 34) { const a = Math.atan2(corredor.x - p.x, corredor.z - p.z) - p.ang; vira = Math.max(-0.9, Math.min(0.9, Math.atan2(Math.sin(a), Math.cos(a)))) * Math.min(1, (34 - dc) / 12); }
        p.m.compose(P.set(p.x, p.y, p.z), Q.setFromAxisAngle(eixoY, p.ang + vira), E.setScalar(p.escala * e)); p.perto = d < C.perto ? 0 : 1; lista.push(p);
      }
    }
    grade.count = g; tablado.count = tb; for (const m of [grade, tablado, ...lonas]) if (m.count) m.instanceMatrix.needsUpdate = true;
    if (extras) for (const p of extras()) lista.push(p); // gente das surpresas da cidade (barcos, pedalinhos...): a mesma malha da torcida
    gente.mostrar(lista, (p) => p.perto);
  }
  return {
    posicionar, atualizar, definirNivel(k) { n = k; for (const it of itens) if (it.gente) posicionar(it); }, info: () => ({ grades: grade.count, pessoas: lista.length, detalhadas: lista.filter((p) => !p.perto).length }), itens: () => itens,
    descartar() { grupo.remove(gente.grupo); scene.remove(grupo); geoLona.dispose(); geoTablado.dispose(); matTablado.dispose(); for (const m of [grade, tablado, ...lonas]) m.dispose(); itens.clear(); }
  };
}
