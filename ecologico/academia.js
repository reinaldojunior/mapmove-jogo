// Academia ao ar livre: usar os aparelhos. Um toque = uma repetição; tocando quando o anel fica verde, a série vai no ritmo.
// As partes que se mexem saem de pecasEntorno.js (SOLTAS); aqui ficam o movimento delas e o corpo de quem usa. O que foi feito fica só no aparelho da pessoa.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { APARELHOS, SOLTAS } from './pecasEntorno.js';
import { alcancar, apontar } from '../taquaral/nado.js';
import { guarda, guardado } from './painel.js';
import { animar, esquece } from './corpo.js';

export const TIPOS = ['ombros', 'remada', 'remada', 'remada', 'agacha', 'peito', 'giro', 'bici', 'anda', 'surfe', null]; // na ordem de APARELHOS; o último volante fica para quem passa
// base: onde a pessoa fica no quadro do aparelho [u, v]; olha: para onde olha [u, v]; quadril: altura fixa do quadril (sentado) ou null (em pé); T: segundos por repetição
export const USOS = {
  ombros: { nome: 'Rotação de Ombros', diz: 'Usar a roda de ombros', base: [0, 0.74], olha: [0, -1], T: 1.3 },
  remada: { nome: 'Remada', diz: 'Fazer remada', base: [-0.36, 0], olha: [1, 0], quadril: 0.64, T: 1.35 },
  agacha: { nome: 'Agachamento nas Barras', diz: 'Fazer agachamento', base: [1.06, 0], olha: [-1, 0], T: 1.5 },
  peito: { nome: 'Peitoral', diz: 'Fazer peitoral', base: [0, 0.4], olha: [0, 1], quadril: 0.63, T: 1.35 },
  giro: { nome: 'Giro Alto', diz: 'Usar o giro alto', base: [0, 0.8], olha: [0, -1], T: 1.4 },
  bici: { nome: 'Bicicleta', diz: 'Pedalar', base: [-0.29, 0], olha: [1, 0], quadril: 0.74, T: 0.95 },
  anda: { nome: 'Caminhada no Ar', diz: 'Caminhar no aparelho', base: [0, 0.5], olha: [1, 0], cam: -0.95, T: 1.25 },
  surfe: { nome: 'Surfe', diz: 'Surfar no aparelho', base: [0.5, 0], olha: [-1, 0], cam: 0.95, T: 1.5 },
};
export const SERIE = 12, VERDE = 0.68, GUARDA = 'eco-academia';
export const perto = (x, z) => { let m = null, dm = 9; APARELHOS.forEach(([, a, b, , , r], i) => { const d = Math.hypot(x - a, z - b) - r; if (TIPOS[i] && d < 0.85 && d < dm) { dm = d; m = i; } }); return m; };
// a contagem, sem tela: toque() pede uma repetição, anda(dt) avança
export function criarSerie(T) {
  const S = { fase: 0, indo: false, pedido: null, feitas: 0, boas: 0, seguidas: 0, series: 0, parado: 0, voltas: 0, aviso: null };
  S.toque = () => { if (!S.indo) { S.indo = true; S.fase = 0; S.pedido = null; S.boa = S.parado < 0.25 && S.feitas > 0; S.aviso = null; return; } if (S.pedido !== null) return; if (S.fase >= VERDE) { S.pedido = true; S.aviso = 'ritmo'; } else { S.pedido = null; S.seguidas = 0; S.aviso = 'cedo'; } };
  S.anda = (dt) => { let fim = false; if (!S.indo) { S.parado += dt; if (S.parado > 0.6) S.seguidas = 0; return false; } S.fase += dt / T; S.voltas += dt / T; S.parado = 0;
    if (S.fase >= 1) { S.feitas++; if (S.boa) { S.boas++; S.seguidas++; } S.voltas = Math.round(S.voltas); if (S.feitas === SERIE) { fim = true; S.series++; S.perfeita = S.boas >= SERIE - 1; S.feitas = S.boas = 0; } if (S.pedido) { S.fase -= 1; S.voltas += S.fase; S.boa = true; } else { S.fase = 0; S.indo = false; S.boa = false; } S.pedido = null; } return fim; };
  return S;
}
const PI = Math.PI, suave = (f) => 0.5 - 0.5 * Math.cos(f * 2 * PI); // 0 → 1 → 0 em cada repetição

export function criarAcademia({ nivel = 0 } = {}) {
  const g = new THREE.Group(), mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.15 }), partes = {}; g.name = 'academia que se mexe';
  for (const { ap, nome, geos, m } of SOLTAS) { const inv = m.clone().invert(), geo = mergeGeometries(geos.map((q) => (q.index ? q.toNonIndexed() : q.clone()))); geo.applyMatrix4(inv); const o = new THREE.Mesh(geo, mat), eixo = new THREE.Group(); m.decompose(eixo.position, eixo.quaternion, eixo.scale); eixo.add(o); o.castShadow = o.receiveShadow = true; g.add(eixo); (partes[ap] ||= {})[nome] = o; }
  let i = null, S = null, mexe = 0; const v = () => new THREE.Vector3(), H = v(), A = v(), B = v(), P1 = v(), P2 = v(), dados = guardado(GUARDA); dados.feitos ||= {};
  const local = (u, y, w, o) => { const [, x, z, giro] = APARELHOS[i], c = Math.cos(giro), s = Math.sin(giro); return o.set(x + u * c + w * s, y + 0.04, z - u * s + w * c); }, rumo = (u, y, w, o) => { const giro = APARELHOS[i][3], c = Math.cos(giro), s = Math.sin(giro); return o.set(u * c + w * s, y, -u * s + w * c); };
  const api = { g, partes, get uso() { return i === null ? null : USOS[TIPOS[i]]; }, get S() { return S; }, get i() { return i; }, dados, perto,
    entra(n) { i = n; S = criarSerie(USOS[TIPOS[n]].T); mexe = 0; const u = USOS[TIPOS[n]]; local(u.base[0], 0, u.base[1], A); rumo(u.olha[0], 0, u.olha[1], B); return { x: A.x, z: A.z, ang: Math.atan2(B.x, -B.z) }; },
    sai(eu) { esquece(eu); const n = i; for (const o of Object.values(partes[n] || {})) o.rotation.set(0, 0, 0); i = null; return n; },
    marca() { dados.feitos[TIPOS[i]] = (dados.feitos[TIPOS[i]] || 0) + 1; guarda(GUARDA, dados); return Object.keys(dados.feitos).filter((k) => USOS[k]).length; },
    posar(eu, J, dt) { const k = TIPOS[i], u = USOS[k], p = partes[i] || {}, fz = S.indo ? S.fase : 0; mexe += ((S.indo ? 1 : 0) - mexe) * Math.min(1, dt * 6); const q = suave(fz), t = S.voltas * 2 * PI; // q: vai e volta; t: giro que não para
      eu.toca('Parado'); eu.f.rotation.set(0, PI - J.ang, 0); local(u.base[0], 0, u.base[1], A); eu.f.position.copy(A); animar(eu, dt); eu.f.updateMatrixWorld(true); H.setFromMatrixPosition(eu.ossos.Hips.matrixWorld);
      const poe = (x, y, z) => { eu.f.position.x += x - H.x; eu.f.position.y += y - H.y; eu.f.position.z += z - H.z; eu.f.updateMatrixWorld(true); }, tronco = (z) => apontar(eu, 'Spine', 'neck', 0, 1, z), L = [['Left', 1], ['Right', -1]];
      const perna = (n, l, alvo, polo = rumo(u.olha[0], 0.25, u.olha[1], P1)) => { alcancar(eu, n + 'UpLeg', n + 'Leg', n + 'Foot', alvo, polo); apontar(eu, n + 'Foot', n + 'ToeBase', l * 0.12, -0.42, 1); }, braco = (n, l, alvo, polo) => alcancar(eu, n + 'Arm', n + 'ForeArm', n + 'Hand', alvo, polo), pes = L.map(([n]) => v().setFromMatrixPosition(eu.ossos[n + 'Foot'].matrixWorld));
      const naPeca = (o, x, y, z, s) => { o.updateWorldMatrix(true, false); return s.set(x, y, z).applyMatrix4(o.matrixWorld); }, lado = (l) => rumo(u.olha[1] * l, 0, -u.olha[0] * l, P2); // o lado da pessoa, no mundo
      if (k === 'ombros') { L.forEach(([n, l], j) => { const o = p['roda' + (l < 0 ? 1 : -1)] /* de frente para o aparelho, a esquerda da pessoa é o lado −u */, a = Math.sin(t + j * PI) * 0.95 * mexe; const de = l < 0 ? PI : 0; o.rotation.z = a; braco(n, l, naPeca(o, Math.cos(de) * 0.43, Math.sin(de) * 0.43, 0, B), lado(l).addScaledVector(P1.set(0, -1, 0), 1.2)); }); }
      else if (k === 'remada') { p.alavanca.rotation.z = q * 0.42; const a = tronco(0.18 - q * 0.36); poe(...local(-0.36, u.quadril, 0, B).toArray()); for (const [n, l] of L) { perna(n, l, local(0.4, 0.25, -l * 0.15, B)); braco(n, l, naPeca(p.alavanca, -0.11, 1.06, -l * 0.19, B), lado(l).addScaledVector(P1.set(0, -1, 0), 1.5)); } }
      else if (k === 'agacha') { poe(H.x + rumo(0.16 * q, 0, 0, B).x, H.y - 0.36 * q, H.z + B.z); tronco(0.34 * q); L.forEach(([n, l], j) => { perna(n, l, pes[j]); braco(n, l, local(0.74, 1.08, l * 0.35, B), lado(l).addScaledVector(P1.set(0, -1, 0), 1)); }); }
      else if (k === 'peito') { poe(...local(0, u.quadril, 0.4, B).toArray()); tronco(0.02); for (const [n, l] of L) { const o = p['braco' + l]; o.rotation.y = -l * (0.5 + 0.78 * q); perna(n, l, local(l * 0.17, 0.09, 0.84, B)); braco(n, l, naPeca(o, l * 0.74, 0.34, 0.1, B), lado(l).addScaledVector(P1.set(0, -1, 0), 0.5)); } }
      else if (k === 'giro') { const o = p.roda; o.rotation.z = Math.sin(t) * 0.55 * mexe; for (const [n, l] of L) { const a = -PI / 2 - l * 0.5; braco(n, l, naPeca(o, Math.cos(a) * 0.44, Math.sin(a) * 0.44, 0, B), lado(l).addScaledVector(P1.set(0, -1, 0), 1)); } }
      else if (k === 'bici') { p.pedais.rotation.z = -t * 2; poe(...local(-0.29, u.quadril, 0, B).toArray()); tronco(0.3); for (const [n, l] of L) { naPeca(p.pedais, l * 0.13, 0, -l * 0.17, B).y += 0.09; perna(n, l, B); braco(n, l, local(0.12, 1.0, -l * 0.17, B), lado(l).addScaledVector(P1.set(0, -1, 0), 1.2)); } }
      else if (k === 'anda') { const a = Math.sin(t) * 0.42 * mexe; p.pe0.rotation.z = a; p.pe1.rotation.z = -a; poe(H.x, H.y + 0.27 + Math.abs(a) * -0.05, H.z); tronco(0.06); for (const [n, l] of L) { const o = l > 0 ? p.pe0 : p.pe1; naPeca(o, l > 0 ? -0.24 : 0.1, -0.93, 0, B); perna(n, l, B); braco(n, l, local(0.06, 1.4, l > 0 ? 0.03 : 0.97, B), lado(l).addScaledVector(P1.set(0, -1, 0), 1)); } }
      else if (k === 'surfe') { /* de frente para o poste, mãos no apoio: a prancha balança para os lados, as pernas e o quadril vão junto e o tronco quase não sai do lugar */ const a = Math.sin(t) * 0.36 * mexe; p.prancha1.rotation.x = a; local(0.47, 0, -a * 0.2, B); poe(B.x, H.y + 0.19 + 0.05 * Math.abs(a), B.z); apontar(eu, 'Spine', 'neck', a * 0.24, 1, 0.1); for (const [n, l] of L) { naPeca(p.prancha1, 0.35, -0.79, l * 0.09, B); perna(n, l, B); apontar(eu, n + 'Foot', n + 'ToeBase', l * 0.1 + Math.sin(a) * 0.4, -0.42, 1); braco(n, l, local(0.2, 1.33, l * 0.2, B), lado(l).addScaledVector(P1.set(0, -1, 0), 1)); } } } };
  return api;
}
