// Empinar pipa no gramado da beira do lago (pedido do dono, 30/12/2026). Linha comum, sem cerol, num ponto aberto, longe dos fios. NOSSO: o ponto, o vento, as cores da pipa e as manobras; no parque real não achamos lugar marcado para isso.
// A pipa anda numa esfera em volta da mão: a = lado (rad, 0 = a favor do vento), e = altura (rad), L = linha solta (m), bico = para onde ela aponta (0 = para cima, positivo = direita).
import * as THREE from 'three';
import { alcancar, apontar } from '../taquaral/nado.js';
import { animar, esquece, som } from './corpo.js';
import { guarda, guardado } from './painel.js';

export const PIPA = [342, 46], VENTO = 0.25, PERTO = 5, LINHA = [7, 55], K = 'eco-pipa'; // o vento leva para cima do lago (rumo como o de quem joga: frente = sen, -cos)
const lim = (v, a, b) => Math.max(a, Math.min(b, v)), volta = (a) => Math.atan2(Math.sin(a), Math.cos(a));
/** força do vento (0,45 a 1,15): sobe e desce devagar, com rajadas */
export const sopro = (t) => 0.78 + 0.16 * Math.sin(t * 0.47) + 0.1 * Math.sin(t * 1.13 + 1) + 0.11 * Math.max(0, Math.sin(t * 0.29 + 2)) ** 6;
/** onde a pipa está, a partir da mão */
export const lugar = ({ a, e, L }, [x, y, z]) => { const h = VENTO + a, c = Math.cos(e) * L; return [x + Math.sin(h) * c, y + Math.sin(e) * L, z - Math.cos(h) * c]; };
export const MANOBRAS = { volta: ['Volta!', 100], rasante: ['Rasante!', 200], varrida: ['De lado a lado!', 150], alto: ['Bem alto!', 300] };
export const soltar = (t = 0) => ({ fase: 'voa', t, a: 0, e: 0.32, L: LINHA[0], bico: 0, u: 0, giro: 0, solto: 0, baixo: false, ponta: 0, tPonta: 9, fezAlto: false, ultima: null, vezes: 0, pontos: 0, manobras: 0, tempo: 0, w: 1 });
/** um passo do voo. chao = altura do chão embaixo da pipa em relação à mão (negativa). Devolve as manobras feitas agora, ou ['caiu'] */
export function voa(S, dt, { lado = 0, puxa = false, solta = false, chao = -1.4 } = {}) {
  if (S.fase !== 'voa') return []; const E = []; S.t += dt; S.tempo += dt; const w = (S.w = sopro(S.t)), mexe = Math.abs(lado) > 0.12;
  const vira = mexe ? lado * (puxa ? 3.5 : 2.7) * dt : 0; S.bico = volta(S.bico + vira - (mexe ? 0 : S.bico * Math.min(1, (puxa ? 1 : 2) * dt))); // solta, ela volta sozinha a apontar para cima
  if (mexe) { S.solto = 0; if (S.giro * lado < 0) S.giro = 0; S.giro += vira; } else if ((S.solto += dt) > 0.35) S.giro = 0;
  const janela = Math.max(0.2, Math.cos(S.a * 1.05)) * lim((1.32 - S.e) / 0.3, 0, 1) ** (Math.cos(S.bico) > 0 ? 1 : 0), quer = Math.min(S.L * 0.85, 8.5 * w * (puxa ? 1.65 : solta ? 0.35 : 1)) * janela; S.u += (quer - S.u) * Math.min(1, dt * 5);
  const eq = 0.8 + 0.2 * w; S.a += (Math.sin(S.bico) * S.u / (S.L * Math.max(0.35, Math.cos(S.e))) - S.a * (mexe ? 0.08 : 0.3)) * dt; S.a = lim(S.a, -1.25, 1.25); S.e += (Math.cos(S.bico) * S.u / S.L - Math.max(0, S.e - eq) * 1.3 - (solta ? 2.4 : 0.5 * (1.2 - w)) / S.L) * dt; S.e = Math.min(1.3, S.e);
  S.L = lim(S.L + (solta ? 5.5 * w : puxa ? -2.6 : 0) * dt, ...LINHA); const alt = Math.sin(S.e) * S.L - chao;
  if (Math.abs(S.giro) >= 6.283) { S.giro -= 6.283 * Math.sign(S.giro); E.push('volta'); }
  if (alt < 6 && S.L > 16 && Math.cos(S.bico) < 0.3) S.baixo = true; if (S.baixo && alt > 12) { S.baixo = false; E.push('rasante'); }
  S.tPonta += dt; if (Math.abs(S.a) > 0.5) { const k = Math.sign(S.a); if (S.ponta === -k && S.tPonta < 3 + S.L * 0.13) E.push('varrida'); S.ponta = k; S.tPonta = 0; }
  if (!S.fezAlto && alt > 35) { S.fezAlto = true; E.push('alto'); }
  for (const m of E) { S.vezes = m === S.ultima ? S.vezes + 1 : 0; S.ultima = m; S.pontos += Math.max(10, Math.round(MANOBRAS[m][1] / 2 ** S.vezes / 10) * 10); S.manobras++; } // repetir a mesma vale cada vez menos
  S.alt = alt; if (alt < 0.45) { S.fase = 'caiu'; S.cai = 0; return ['caiu']; } return E;
}

const N = 15, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
function papel() { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), T = ['#ff7a1f', '#1f5fae', '#ffd21f', '#f4f1e6']; const P = (cor, L) => { g.fillStyle = cor; g.beginPath(); for (const [x, y] of L) g.lineTo(x * 256, y * 256); g.fill(); }; P(T[0], [[0, 0], [1, 0], [1, 1], [0, 1]]); P(T[1], [[0, 0.32], [0.5, 0.32], [0.5, 1], [0, 1]]); P(T[2], [[0.5, 0.32], [1, 0.32], [1, 1], [0.5, 1]]); P(T[3], [[0.5, 0.2], [0.66, 0.42], [0.5, 0.64], [0.34, 0.42]]); g.strokeStyle = 'rgba(90,60,30,.85)'; g.lineWidth = 4; for (const L of [[[0.5, 0], [0.5, 1]], [[0, 0.32], [1, 0.32]], [[0.06, 0.62], [0.94, 0.62]]]) { g.beginPath(); for (const [x, y] of L) g.lineTo(x * 256, y * 256); g.stroke(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
export function criarPipa({ piso, agua = -3, painel, fez = () => {} }) {
  const g = new THREE.Group(), [px, pz] = PIPA, py = piso(px, pz), dados = guardado(K); g.name = 'pipa';
  const forma = new THREE.BufferGeometry(), B = [[0, 0.62], [0.46, 0.24], [0.4, -0.16], [0, -0.5], [-0.4, -0.16], [-0.46, 0.24]]; { const p = [0, 0.05, 0.05], uv = [0.5, 0.49], ix = []; B.forEach(([x, y], i) => { p.push(x, y, 0); uv.push(x / 0.92 + 0.5, (y + 0.5) / 1.12); ix.push(0, 1 + (i + 1) % 6, 1 + i); }); forma.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); forma.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); forma.setIndex(ix); forma.computeVertexNormals(); }
  const mapa = papel(), corpo = new THREE.Mesh(forma, new THREE.MeshStandardMaterial({ map: mapa, emissiveMap: mapa, emissive: 0xffffff, emissiveIntensity: 0.28, roughness: 0.85, side: THREE.DoubleSide })); corpo.castShadow = true; corpo.frustumCulled = false; g.add(corpo);
  const rabo = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.2, 0.1), new THREE.MeshStandardMaterial({ roughness: 0.9, side: THREE.DoubleSide }), N); rabo.frustumCulled = false; for (let i = 0; i < N; i++) rabo.setColorAt(i, new THREE.Color([0xff7a1f, 0xf4f1e6, 0x1f5fae][i % 3])); g.add(rabo); const R = Array.from({ length: N }, () => V());
  const NL = 22, fio = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(NL * 3), 3)), new THREE.LineBasicMaterial({ color: 0xf6f6f0, transparent: true, opacity: 0.7 })), rabicho = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array((N + 1) * 3), 3)), fio.material); fio.frustumCulled = rabicho.frustumCulled = false; g.add(fio, rabicho);
  const lata = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.13, 14), new THREE.MeshStandardMaterial({ color: 0xc9ccd0, metalness: 0.5, roughness: 0.45 })); lata.castShadow = true; g.add(lata);
  const mao = V(), P = V(), X = V(), Y = V(), Z = V(), q = V(), m = new THREE.Matrix4(), uns = V(1, 1, 1), polo = V(), esq = V(), olhaH = { h: VENTO, e: 0.5 }, bx = V(); let S = null, tam = 1;
  // no chão, esperando alguém: pipa deitada, linha enrolada na lata
  function deita() { S = null; tam = 1; const x = px + 0.7, z = pz - 0.4; corpo.position.set(x, piso(x, z) + 0.17, z); corpo.rotation.set(-1.36, 0, 0.5); corpo.scale.setScalar(1); fio.visible = rabicho.visible = false; lata.position.set(px + 0.15, piso(px + 0.15, pz) + 0.09, pz - 0.2); lata.rotation.set(0, 0, 1.5708); for (let i = 0; i < N; i++) { R[i].set(x - 0.3 - i * 0.13, 0, z + 0.55 + Math.sin(i * 0.9) * 0.16); R[i].y = piso(R[i].x, R[i].z) + 0.13; m.makeRotationX(-1.5).setPosition(R[i]); rabo.setMatrixAt(i, m); } rabo.instanceMatrix.needsUpdate = true; }
  function poe(dt) {
    const [x, y, z] = lugar(S, [mao.x, mao.y, mao.z]); P.set(x, y, z); if (S.fase === 'caiu') P.y = Math.max(P.y, Math.max(piso(x, z), agua) + 0.25); tam = Math.max(1, S.L / 17); corpo.position.copy(P); // cresce com a distância: de longe a pipa de verdade sumiria na tela do celular
    const h = VENTO + S.a, ce = Math.cos(S.e), se = Math.sin(S.e); q.set(-Math.sin(h) * se, ce, Math.cos(h) * se); X.set(Math.cos(h), 0, Math.sin(h)); Y.copy(q).multiplyScalar(Math.cos(S.bico)).addScaledVector(X, Math.sin(S.bico)); Z.copy(mao).sub(P).normalize(); X.crossVectors(Y, Z).normalize(); Y.crossVectors(Z, X); const treme = Math.sin(S.t * 17) * 0.05 * S.w; m.makeBasis(X, Y, Z); corpo.quaternion.setFromRotationMatrix(m); corpo.rotateY(treme * 2); corpo.rotateX(-0.25); corpo.scale.setScalar(tam);
    q.copy(P).addScaledVector(Y, -0.5 * tam); const passo = 0.21 * tam, u = rabicho.geometry.attributes.position; u.setXYZ(0, q.x, q.y, q.z); for (let i = 0; i < N; i++) { const a = i ? R[i - 1] : q; Z.copy(R[i]).sub(a); if (Z.lengthSq() < 1e-6 || Z.length() > 20) Z.set(0, -1, 0); Z.normalize(); Z.x += Math.sin(VENTO) * 1.6 * dt * S.w; Z.z -= Math.cos(VENTO) * 1.6 * dt * S.w; Z.y -= 2.6 * dt; Z.addScaledVector(X, Math.sin(S.t * 9 - i * 0.8) * 0.9 * dt); R[i].copy(a).addScaledVector(Z.normalize(), passo); u.setXYZ(i + 1, R[i].x, R[i].y, R[i].z); bx.crossVectors(Z, Y.set(0, 0, 1)).normalize(); Y.crossVectors(Z, bx); m.makeBasis(bx, Z, Y).scale(uns.setScalar(tam)).setPosition(R[i]); rabo.setMatrixAt(i, m); } rabo.instanceMatrix.needsUpdate = true; u.needsUpdate = true;
    const f = fio.geometry.attributes.position, barriga = (S.fase === 'caiu' ? 0.12 : 0.05 / Math.max(0.5, S.w)) * S.L * (S.solta ? 1.7 : S.puxa ? 0.4 : 1); for (let i = 0; i < NL; i++) { const k = i / (NL - 1); f.setXYZ(i, mao.x + (P.x - mao.x) * k, mao.y + (P.y - mao.y) * k - Math.sin(k * Math.PI) * barriga * 0.5, mao.z + (P.z - mao.z) * k); } f.needsUpdate = true;
  }
  // mão direita na linha, esquerda na lata; olha para a pipa
  function pose(eu, dt) { eu.toca('Parado', 1, 0.15); eu.f.position.set(px, py, pz); eu.f.rotation.set(0, Math.PI - olhaH.h, 0); animar(eu, dt); eu.f.updateMatrixWorld(true); const s = Math.sin(olhaH.h), c = -Math.cos(olhaH.h), d = (f, l, a, o) => o.set(px + s * f - c * l, py + a, pz + c * f + s * l), puxo = S.puxa ? 0.5 + 0.5 * Math.sin(S.t * 9) : 0, soltando = S.solta ? 0.05 * Math.sin(S.t * 12) : 0; d(0.42 - 0.2 * puxo + soltando, 0.12, 1.42 - 0.12 * puxo, mao); d(0.3, -0.17, 1.12, esq);
    if (eu.ossos.Spine) eu.ossos.Spine.rotateX(-0.06); d(0.1, 0.8, 0.7, polo); alcancar(eu, 'RightArm', 'RightForeArm', 'RightHand', mao, polo.sub(mao).normalize()); d(0.1, -0.8, 0.6, polo); alcancar(eu, 'LeftArm', 'LeftForeArm', 'LeftHand', esq, polo.sub(esq).normalize()); eu.ossos.neck?.rotateX(-lim(S.e * 0.35, 0, 0.35)); eu.ossos.Head?.rotateX(-lim(S.e * 0.35, 0, 0.35)); lata.position.copy(esq); lata.position.y += 0.05; lata.rotation.set(0, -olhaH.h, 1.5708 + (S.solta ? S.t * 14 : S.puxa ? -S.t * 9 : 0) * 0); if (S.solta || S.puxa) lata.rotateY(S.t * (S.solta ? 14 : -9)); }
  const placar = () => painel.placar(`${Math.max(0, Math.round(S.alt ?? 0))} m`, `Linha: ${Math.round(S.L)} m\n${S.pontos} pontos\nRecorde: ${dados.recorde || 0}`);
  deita();
  return { g, dados, perto: (x, z) => !S && Math.hypot(x - px, z - pz) < PERTO, get S() { return S; },
    entra() { S = soltar(Math.random() * 30); olhaH.h = VENTO; olhaH.e = 0.4; mao.set(px, py + 1.4, pz); fio.visible = rabicho.visible = true; for (const r of R) r.set(1e6, 0, 0); return { x: px, y: py, z: pz, ang: VENTO }; },
    sai(eu) { guardaRecorde(); esquece(eu); eu.corpo.rotation.set(0, 0, 0); deita(); }, puxa(v) { if (S) S.puxa = v; }, solta(v) { if (S) S.solta = v; },
    anda(dt, fx, fy, eu) { if (!S) return; if (S.fase === 'caiu') { S.cai += dt; if (S.cai > 1.7) { const { puxa, solta, t } = S; S = Object.assign(soltar(t), { puxa, solta }); painel.avisa('De novo no ar', 1.2); } }
      const [x, , z] = lugar(S, [mao.x, mao.y, mao.z]), E = dt ? voa(S, dt, { lado: fx, puxa: S.puxa || fy < -0.5, solta: S.solta || fy > 0.5, chao: Math.max(piso(x, z), agua) - mao.y }) : [];
      for (const e of E) { if (e === 'caiu') { guardaRecorde(); som(0, 0.22, 0.16); painel.avisa('A pipa caiu', 1.4, 'ruim'); } else { painel.avisa(MANOBRAS[e][0], 1.1, 'bom'); som(620 + S.manobras % 5 * 60, 0.16, 0.16, 'triangle'); fez(e); } }
      olhaH.h += (VENTO + S.a * 0.6 - olhaH.h) * Math.min(1, dt * 3); olhaH.e += (lim(S.e, 0.1, 1.1) - olhaH.e) * Math.min(1, dt * 3); pose(eu, dt); poe(dt); placar(); },
    /** lente baixa, atrás da pessoa, olhando para o céu; cabe a pessoa embaixo e a pipa em cima */
    lente(des, alvo, estreita) { const s = Math.sin(olhaH.h), c = -Math.cos(olhaH.h), t = estreita ? 6.4 : 6, l = estreita ? 0.5 : 0.95, e = olhaH.e * (estreita ? 0.46 : 0.53); des.set(px - s * t - c * l, py + 1.15, pz - c * t + s * l); des.y = Math.max(des.y, piso(des.x, des.z) + 0.6); alvo.set(des.x + s * Math.cos(e), des.y + Math.sin(e), des.z + c * Math.cos(e)); } };
  function guardaRecorde() { if (S && S.pontos > (dados.recorde || 0)) { dados.recorde = S.pontos; guarda(K, dados); } }
}
