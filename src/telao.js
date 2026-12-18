// Telões ao vivo da Corrida em Interlagos (só com prova.interlagos): três telões, cada um de frente para quem chega no
// fim de uma reta, mostrando o próprio corredor visto por uma "câmera de TV" (imagem pequena, atualizada poucas vezes
// por segundo para não pesar no celular). Na qualidade baixa a tela mostra um cartaz parado ("a corrida ao vivo").
// Veio do trabalho de surpresas de Interlagos (docs/agentes); aqui só o telão, encaixado na Interlagos realista.
import * as THREE from 'three';
import { frente, direita } from './pista.js';

// metros da volta do OpenStreetMap (4.313 m) onde cada reta acaba: reta dos boxes (antes do S), Reta Oposta (antes da
// Descida do Lago) e Subida dos Boxes (saída do Café)
export const VOLTA_OSM = 4313;
export const TELOES = [['reta', 556], ['oposta', 1637], ['subida', 3700]];
// tela larg × alt com a base a `base` m do chão; procura lugar a `dist` m à frente do fim da reta, a mais de `folga` m
// da pista; imagem rt (pixels) a `fps` quadros por segundo; aparece a menos de `raioVer` m e só desenha a imagem com o
// corredor a menos de `raioRender` m de algum telão
export const TELAO = { larg: 16, alt: 9, base: 5.5, folga: 30, dist: [50, 220], rt: [256, 144], fps: 6, raioVer: 330, raioRender: 260 };

// planos da câmera de TV, trocando a cada `PLANO_MS`: lateral (moto de TV ao lado), aérea (helicóptero) e lateral
// do outro lado. [lado, frente, altura] em m a partir do corredor, campo de visão e altura para onde olha
export const PLANO_MS = 4000;
export const PLANOS = [
  { nome: 'lateral', pos: [9, 2.5, 1.6], fov: 38, olha: 1.0 },
  { nome: 'aerea', pos: [-7, -8, 13], fov: 40, olha: 0.5 },
  { nome: 'outro-lado', pos: [-8, -1, 2.2], fov: 40, olha: 1.0 }
];
export const planoEm = (ms) => PLANOS[Math.floor(ms / PLANO_MS) % PLANOS.length];

export const voltasDe = (total) => Math.max(1, Math.round(total / VOLTA_OSM));
// s (m da primeira volta do jogo) de cada telão
export const teloesDaProva = (total) => {
  const volta = total / voltasDe(total);
  return TELOES.map(([nome, m]) => ({ nome, sAlvo: (m / VOLTA_OSM) * volta }));
};

// ctx: scene, renderer, emEst(s), pista(), estado(), nivel()
export function criarTeloes(ctx) {
  let grupo = null, tv = null;
  const telas = [], geos = [];

  function recursosTv() {
    if (tv) return tv;
    const [w, h] = TELAO.rt;
    const rt = new THREE.WebGLRenderTarget(w, h, { depthBuffer: true });
    rt.texture.colorSpace = THREE.SRGBColorSpace;
    const cam = new THREE.PerspectiveCamera(42, w / h, 0.5, 140);
    const fonte = (peso, px) => `${peso} ${px}px "Baloo 2", system-ui, sans-serif`;
    const c = document.createElement('canvas'); c.width = 256; c.height = 144;
    const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 144); gr.addColorStop(0, '#0f2f6e'); gr.addColorStop(1, '#0a1838');
    g.fillStyle = gr; g.fillRect(0, 0, 256, 144); g.textAlign = 'center';
    g.fillStyle = '#f2c230'; g.font = fonte(800, 40); g.fillText('INTERLAGOS', 128, 70);
    g.fillStyle = '#fff'; g.font = fonte(700, 22); g.fillText('a corrida ao vivo', 128, 104);
    const estatica = new THREE.CanvasTexture(c); estatica.colorSpace = THREE.SRGBColorSpace;
    const cf = document.createElement('canvas'); cf.width = 256; cf.height = 32;
    const gf = cf.getContext('2d'); gf.fillStyle = '#c4161c'; gf.fillRect(0, 0, 256, 32); gf.fillStyle = '#fff'; gf.font = fonte(800, 22);
    gf.textAlign = 'center'; gf.textBaseline = 'middle'; gf.fillText('●  AO VIVO', 128, 17);
    const texF = new THREE.CanvasTexture(cf); texF.colorSpace = THREE.SRGBColorSpace;
    tv = {
      rt, cam, estatica, texF, prox: 0, quadros: 0,
      matTela: new THREE.MeshBasicMaterial({ map: rt.texture, toneMapped: false }),
      matFaixa: new THREE.MeshBasicMaterial({ map: texF, toneMapped: false }),
      matArmacao: new THREE.MeshStandardMaterial({ color: 0x30353c, roughness: 0.6, metalness: 0.3 }),
      matMoldura: new THREE.MeshStandardMaterial({ color: 0x0d0f12, roughness: 0.5 })
    };
    return tv;
  }

  // armação (moldura preta + duas colunas) olhando para +z
  function modeloTelao() {
    const { larg, alt, base } = TELAO, t = recursosTv();
    const g = new THREE.Group();
    const caixa = (mat, x, y, z, sx, sy, sz) => { const geo = new THREE.BoxGeometry(sx, sy, sz); geos.push(geo); const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; g.add(m); };
    caixa(t.matMoldura, 0, base + alt / 2, -0.05, larg + 0.5, alt + 0.5, 0.35);
    caixa(t.matArmacao, -larg * 0.3, base / 2, -0.3, 0.45, base, 0.45);
    caixa(t.matArmacao, larg * 0.3, base / 2, -0.3, 0.45, base, 0.45);
    const geoT = new THREE.PlaneGeometry(larg, alt), geoF = new THREE.PlaneGeometry(larg * 0.6, 0.7); geos.push(geoT, geoF);
    const tela = new THREE.Mesh(geoT, t.matTela); tela.position.set(0, base + alt / 2, 0.13);
    const faixa = new THREE.Mesh(geoF, t.matFaixa); faixa.position.set(0, base - 0.55, 0.11);
    g.add(tela, faixa);
    return { g, tela };
  }

  // em linha reta à frente do fim da reta, o primeiro ponto a mais de `folga` m de qualquer trecho da pista
  function lugarDoTelao(sAlvo) {
    const p = ctx.emEst(sAlvo), [fx, fz] = frente(p.ang), pista = ctx.pista();
    for (let D = TELAO.dist[0]; D <= TELAO.dist[1]; D += 5) {
      const x = p.x + fx * D, z = p.z + fz * D, q = pista.pertoDe(x, z, 120);
      if (q.dist > TELAO.folga) return { x, z, y: q.y, alvo: [p.x, p.z] };
    }
    return null;
  }

  function limpar() {
    if (grupo) ctx.scene.remove(grupo);
    for (const g of geos) g.dispose();
    geos.length = 0; telas.length = 0; grupo = null;
  }

  // lugares: [{ nome, x, z, y?, alvo: [x, z] }]; sem lista, os automáticos
  function montar(lugares = null) {
    limpar();
    const total = ctx.pista().total;
    grupo = new THREE.Group(); grupo.name = 'teloes'; ctx.scene.add(grupo);
    const lista = lugares || teloesDaProva(total).map((t) => ({ nome: t.nome, ...lugarDoTelao(t.sAlvo) })).filter((t) => t.x != null);
    for (const l of lista) {
      const { g, tela } = modeloTelao();
      g.position.set(l.x, l.y ?? ctx.pista().pertoDe(l.x, l.z).y, l.z);
      g.rotation.y = Math.atan2(l.alvo[0] - l.x, l.alvo[1] - l.z);
      grupo.add(g);
      telas.push({ ...l, grupo: g, tela });
    }
    return telas.map((t) => ({ nome: t.nome, x: Math.round(t.x), z: Math.round(t.z) }));
  }

  // a cada quadro: mostra só os telões perto e, de vez em quando, desenha a imagem da câmera de TV
  function desenhar(camera) {
    if (!grupo || !telas.length) return;
    const s = ctx.estado(), nivel = ctx.nivel(), t = tv;
    let perto = false;
    for (const tl of telas) {
      const d = Math.hypot(tl.x - s.x, tl.z - s.z);
      tl.grupo.visible = d < TELAO.raioVer;
      if (d < TELAO.raioRender) perto = true;
    }
    const estatico = nivel >= 2;
    const mapa = estatico ? t.estatica : t.rt.texture;
    if (t.matTela.map !== mapa) { t.matTela.map = mapa; t.matTela.needsUpdate = true; }
    if (!perto || estatico) return;
    const agora = performance.now();
    if (agora < t.prox) return;
    t.prox = agora + 1000 / (nivel === 1 ? 4 : TELAO.fps);
    const chao = ctx.emEst(s.s).y, [fx, fz] = frente(s.ang), [rx, rz] = direita(s.ang);
    const pl = t.forcar || planoEm(agora), [lx, lf, ly] = pl.pos, y0 = chao + (s.y || 0);
    t.cam.position.set(s.x + rx * lx + fx * lf, y0 + ly, s.z + rz * lx + fz * lf);
    if (t.cam.fov !== pl.fov) { t.cam.fov = pl.fov; t.cam.updateProjectionMatrix(); }
    t.cam.lookAt(s.x + fx * 0.5, y0 + pl.olha, s.z + fz * 0.5);
    const r = ctx.renderer, sombra = r.shadowMap.autoUpdate, alvo = r.getRenderTarget();
    for (const tl of telas) tl.tela.visible = false; // a tela não pode aparecer na própria imagem
    r.shadowMap.autoUpdate = false;
    r.setRenderTarget(t.rt); r.render(ctx.scene, t.cam);
    r.setRenderTarget(alvo); r.shadowMap.autoUpdate = sombra;
    for (const tl of telas) tl.tela.visible = true;
    t.quadros++;
    if (camera) camera.updateMatrixWorld();
  }

  // testes: a imagem atual da câmera de TV como data URL (força um quadro novo)
  function imagem(plano = null) {
    if (!tv) return null;
    tv.forcar = PLANOS.find((p) => p.nome === plano) || null;
    tv.prox = 0; const nv = ctx.nivel; ctx.nivel = () => 0; desenhar(null); ctx.nivel = nv; tv.forcar = null;
    const [w, h] = TELAO.rt, px = new Uint8Array(w * h * 4);
    ctx.renderer.readRenderTargetPixels(tv.rt, 0, 0, w, h, px);
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'), im = g.createImageData(w, h);
    for (let y = 0; y < h; y++) im.data.set(px.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4);
    g.putImageData(im, 0, 0); return c.toDataURL('image/png');
  }

  return { montar, limpar, desenhar, imagem, info: () => ({ telas: telas.map((t) => [t.nome, Math.round(t.x), Math.round(t.z)]), quadros: tv?.quadros || 0 }) };
}
