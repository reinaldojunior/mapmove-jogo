// Asfalto por baixo de duas passagens da prova que se juntam ou se separam em ângulo fechado (alças do Minhocão, Meia de São Paulo).
// Cada passagem desenha a sua fita e, entre as duas, sobrava uma fresta fina por onde o terreno aparecia. O remendo liga o eixo de uma ao
// ponto mais próximo da outra, 5 cm abaixo delas, só onde as duas estão coladas; onde se afastam, continua o piso de verdade.
import * as THREE from 'three';

const PASSO = 2, COLADAS = 9.2, FOLGA = 0.05, ALEM = 2.5;

export function remendosDeJuncao(pista) {
  const pos = [], uv = [], idx = []; let antes = null;
  const face = (a, b, c) => { // sempre virada para cima
    const [A, B, C] = [a * 3, b * 3, c * 3], ny = (pos[B + 2] - pos[A + 2]) * (pos[C] - pos[A]) - (pos[B] - pos[A]) * (pos[C + 2] - pos[A + 2]);
    if (ny > 0) idx.push(a, b, c); else idx.push(a, c, b);
  };
  for (let s = 0; s <= pista.total; s += PASSO) {
    const a = pista.em(s), b = vizinha(pista, a, s);
    if (!b) { antes = null; continue; }
    const d = Math.hypot(b.x - a.x, b.z - a.z) || 1, ex = (b.x - a.x) / d * ALEM, ez = (b.z - a.z) / d * ALEM; // passa do eixo das duas: a emenda das fitas cai um pouco além dele
    if (d < 0.3) { antes = null; continue; } // uma em cima da outra: a fita de uma já cobre
    for (const [p, k] of [[a, -1], [b, 1]]) { const x = p.x + ex * k, z = p.z + ez * k; pos.push(x, p.y - FOLGA, z); uv.push(x / 8, z / 8); }
    const k = pos.length / 3 - 2;
    if (antes && Math.hypot(antes.x - b.x, antes.z - b.z) < 8) {
      face(k - 2, k - 1, k); face(k, k - 1, k + 1);
    }
    antes = b;
  }
  return { pos, uv, idx };
}

// ponto mais próximo de outra passagem (a mais de 60 m pelo percurso), na mesma altura e colada; null se não há
function vizinha(pista, a, s) {
  let melhor = null, dm = COLADAS;
  for (const j of pista.segmentosPerto(a.x, a.z)) {
    if (Math.abs(pista.s[j] - s) < 60) continue;
    const dx = pista.x[j + 1] - pista.x[j], dz = pista.z[j + 1] - pista.z[j], t = Math.max(0, Math.min(1, ((a.x - pista.x[j]) * dx + (a.z - pista.z[j]) * dz) / (dx * dx + dz * dz || 1)));
    const x = pista.x[j] + dx * t, z = pista.z[j] + dz * t, d = Math.hypot(a.x - x, a.z - z);
    if (d >= dm) continue;
    const y = pista.em(pista.s[j] + (pista.s[j + 1] - pista.s[j]) * t).y; if (Math.abs(y - a.y) > 0.8) continue;
    dm = d; melhor = { x, y, z };
  }
  return melhor;
}

export function malhaDeJuncao(pista, material) {
  const r = remendosDeJuncao(pista); if (!r.idx.length) return null;
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(r.pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(r.uv, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(r.pos.length).fill(1), 3)); g.setIndex(r.idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, material); m.name = 'juncao-da-prova'; m.receiveShadow = true; return m;
}
