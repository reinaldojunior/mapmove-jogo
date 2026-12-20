// Corrida em Interlagos: helicóptero de TV que passa bem alto de vez em quando, cruzando o céu perto do corredor.
// Branco e azul, sem marcas; rotor principal e de cauda girando; som de rotor que cresce e some com a distância.
// Só cenário: voa a 28-36 m de altura (longe de qualquer obstáculo e da cabeça do corredor).
import * as THREE from 'three';

export const HELI = {
  primeiraEm: 20, // s de corrida até a primeira passagem
  intervalo: [45, 90], // s entre uma passagem e outra
  altura: [28, 36], // m acima do corredor: cruzando a 300-400 m à frente fica logo acima do horizonte (mais alto some atrás do painel)
  adiante: [320, 440], // m à frente do corredor onde a reta do voo cruza o caminho dele
  meiaPassagem: 520, // m antes e depois do ponto mais perto
  velocidade: 42, // m/s
  raioSom: 420 // m: além disso o rotor não se ouve
};

function modelo() {
  const g = new THREE.Group();
  const branco = new THREE.MeshLambertMaterial({ color: 0xf4f6fa, emissive: 0x3a3e46 });
  const azul = new THREE.MeshLambertMaterial({ color: 0x1e5bd8, emissive: 0x0b2260 });
  const vidro = new THREE.MeshLambertMaterial({ color: 0x1b2a40, emissive: 0x0a1626 });
  const escuro = new THREE.MeshLambertMaterial({ color: 0x2a2f38 });
  const add = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); g.add(m); return m; };
  // fuselagem (frente em +z): corpo arredondado, faixa azul, cabine de vidro
  const corpo = add(new THREE.SphereGeometry(1, 16, 12), branco, 0, 0, 0); corpo.scale.set(1.25, 1.2, 2.3);
  const faixa = add(new THREE.SphereGeometry(1.01, 16, 6, 0, Math.PI * 2, Math.PI * 0.55, Math.PI * 0.18), azul, 0, 0, 0); faixa.scale.set(1.25, 1.2, 2.3);
  const cab = add(new THREE.SphereGeometry(1, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), vidro, 0, 0.05, 1.05, Math.PI * 0.42); cab.scale.set(1.05, 1.0, 1.15);
  // cauda: cone comprido, deriva azul e estabilizador
  add(new THREE.CylinderGeometry(0.18, 0.42, 5.2, 10), branco, 0, 0.35, -4.4, Math.PI / 2);
  add(new THREE.BoxGeometry(0.12, 1.5, 0.9), azul, 0, 1.0, -6.8, 0, 0, 0);
  add(new THREE.BoxGeometry(1.6, 0.08, 0.5), azul, 0, 0.45, -6.4);
  // esquis
  for (const lado of [-1, 1]) {
    add(new THREE.CylinderGeometry(0.06, 0.06, 3.6, 6), escuro, lado * 1.05, -1.55, 0.1, Math.PI / 2);
    for (const z of [-0.8, 0.9]) add(new THREE.CylinderGeometry(0.05, 0.05, 0.7, 6), escuro, lado * 0.9, -1.2, z, 0, 0, lado * 0.35);
  }
  // mastro e rotor principal (2 pás) · rotor de cauda
  add(new THREE.CylinderGeometry(0.12, 0.16, 0.55, 8), escuro, 0, 1.35, 0);
  const rotor = new THREE.Group(); rotor.position.set(0, 1.65, 0); g.add(rotor);
  for (const a of [0, Math.PI / 2]) { const p = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.05, 0.32), escuro); p.rotation.y = a; rotor.add(p); }
  const cauda = new THREE.Group(); cauda.position.set(0.18, 1.0, -6.9); g.add(cauda);
  for (const a of [0, Math.PI / 2]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.7, 0.16), escuro); p.rotation.x = a; cauda.add(p); }
  g.userData = { rotor, cauda };
  g.scale.setScalar(1.5); // um pouco maior que o real (~16 m), para ser visto de longe no celular
  return g;
}

// passagem: cruza o céu de lado, à frente do corredor (assim aparece de perfil, acima do horizonte), com o rumo
// sorteado perto da perpendicular ao rumo do corredor; devolve o início, a direção e o comprimento da reta.
// (x, z): corredor; ang: rumo do corredor (frente = (sin, -cos), como em src/pista.js); y: chão sob o corredor
export function planejarPassagem(x, z, y, ang, rnd = Math.random) {
  const sorteio = ([a, b]) => a + (b - a) * rnd();
  const fx = Math.sin(ang), fz = -Math.cos(ang), adiante = sorteio(HELI.adiante);
  const cx = x + fx * adiante, cz = z + fz * adiante; // onde ele cruza a frente do corredor
  const lado = rnd() < 0.5 ? -1 : 1, desvio = (rnd() - 0.5) * 0.9; // até ~25° fora da perpendicular
  const a = Math.atan2(fx, fz) + lado * (Math.PI / 2 + desvio), dx = Math.sin(a), dz = Math.cos(a), L = HELI.meiaPassagem;
  return { x0: cx - dx * L, z0: cz - dz * L, dx, dz, y: y + sorteio(HELI.altura), comp: 2 * L, t: 0 };
}

export function criarHelicoptero({ scene, estado, som, chao }) {
  let obj = null, voo = null, espera = HELI.primeiraEm, ativo = false;
  function montar() {
    if (!obj) { obj = modelo(); obj.visible = false; obj.name = 'helicoptero'; scene.add(obj); }
    ativo = true; voo = null; espera = HELI.primeiraEm; obj.visible = false;
  }
  function limpar() {
    ativo = false; voo = null;
    if (obj) obj.visible = false;
    som()?.helicoptero?.(0);
  }
  // a cada quadro: só avança com a corrida rolando; o rotor gira sempre que está no ar
  function atualizar(dt) {
    if (!ativo || !obj) return;
    const e = estado();
    if (!e || e.modo !== 'jogando') { som()?.helicoptero?.(0); return; }
    if (!voo) {
      espera -= dt;
      if (espera > 0) return;
      voo = planejarPassagem(e.x, e.z, chao(e.s), e.ang);
      obj.rotation.set(0.1, Math.atan2(voo.dx, voo.dz), 0); // nariz um pouco para baixo, como em voo de cruzeiro
      obj.visible = true;
    }
    voo.t += dt * HELI.velocidade;
    const k = voo.t;
    obj.position.set(voo.x0 + voo.dx * k, voo.y + Math.sin(k * 0.01) * 1.5, voo.z0 + voo.dz * k);
    obj.userData.rotor.rotation.y += dt * 38;
    obj.userData.cauda.rotation.x += dt * 60;
    const dist = Math.hypot(obj.position.x - e.x, obj.position.z - e.z, obj.position.y - chao(e.s));
    som()?.helicoptero?.(Math.max(0, 1 - dist / HELI.raioSom) ** 1.6);
    if (k >= voo.comp) {
      voo = null; obj.visible = false; som()?.helicoptero?.(0);
      const [a, b] = HELI.intervalo; espera = a + (b - a) * Math.random();
    }
  }
  return { montar, limpar, atualizar, info: () => ({ voando: !!voo, espera, pos: obj && voo ? obj.position.toArray().map(Math.round) : null }), voarAgora: () => { espera = 0; } }; // voarAgora: só para testes
}
