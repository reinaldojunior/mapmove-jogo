// copia o esqueleto e as animações da Corredora Rosa para um modelo sem esqueleto (transferência de pesos)
// uso: node transferir.cjs <url do modelo novo> <saida.glb>
const { chromium } = require('playwright');
const fs = require('fs');
const [,, urlNovo, saida] = process.argv;
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const pg = await b.newPage();
  pg.on('pageerror', (e) => console.log('ERRO', e.message)); pg.on('console', (m) => { if (m.text().startsWith('>')) console.log(m.text()); });
  await pg.goto('http://localhost:5199/favicon.ico').catch(() => {});
  await pg.setContent(`<html><body><script type="importmap">{"imports":{"three":"http://localhost:5199/node_modules/three/build/three.module.js","three/addons/":"http://localhost:5199/node_modules/three/examples/jsm/"}}</script>
  <script type="module">
  import * as THREE from 'three'; import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'; import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js'; import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
  const ld = new GLTFLoader(); const dr = new DRACOLoader(); dr.setDecoderPath('http://localhost:5199/draco/'); ld.setDRACOLoader(dr);
  window.rodar = async (urlNovo) => {
    const rosa = await ld.loadAsync('http://localhost:5199/tmp-novos/rosa.glb'), novo = await ld.loadAsync(urlNovo);
    rosa.scene.updateMatrixWorld(true); novo.scene.updateMatrixWorld(true);
    let mr = null; rosa.scene.traverse((o) => { if (o.isSkinnedMesh && !mr) mr = o; });
    let mn = null; novo.scene.traverse((o) => { if (o.isMesh && !mn) mn = o; });
    mr.skeleton.pose(); mr.updateMatrixWorld(true);
    // posições da Rosa na pose de repouso (mundo) e as dela com pesos
    const gr = mr.geometry, nr = gr.attributes.position.count, R = new Float32Array(nr * 3), v = new THREE.Vector3();
    for (let i = 0; i < nr; i++) { mr.getVertexPosition(i, v); v.applyMatrix4(mr.matrixWorld); R[i * 3] = v.x; R[i * 3 + 1] = v.y; R[i * 3 + 2] = v.z; }
    const bbR = new THREE.Box3(); for (let i = 0; i < nr; i++) bbR.expandByPoint(v.set(R[i * 3], R[i * 3 + 1], R[i * 3 + 2]));
    // modelo novo no mundo
    const g = mn.geometry.index ? mn.geometry.clone() : mn.geometry.clone(); g.applyMatrix4(mn.matrixWorld);
    g.computeBoundingBox(); const bbN = g.boundingBox, n = g.attributes.position.count;
    const tR = bbR.getSize(new THREE.Vector3()), tN = bbN.getSize(new THREE.Vector3()), cR = bbR.getCenter(new THREE.Vector3()), cN = bbN.getCenter(new THREE.Vector3());
    // forma final: escala uniforme pela altura, centrado como a Rosa, pés no chão dela
    const esc = tR.y / tN.y;
    g.translate(-cN.x, -bbN.min.y, -cN.z); g.scale(esc, esc, esc); g.translate(cR.x, bbR.min.y, cR.z);
    g.computeBoundingBox(); const bb2 = g.boundingBox, t2 = bb2.getSize(new THREE.Vector3());
    // para achar o osso de cada ponto: encaixa por eixo na caixa da Rosa (braços abertos caem nos braços dela)
    const sx = tR.x / t2.x, sz = tR.z / t2.z;
    const P = g.attributes.position, si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
    const SIr = gr.attributes.skinIndex, SWr = gr.attributes.skinWeight, K = 6;
    for (let i = 0; i < n; i++) {
      const qx = cR.x + (P.getX(i) - cR.x) * sx, qy = P.getY(i), qz = cR.z + (P.getZ(i) - cR.z) * sz;
      const melhores = []; // K mais perto
      for (let j = 0; j < nr; j++) {
        const dx = R[j * 3] - qx, dy = R[j * 3 + 1] - qy, dz = R[j * 3 + 2] - qz, d = dx * dx + dy * dy + dz * dz;
        if (melhores.length < K) { melhores.push([d, j]); melhores.sort((a, b) => a[0] - b[0]); }
        else if (d < melhores[K - 1][0]) { melhores[K - 1] = [d, j]; melhores.sort((a, b) => a[0] - b[0]); }
      }
      const acc = new Map();
      for (const [d, j] of melhores) { const w0 = 1 / (Math.sqrt(d) + 0.004) ** 2; for (let c = 0; c < 4; c++) { const w = SWr.getComponent(j, c); if (w > 0) { const o = SIr.getComponent(j, c); acc.set(o, (acc.get(o) || 0) + w * w0); } } }
      const lista = [...acc].sort((a, b) => b[1] - a[1]).slice(0, 4), soma = lista.reduce((t, x) => t + x[1], 0) || 1;
      lista.forEach(([o, w], c) => { si[i * 4 + c] = o; sw[i * 4 + c] = w / soma; });
    }
    // geometria para o espaço da malha da Rosa: inversa da transformação de repouso (malha -> mundo), que no esqueleto
    // Mixamo tem uma escala de 1/100 escondida entre a malha e os ossos. Confere que é a mesma para todos os ossos
    const A = (k) => new THREE.Matrix4().multiplyMatrices(mr.matrixWorld, mr.bindMatrixInverse).multiply(mr.skeleton.bones[k].matrixWorld).multiply(mr.skeleton.boneInverses[k]).multiply(mr.bindMatrix);
    const A0 = A(0); let dif = 0; for (let k = 1; k < mr.skeleton.bones.length; k++) { const e = A(k).elements; dif = Math.max(dif, ...e.map((x, i) => Math.abs(x - A0.elements[i]))); }
    console.log('> repouso: diferença entre ossos', dif.toExponential(2), 'escala', new THREE.Vector3().setFromMatrixScale(A0).toArray().map((x) => x.toFixed(4)).join(','));
    g.applyMatrix4(A0.clone().invert());
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
    const matN = mn.material;
    for (const t of [matN.map, matN.normalMap, matN.roughnessMap, matN.metalnessMap]) if (t) t.userData.mimeType = 'image/jpeg';
    // exporta a partir de uma cópia limpa da Rosa (sem a pose de repouso aplicada nos ossos), trocando malha e textura
    const limpa = await ld.loadAsync('http://localhost:5199/tmp-novos/rosa.glb');
    let ml = null; limpa.scene.traverse((o) => { if (o.isSkinnedMesh && !ml) ml = o; });
    ml.geometry = g; ml.material = matN;
    const glb = await new GLTFExporter().parseAsync(limpa.scene, { binary: true, animations: limpa.animations });
    const u8 = new Uint8Array(glb); let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
    console.log('> vértices', n, 'escala', esc.toFixed(3), 'encaixe x', sx.toFixed(3), 'z', sz.toFixed(3), 'altura', tR.y.toFixed(2));
    return btoa(s);
  };
  document.title = 'pronto';
  </script></body></html>`);
  await pg.waitForFunction(() => document.title === 'pronto');
  const b64 = await pg.evaluate((u) => window.rodar(u), urlNovo);
  fs.writeFileSync(saida, Buffer.from(b64, 'base64'));
  console.log(saida, fs.statSync(saida).size, 'bytes');
  await b.close();
})();
