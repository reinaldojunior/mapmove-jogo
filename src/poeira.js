// Poeira, barro e fumaça (prova na terra; em Americana, a fumaça da chaminé e do trem; em Campinas, a água do chafariz):
// um único THREE.Points (1 desenho)
// com um anel de partículas.
// Cada partícula nasce, cresce, sobe e some (alfa caindo); o barro dos respingos cai com gravidade.
import * as THREE from 'three';

// tipos de emissão (tabela da seção 5.1 do DESIGN.md): quantidade, vida (s), tamanho (m), alfa, velocidade (m/s)
export const FONTES = {
  corredor: { n: 2, vida: 0.8, t0: 0.25, t1: 1.0, a0: 0.38, sobe: 0.5, tras: 1.5, lado: 0.3, tom: 0 },
  npc: { n: 1, vida: 0.8, t0: 0.25, t1: 0.9, a0: 0.3, sobe: 0.5, tras: 1.5, lado: 0.3, tom: 0 },
  cavalo: { n: 2, vida: 1.0, t0: 0.4, t1: 1.4, a0: 0.45, sobe: 0.6, tras: 1.5, lado: 0.4, tom: 0 },
  trator: { n: 1, vida: 1.2, t0: 0.5, t1: 1.6, a0: 0.4, sobe: 0.4, tras: 0.6, lado: 0.4, tom: 0 },
  fumaca: { n: 1, vida: 1.0, t0: 0.2, t1: 0.7, a0: 0.5, sobe: 1.2, tras: 0.2, lado: 0.2, tom: 2 },
  // barro: maior, mais alto e mais escuro que a terra (com 0,12–0,22 m e o marrom da estrada, da câmera não se via)
  respingo: { n: 1, vida: 0.9, t0: 0.2, t1: 0.32, a0: 1, sobe: 3.2, tras: 0.8, lado: 1.6, tom: 1, gravidade: -9 },
  // Corrida de Americana: fumaça leve da chaminé da fábrica (cinza) e o vapor da maria-fumaça (quase branco)
  chamine: { n: 1, vida: 3.6, t0: 1.4, t1: 5.0, a0: 0.3, sobe: 1.6, tras: 0, lado: 0.7, tom: 2 },
  vapor: { n: 1, vida: 2.4, t0: 0.9, t1: 3.6, a0: 0.62, sobe: 3.4, tras: 0.6, lado: 0.5, tom: 3 },
  // Corrida de Campinas: o jato do chafariz da lagoa (sobe ~5 m e cai com a gravidade, branco-azulado)
  agua: { n: 2, vida: 1.5, t0: 0.3, t1: 0.75, a0: 0.8, sobe: 9.5, tras: 0, lado: 0.9, tom: 4, gravidade: -9.8 },
  // pouso do pulo (todas as provas): anel baixo que abre em volta do pé. Asfalto, terra e chão molhado
  pouso: { n: 1, vida: 0.55, t0: 0.16, t1: 0.75, a0: 0.42, sobe: 0.55, tras: 1.9, lado: 0.3, tom: 5 },
  pousoTerra: { n: 1, vida: 0.6, t0: 0.2, t1: 0.95, a0: 0.5, sobe: 0.6, tras: 2.0, lado: 0.3, tom: 0 },
  pousoMolhado: { n: 1, vida: 0.42, t0: 0.09, t1: 0.16, a0: 0.75, sobe: 1.9, tras: 1.7, lado: 0.5, tom: 4, gravidade: -9.8 }
};
export const MAX_POR_NIVEL = [160, 96, 48];
const easeOut = (k) => 1 - (1 - k) * (1 - k);

export function criarPoeira(max = MAX_POR_NIVEL[0]) {
  const pos = new Float32Array(max * 3), tam = new Float32Array(max), alfa = new Float32Array(max), tom = new Float32Array(max);
  const vel = new Float32Array(max * 3), idade = new Float32Array(max), vida = new Float32Array(max), grav = new Float32Array(max);
  const t0 = new Float32Array(max), t1 = new Float32Array(max), a0 = new Float32Array(max);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('tam', new THREE.BufferAttribute(tam, 1).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('alfa', new THREE.BufferAttribute(alfa, 1).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('tom', new THREE.BufferAttribute(tom, 1).setUsage(THREE.DynamicDrawUsage));
  const material = new THREE.ShaderMaterial({
    uniforms: { uPx: { value: 300 }, uPuxa: { value: 0 } },
    vertexShader: `
      attribute float tam; attribute float alfa; attribute float tom;
      uniform float uPx; uniform float uPuxa;
      varying float vAlfa; varying float vTom;
      void main() {
        vAlfa = alfa; vTom = tom;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = alfa > 0.0 ? tam * uPx / max(0.5, -mv.z) : 0.0;
        gl_Position = projectionMatrix * mv;
        if (uPuxa > 0.0) { // só a profundidade vem uPuxa metros para perto da câmera: o chão não corta o disco ao meio
          vec4 q = projectionMatrix * vec4(mv.xyz * (1.0 - uPuxa / max(1.0, -mv.z)), 1.0);
          gl_Position.z = q.z / q.w * gl_Position.w;
        }
      }`,
    fragmentShader: `
      varying float vAlfa; varying float vTom;
      void main() {
        float r = length(gl_PointCoord - 0.5);
        float a = vAlfa * (1.0 - smoothstep(vTom > 0.5 && vTom < 1.5 ? 0.4 : 0.25, 0.5, r)); // barro de borda dura; poeira e fumaça macias
        if (a < 0.01) discard;
        vec3 cor = vTom < 0.5 ? vec3(0.824, 0.655, 0.478) : vTom < 1.5 ? vec3(0.24, 0.14, 0.07) : vTom < 2.5 ? vec3(0.357) : vTom < 3.5 ? vec3(0.88, 0.88, 0.86) : vTom < 4.5 ? vec3(0.86, 0.94, 1.0) : vec3(0.74, 0.71, 0.66);
        gl_FragColor = vec4(cor, a);
      }`,
    transparent: true, depthWrite: false
  });
  const pontos = new THREE.Points(geo, material);
  pontos.frustumCulled = false; pontos.renderOrder = 2;
  let prox = 0, limite = max, vivas = 0;
  const vento = { x: 0, z: 0, tudo: false }; // tudo: leva também o que cai com gravidade (pouso do pulo)

  // emite em (x, y, z); `tras` = [fx, fz] unitário para trás de quem anda (ou null)
  function emitir(x, y, z, tipo, tras = null, n = null) {
    const f = FONTES[tipo];
    if (!f) return;
    for (let k = 0, q = n ?? f.n; k < q; k++) {
      const i = prox; prox = (prox + 1) % limite;
      const lado = (Math.random() * 2 - 1) * f.lado;
      const bx = tras ? tras[0] : 0, bz = tras ? tras[1] : 0;
      pos[i * 3] = x + (Math.random() - 0.5) * 0.3; pos[i * 3 + 1] = y + 0.05; pos[i * 3 + 2] = z + (Math.random() - 0.5) * 0.3;
      // lateral: perpendicular ao "para trás" (ou um sorteio, se não houver direção)
      vel[i * 3] = bx * f.tras * (0.7 + Math.random() * 0.6) + (tras ? -bz : Math.random() - 0.5) * lado;
      vel[i * 3 + 1] = f.sobe * (0.7 + Math.random() * 0.6);
      vel[i * 3 + 2] = bz * f.tras * (0.7 + Math.random() * 0.6) + (tras ? bx : Math.random() - 0.5) * lado;
      idade[i] = 0; vida[i] = f.vida * (0.85 + Math.random() * 0.3); grav[i] = f.gravidade || 0;
      t0[i] = f.t0; t1[i] = f.t1; a0[i] = f.a0; tom[i] = f.tom;
      tam[i] = f.t0; alfa[i] = f.a0;
    }
  }

  function atualizar(dt) {
    vivas = 0;
    for (let i = 0; i < limite; i++) {
      if (alfa[i] <= 0) continue;
      idade[i] += dt;
      const k = idade[i] / vida[i];
      if (k >= 1) { alfa[i] = 0; tam[i] = 0; continue; }
      vivas++;
      vel[i * 3 + 1] += grav[i] * dt;
      const arrasto = grav[i] ? 1 : Math.max(0, 1 - 1.5 * dt); // a poeira perde o embalo; o barro voa
      vel[i * 3] *= arrasto; vel[i * 3 + 2] *= arrasto; if (!grav[i]) vel[i * 3 + 1] *= Math.max(0, 1 - 0.8 * dt);
      pos[i * 3] += (vel[i * 3] + (grav[i] && !vento.tudo ? 0 : vento.x)) * dt;
      pos[i * 3 + 1] += vel[i * 3 + 1] * dt;
      pos[i * 3 + 2] += (vel[i * 3 + 2] + (grav[i] && !vento.tudo ? 0 : vento.z)) * dt;
      const e = easeOut(k);
      tam[i] = t0[i] + (t1[i] - t0[i]) * e;
      alfa[i] = a0[i] * (1 - e);
      if (grav[i] && pos[i * 3 + 1] < -2) alfa[i] = 0;
    }
    for (const nome of ['position', 'tam', 'alfa', 'tom']) geo.attributes[nome].needsUpdate = true;
  }

  // nível gráfico: menos partículas no celular fraco (as que passam do limite somem)
  function nivel(n) {
    limite = Math.min(max, MAX_POR_NIVEL[n] ?? max);
    for (let i = limite; i < max; i++) { alfa[i] = 0; tam[i] = 0; }
    prox %= limite;
  }

  function limpar() { alfa.fill(0); tam.fill(0); vivas = 0; for (const nome of ['tam', 'alfa']) geo.attributes[nome].needsUpdate = true; }

  return {
    pontos, emitir, atualizar, nivel, limpar, vento,
    escala(px) { material.uniforms.uPx.value = px; },
    puxar(m) { material.uniforms.uPuxa.value = m; },
    info: () => ({ vivas, max: limite })
  };
}
