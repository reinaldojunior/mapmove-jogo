// itens da loja em projeção reta (sem perspectiva), só o item, com o corpo do corredor escondendo o que fica atrás; escala em px por cm
import { createRequire } from 'node:module'; import fs from 'node:fs';
const { chromium } = createRequire('/home/user/mapmove-jogo/')('playwright');
const R = '/home/user/mapmove-jogo/docs/personagens/corredor-2026-12/', PX = +process.argv[2], W = 600, H = 700; // px por cm; quadro da cabeça
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: W, height: H } });
await p.route('**/modelo-teste.glb', (r) => r.fulfill({ body: fs.readFileSync(R + 'corredor.glb'), contentType: 'model/gltf-binary' }));
await p.route('**/ver3d.html', (r) => r.fulfill({ contentType: 'text/html', body: '<body style="margin:0;background:transparent"></body>' }));
await p.goto('http://localhost:5191/ver3d.html');
const out = await p.evaluate(async ([PX, W, H]) => {
  const tb = await (await fetch('/src/bandana.js')).text(), tm = await (await fetch('/src/main.js')).text(), U = (t, n) => t.match(new RegExp(`"([^"]*deps/[^"]*${n}[^"]*)"`))[1];
  const THREE = await import(U(tb, 'three\\.js')), { GLTFLoader } = await import(U(tm, 'GLTFLoader')), { DRACOLoader } = await import(U(tm, 'DRACOLoader'));
  const d = new DRACOLoader(); d.setDecoderPath('/draco/'); const ld = new GLTFLoader().setDRACOLoader(d), g = await ld.loadAsync('/modelo-teste.glb'), s = new THREE.Scene();
  s.add(new THREE.HemisphereLight(0xffffff, 0xb0b0b0, 2.6)); const sol = new THREE.DirectionalLight(0xffffff, 1.4); s.add(sol, sol.target); s.add(g.scene); g.scene.updateMatrixWorld(true);
  const bb = new THREE.Box3(), v = new THREE.Vector3(); let y0 = 1e9, y1 = -1e9; g.scene.traverse((o) => { if (o.isSkinnedMesh) { o.frustumCulled = false; const q = o.geometry.attributes.position; for (let i = 0; i < q.count; i++) { o.getVertexPosition(i, v); v.applyMatrix4(o.matrixWorld); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); } } });
  const h = y1 - y0, cm = h / 175, cab = g.scene.getObjectByName('Head'), C = cab.getWorldPosition(new THREE.Vector3()), info = { h, topoSobreOsso: (y1 - C.y) / cm };
  // caixa da cabeça (acima de 60% entre osso e topo)
  const hx = [1e9, -1e9, 1e9, -1e9]; g.scene.traverse((o) => { if (o.isSkinnedMesh) { const q = o.geometry.attributes.position; for (let i = 0; i < q.count; i++) { o.getVertexPosition(i, v); v.applyMatrix4(o.matrixWorld); if (v.y > C.y + 14 * cm) { hx[0] = Math.min(hx[0], v.x); hx[1] = Math.max(hx[1], v.x); hx[2] = Math.min(hx[2], v.z); hx[3] = Math.max(hx[3], v.z); } } } });
  info.larg = (hx[1] - hx[0]) / cm; info.fundo = (hx[3] - hx[2]) / cm; const meio = new THREE.Vector3((hx[0] + hx[1]) / 2, y1, (hx[2] + hx[3]) / 2);
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setClearColor(0, 0); r.setSize(W, H); document.body.append(r.domElement);
  const l = W / PX * cm / 2, alt = H / PX * cm, cam = new THREE.OrthographicCamera(-l, l, alt * 0.3, -alt * 0.7, 0.01 * h, 20 * h), imgs = {};
  const mats = new Map(); g.scene.traverse((o) => { if (o.isMesh) mats.set(o, o.material); });
  const vistas = { frente: [0, 0, 1], lado: [-1, 0, 0], costas: [0, 0, -1] };
  const foto = (n, corpo) => { for (const [k, [x, y, z]] of Object.entries(vistas)) { cam.position.copy(meio).add(new THREE.Vector3(x, y, z).multiplyScalar(5 * h)); cam.lookAt(meio); sol.position.copy(cam.position).add(new THREE.Vector3(h, 3 * h, h)); sol.target.position.copy(meio); r.render(s, cam); imgs[`${n}-${k}`] = r.domElement.toDataURL(); } };
  foto('corpo'); const oc = new THREE.MeshBasicMaterial({ colorWrite: false }); g.scene.traverse((o) => { if (o.isMesh) o.material = oc; });
  for (const id of ['bone', 'oculos', 'bandana', 'viseira']) { const q = (await ld.loadAsync(`/modelos/acessorios/padrao/${id}.glb`)).scene, k = new THREE.Group(); k.add(q); k.scale.setScalar(h / cab.getWorldScale(new THREE.Vector3()).x); k.renderOrder = 2; cab.add(k); k.updateMatrixWorld(true); q.traverse((o) => { if (o.isMesh) { o.frustumCulled = false; o.renderOrder = 2; } }); foto(id); cab.remove(k); }
  return { info, imgs };
}, [PX, W, H]);
console.log(JSON.stringify(out.info)); for (const [k, v] of Object.entries(out.imgs)) fs.writeFileSync(`it-${k}.png`, Buffer.from(v.split(',')[1], 'base64')); await b.close();
