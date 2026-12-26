// Moto batedora que abre caminho na frente do pelotão: moto de escolta com carenagem, para-brisa, malas e piloto sentado, de capacete fechado
// com viseira, colete refletivo, luvas e botas. Feita por código, sem marca, sem brasão e sem texto. A frente aponta para −z.
// Tudo junto em 2 desenhos (peças foscas e peças brilhantes), com a cor nos vértices; o giroflex fica de fora porque pisca.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const COR = { pneu: 0x17181a, metal: 0xa9afb5, escuro: 0x26292e, banco: 0x1b1c1f, branco: 0xf1f1ee, azul: 0x1c4fa8, vidro: 0x8fb4c8, farol: 0xfff6dc, lanterna: 0xc4161c, placa: 0xd9dbd8,
  calca: 0x20283a, jaqueta: 0x25304a, colete: 0xc9e62a, faixa: 0xeef0ea, luva: 0x141517, bota: 0x111214, viseira: 0x10151c };

// p = [lado, altura, frente] em metros
const V = ([x, y, f]) => new THREE.Vector3(x, y, -f);
export function pecasDaMoto() {
  const fosco = [], brilho = [];
  const por = (g, cor, lista = fosco) => {
    g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    const c = new THREE.Color(cor), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.toArray(a, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); lista.push(g);
  };
  const tubo = (a, b, r0, r1, cor, l = fosco, lados = 8) => { const p = V(a), q = V(b), d = q.clone().sub(p), g = new THREE.CylinderGeometry(r1, r0, d.length(), lados); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); g.translate(...p.add(q).multiplyScalar(0.5).toArray()); por(g, cor, l); };
  const bola = (p, r, cor, l = fosco, [ex, ey, ez] = [1, 1, 1], det = [10, 7], arco = []) => { const g = new THREE.SphereGeometry(r, ...det, ...arco); g.scale(ex, ey, ez); g.translate(...V(p).toArray()); por(g, cor, l); };
  const bloco = (p, [x, y, f], cor, l = fosco, raio = 0.04, giro = 0) => { const g = new RoundedBoxGeometry(x, y, f, 1, Math.min(raio, x / 2.1, y / 2.1, f / 2.1)); g.rotateX(giro); g.translate(...V(p).toArray()); por(g, cor, l); };
  // perfil de lado [frente, altura] com a largura dada, quinas arredondadas
  const perfil = (pts, larg, cor, l = brilho, b = 0.035) => { const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([f, y]) => new THREE.Vector2(f, y))), { depth: larg - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b * 0.7, bevelSegments: 1, curveSegments: 4 }); g.translate(0, 0, -(larg - 2 * b) / 2); g.rotateY(Math.PI / 2); por(g, cor, l); };
  // rodas: pneu, aro, raios e disco de freio
  for (const [f, larg] of [[0.8, 0.055], [-0.74, 0.08]]) {
    const p = new THREE.TorusGeometry(0.265, 0.075, 7, 20); p.scale(1, 1, larg / 0.075); p.rotateY(Math.PI / 2); p.translate(0, 0.335, -f); por(p, COR.pneu);
    const a = new THREE.TorusGeometry(0.195, 0.018, 4, 18); a.rotateY(Math.PI / 2); a.translate(0, 0.335, -f); por(a, COR.metal, brilho);
    for (let i = 0; i < 5; i++) { const w = i * 1.2566; tubo([0, 0.335, f], [0, 0.335 + Math.sin(w) * 0.19, f + Math.cos(w) * 0.19], 0.022, 0.014, COR.metal, brilho, 6); }
    tubo([-0.075, 0.335, f], [0.075, 0.335, f], 0.05, 0.05, COR.escuro); tubo([0.05, 0.335, f], [0.058, 0.335, f], 0.12, 0.12, COR.metal, brilho, 16);
  }
  for (const s of [-1, 1]) {
    tubo([s * 0.085, 0.335, 0.8], [s * 0.085, 0.95, 0.5], 0.026, 0.03, COR.metal, brilho); // garfo
    tubo([s * 0.09, 0.335, -0.74], [s * 0.09, 0.45, -0.1], 0.03, 0.04, COR.escuro); // balança
    tubo([s * 0.17, 0.33, 0.12], [s * 0.2, 0.36, -0.86], 0.04, 0.055, COR.metal, brilho, 12); tubo([s * 0.2, 0.36, -0.86], [s * 0.2, 0.36, -0.88], 0.04, 0.04, COR.escuro, fosco, 12); // escapamento
    tubo([s * 0.03, 1.03, 0.47], [s * 0.2, 1.1, 0.45], 0.016, 0.016, COR.escuro); tubo([s * 0.2, 1.1, 0.45], [s * 0.38, 1.07, 0.36], 0.018, 0.02, COR.escuro); // guidão
    tubo([s * 0.24, 1.12, 0.5], [s * 0.36, 1.26, 0.52], 0.01, 0.01, COR.escuro); bloco([s * 0.39, 1.29, 0.52], [0.15, 0.085, 0.04], COR.branco, brilho, 0.03); bloco([s * 0.39, 1.29, 0.497], [0.125, 0.062, 0.01], COR.vidro, brilho, 0.004); // retrovisor
    bloco([s * 0.33, 0.66, -0.72], [0.2, 0.36, 0.5], COR.branco, brilho, 0.06); bloco([s * 0.335, 0.7, -0.72], [0.205, 0.07, 0.505], COR.azul, brilho, 0.03); bloco([s * 0.34, 0.56, -0.973], [0.1, 0.07, 0.012], COR.lanterna, brilho, 0.004); // malas
    bloco([s * 0.24, 0.33, 0.05], [0.14, 0.03, 0.09], COR.escuro, fosco, 0.01); // pedaleira
    bloco([s * 0.2, 0.62, 0.42], [0.1, 0.34, 0.3], COR.branco, brilho, 0.05, 0.25); // abas da carenagem
  }
  perfil([[1.02, 0.6], [0.9, 0.71], [0.72, 0.72], [0.55, 0.62], [0.7, 0.665], [0.9, 0.655]], 0.15, COR.branco, brilho, 0.02); // para-lama da frente
  perfil([[0.4, 0.3], [0.44, 0.55], [0.3, 0.72], [-0.3, 0.7], [-0.4, 0.45], [-0.15, 0.27]], 0.3, COR.escuro, fosco); // motor
  perfil([[0.72, 0.72], [0.79, 0.88], [0.66, 1.1], [0.46, 1.14], [0.38, 0.96], [0.36, 0.72]], 0.46, COR.branco); // carenagem do farol
  perfil([[0.785, 0.8], [0.8, 0.87], [0.45, 0.99], [0.4, 0.9]], 0.475, COR.azul);
  bloco([0, 0.93, 0.765], [0.25, 0.12, 0.05], COR.farol, brilho, 0.03, 0.3);
  { const g = new THREE.CylinderGeometry(0.3, 0.36, 0.42, 14, 1, true, Math.PI * 0.66, Math.PI * 0.68); g.scale(0.72, 1, 0.55); g.rotateX(0.42); g.translate(0, 1.27, -0.42); por(g, COR.vidro, brilho); } // para-brisa
  perfil([[0.44, 0.74], [0.42, 0.95], [0.24, 1.02], [0.02, 0.92], [0, 0.72]], 0.32, COR.branco, brilho, 0.06); // tanque
  perfil([[0.06, 0.78], [0.04, 0.86], [-0.3, 0.84], [-0.42, 0.93], [-0.62, 0.95], [-0.62, 0.84], [-0.3, 0.72]], 0.3, COR.banco, fosco, 0.05); // banco
  perfil([[-0.3, 0.7], [-0.6, 0.83], [-0.98, 0.82], [-1.0, 0.72], [-0.6, 0.62]], 0.2, COR.branco); // rabeta
  bloco([0, 1.08, -0.8], [0.44, 0.28, 0.36], COR.branco, brilho, 0.07); bloco([0, 1.07, -0.8], [0.446, 0.06, 0.366], COR.azul, brilho, 0.03); bloco([0, 1.0, -0.982], [0.3, 0.035, 0.012], COR.lanterna, brilho, 0.004); // mala de trás
  bloco([0, 0.77, -1.01], [0.22, 0.06, 0.03], COR.lanterna, brilho, 0.012); bloco([0, 0.61, -1.055], [0.17, 0.12, 0.015], COR.placa, fosco, 0.005); perfil([[-0.95, 0.72], [-1.03, 0.52], [-1.06, 0.52], [-1.0, 0.72]], 0.17, COR.escuro, fosco, 0.01);
  // piloto
  bloco([0, 0.96, -0.2], [0.34, 0.2, 0.28], COR.calca, fosco, 0.09);
  { const tronco = (r0, r1, cor, y0, y1, f0, f1) => { const g = new THREE.CylinderGeometry(r1, r0, y1 - y0, 16); g.scale(1.22, 1, 0.8); g.rotateX(-0.2); g.translate(0, (y0 + y1) / 2, -(f0 + f1) / 2); por(g, cor); };
    tronco(0.15, 0.185, COR.colete, 0.98, 1.34, -0.2, -0.08); tronco(0.187, 0.13, COR.colete, 1.33, 1.47, -0.09, -0.05); tronco(0.166, 0.172, COR.faixa, 1.06, 1.105, -0.19, -0.14); tronco(0.183, 0.19, COR.faixa, 1.21, 1.255, -0.13, -0.1); }
  for (const s of [-1, 1]) {
    bola([s * 0.215, 1.38, -0.06], 0.082, COR.jaqueta); tubo([s * 0.22, 1.38, -0.06], [s * 0.35, 1.14, 0.08], 0.07, 0.056, COR.jaqueta); bola([s * 0.35, 1.14, 0.08], 0.057, COR.jaqueta); tubo([s * 0.35, 1.14, 0.08], [s * 0.32, 1.09, 0.32], 0.055, 0.042, COR.jaqueta); bola([s * 0.315, 1.09, 0.37], 0.052, COR.luva, fosco, [1, 0.8, 1.25]);
    tubo([s * 0.292, 1.245, 0.018], [s * 0.302, 1.226, 0.03], 0.066, 0.065, COR.faixa); // faixa refletiva do braço
    tubo([s * 0.1, 0.95, -0.16], [s * 0.25, 0.83, 0.24], 0.095, 0.07, COR.calca); bola([s * 0.25, 0.83, 0.24], 0.072, COR.calca); tubo([s * 0.25, 0.83, 0.24], [s * 0.25, 0.46, 0.06], 0.068, 0.052, COR.bota); bloco([s * 0.25, 0.38, 0.11], [0.1, 0.11, 0.28], COR.bota, fosco, 0.045);
  }
  tubo([0, 1.45, -0.05], [0, 1.54, -0.02], 0.065, 0.06, COR.jaqueta);
  // capacete fechado: casco branco com faixa azul, viseira escura e queixeira
  bola([0, 1.66, 0], 0.165, COR.branco, brilho, [0.92, 1.02, 1.08], [18, 12]); bloco([0, 1.575, 0.085], [0.19, 0.1, 0.18], COR.branco, brilho, 0.05); bola([0, 1.66, 0.006], 0.169, COR.viseira, brilho, [0.93, 1.02, 1.08], [22, 6], [Math.PI * 1.08, Math.PI * 0.84, Math.PI * 0.37, Math.PI * 0.2]);
  { const g = new THREE.TorusGeometry(0.169, 0.011, 5, 24, Math.PI * 0.66); g.rotateZ(Math.PI * 0.36); g.scale(1.08, 1.02, 3); g.rotateY(Math.PI / 2); g.translate(0, 1.66, 0); por(g, COR.azul, brilho); }
  tubo([0, 0.98, -0.93], [0, 1.4, -0.95], 0.014, 0.012, COR.metal, brilho, 8); bloco([0, 1.41, -0.95], [0.26, 0.035, 0.08], COR.escuro, fosco, 0.015); // haste e base do giroflex
  return [mergeGeometries(fosco), mergeGeometries(brilho)];
}

// { moto, luzes }: as duas luzes são sempre os dois últimos filhos (o jogo as pisca)
export function criarMotoBatedora() {
  const moto = new THREE.Group(), [fosco, brilho] = pecasDaMoto(); moto.name = 'moto-batedora';
  const mats = [new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82 }), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.28, metalness: 0.08, side: THREE.DoubleSide })];
  [fosco, brilho].forEach((g, i) => { const m = new THREE.Mesh(g, mats[i]); m.castShadow = true; m.receiveShadow = true; moto.add(m); });
  const luzes = [0xff2a2a, 0x2a6bff].map((cor, i) => { const l = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8).scale(1.05, 0.85, 0.8), new THREE.MeshStandardMaterial({ color: cor, emissive: cor, emissiveIntensity: 2.2 })); l.position.set(i ? 0.072 : -0.072, 1.46, 0.95); moto.add(l); return l; });
  return { moto, luzes };
}
