// Motos paradas: dois modelos comuns, sem marca (moto de rua e scooter), que mudam de cor aqui no jogo, do mesmo jeito dos carros.
// Os modelos (public/modelos/motos-parque) têm a frente em +z e medem 1 de comprimento; de perto vale a malha inteira (8 a 10 mil triângulos, só a poucos metros) e de longe a simples (1.300).
import * as THREE from 'three';
import { pintura, encolher } from './carros.js';
import { MOTOS } from './pecasEntorno.js';
import { MOTOS_V } from './comercio.js';
import { MOTOS_L } from './comercio-leste.js';

export const MODELOS_MOTO = [['rua', 2.0], ['scooter', 1.85]], PERTO_MOTO = [13, 9, 5]; // arquivo e comprimento real aproximado (m); metros em que a moto usa a malha inteira, por nível do aparelho
const SCOOTERS = [2, 5, 8, 10, 13]; // quais da lista são scooter
/** todas as motos do parque: x, z, giro (a frente aponta para −z quando 0), cor, modelo e quanto o piso desenhado fica acima do chão em que se anda */
export const motosDoParque = () => [...MOTOS.map((m) => [m, -0.008]), ...[...MOTOS_V, ...MOTOS_L].map((m) => [m, 0.015])].map(([[x, z, cor, giro = 0.35], sobe], i) => ({ x, z, cor, sobe, giro: giro + [0, 0.05, -0.04, 0.03, -0.06][i % 5], modelo: SCOOTERS.includes(i) ? 1 : 0 }));

export async function pararMotos({ loader, piso, nivel = 0 }) {
  const g = new THREE.Group(), lista = motosDoParque(), Y = new THREE.Vector3(0, 1, 0), n = new THREE.Vector3(), inc = new THREE.Quaternion(), q = new THREE.Quaternion(), cor = new THREE.Color(); g.name = 'motos paradas';
  const grupos = await Promise.all(MODELOS_MOTO.map(async ([nome, comp], k) => {
    const cena = (await loader.loadAsync(`/modelos/motos-parque/${nome}.glb`)).scene, malhas = ['perto', 'longe'].map((o) => cena.getObjectByName(o)), mat = pintura(nivel > 1 ? await encolher(malhas[0].material.map, 512) : malhas[0].material.map, 9, nivel); // 9: moto não tem vidro escuro
    const meus = lista.filter((m) => m.modelo === k).map((m) => { const s = Math.sin(m.giro) * 0.66, c = Math.cos(m.giro) * 0.66, f = piso(m.x - s, m.z - c), t = piso(m.x + s, m.z + c), a = piso(m.x + c, m.z - s), b = piso(m.x - c, m.z + s); // as duas rodas no chão, na inclinação dele
      inc.setFromUnitVectors(Y, n.set((f - t) * Math.sin(m.giro) - (a - b) * Math.cos(m.giro), 1.32, (f - t) * Math.cos(m.giro) + (a - b) * Math.sin(m.giro)).normalize());
      return { ...m, m: new THREE.Matrix4().compose(new THREE.Vector3(m.x, (f + t) / 2 + m.sobe, m.z), q.setFromAxisAngle(Y, m.giro + Math.PI).premultiply(inc), new THREE.Vector3(comp, comp, comp)) }; });
    const M = malhas.map((o, l) => { const I = new THREE.InstancedMesh(o.geometry, mat, meus.length); I.name = `moto ${nome} ${l ? 'longe' : 'perto'}`; I.castShadow = I.receiveShadow = true; meus.forEach((m, j) => { I.setMatrixAt(j, m.m); I.setColorAt(j, cor.set(m.cor)); }); I.computeBoundingSphere(); g.add(I); return I; });
    return { meus, M };
  }));
  const ultimo = new THREE.Vector3(1e9, 0, 0);
  function atualizar(cam) { // só refaz a divisão quando a câmera andou um pouco
    const p = cam.position; if (Math.hypot(p.x - ultimo.x, p.z - ultimo.z) < 1.5) return; ultimo.copy(p);
    for (const { meus, M } of grupos) { const c = [0, 0]; for (const v of meus) { const l = Math.hypot(v.x - p.x, v.z - p.z) < PERTO_MOTO[nivel] ? 0 : 1; M[l].setMatrixAt(c[l], v.m); M[l].setColorAt(c[l]++, cor.set(v.cor)); } M.forEach((I, l) => { I.count = c[l]; I.visible = c[l] > 0; I.instanceMatrix.needsUpdate = true; I.instanceColor.needsUpdate = true; }); }
  }
  for (const { M } of grupos) M[0].count = 0;
  return { g, lista, grupos, atualizar };
}
