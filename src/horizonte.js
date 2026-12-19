// Horizonte de São Paulo (Corrida em Interlagos, Mundo Real): uma faixa bem longe, em volta da câmera, com as silhuetas
// dos prédios em tom de neblina. Cheia ao norte (Berrini e Marginal Pinheiros a ~10 km, Santo Amaro, Paulista e Centro
// a ~15–20 km), rala a leste (ABC) e a oeste (Campo Limpo), quase nada ao sul (represas e morros). Prédios genéricos,
// sem nenhum edifício de verdade copiado. Some com a neblina da chuva.
import * as THREE from 'three';

const RAIO = 4200, ALTO = 300, BASE = -70; // m: a parte de baixo fica atrás do relevo
const LARG = 4096, ALT_PX = 256;

// densidade (0–1) e altura típica (px) dos prédios por rumo (graus a partir do norte, sentido horário)
const SETORES = [
  { de: -45, ate: -20, dens: 0.55, alt: 70 }, // Campo Limpo, Morumbi
  { de: -20, ate: -5, dens: 0.95, alt: 120 }, // Berrini, Marginal Pinheiros
  { de: -5, ate: 12, dens: 1, alt: 105 }, // Santo Amaro, Brooklin, Paulista atrás
  { de: 12, ate: 35, dens: 0.8, alt: 85 }, // Vila Mariana, Centro ao fundo
  { de: 35, ate: 70, dens: 0.5, alt: 60 }, // Jabaquara, Diadema
  { de: 70, ate: 110, dens: 0.35, alt: 55 }, // ABC
  { de: 250, ate: 315, dens: 0.3, alt: 45 } // oeste
];
const rumoDe = (u) => { const th = u * Math.PI * 2; return ((Math.atan2(Math.sin(th), -Math.cos(th)) * 180) / Math.PI + 360) % 360; };
function setor(rumo) {
  let m = null;
  for (const s of SETORES) {
    const a = (s.de + 360) % 360, b = (s.ate + 360) % 360, dentro = a <= b ? rumo >= a && rumo <= b : rumo >= a || rumo <= b;
    if (!dentro) continue;
    const L = (s.ate - s.de), t = (((rumo - a) + 360) % 360) / L, borda = Math.min(1, Math.min(t, 1 - t) * 5); // some nas pontas
    const v = { dens: s.dens * borda, alt: s.alt };
    if (!m || v.dens > m.dens) m = v;
  }
  return m;
}

function sorteador(semente) { let s = semente >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

function desenhar() {
  const c = document.createElement('canvas'); c.width = LARG; c.height = ALT_PX;
  const g = c.getContext('2d'), r = sorteador(2026);
  // duas camadas: a de trás mais clara (mais longe, mais neblina), a da frente um pouco mais escura
  for (const [cor, escala, passo, semente] of [['#b9c9d8', 1, 1, 0], ['#93a8bc', 0.7, 1.6, 1]]) {
    let x = 0;
    if (semente) for (let i = 0; i < 50; i++) r();
    while (x < LARG) {
      const st = setor(rumoDe(x / LARG));
      const w = 3 + Math.floor(r() * 10 * passo);
      if (st && r() < st.dens) {
        const h = Math.max(6, 1.35 * st.alt * escala * (0.25 + r() * 0.9) * (r() < 0.08 ? 1.5 : 1));
        g.fillStyle = cor; g.fillRect(x, ALT_PX - h, w, h);
        if (r() < 0.25) g.fillRect(x + Math.floor(w / 3), ALT_PX - h - 3, Math.max(1, Math.floor(w / 3)), 3); // casa de máquinas
        if (h > st.alt * escala * 1.05 && r() < 0.35) { // antena no topo dos mais altos, com a luz vermelha
          g.fillRect(x + Math.floor(w / 2), ALT_PX - h - 14, 1, 14);
          g.fillStyle = '#d9534f'; g.fillRect(x + Math.floor(w / 2), ALT_PX - h - 15, 1, 2);
        }
      } else if (st || r() < 0.5) {
        g.fillStyle = cor; g.fillRect(x, ALT_PX - 4 - r() * 4, w, 8); // casario baixo / morro
      }
      x += w + (r() < 0.3 ? Math.floor(r() * 4) : 0);
    }
  }
  return c;
}

export function criarHorizonte() {
  const tex = new THREE.CanvasTexture(desenhar()); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  // (u da faixa = ângulo θ do cilindro, ponto em (sen θ, cos θ) em x, z: rumoDe faz a conta com isso)
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.BackSide, fog: false, depthWrite: false, toneMapped: false });
  const geo = new THREE.CylinderGeometry(RAIO, RAIO, ALTO, 96, 1, true).translate(0, ALTO / 2, 0);
  const malha = new THREE.Mesh(geo, mat);
  malha.renderOrder = -5; malha.frustumCulled = false; malha.name = 'horizonte-sp';
  return {
    malha,
    // acompanha a câmera (fica sempre no horizonte) e some com a neblina da chuva (alcance da neblina < 1500 m)
    atualizar(cam, fog) {
      malha.position.set(cam.position.x, BASE, cam.position.z);
      mat.opacity = fog ? Math.max(0, Math.min(1, (fog.far - 900) / 1200)) : 1;
      malha.visible = mat.opacity > 0.02;
    },
    descartar() { geo.dispose(); mat.dispose(); tex.dispose(); }
  };
}
