// texturas da fazenda feitas na hora num canvas: estrada de terra, terra solta, folha de eucalipto e cana
import * as THREE from 'three';
import { sorteador, tela, emenda, manchas, normalDe, recorte, textura } from '../teste-grafico/texturas.js';

// estrada de terra: a textura cobre a largura toda (u, 10 m com as beiradas de capim) e 10 m ao longo (v).
// Duas trilhas de pneu mais lisas e escuras, o meio mais alto com pedrinhas e capim ralo, beirada com capim que
// some na grama (alfa), sulcos de enxurrada e marcas de casco (é a Rota dos Cavaleiros).
export function estrada(tam = 1024) {
  const r = sorteador(17), [c, g] = tela(tam), W = tam, H = tam;
  g.fillStyle = '#9a6a48'; g.fillRect(0, 0, W, H);
  manchas(g, W, H, r, 90, ['rgba(120,76,48,0.22)', 'rgba(170,128,92,0.18)', 'rgba(90,58,38,0.18)', 'rgba(185,150,110,0.14)']);
  // trilhas dos pneus: mais claras (terra batida e lisa) com bordinha escura
  for (const u of [0.33, 0.67]) {
    const x = u * W, gr = g.createLinearGradient(x - W * 0.07, 0, x + W * 0.07, 0);
    gr.addColorStop(0, 'rgba(80,50,32,0)'); gr.addColorStop(0.18, 'rgba(80,50,32,0.25)'); gr.addColorStop(0.35, 'rgba(196,160,120,0.30)');
    gr.addColorStop(0.65, 'rgba(196,160,120,0.30)'); gr.addColorStop(0.82, 'rgba(80,50,32,0.25)'); gr.addColorStop(1, 'rgba(80,50,32,0)');
    g.fillStyle = gr; g.fillRect(x - W * 0.07, 0, W * 0.14, H);
  }
  // sulcos de enxurrada (riscos compridos e tortos ao longo da estrada)
  g.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    let x = W * (0.2 + r() * 0.6), y = r() * H; const comp = 60 + r() * 120;
    g.strokeStyle = `rgba(70,42,26,${0.25 + r() * 0.2})`; g.lineWidth = 2 + r() * 4; g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < comp; k++) { x += (r() - 0.5) * 2.2; y += 3; g.lineTo(x, y); }
    g.stroke();
  }
  // capim ralo no meio, entre as trilhas
  for (let i = 0; i < 900; i++) {
    const x = W * (0.5 + (r() - 0.5) * 0.16 * (1 + r())), y = r() * H, a = -Math.PI / 2 + (r() - 0.5) * 2, len = 3 + r() * 9;
    g.strokeStyle = `hsla(${70 + r() * 30},${30 + r() * 25}%,${22 + r() * 18}%,0.75)`; g.lineWidth = 1 + r();
    emenda(W, H, x, y, (px, py) => { g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(a) * len, py + Math.sin(a) * len); g.stroke(); }, false);
  }
  // marcas de casco (pares de meia-lua) perto das trilhas
  for (let i = 0; i < 120; i++) {
    const x = W * (0.25 + r() * 0.5), y = r() * H, rot = (r() - 0.5) * 0.5;
    g.save(); g.translate(x, y); g.rotate(rot); g.strokeStyle = 'rgba(60,36,22,0.4)'; g.lineWidth = 2;
    g.beginPath(); g.arc(0, 0, 5 + r() * 2, 0.3, Math.PI - 0.3); g.stroke(); g.restore();
  }
  // pedrinhas e torrões
  for (let i = 0; i < W * H * 0.05; i++) {
    const v = r(), a = 0.3 + r() * 0.5, s = r() < 0.85 ? 1 : 2 + r() * 2;
    g.fillStyle = v < 0.5 ? `rgba(${60 + r() * 30},${38 + r() * 20},${25 + r() * 15},${a})` : `rgba(${200 + r() * 40},${170 + r() * 40},${135 + r() * 40},${a})`;
    g.fillRect(r() * W, r() * H, s, s);
  }
  // beiradas: capim invadindo a terra (fica verde e o alfa some para a grama de baixo)
  const borda = (x0, dir) => {
    for (let i = 0; i < 1600; i++) {
      const prof = Math.pow(r(), 1.8) * W * 0.17, x = x0 + dir * prof, y = r() * H, a = -Math.PI / 2 + (r() - 0.5) * 2.4, len = 4 + r() * 12;
      g.strokeStyle = `hsla(${68 + r() * 34},${28 + r() * 30}%,${18 + r() * 22}%,0.85)`; g.lineWidth = 1 + r() * 1.5;
      emenda(W, H, x, y, (px, py) => { g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(a) * len, py + Math.sin(a) * len); g.stroke(); }, false);
    }
  };
  borda(0, 1); borda(W, -1);
  const cor = textura(c), normal = textura(normalDe(c, 2.6), { cor: false });
  cor.wrapS = normal.wrapS = THREE.ClampToEdgeWrapping;
  return { cor, normal };
}

// terra solta vista de cima (4 m por textura), quase cinza: a cor vem do satélite; serve de "grão" para o chão
export function terra(tam = 512) {
  const r = sorteador(29), [c, g] = tela(tam), W = tam;
  g.fillStyle = '#8a8a8a'; g.fillRect(0, 0, W, W);
  manchas(g, W, W, r, 60, ['rgba(40,40,40,0.18)', 'rgba(230,230,230,0.14)', 'rgba(70,70,70,0.16)']);
  for (let i = 0; i < 260; i++) { // torrões com sombra
    const x = r() * W, y = r() * W, rr = 2 + r() * 6;
    emenda(W, W, x, y, (px, py) => {
      g.fillStyle = 'rgba(30,30,30,0.35)'; g.beginPath(); g.ellipse(px + 1.5, py + 1.5, rr, rr * 0.8, 0, 0, 7); g.fill();
      g.fillStyle = `rgba(${150 + r() * 60},${150 + r() * 60},${150 + r() * 60},0.6)`; g.beginPath(); g.ellipse(px, py, rr, rr * 0.8, 0, 0, 7); g.fill();
    });
  }
  for (let i = 0; i < W * W * 0.08; i++) { const v = 60 + r() * 150; g.fillStyle = `rgba(${v},${v},${v},0.4)`; g.fillRect(r() * W, r() * W, 1, 1); }
  return { cor: textura(c), normal: textura(normalDe(c, 2.2), { cor: false }) };
}

// pasto visto de cima (3 m por textura), quase cinza: só o grão e os risquinhos de capim
export function capim(tam = 512) {
  const r = sorteador(5), [c, g] = tela(tam), W = tam;
  g.fillStyle = '#7c7c7c'; g.fillRect(0, 0, W, W);
  manchas(g, W, W, r, 50, ['rgba(40,40,40,0.2)', 'rgba(220,220,220,0.14)']);
  for (let i = 0; i < W * W * 0.14; i++) {
    const v = 40 + r() * 170, x = r() * W, y = r() * W, a = r() * 7, len = 2 + r() * 6;
    g.strokeStyle = `rgba(${v},${v * 1.02},${v * 0.9},0.65)`; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len); g.stroke();
  }
  return { cor: textura(c), normal: textura(normalDe(c, 1.4), { cor: false }) };
}

// cacho de folhas de eucalipto: folhas compridas e finas, verde-azulado, penduradas
export function folhasEucalipto(tam = 512, semente = 41) {
  const W = tam, R = W * 0.46;
  return recorte(W, 'hsl(150,18%,26%)', (g) => {
    const r = sorteador(semente);
    for (let i = 0; i < 360; i++) {
      const ang = r() * Math.PI * 2, rad = Math.sqrt(r()) * R, x = W / 2 + Math.cos(ang) * rad * 0.8, y = W / 2 + Math.sin(ang) * rad;
      const l = 20 + r() * 22 + (1 - y / W) * 10;
      g.save(); g.translate(x, y); g.rotate(Math.PI / 2 + (r() - 0.5) * 0.9);
      const lw = W * (0.045 + r() * 0.03), lh = lw * 0.18;
      g.fillStyle = `hsl(${140 + r() * 30},${15 + r() * 18}%,${l}%)`; g.beginPath(); g.ellipse(0, 0, lw, lh, 0, 0, 7); g.fill();
      g.restore();
    }
  });
}

// folhas de cana (transparente): folhas longas arqueadas saindo de colmos
export function cana(tam = 256) {
  const W = tam;
  return recorte(W, 'hsl(95,40%,28%)', (g) => {
    const r = sorteador(53);
    for (let i = 0; i < 14; i++) { const x = W * (0.2 + r() * 0.6); g.fillStyle = `hsl(${70 + r() * 20},35%,${40 + r() * 15}%)`; g.fillRect(x, W * 0.35, 3, W * 0.65); }
    for (let i = 0; i < 55; i++) {
      const x0 = W * (0.2 + r() * 0.6), y0 = W * (0.2 + r() * 0.55), dir = r() < 0.5 ? -1 : 1, comp = W * (0.25 + r() * 0.35);
      g.strokeStyle = `hsl(${85 + r() * 25},${40 + r() * 20}%,${26 + r() * 20}%)`; g.lineWidth = 3 + r() * 3;
      g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x0 + dir * comp * 0.6, y0 - comp * 0.5, x0 + dir * comp, y0 + comp * 0.15); g.stroke();
    }
  });
}
