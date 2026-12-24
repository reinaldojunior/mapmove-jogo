// O pedaço da Avenida Paulista em frente ao MASP, para a abertura da largada: o mapa da prova não chega até lá (o museu fica 460 m atrás da
// largada) e ele aparecia sozinho num gramado escuro. Avenida com canteiro, calçadas, postes, o parque do outro lado e prédios em volta,
// tudo desenho próprio e genérico. Fica a mais de 250 m do percurso. Coordenadas do museu: u ao longo da avenida, v para o lado dela
const EIXO = [0.7212, 0.6927], ASFALTO = 0, MOSAICO = 2, GRAMA = 3, GUIA = 5, TINTA = 6, METAL = 12, PAREDE = 8;
export const ALTURA_DO_CHAO = 0.35; // o museu e a avenida ficam isso acima do chão nivelado
const MEIO = 175, POSTES = []; for (let u = -160; u <= 160; u += 32) POSTES.push([u, 23.2], [u + 16, 36.5], [u, 50]);
const xz = (u, v) => [u * EIXO[0] - v * EIXO[1], u * EIXO[1] + v * EIXO[0]], uv = (x, z) => [x * EIXO[0] + z * EIXO[1], z * EIXO[0] - x * EIXO[1]];
const sstep = (v, a, b) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const ret = (u0, u1, v0, v1) => [xz(u0, v0), xz(u1, v0), xz(u1, v1), xz(u0, v1)];
export const AREA = ret(-MEIO, MEIO, -60, 78);

export function avenidaDoMasp(m) {
  const luz = (_, q) => { const [u, v] = uv(q[0], q[2]); let k = 0.06; for (const [a, b] of POSTES) { const d = (u - a) ** 2 + (v - b) ** 2; if (d < 900) k += 0.62 / (1 + d / 42); } return [k, k * 0.86, k * 0.62]; };
  const chao = (u0, u1, v0, v1, y, cor, cam) => { const nu = Math.max(1, Math.round((u1 - u0) / 12.5)), nv = Math.max(1, Math.round((v1 - v0) / 5)); for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) m.tampa(ret(u0 + (u1 - u0) * i / nu, u0 + (u1 - u0) * (i + 1) / nu, v0 + (v1 - v0) * j / nv, v0 + (v1 - v0) * (j + 1) / nv), y, cor, cam, luz); };
  const degrau = (v, y0, y1, vira) => { for (let u = -MEIO; u < MEIO; u += 25) { const a = xz(u, v), b = xz(u + 25, v), [p, q] = vira ? [b, a] : [a, b]; m.quad([p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]], '#c9c6bd', GUIA, luz); } };
  chao(-MEIO, MEIO, 20, 24, 0, '#ffffff', MOSAICO); chao(-MEIO, -43, 12, 20, 0, '#ffffff', MOSAICO); chao(43, MEIO, 12, 20, 0, '#ffffff', MOSAICO); chao(-MEIO, MEIO, 49, 55, 0, '#ffffff', MOSAICO);
  chao(-MEIO, MEIO, 24, 34.5, -0.15, '#ffffff', ASFALTO); chao(-MEIO, MEIO, 38.5, 49, -0.15, '#ffffff', ASFALTO); chao(-MEIO, MEIO, 34.5, 38.5, 0, '#b8584a', GUIA);
  chao(-66, 66, 55, 77, 0, '#8fa08a', GRAMA);
  degrau(24, -0.15, 0, false); degrau(34.5, -0.15, 0, true); degrau(38.5, -0.15, 0, false); degrau(49, -0.15, 0, true); degrau(12, -0.6, 0, true); degrau(55, -0.6, 0, false);
  for (const v of [27.5, 31, 42, 45.5]) for (let u = -MEIO + 3; u < MEIO - 4; u += 10) m.tampa(ret(u, u + 4, v - 0.07, v + 0.07), -0.135, '#e8e6de', TINTA, luz);
  for (const v of [24.4, 34.1, 38.9, 48.6]) for (let u = -MEIO; u < MEIO; u += 50) m.tampa(ret(u, u + 50, v - 0.06, v + 0.06), -0.135, '#e8e6de', TINTA, luz);
  for (const u of [-47, 47]) for (const [a, b] of [[24.8, 34], [39.2, 48.4]]) for (let v = a; v < b - 0.4; v += 1.5) m.tampa(ret(u - 2, u + 2, v, v + 0.8), -0.13, '#e8e6de', TINTA, luz); // faixas de pedestre
  const caixa = (u, v, a, b, y0, y1, cor, cam, l) => { const p = ret(u - a, u + a, v - b, v + b); for (let i = 0; i < 4; i++) { const r = p[i], s = p[(i + 1) % 4]; m.quad([s[0], y0, s[1]], [r[0], y0, r[1]], [r[0], y1, r[1]], [s[0], y1, s[1]], cor, cam, l); } m.tampa(p, y1, cor, cam, l); m.tampa(p, y0, cor, cam, l, true); };
  for (const [u, v] of POSTES) { caixa(u, v, 0.09, 0.09, 0, 8, '#3a3d42', METAL, null); const lado = v < 30 ? 1 : -1; for (const s of v > 30 && v < 45 ? [1, -1] : [lado]) { caixa(u, v + s * 0.9, 0.05, 0.9, 7.9, 8, '#3a3d42', METAL, null); caixa(u, v + s * 1.9, 0.18, 0.45, 7.82, 7.98, '#fff1cf', PAREDE, [1.7, 1.45, 1.05]); } }
}

// chão plano debaixo da avenida e do museu; volta ao terreno em 45 m. altura: a do terreno sem ajuste; (cx, cz): o museu
export function nivelDoMasp(cx, cz, altura) {
  const v = []; for (let u = -60; u <= 60; u += 15) for (let w = -20; w <= 50; w += 10) { const [x, z] = xz(u, w); v.push(altura(cx + x, cz + z)); }
  const Y = v.sort((a, b) => a - b)[v.length >> 1];
  return (x, z, h) => { const [u, w] = uv(x - cx, z - cz), d = Math.max(Math.abs(u) - MEIO - 4, w - 82, -64 - w); if (d > 45) return h; return h + (Y - h) * (1 - sstep(d, 0, 45)); };
}

// prédios em volta (contorno, altura, tipo): de um lado só recuados, para não tapar o museu de quem vem da chegada
export function vizinhosDoMasp() {
  const l = [], poe = (u0, u1, v0, v1, h, tipo) => l.push({ p: ret(u0, u1, v0, v1).reverse(), h, tipo });
  for (const [u, w, h, t] of [[-172, 26, 52, 'torre'], [-142, 30, 78, 'faixa'], [-108, 32, 60, 'janela'], [68, 28, 66, 'torre'], [100, 32, 84, 'faixa'], [136, 34, 58, 'janela']]) poe(u, u + w, 57, 84, h, t);
  for (const [u, w, v, h, t] of [[64, 26, -58, 62, 'janela'], [94, 30, -56, 88, 'faixa'], [128, 34, -60, 70, 'torre'], [-100, 24, -58, 56, 'torre'], [-132, 28, -56, 74, 'janela'], [-168, 32, -58, 64, 'faixa'],
    [30, 24, -104, 44, 'janela'], [-6, 26, -110, 52, 'torre'], [-42, 26, -106, 40, 'janela'], [66, 30, -112, 58, 'faixa'], [104, 30, -108, 50, 'janela']]) poe(u, u + w, v, v + 24, h, t);
  return l;
}
// árvores do parque em frente e da calçada
export const ARVORES_DO_MASP = (() => { const l = []; for (let i = 0; i < 26; i++) { const u = -62 + (i % 13) * 10.2 + ((i * 53) % 7) * 0.6, v = 60 + (i > 12 ? 10 : 0) + ((i * 31) % 9) * 0.5; l.push(xz(u, v)); } return l; })();
