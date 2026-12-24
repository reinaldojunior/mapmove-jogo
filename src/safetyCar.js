// Corrida em Interlagos: safety car puxando o pelotão (no lugar da picape do cronômetro). Em cada volta ele entra na
// pit lane logo depois da linha de chegada, para no box e volta para a pista mais adiante, bem longe à frente, e vai
// encostando aos poucos até ficar de novo a uns 50 m de quem lidera. Prata, sem marcas, barra de luzes laranja e verde
// piscando no teto. Só cenário: fica sempre à frente do corredor (ou na pit lane, fora da pista).
import * as THREE from 'three';

export const SC = {
  gap: 52, // m à frente de quem lidera
  entra: [180, 260], // trecho da volta em que ele desce para a pit lane (m depois da linha)
  box: 430, // m da volta em que ele para no box
  pit: -12.3, // d da pit lane (à esquerda, entre o muro dos boxes e as garagens)
  volta: 640, // quando quem lidera passa daqui, ele volta para a pista
  gapVolta: 200, // ... reaparecendo bem à frente (no fim da vista) e encostando aos poucos
  encosta: 2.5 // m/s que ele tira da distância até voltar ao gap normal
};

const suave = (k) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };

// onde fica o safety car: sLider = posição de quem lidera; volta = comprimento da volta; est = { gap } guarda a
// distância de quando ele está voltando do box. Devolve { s, d, naPista }.
export function posicaoSafetyCar(sLider, volta, est, dt = 0) {
  const sAlvo = sLider + est.gap, base = Math.floor(sAlvo / volta) * volta, u = sAlvo - base;
  const uLider = ((sLider % volta) + volta) % volta;
  // parado no box até quem lidera passar do ponto de volta (ele fica para trás, fora da vista)
  if (uLider >= SC.box - est.gap && uLider < SC.volta && u >= SC.box) return { s: base + SC.box, d: SC.pit, naPista: false, parado: true };
  if (uLider >= SC.volta && est.gap === SC.gap && !est.voltou) { est.gap = SC.gapVolta; est.voltou = true; return posicaoSafetyCar(sLider, volta, est, 0); }
  if (uLider < SC.volta) est.voltou = false;
  if (est.gap > SC.gap) est.gap = Math.max(SC.gap, est.gap - SC.encosta * dt);
  if (u >= SC.entra[0] && u < SC.box + 1) {
    const L = SC.entra[1] - SC.entra[0], k = Math.max(0, Math.min(1, (u - SC.entra[0]) / L)), d = SC.pit * suave(k);
    return { s: sAlvo, d, naPista: d > -7.6, giro: (SC.pit * 6 * k * (1 - k)) / L }; // giro: quanto ele anda de lado por metro
  }
  return { s: sAlvo, d: 0, naPista: true };
}

export function modeloSafetyCar() {
  const g = new THREE.Group();
  const prata = new THREE.MeshStandardMaterial({ color: 0xc4cad3, metalness: 0.6, roughness: 0.35 });
  const vidro = new THREE.MeshStandardMaterial({ color: 0x141a22, metalness: 0.3, roughness: 0.15 });
  const preto = new THREE.MeshLambertMaterial({ color: 0x15171b });
  const add = (geo, m, x, y, z, sx = 1, sy = 1, sz = 1) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); g.add(o); return o; };
  const cx = new THREE.BoxGeometry(1, 1, 1);
  // carroceria baixa (frente em -z), capô inclinado e cabine recuada
  add(cx, prata, 0, 0.55, 0, 1.95, 0.5, 4.5);
  const capo = add(cx, prata, 0, 0.78, -1.35, 1.85, 0.18, 1.7); capo.rotation.x = -0.12;
  add(cx, vidro, 0, 1.05, 0.25, 1.6, 0.42, 1.9);
  add(cx, prata, 0, 1.28, 0.35, 1.5, 0.06, 1.3);
  add(cx, preto, 0, 0.42, 2.2, 1.9, 0.22, 0.2); // difusor
  const asa = add(cx, prata, 0, 0.95, 2.1, 1.7, 0.05, 0.35);
  asa.rotation.x = 0.08;
  // rodas
  const roda = new THREE.CylinderGeometry(0.36, 0.36, 0.3, 14);
  for (const x of [-0.95, 0.95]) for (const z of [-1.45, 1.4]) { const r = add(roda, preto, x, 0.36, z); r.rotation.z = Math.PI / 2; }
  // faróis e lanternas
  const farol = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff4d6, emissiveIntensity: 1.2 });
  const lanterna = new THREE.MeshStandardMaterial({ color: 0xff2a2a, emissive: 0xff2a2a, emissiveIntensity: 1.2 });
  for (const x of [-0.7, 0.7]) { add(cx, farol, x, 0.68, -2.26, 0.45, 0.1, 0.04); add(cx, lanterna, x, 0.7, 2.26, 0.45, 0.1, 0.04); }
  // barra de luzes no teto: laranja nas pontas, verde no meio (como a da F1)
  add(cx, preto, 0, 1.36, 0.35, 1.3, 0.08, 0.28);
  const luz = (cor) => new THREE.MeshStandardMaterial({ color: cor, emissive: cor, emissiveIntensity: 2.2 });
  const laranja = [-0.5, 0.5].map((x) => add(cx, luz(0xff8a00), x, 1.45, 0.35, 0.28, 0.12, 0.22));
  const verde = [add(cx, luz(0x22e05a), 0, 1.45, 0.35, 0.28, 0.12, 0.22)];
  g.userData = { laranja, verde }; g.name = 'safety-car';
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return g;
}

// pisca: laranja alternando entre os lados, verde fixo
export function piscarSafetyCar(obj, t) {
  const f = Math.floor(t * 5) % 2;
  obj.userData.laranja[0].visible = !!f; obj.userData.laranja[1].visible = !f;
}
