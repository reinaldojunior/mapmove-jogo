// Telões ao vivo da Corrida em Interlagos (só com prova.interlagos): três telões, cada um de frente para quem chega no
// fim de uma reta, mostrando o próprio corredor visto por uma "câmera de TV" (imagem pequena, atualizada poucas vezes
// por segundo para não pesar no celular). Na qualidade baixa, 2 imagens por segundo.
// Veio do trabalho de surpresas de Interlagos (docs/agentes); aqui só o telão, encaixado na Interlagos realista.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { frente, direita } from './pista.js';

// metros da volta do OpenStreetMap (4.313 m) onde cada reta acaba: reta dos boxes (antes do S), Reta Oposta (antes da
// Descida do Lago) e Subida dos Boxes (saída do Café)
export const VOLTA_OSM = 4313;
export const TELOES = [['reta', 556], ['oposta', 1637], ['subida', 3700]];
// telões numa torre mais alta (base da tela em m): o da reta fica atrás da passarela antes do S, então a tela sobe
// acima dela para quem vem pela reta
export const BASE_ALTA = { reta: 15 };
// tela larg × alt com a base a `base` m do chão; procura lugar a `dist` m à frente do fim da reta, a mais de `folga` m
// da pista; imagem rt (pixels) a `fps` quadros por segundo; aparece a menos de `raioVer` m e só desenha a imagem com o
// corredor a menos de `raioRender` m de algum telão
export const TELAO = { larg: 16, alt: 9, base: 5.5, folga: 30, dist: [50, 220], rt: [256, 144], fps: 6, raioVer: 420, raioRender: 400, rtAlto: [400, 225] };

// planos da câmera de TV, trocando a cada `PLANO_MS`: lateral (moto de TV ao lado), aérea (helicóptero) e lateral
// do outro lado. [lado, frente, altura] em m a partir do corredor, campo de visão e altura para onde olha
export const PLANO_MS = 4000;
export const PLANOS = [
  { nome: 'lateral', pos: [5.5, 2.2, 1.5], fov: 30, olha: 1.0 }, // perto: o corredor ocupa a tela, pouco fundo
  { nome: 'aerea', pos: [-5, -6, 9], fov: 34, olha: 0.6 },
  { nome: 'outro-lado', pos: [-5.5, -1, 1.7], fov: 32, olha: 1.0 }
];
export const planoEm = (ms) => PLANOS[Math.floor(ms / PLANO_MS) % PLANOS.length];

export const voltasDe = (total) => Math.max(1, Math.round(total / VOLTA_OSM));
// s (m da primeira volta do jogo) de cada telão
export const teloesDaProva = (total) => {
  const volta = total / voltasDe(total);
  return TELOES.map(([nome, m]) => ({ nome, sAlvo: (m / VOLTA_OSM) * volta, base: BASE_ALTA[nome] ?? TELAO.base }));
};

// ctx: scene, renderer, emEst(s), pista(), estado(), nivel()
export function criarTeloes(ctx) {
  let grupo = null, tv = null;
  const telas = [], geos = [];

  function recursosTv() {
    if (tv) return tv;
    const [w, h] = ctx.nivel() === 0 ? TELAO.rtAlto : TELAO.rt; // qualidade alta: imagem mais nítida
    const rt = new THREE.WebGLRenderTarget(w, h, { depthBuffer: true });
    rt.texture.colorSpace = THREE.SRGBColorSpace;
    const cam = new THREE.PerspectiveCamera(42, w / h, 0.5, 140);
    const fonte = (peso, px) => `${peso} ${px}px "Baloo 2", system-ui, sans-serif`;
    const cf = document.createElement('canvas'); cf.width = 256; cf.height = 32;
    const gf = cf.getContext('2d'); gf.fillStyle = '#c4161c'; gf.fillRect(0, 0, 256, 32); gf.fillStyle = '#fff'; gf.font = fonte(800, 22);
    gf.textAlign = 'center'; gf.textBaseline = 'middle'; gf.fillText('●  AO VIVO', 128, 17);
    const texF = new THREE.CanvasTexture(cf); texF.colorSpace = THREE.SRGBColorSpace;
    // divisões dos módulos de LED (placas de 0,5 m) e a grade fina dos pixels, por cima da imagem
    const cl = document.createElement('canvas'); cl.width = 512; cl.height = 288;
    const gl = cl.getContext('2d');
    gl.fillStyle = 'rgba(0,0,0,0.07)'; for (let y = 0; y < 288; y += 3) gl.fillRect(0, y, 512, 1);
    gl.fillStyle = 'rgba(0,0,0,0.28)';
    for (let i = 0; i <= 32; i++) gl.fillRect(Math.round((i * 512) / 32), 0, 1, 288);
    for (let j = 0; j <= 18; j++) gl.fillRect(0, Math.round((j * 288) / 18), 512, 1);
    const texLed = new THREE.CanvasTexture(cl); texLed.colorSpace = THREE.SRGBColorSpace;
    // gráficos da transmissão (posição, tempo, distância, pace, AO VIVO), redesenhados duas vezes por segundo
    const cg = document.createElement('canvas'); cg.width = 512; cg.height = 288;
    const texGraf = new THREE.CanvasTexture(cg); texGraf.colorSpace = THREE.SRGBColorSpace;
    tv = {
      rt, cam, texF, texLed, cg, texGraf, fonte, prox: 0, proxGraf: 0, quadros: 0,
      matLed: new THREE.MeshBasicMaterial({ map: texLed, transparent: true, toneMapped: false, depthWrite: false, fog: false }),
      matGraf: new THREE.MeshBasicMaterial({ map: texGraf, transparent: true, toneMapped: false, depthWrite: false, fog: false }),
      matAco: new THREE.MeshStandardMaterial({ color: 0x8b9298, roughness: 0.45, metalness: 0.6 }),
      matConcreto: new THREE.MeshStandardMaterial({ color: 0xb9b4a8, roughness: 0.9 }),
      matTela: new THREE.MeshBasicMaterial({ map: rt.texture, color: new THREE.Color(1.35, 1.35, 1.35), toneMapped: false, fog: false }), // a tela acende: mais clara que a cena e a neblina não a apaga
      matFaixa: new THREE.MeshBasicMaterial({ map: texF, toneMapped: false }),
      matArmacao: new THREE.MeshStandardMaterial({ color: 0x30353c, roughness: 0.6, metalness: 0.3 }),
      matMoldura: new THREE.MeshStandardMaterial({ color: 0x0d0f12, roughness: 0.5 })
    };
    return tv;
  }

  // telão de autódromo olhando para +z: caixa de LED preta com a tela, as divisões dos módulos e os gráficos da
  // transmissão por cima; atrás, duas torres de treliça de aço sobre sapatas de concreto, ligadas por vigas
  function modeloTelao(base = TELAO.base) {
    const { larg, alt } = TELAO, t = recursosTv(), topo = base + alt;
    const g = new THREE.Group();
    const caixa = (mat, x, y, z, sx, sy, sz) => { const geo = new THREE.BoxGeometry(sx, sy, sz); geos.push(geo); const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; g.add(m); };
    caixa(t.matMoldura, 0, base + alt / 2, -0.9, larg + 0.6, alt + 0.6, 1.0); // caixa de LED (frente 40 cm atrás da tela: com 2 cm, de longe a caixa preta vazava pela imagem em listras)
    caixa(t.matMoldura, 0, topo + 0.45, -0.3, larg + 1.0, 0.3, 1.6); // aba no alto
    // aço: torres de treliça (4 montantes, anéis a cada 1,5 m e diagonais) e vigas atrás da caixa, numa malha só
    const pecas = [];
    const barra = (a, b, e = 0.12) => {
      const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b), L = va.distanceTo(vb);
      const geo = new THREE.BoxGeometry(e, L, e);
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
      geo.applyMatrix4(new THREE.Matrix4().compose(va.clone().add(vb).multiplyScalar(0.5), q, new THREE.Vector3(1, 1, 1)));
      pecas.push(geo);
    };
    const zT = -2.2, l = 0.7; // centro das torres atrás da tela e meia largura delas
    for (const xc of [-larg * 0.3, larg * 0.3]) {
      const cantos = [[-l, -l], [l, -l], [l, l], [-l, l]];
      for (const [dx, dz] of cantos) barra([xc + dx, 0, zT + dz], [xc + dx, topo, zT + dz], 0.18);
      for (let y = 0; y <= topo; y += 1.5) for (let k = 0; k < 4; k++) {
        const [ax, az] = cantos[k], [bx, bz] = cantos[(k + 1) % 4];
        barra([xc + ax, y, zT + az], [xc + bx, y, zT + bz]);
        if (y + 1.5 <= topo) barra([xc + ax, y, zT + az], [xc + bx, y + 1.5, zT + bz], 0.08);
      }
      caixa(t.matConcreto, xc, 0.25, zT, 2.4, 0.5, 2.4); // sapata
    }
    for (const y of [base + 0.4, base + alt / 2, topo - 0.4]) { // vigas da torre até a caixa
      barra([-larg * 0.3 - l, y, zT + l], [larg * 0.3 + l, y, zT + l], 0.22);
      for (const x of [-larg * 0.3, larg * 0.3]) barra([x, y, zT + l], [x, y, -1.4], 0.2);
    }
    const aco = mergeGeometries(pecas); for (const p of pecas) p.dispose(); geos.push(aco);
    const malhaAco = new THREE.Mesh(aco, t.matAco); malhaAco.castShadow = true; g.add(malhaAco);
    const geoT = new THREE.PlaneGeometry(larg, alt), geoF = new THREE.PlaneGeometry(larg * 0.6, 0.7); geos.push(geoT, geoF);
    const tela = new THREE.Mesh(geoT, t.matTela); tela.position.set(0, base + alt / 2, 0);
    const led = new THREE.Mesh(geoT, t.matLed); led.position.set(0, base + alt / 2, 0.1);
    const graf = new THREE.Mesh(geoT, t.matGraf); graf.position.set(0, base + alt / 2, 0.2);
    const faixa = new THREE.Mesh(geoF, t.matFaixa); faixa.position.set(0, base - 0.55, 0.05);
    g.add(tela, led, graf, faixa);
    return { g, tela, extras: [led, graf] };
  }

  // gráficos da transmissão, no estilo da TV: torre de posição e tempo no alto à esquerda, AO VIVO à direita e a
  // tarja de baixo com distância e pace
  function desenharGraficos() {
    const t = tv, g = t.cg.getContext('2d'), p = ctx.placar ? ctx.placar() : {};
    g.clearRect(0, 0, 512, 288);
    const caixa = (x, y, w, h, cor) => { g.fillStyle = cor; g.fillRect(x, y, w, h); };
    g.textBaseline = 'middle';
    // posição e tempo
    caixa(16, 14, 150, 44, 'rgba(10,16,30,0.86)'); caixa(16, 14, 44, 44, '#d61f26');
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = t.fonte(800, 24); g.fillText(p.pos ? `P${p.pos}` : 'P–', 38, 37);
    g.textAlign = 'left'; g.font = t.fonte(800, 20); g.fillText('VOCÊ', 70, 28);
    g.fillStyle = '#f2c230'; g.font = t.fonte(700, 17); g.fillText(p.tempo || '0:00', 70, 47);
    // ao vivo
    caixa(392, 16, 104, 28, '#d61f26'); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = t.fonte(800, 17); g.fillText('● AO VIVO', 444, 31);
    // tarja de baixo
    caixa(16, 236, 480, 36, 'rgba(10,16,30,0.86)'); caixa(16, 236, 6, 36, '#1fae5b');
    g.textAlign = 'left'; g.fillStyle = '#fff'; g.font = t.fonte(800, 19); g.fillText('INTERLAGOS', 32, 255);
    g.font = t.fonte(700, 17); g.fillStyle = '#cfd8e6';
    g.fillText(`${p.km || ''}   ·   pace ${p.pace || '–'}`, 168, 255);
    t.texGraf.needsUpdate = true;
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
    const lista = lugares || teloesDaProva(total).map((t) => ({ nome: t.nome, base: t.base, ...lugarDoTelao(t.sAlvo) })).filter((t) => t.x != null);
    for (const l of lista) {
      const { g, tela, extras } = modeloTelao(l.base ?? TELAO.base);
      g.position.set(l.x, l.y ?? ctx.pista().pertoDe(l.x, l.z).y, l.z);
      g.rotation.y = Math.atan2(l.alvo[0] - l.x, l.alvo[1] - l.z);
      grupo.add(g);
      telas.push({ ...l, grupo: g, tela, extras });
    }
    return telas.map((t) => ({ nome: t.nome, x: Math.round(t.x), z: Math.round(t.z) }));
  }

  // a cada quadro: mostra só os telões perto e, de vez em quando, desenha a imagem da câmera de TV
  function desenhar(camera) {
    if (!grupo || !telas.length) return;
    const s = ctx.estado(), nivel = ctx.nivel(), t = tv;
    let perto = false, visto = false;
    for (const tl of telas) {
      const d = Math.hypot(tl.x - s.x, tl.z - s.z);
      tl.grupo.visible = d < TELAO.raioVer;
      if (tl.grupo.visible) visto = true;
      if (d < TELAO.raioRender) perto = true;
    }
    // ao vivo em todas as qualidades (na baixa, 2 quadros por segundo): o cartaz parado, azul-escuro, ficava preto de longe
    if (t.matTela.map !== t.rt.texture) { t.matTela.map = t.rt.texture; t.matTela.needsUpdate = true; }
    // nenhum telão no quadro (atrás ou ao lado do corredor): não desenha a cena de novo à toa
    if (visto && camera) {
      const m = camera.matrixWorld.elements, fx = -m[8], fz = -m[10], l = Math.hypot(fx, fz) || 1;
      visto = telas.some((tl) => { const dx = tl.x - camera.position.x, dz = tl.z - camera.position.z, d = Math.hypot(dx, dz); return tl.grupo.visible && (d < 25 || (dx * fx + dz * fz) / (d * l) > 0.45); });
    }
    if (!visto) return; // de longe (telão à vista, mas fora do raioRender) 1 quadro por segundo: a tela nunca fica preta
    const agora = performance.now();
    if (agora < t.prox) return;
    t.prox = agora + 1000 / (!perto ? 1 : nivel >= 2 ? 2 : nivel === 1 ? 4 : TELAO.fps);
    const chao = ctx.emEst(s.s).y, [fx, fz] = frente(s.ang), [rx, rz] = direita(s.ang);
    const pl = t.forcar || planoEm(agora), [lx, lf, ly] = pl.pos, y0 = chao + (s.y || 0);
    t.cam.position.set(s.x + rx * lx + fx * lf, y0 + ly, s.z + rz * lx + fz * lf);
    if (t.cam.fov !== pl.fov) { t.cam.fov = pl.fov; t.cam.updateProjectionMatrix(); }
    t.cam.lookAt(s.x + fx * 0.5, y0 + pl.olha, s.z + fz * 0.5);
    const r = ctx.renderer, sombra = r.shadowMap.autoUpdate, alvo = r.getRenderTarget();
    if (agora >= t.proxGraf) { t.proxGraf = agora + 500; desenharGraficos(); }
    for (const tl of telas) { tl.tela.visible = false; for (const e of tl.extras) e.visible = false; } // a tela não pode aparecer na própria imagem
    r.shadowMap.autoUpdate = false;
    r.setRenderTarget(t.rt); r.render(ctx.scene, t.cam);
    r.setRenderTarget(alvo); r.shadowMap.autoUpdate = sombra;
    for (const tl of telas) { tl.tela.visible = true; for (const e of tl.extras) e.visible = true; }
    t.quadros++;
    if (camera) camera.updateMatrixWorld();
  }

  // testes: a imagem atual da câmera de TV como data URL (força um quadro novo)
  function imagem(plano = null) {
    if (!tv) return null;
    tv.forcar = PLANOS.find((p) => p.nome === plano) || null;
    tv.prox = 0; const nv = ctx.nivel; ctx.nivel = () => 0; desenhar(null); ctx.nivel = nv; tv.forcar = null;
    const w = tv.rt.width, h = tv.rt.height, px = new Uint8Array(w * h * 4);
    ctx.renderer.readRenderTargetPixels(tv.rt, 0, 0, w, h, px);
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'), im = g.createImageData(w, h);
    for (let y = 0; y < h; y++) im.data.set(px.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4);
    g.putImageData(im, 0, 0); return c.toDataURL('image/png');
  }

  return { montar, limpar, desenhar, imagem, info: () => ({ telas: telas.map((t) => [t.nome, Math.round(t.x), Math.round(t.z)]), quadros: tv?.quadros || 0 }) };
}
