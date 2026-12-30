// Gente passeando com o cachorro pelos caminhos do parque. Pessoas do Rocketbox (MIT) com o movimento "guia" (scripts/ecologico/orquestra-pagina.js); cães que já são do jogo.
import * as THREE from 'three';
import { rigarQuadrupede } from '../src/quadrupede.js';
import { andar as passada, soltaRabo } from '../taquaral/passada.js';
import { V } from '../taquaral/pecas.js';
import { CAMINHO, CORREGO } from './entorno.js';
import { CAMINHO_ESTACIONA, VOLTA_LAGO } from './caminhos.js';
import { CAMINHO_JARDIM } from './alca-lugares.js';
import { COLEIRA } from './orquestra-poses.js';

const sv = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, volta = (d) => ((d + Math.PI) % 6.28318 + 6.28318) % 6.28318 - Math.PI;
export function trilho(P) { const s = [0]; for (let i = 1; i < P.length; i++) s.push(s[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const L = s[s.length - 1]; return { L, em(d) { d = Math.max(0, Math.min(L, d)); let i = 1; while (i < s.length - 1 && s[i] < d) i++; const k = (d - s[i - 1]) / (s[i] - s[i - 1] || 1), a = P[i - 1], b = P[i], l = s[i] - s[i - 1] || 1; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, (b[0] - a[0]) / l, (b[1] - a[1]) / l]; } }; }
// [caminho, onde começa (0 a 1), pessoa, cachorro, altura na cernelha + cabeça (m), nome, cor da camiseta]
export const PASSEIOS = [[VOLTA_LAGO, 0.34, 'f022', 'border-collie', 0.62, 'Pipoca', 0xd93434], [CAMINHO, 0.55, 'm019', 'cao-1', 0.6, 'Paçoca', 0x2a78cf], [CAMINHO_ESTACIONA, 0.7, 'f014', 'cao-3', 0.66, 'Farofa', 0xf0b428], [VOLTA_LAGO, 0.8, 'm012', 'cao-2', 0.72, 'Trovão', 0x2a9d62], [CORREGO, 0.4, 'f006', 'border-collie', 0.6, 'Amora', 0x7e4cba], [CAMINHO_JARDIM, 0.5, 'm002', 'cao-1', 0.58, 'Feijão', 0xef8426]];

// quem caminha perto de um dono de cachorro não pode ter o mesmo corpo que ele: troca de pessoa enquanto está longe ou fora da vista
const CORPOS = { f: ['f001', 'f022', 'f013', 'f014', 'f012', 'f006'], m: ['m019', 'm007', 'm012', 'm006', 'm026', 'm002'] }, visto = new WeakSet(), olha = new THREE.Vector3();
export function semIguais(duplas, grupos, cam, vez = 0) {
  if (vez % 10) return; cam.getWorldDirection(olha);
  for (const o of grupos) for (const p of o.gente) { if (!CORPOS[p.id[0]]) continue; const perto = duplas.filter((d) => d.id[0] === p.id[0] && Math.hypot(d.x - p.x, d.z - p.z) < 60); if (perto.some((d) => d.id === p.id)) { const dx = p.x - cam.position.x, dz = p.z - cam.position.z, l = Math.hypot(dx, dz); if (!visto.has(p) || l > 45 || dx * olha.x + dz * olha.z < 0) p.id = CORPOS[p.id[0]].find((n) => !perto.some((d) => d.id === n) && !o.gente.some((q) => q !== p && q.id === n)) || p.id; } visto.add(p); }
}

export function criarPasseio({ piso, nivel = 0, loader }) {
  const g = new THREE.Group(), L = PASSEIOS.slice(0, [6, 5, 3][nivel]), eixoY = V(0, 1, 0), Q = new THREE.Quaternion(), um = V(1, 1, 1), modelos = {}, NG = 5; g.name = 'passeio com cachorro';
  const guia = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.006, 0.006, 1, 5).translate(0, 0.5, 0), new THREE.MeshStandardMaterial({ color: 0xc8322c, roughness: 0.8 }), L.length * NG); guia.frustumCulled = false; guia.castShadow = true; g.add(guia);
  const duplas = L.map(([P, k, id, arq, alt, nome, cor], i) => { const t = trilho(P), s = t.L * k, sen = i % 2 ? -1 : 1, [x, z, dx, dz] = t.em(s), ang = Math.atan2(dx * sen, dz * sen); return { t, s, sen, x, z, y: piso(x, z), ang, id, arq, nome, clipe: id[0] + '_guia', clipe2: id[0] + '_idle_neutral_01', mistura: 0, vel: 0.8, fase: i * 0.31 % 1, cor: new THREE.Color(cor), esc: 1, m: new THREE.Matrix4(), v: 1.2, para: 0, prox: 14 + i * 5, c: { x: x + Math.sin(ang) * 0.9, z: z + Math.cos(ang) * 0.9, y: 0, ang, v: 0, t: i * 2.1, fase: i, alt, senta: 0 } }; });
  // o modelo só desce quando alguém chega perto
  const pede = (o) => { o.pedido = true; (modelos[o.arq] ||= loader.loadAsync(`/modelos/${o.arq}.glb`)).then((gl) => { const cena = gl.scene.clone(true); cena.traverse((m) => { if (m.isMesh) for (const a of [].concat(m.material)) { a.metalness = 0; a.metalnessMap = null; a.roughness = 1; a.envMapIntensity = 0.7; } }); const m = rigarQuadrupede(cena, o.c.alt), h = new THREE.Group(); soltaRabo(m); m.castShadow = true; m.frustumCulled = false; h.add(m); g.add(h); o.c.m = m; o.c.h = h; }).catch((e) => console.warn('cão', o.arq, e)); };
  const alvo = V(0, 0, 0), a = V(0, 0, 0), b = V(0, 0, 0), p = V(0, 0, 0), q = V(0, 0, 0), d = V(0, 0, 0), M = new THREE.Matrix4(), S = V(1, 1, 1), some = new THREE.Matrix4().makeScale(0, 0, 0);
  function cao(o, dt) {
    const c = o.c; c.t += dt; const lx = Math.cos(o.ang), lz = -Math.sin(o.ang), fr = o.para > 0 ? 0.75 : 1.15; alvo.set(o.x + Math.sin(o.ang) * fr - lx * 0.42, 0, o.z + Math.cos(o.ang) * fr - lz * 0.42); // à direita e à frente do dono
    const dx = alvo.x - c.x, dz = alvo.z - c.z, l = Math.hypot(dx, dz), anda = o.carinho > 0 || o.para > 0 && l < 0.35 ? 0 : 1; if (anda && l > 0.08) { const r = volta(Math.atan2(dx, dz) - c.ang); c.ang += Math.max(-4 * dt, Math.min(4 * dt, r * dt * 5)); } const quer = anda ? Math.min(2.4, l * 1.6) * Math.max(0.2, Math.cos(Math.atan2(dx, dz) - c.ang)) : 0; c.v += (quer - c.v) * Math.min(1, dt * 5); c.x += Math.sin(c.ang) * c.v * dt; c.z += Math.cos(c.ang) * c.v * dt; c.y = piso(c.x, c.z);
    if (!c.m) return; passada(c, dt); c.senta += ((o.carinho > 0 ? 1 : 0) - c.senta) * Math.min(1, dt * 5); if (c.senta > 0.02) { const n = (k) => c.m.skeleton.getBoneByName(k), r = n('corpo'), k = c.senta; r.rotation.z += 0.52 * k; r.position.y -= c.alt * 0.13 * k; n('cabeca').rotation.z -= 0.4 * k; for (const i of [0, 1]) n('coxa' + i).rotation.z -= 0.5 * k; for (const i of [2, 3]) { n('coxa' + i).rotation.z += 0.75 * k; n('canela' + i).rotation.z -= 1.25 * k; } }
    if (c.gosta) { const n = (k) => c.m.skeleton.getBoneByName(k); n('cabeca').rotation.y += c.olha; n('cabeca').rotation.z += 0.12 * c.gosta + Math.sin(c.t * 2.6) * 0.04 * c.gosta; n('rabo').rotation.y = Math.sin(c.t * 19) * 0.62; } // recebendo carinho: olha para a pessoa e abana o rabo
    c.h.position.set(c.x, c.y, c.z); c.h.rotation.y = c.ang - Math.PI / 2;
  }
  function correia(o, i, visivel) { for (let k = 0; k < NG; k++) { if (!visivel) { guia.setMatrixAt(i * NG + k, some); continue; } if (!k) { const e = o.mistura, y = COLEIRA[1] * (1 - e) + 0.8 * e; a.set(COLEIRA[0] * (1 - e) - 0.24 * e, y - 0.06, (COLEIRA[2] + 0.06) * (1 - e) + 0.06 * e).applyMatrix4(o.m); const c = o.c; b.set(c.x + Math.sin(c.ang) * c.alt * 0.42, c.y + c.alt * 0.72, c.z + Math.cos(c.ang) * c.alt * 0.42); }
    const pt = (f, r) => { r.lerpVectors(a, b, f); r.y -= Math.max(0, 1.25 - a.distanceTo(b)) * 0.55 * 4 * f * (1 - f); return r; }; pt(k / NG, p); pt((k + 1) / NG, q); d.subVectors(q, p); const l = d.length(); Q.setFromUnitVectors(eixoY, d.divideScalar(l || 1)); guia.setMatrixAt(i * NG + k, M.compose(p, Q, S.set(1, l, 1))); } }
  const api = { g, duplas, perto: (x, z) => duplas.find((o) => o.c.m && Math.hypot(o.c.x - x, o.c.z - z) < 1.7) || null,
    atualizar(dt, J, cam) { const vistos = []; duplas.forEach((o, i) => { const longe = Math.hypot(o.x - cam.position.x, o.z - cam.position.z); if (longe > 130) { if (o.c.h) o.c.h.visible = false; correia(o, i, false); return; } if (!o.pedido) pede(o); if (o.c.h) o.c.h.visible = true;
      o.carinho = Math.max(0, (o.carinho || 0) - dt); if (o.para > 0) o.para -= dt; else if ((o.prox -= dt) < 0) { o.para = 3.5; o.prox = 22 + i * 3; } // de vez em quando para e o cachorro cheira o caminho
      const jx = J.p.x - o.x, jz = J.p.z - o.z, jd = Math.hypot(jx, jz), barra = !J.modo && jd < 1.3 && jx * Math.sin(o.ang) + jz * Math.cos(o.ang) > 0, quer = o.para > 0 || barra ? 0 : 1.2; o.v += (quer - o.v) * Math.min(1, dt * 4); o.s += o.v * o.sen * dt; if (o.s > o.t.L - 4) o.sen = -1; else if (o.s < 4) o.sen = 1;
      const [tx, tz, ux, uz] = o.t.em(o.s + o.sen * 1.1), ex = tx + uz * o.sen * -0.75, ez = tz - ux * o.sen * -0.75; if (o.v > 0.1) { const r = volta(Math.atan2(ex - o.x, ez - o.z) - o.ang); o.ang += Math.max(-2.4 * dt, Math.min(2.4 * dt, r * dt * 4)); } o.x += Math.sin(o.ang) * o.v * dt; o.z += Math.cos(o.ang) * o.v * dt; o.y = piso(o.x, o.z); o.mistura = 1 - sv((o.v - 0.12) / 0.75); o.m.compose(V(o.x, o.y, o.z), Q.setFromAxisAngle(eixoY, o.ang), um); cao(o, dt); correia(o, i, !!o.c.m); vistos.push(o); }); guia.instanceMatrix.needsUpdate = true; return vistos; } };
  return api;
}
