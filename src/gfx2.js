// Prova de conceito gráfica (etapas 1 a 3 do docs/graficos/diagnostico-2026-12.md), só com ?gfx=2 no endereço e só
// na Meia de Indaiatuba. Sem o parâmetro (ou em outra prova) nada daqui muda o jogo.
//   etapa 1: luz ambiente tirada do próprio céu da prova (muda com o clima) e névoa com perspectiva aérea
//   etapa 2: escurecido de contato na base das paredes e manchas de sombra sob as árvores
//   etapa 3: copa com oclusão por dentro (o miolo e a parte de baixo mais escuros), formas variadas, longe mais cheio
import * as THREE from 'three';

export const GFX2_PROVAS = ['1-meia-maratona-de-indaiatuba-2026-12-13'];
const pedido = (() => { try { return new URLSearchParams(location.search).get('gfx') === '2'; } catch { return false; } })();
let ligado = false;
// chamado quando a prova é escolhida: liga só se o endereço pediu e a prova está na lista
export function definirGfx2(slug) { ligado = pedido && GFX2_PROVAS.includes(slug); return ligado; }
export const gfx2 = () => ligado;
export const gfx2Pedido = () => pedido;

// névoa com perspectiva aérea: só os materiais desenhados com fogNear < 0 usam (a névoa da prova de conceito é
// ligada com o near negativo); com o near positivo a conta é a de sempre, igual ao Three.js
export function instalarNevoaAerea() {
  THREE.ShaderChunk.fog_fragment = `#ifdef USE_FOG
  #ifdef FOG_EXP2
    float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
  #else
    float fogFactor;
    if ( fogNear < 0.0 ) {
      // véu do ar: começa logo (sem a faixa limpa até o near) e vai tirando contraste e cor com a distância
      float aer = 1.0 - exp( - vFogDepth / ( fogFar * 0.5 ) );
      float lum = dot( gl_FragColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) );
      gl_FragColor.rgb = mix( gl_FragColor.rgb, vec3( lum ), aer * 0.12 );
      fogFactor = max( smoothstep( - fogNear, fogFar, vFogDepth ), aer * 0.42 );
    } else fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
  #endif
  gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`;
}

// luz ambiente do céu: a cúpula do céu (com as cores, as nuvens e o brilho do sol do clima atual) e um chão escuro
// de grama, filtrados (PMREM). Devolve a textura nova; quem chama descarta a anterior
export function ambienteDoCeu(renderer, ceu, corChao = 0x66675f) {
  const cena = new THREE.Scene();
  const mat = ceu.material.clone();
  mat.uniforms = ceu.material.uniforms; // as mesmas cores, nuvens e sol
  // o shader do céu escreve a cor já pronta para a tela (sRGB); a luz ambiente é linear
  // e só 15% da saturação: o azul do céu tinge as sombras, sem deixar a grama e o asfalto azulados
  mat.fragmentShader = mat.fragmentShader.replace(/}\s*$/, `  vec3 lin = pow(max(gl_FragColor.rgb, vec3(0.0)), vec3(2.2));
  gl_FragColor.rgb = mix(vec3(dot(lin, vec3(0.2126, 0.7152, 0.0722))), lin, 0.15) * 1.15;
}`);
  const cupula = new THREE.Mesh(ceu.geometry, mat); cupula.frustumCulled = false; cena.add(cupula);
  const matChao = new THREE.MeshBasicMaterial({ color: corChao });
  const chao = new THREE.Mesh(new THREE.CircleGeometry(300, 24).rotateX(-Math.PI / 2), matChao); chao.position.y = -2; cena.add(chao);
  const pm = new THREE.PMREMGenerator(renderer);
  const tex = pm.fromScene(cena, 0.04, 0.1, 1000).texture;
  pm.dispose(); mat.dispose(); matChao.dispose(); chao.geometry.dispose();
  return tex;
}

// escurecido de contato na base das paredes (InstancedMesh com a caixa de base em y = 0): até ~1,6 m acima do chão
// a parede vai escurecendo para baixo. `enterrado` = metros da caixa abaixo do chão (terreno inclinado)
export function aoNaBase(material, enterrado = 0, forca = 0.5) {
  const antes = material.onBeforeCompile;
  material.onBeforeCompile = (sh, r) => {
    if (antes) antes.call(material, sh, r);
    sh.vertexShader = 'varying float vAltBase;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vAltBase = position.y * length(instanceMatrix[1].xyz) - ${enterrado.toFixed(3)};`);
    sh.fragmentShader = 'varying float vAltBase;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      diffuseColor.rgb *= mix(${(1 - forca).toFixed(3)}, 1.0, smoothstep(0.0, 1.6, vAltBase));`);
  };
  material.customProgramCacheKey = () => 'aoBase' + enterrado + forca + (antes ? antes.toString().length : 0);
  material.needsUpdate = true;
  return material;
}

// mancha de sombra de contato (disco de borda suave), para pôr sob árvores e objetos
let texMancha = null;
export function matMancha(opacidade = 0.4) {
  if (!texMancha) {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, '#fff'); r.addColorStop(0.45, '#bbb'); r.addColorStop(0.75, '#444'); r.addColorStop(1, '#000');
    g.fillStyle = r; g.fillRect(0, 0, 64, 64);
    texMancha = new THREE.CanvasTexture(c);
  }
  return new THREE.MeshBasicMaterial({ color: 0x000000, alphaMap: texMancha, transparent: true, opacity: opacidade, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, fog: true });
}

// ─── texturas de foto (geradas no Higgsfield, sem costura; relevo de luz tirado da própria imagem) ───
// public/mundo/texturas/<nome>.jpg (1024, cor) e <nome>-n.jpg (512, normal map). Ficam no cache de dados da prova
// (offline depois da primeira vez). MEDIA_FOTO = cor média de cada uma (o chão usa a foto só como grão, a cor vem do satélite)
export const MEDIA_FOTO = { grama: [0.356, 0.465, 0.198], terra: [0.464, 0.266, 0.188], asfalto: [0.323, 0.321, 0.314], calcada: [0.714, 0.7, 0.664] };
const carregador = new THREE.TextureLoader();
export function texFoto(nome, { normal = false, cor = true } = {}) {
  const t = carregador.load(`${import.meta.env?.BASE_URL || '/'}mundo/texturas/${nome}${normal ? '-n' : ''}.jpg`);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  if (cor && !normal) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
// asfalto da pista com a pintura do jogo por cima (bordas e tracejado do meio, como TX.asfalto): a textura cobre a
// largura da rua (u) e 8 m ao longo dela (v)
export function texAsfaltoPista(pintar = null) {
  const c = document.createElement('canvas'); c.width = c.height = 1024;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  t.wrapS = THREE.ClampToEdgeWrapping; t.wrapT = THREE.RepeatWrapping;
  const img = new Image();
  img.onload = () => {
    const g = c.getContext('2d'), W = 1024, H = 1024;
    g.drawImage(img, 0, 0, W, H);
    if (pintar) pintar(g, W, H);
    else {
      g.fillStyle = 'rgba(236,236,228,0.9)';
      for (const u of [0.04, 0.96]) g.fillRect(u * W - W * 0.008, 0, W * 0.016, H);
      g.fillRect(W * 0.5 - W * 0.007, H * 0.1, W * 0.014, H * 0.375);
    }
    t.needsUpdate = true;
  };
  img.src = `${import.meta.env?.BASE_URL || '/'}mundo/texturas/asfalto.jpg`;
  return t;
}
