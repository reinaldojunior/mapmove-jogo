// monta as peças com os parâmetros e exporta um GLB com pivôs: node exportar.mjs params.json saida.glb
import { createRequire } from 'node:module';
import fs from 'node:fs';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const [, , PARAMS, SAIDA] = process.argv;
const prm = fs.readFileSync(PARAMS, 'utf8');
const b = await chromium.launch(); const pg = await b.newPage();
pg.on('pageerror', (e) => console.log('ERRO', e.message)); pg.on('console', (m) => { if (!/GL Driver|WARNING/.test(m.text())) console.log(m.text()); });
fs.writeFileSync('/home/user/mapmove-jogo/public/tmp-novos/exportar.html', `<html><body><script type="importmap">{"imports":{"three":"http://localhost:5191/node_modules/three/build/three.module.js","three/addons/":"http://localhost:5191/node_modules/three/examples/jsm/"}}</script>
<script type="module">
import * as THREE from 'three'; import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'; import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
const P = ${prm};
const g = await new GLTFLoader().loadAsync(P.url);
const raiz = new THREE.Group(); raiz.name = 'capivaraBaterista';
const partes = {}; g.scene.traverse((o) => { if (o.isMesh) partes[o.name] = o; });
const nomes = { kit: 'bateria', cabeca: 'cabeca', bracoA: 'bracoD', bracoB: 'bracoE' };
for (const [nome, m] of Object.entries(partes)) {
  const q = P.partes[nome]; const c = m.clone(); c.name = nomes[nome] + 'Malha';
  if (!q) { c.name = nomes[nome]; raiz.add(c); continue; }
  const gr = new THREE.Group(); gr.name = nomes[nome]; c.position.set(-q.pivo[0], -q.pivo[1], -q.pivo[2]); gr.add(c);
  if (q.mat) { const M = new THREE.Matrix4().set(...q.mat[0], 0, ...q.mat[1], 0, ...q.mat[2], 0, 0, 0, 0, 1); gr.quaternion.setFromRotationMatrix(M); }
  if (q.mira) {
    const d0 = new THREE.Vector3(...q.mao).sub(new THREE.Vector3(...q.pivo)).normalize(), d1 = new THREE.Vector3(...q.mira).sub(new THREE.Vector3(...q.alvo)).normalize();
    gr.quaternion.setFromUnitVectors(d0, d1);
    if (q.giro) gr.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(d1, q.giro * Math.PI / 180));
  }
  if (q.rot) gr.quaternion.premultiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(...q.rot.map((v) => v * Math.PI / 180), 'YXZ')));
  gr.position.set(...q.alvo); raiz.add(gr);
}
const glb = await new GLTFExporter().parseAsync(raiz, { binary: true });
const u8 = new Uint8Array(glb); let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
window.pronto = btoa(s);
</script></body></html>`);
await pg.goto('http://localhost:5191/tmp-novos/exportar.html');
await pg.waitForFunction(() => window.pronto, null, { timeout: 300000 });
fs.writeFileSync(SAIDA, Buffer.from(await pg.evaluate(() => window.pronto), 'base64'));
await b.close(); console.log('ok', fs.statSync(SAIDA).size);
