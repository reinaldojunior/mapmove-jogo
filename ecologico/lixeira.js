// Lixeira verde do parque. VISTO no Street View de abril de 2025 (margem de lá, na esquina da ponte): tambor redondo de chapa, com dois frisos, preso ao lado de um pilarete quadrado da mesma cor.
// APROXIMADO: 1,05 m de pilarete e tambor de 48 x 50 cm, pela proporção com o meio-fio e a bicicleta. As outras lixeiras do parque seguem o mesmo modelo.
import * as THREE from 'three';
import { V, pinta, caixa, barra } from '../taquaral/pecas.js';

const VERDE = 0x1c7a40, ESCURO = 0x17663a;
// (x, z) = pé do pilarete, y = chão, a = para que lado o tambor fica
export function lixeira(x, z, y = 0, a = 0) {
  const u = x + Math.cos(a) * 0.3, v = z - Math.sin(a) * 0.3, tubo = (r1, r0, h, alto, cor, aberto = false) => pinta(new THREE.CylinderGeometry(r1, r0, h, 16, 1, aberto).translate(u, y + alto, v), cor);
  return [caixa(0.1, 1.2, 0.1, [x, y + 0.45, z], ESCURO, a), tubo(0.24, 0.225, 0.5, 0.73, VERDE, true), tubo(0.225, 0.225, 0.02, 0.49, ESCURO), tubo(0.23, 0.23, 0.01, 0.9, 0x15181a), // o saco escuro aparece na boca
    ...[0.6, 0.79].map((h) => tubo(0.246, 0.243, 0.022, h, 0x2f9455, true)), pinta(new THREE.TorusGeometry(0.24, 0.014, 5, 16).rotateX(Math.PI / 2).translate(u, y + 0.98, v), ESCURO), barra(V(x, y + 0.86, z), V(u, y + 0.86, v), 0.03, ESCURO, 0.03, 4)];
}
