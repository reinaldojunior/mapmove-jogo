// Quanto o piso desenhado (asfalto, calçada, trilha) fica acima da altura calculada do terreno: sem isto o tênis e a roda das bicicletas afundavam de 6 a 18 cm em várias ruas e caminhos.
// Medido nas próprias malhas do jogo, de metro em metro (scripts/ecologico/camadas-do-piso.md). A pista de skate, a quadra e o deck têm piso próprio e ficam de fora.
export function abrirCamadas({ x0, z0, largura, v }) {
  const D = new Int8Array(v.reduce((s, n, i) => s + (i % 2 ? n : 0), 0)); let k = 0; for (let i = 0; i < v.length; i += 2) { D.fill(v[i], k, k + v[i + 1]); k += v[i + 1]; }
  const alto = D.length / largura, em = (i, j) => (i < 0 || j < 0 || i >= largura || j >= alto ? 0 : D[j * largura + i]);
  return (x, z) => { const a = x - x0, b = z - z0, i = Math.floor(a), j = Math.floor(b), u = a - i, w = b - j; return ((em(i, j) * (1 - u) + em(i + 1, j) * u) * (1 - w) + (em(i, j + 1) * (1 - u) + em(i + 1, j + 1) * u) * w) / 100; };
}
let conta = null; export const camadaDoPiso = (x, z) => (conta ? conta(x, z) : 0);
export const carregarCamadas = async (url) => { try { conta = abrirCamadas(await (await fetch(url)).json()); } catch (e) { console.warn('camadas do piso', e); } };
