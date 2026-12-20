// Arco-íris depois da chuva (todas as provas com chuva): perto do fim a chuva vai parando, o céu clareia e o arco
// aparece no céu à frente de quem corre. Só visual: a pista continua molhada (o clima da prova não muda).
import * as THREE from 'three';

export const ARCO = {
  paraEm: [0.7, 0.78], // fração do percurso em que a chuva vai parando
  apareceEm: [0.76, 0.84], // ... e o arco-íris vai aparecendo
  dist: 1000, // m da câmera
  raio: 230, // m (raio de fora): o topo fica uns 8° acima do horizonte, abaixo do painel
  largura: 0.14, // fração do raio ocupada pelas cores
  opacidade: 0.21 // bem transparente (pedido: metade da força)
};

const suave = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };

// quanto a chuva já parou (0 chovendo, 1 parou) e quanto o arco já apareceu, pela fração do percurso
export function fasesDoArco(fracao) {
  return { parou: suave(ARCO.paraEm[0], ARCO.paraEm[1], fracao), arco: suave(ARCO.apareceEm[0], ARCO.apareceEm[1], fracao) };
}

export function criarArcoIris(scene) {
  const fora = ARCO.raio, dentro = ARCO.raio * (1 - ARCO.largura);
  const geo = new THREE.RingGeometry(dentro, fora, 96, 1, 0, Math.PI);
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, fog: false,
    uniforms: { uOpac: { value: 0 }, uDentro: { value: dentro }, uFora: { value: fora } },
    vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `
      uniform float uOpac, uDentro, uFora; varying vec2 vP;
      vec3 hsv(float h){ vec3 k = clamp(abs(mod(h * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0); return k; }
      void main(){
        float t = (length(vP) - uDentro) / (uFora - uDentro); // 0 dentro (violeta) .. 1 fora (vermelho)
        vec3 cor = hsv((1.0 - t) * 0.78);
        float borda = smoothstep(0.0, 0.18, t) * smoothstep(1.0, 0.82, t);
        float pontas = smoothstep(0.0, 0.35, vP.y / uFora); // as pontas somem perto do chão, como na névoa
        gl_FragColor = vec4(mix(cor, vec3(1.0), 0.15), uOpac * borda * pontas);
      }`
  });
  const m = new THREE.Mesh(geo, mat);
  m.visible = false; m.frustumCulled = false; m.renderOrder = -1; m.name = 'arco-iris';
  scene.add(m);
  let rumo = null;
  return {
    // camPos: posição da câmera; frente: [fx, fz] de quem corre (o arco fica fixo no rumo em que apareceu); k: 0..1
    atualizar(camPos, frente, k) {
      if (k <= 0.001) { m.visible = false; rumo = null; return; }
      if (!rumo) rumo = frente.slice();
      m.visible = true; mat.uniforms.uOpac.value = ARCO.opacidade * k;
      m.position.set(camPos.x + rumo[0] * ARCO.dist, camPos.y - ARCO.raio * 0.4, camPos.z + rumo[1] * ARCO.dist);
      m.lookAt(camPos.x, m.position.y, camPos.z);
    },
    limpar() { m.visible = false; rumo = null; }
  };
}
