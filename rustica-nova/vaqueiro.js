// Vaqueiro batedor (public/modelos/vaqueiro-batedor.glb): o modelo veio numa pose só (galope), sem ossos. Aqui ganha um
// esqueleto feito para ele: corpo (com o vaqueiro), cabeça, rabo e coxa + canela de cada par de patas (as duas da
// frente juntas, as duas de trás juntas: na pose elas quase se sobrepõem). Medidas no espaço do modelo (frente +z,
// altura 1,75 do casco ao chapéu), tiradas da malha: patas abaixo de ~0,40 do chão, dianteiras com z > 0,36.
import * as THREE from 'three';

const sstep = (v, a, b) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

export function rigarVaqueiro(cena) {
  cena.updateMatrixWorld(true);
  let malhaOrig = null; cena.traverse((o) => { if (o.isMesh && !malhaOrig) malhaOrig = o; });
  const geo = malhaOrig.geometry.clone().applyMatrix4(malhaOrig.matrixWorld);
  geo.computeBoundingBox();
  const y0 = geo.boundingBox.min.y;
  geo.translate(0, -y0, 0); // casco no chão
  const pos = geo.attributes.position, n = pos.count;

  // ossos (posições no espaço do modelo)
  const corpo = new THREE.Bone(); corpo.name = 'corpo'; corpo.position.set(0, 0.62, 0);
  const osso = (nome, pai, x, y, z) => { const b = new THREE.Bone(); b.name = nome; b.position.set(x, y, z); pai.add(b); return b; };
  const abs = (b) => { b.updateMatrixWorld(true); return new THREE.Vector3().setFromMatrixPosition(b.matrixWorld); };
  const cabeca = osso('cabeca', corpo, 0, 0.25, 0.6);         // base do pescoço
  const rabo = osso('rabo', corpo, 0, 0.2, -0.68);
  const coxaF = osso('coxaF', corpo, 0, -0.06, 0.55);          // ombro
  const canelaF = osso('canelaF', coxaF, 0, -0.38, -0.04);     // joelho (y 0,18)
  const coxaT = osso('coxaT', corpo, 0, 0.0, -0.36);           // quadril
  const canelaT = osso('canelaT', coxaT, 0, -0.36, 0.2);       // jarrete (y 0,26)
  const ossos = [corpo, cabeca, rabo, coxaF, canelaF, coxaT, canelaT], ix = (b) => ossos.indexOf(b);
  corpo.updateMatrixWorld(true);
  const yJoelho = abs(canelaF).y, yJarrete = abs(canelaT).y;

  const si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), p = new Map();
    const add = (b, w) => { if (w > 0.001) p.set(ix(b), (p.get(ix(b)) || 0) + w); };
    // pata: abaixo da barriga e perto do meio (as botas do vaqueiro ficam mais para fora e mais altas)
    const fPata = (1 - sstep(y, 0.3, 0.44)) * (1 - sstep(Math.abs(x), 0.2, 0.26)) * (z > -0.55 ? 1 : 0);
    if (fPata > 0) {
      const frente = z > 0.36, coxa = frente ? coxaF : coxaT, canela = frente ? canelaF : canelaT, yj = frente ? yJoelho : yJarrete;
      const fCan = 1 - sstep(y, yj - 0.1, yj + 0.1);
      add(canela, fPata * fCan); add(coxa, fPata * (1 - fCan));
    }
    const resto = 1 - fPata;
    if (resto > 0) {
      const fCab = sstep(z, 0.58, 0.72) * sstep(y, 0.75, 0.9), fRabo = sstep(-z, 0.62, 0.74);
      add(cabeca, resto * fCab); add(rabo, resto * fRabo * (1 - fCab)); add(corpo, resto * (1 - fCab) * (1 - fRabo));
    }
    const l = [...p.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4), s = l.reduce((a, [, w]) => a + w, 0) || 1;
    l.forEach(([o, w], k) => { si[i * 4 + k] = o; sw[i * 4 + k] = w / s; });
  }
  geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4));
  geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
  const malha = new THREE.SkinnedMesh(geo, malhaOrig.material);
  malha.add(corpo); malha.bind(new THREE.Skeleton(ossos));
  malha.frustumCulled = false;
  const base = Object.fromEntries(ossos.map((b) => [b.name, { p: b.position.clone(), r: b.rotation.clone() }]));
  return { malha, altura: geo.boundingBox.max.y - geo.boundingBox.min.y, ossos: { corpo, cabeca, rabo, coxaF, canelaF, coxaT, canelaT }, base };
}

// t: tempo (s); ritmo: passada (1 = galope normal); pulo: 0 (no chão) ou a fase do pulo de 0 a 1
// Giro em x: negativo leva a pata para a frente. A pose do modelo é o meio da passada.
export function animarVaqueiro(v, t, ritmo = 1, pulo = 0) {
  const o = v.ossos, b = v.base, ph = t * 2 * Math.PI * 2.1 * ritmo;
  for (const k of Object.keys(o)) { o[k].position.copy(b[k].p); o[k].rotation.copy(b[k].r); }
  if (pulo > 0) {
    // salto: empina na saída, encolhe as dianteiras no alto, estica as traseiras e desce de frente para o chão
    const sobe = Math.sin(Math.PI * pulo), empina = 0.3 * Math.sin(Math.PI * Math.min(1, pulo * 1.6)) - 0.28 * sstep(pulo, 0.55, 1) * (1 - sstep(pulo, 0.92, 1));
    o.corpo.rotation.x = -empina;
    o.corpo.position.y = b.corpo.p.y + 0.8 * Math.max(0, Math.sin(-empina)); // de frente para o chão: os cascos não entram na terra
    const encolhe = Math.sin(Math.PI * Math.min(1, pulo * 1.25));
    o.coxaF.rotation.x = -0.42 * encolhe; o.canelaF.rotation.x = 0.95 * encolhe;
    o.coxaT.rotation.x = 0.55 * sstep(pulo, 0.05, 0.45) * (1 - sstep(pulo, 0.7, 1)) - 0.2 * sstep(pulo, 0.6, 0.9);
    o.canelaT.rotation.x = -0.35 * sobe;
    o.cabeca.rotation.x = 0.25 * empina; o.rabo.rotation.x = 0.4 * sobe;
    return;
  }
  // galope: as dianteiras e as traseiras alternam; a canela dobra quando a pata volta para a frente
  o.coxaF.rotation.x = Math.sin(ph) * 0.34;
  o.canelaF.rotation.x = Math.max(0, Math.sin(ph - 1.3)) * 0.38;
  o.coxaT.rotation.x = Math.sin(ph + Math.PI * 0.9) * 0.4;
  o.canelaT.rotation.x = -Math.max(0, Math.sin(ph + Math.PI * 0.9 - 1.3)) * 0.35;
  o.corpo.position.y = b.corpo.p.y + Math.abs(Math.sin(ph)) * 0.045;
  o.corpo.rotation.x = Math.sin(ph + 0.5) * 0.05;
  o.cabeca.rotation.x = Math.sin(ph + 1.0) * 0.12;
  o.rabo.rotation.x = 0.15 + Math.sin(ph * 0.5) * 0.12; o.rabo.rotation.y = Math.sin(ph * 0.5 + 1) * 0.15;
}
