// Corrida em Interlagos: fiscais de macacão laranja nos postos, com bandeiras de verdade da F1:
// - amarela: tem obstáculo logo depois do posto;
// - azul: alguém vem chegando para te passar;
// - quadriculada: o fiscal da linha de chegada, quando você está chegando na última volta.
// Sem motivo, o fiscal fica parado com a bandeira enrolada. Fora da pista (nos postos, além da beira).
import * as THREE from 'three';

export const BAND = {
  antes: 200, // m: o posto só sinaliza quando o corredor está até aqui antes dele
  depois: 8, // m: ... e até passar um pouco dele
  obstaculo: 130, // m depois do posto em que um obstáculo vale a amarela
  azulAtras: 14, // m: alguém até aqui atrás de você, mais rápido, vale a azul
  quadriculada: 260, // m antes da chegada (última volta)
  dChegada: 8.6 // d do fiscal da chegada (entre a beira e o muro da reta)
};

// qual bandeira um posto mostra (null = enrolada). Distâncias na volta: dPosto = posto - corredor (m, na volta)
export function bandeiraDoPosto({ dPosto, obstaculos, posto, azul }) {
  if (dPosto > BAND.antes || dPosto < -BAND.depois) return null;
  if (obstaculos.some((o) => o - posto >= -5 && o - posto <= BAND.obstaculo)) return 'amarela';
  if (azul) return 'azul';
  return null;
}

// distância "para a frente" na volta, de a até b (0..volta)
export const adiante = (a, b, volta) => ((b - a) % volta + volta) % volta;

function texturaBandeira(tipo) {
  const c = document.createElement('canvas'); c.width = 96; c.height = 64;
  const g = c.getContext('2d');
  if (tipo === 'quadriculada') {
    for (let i = 0; i < 8; i++) for (let j = 0; j < 6; j++) { g.fillStyle = (i + j) % 2 ? '#111' : '#fff'; g.fillRect(i * 12, j * 11, 12, 11); }
  } else { g.fillStyle = tipo === 'amarela' ? '#ffd400' : '#1f5bff'; g.fillRect(0, 0, 96, 64); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function fiscal(mats) {
  const g = new THREE.Group();
  const { laranja, pele, branco, haste } = mats;
  const add = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); g.add(o); return o; };
  const cx = new THREE.BoxGeometry(1, 1, 1);
  for (const x of [-0.12, 0.12]) add(cx, laranja, x, 0.45, 0).scale.set(0.17, 0.9, 0.2);
  add(cx, laranja, 0, 1.2, 0).scale.set(0.46, 0.62, 0.26);
  add(new THREE.SphereGeometry(0.15, 10, 8), pele, 0, 1.68, 0);
  add(new THREE.SphereGeometry(0.16, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), branco, 0, 1.72, 0); // boné branco
  add(cx, laranja, -0.3, 1.2, 0).scale.set(0.13, 0.56, 0.15); // braço parado
  // braço da bandeira (gira no ombro) com a haste e o pano
  const ombro = new THREE.Group(); ombro.position.set(0.3, 1.45, 0); g.add(ombro);
  const braco = new THREE.Mesh(cx, laranja); braco.scale.set(0.13, 0.56, 0.15); braco.position.y = 0.25; ombro.add(braco);
  const h = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.7, 6), haste); h.position.y = 1.15; ombro.add(h);
  const pano = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.95), new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }));
  pano.position.set(0.7, 1.5, 0); ombro.add(pano);
  const enrolada = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.6, 6), mats.enrolada); enrolada.position.y = 1.2; ombro.add(enrolada);
  g.userData = { ombro, pano, enrolada };
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return g;
}

export function criarBandeiras(scene) {
  const tex = { amarela: texturaBandeira('amarela'), azul: texturaBandeira('azul'), quadriculada: texturaBandeira('quadriculada') };
  const mats = { laranja: new THREE.MeshLambertMaterial({ color: 0xff7a1a }), pele: new THREE.MeshLambertMaterial({ color: 0xc98d5f }),
    branco: new THREE.MeshLambertMaterial({ color: 0xf2f2f2 }), haste: new THREE.MeshLambertMaterial({ color: 0x333333 }),
    enrolada: new THREE.MeshLambertMaterial({ color: 0xd9b400 }) };
  const grupo = new THREE.Group(); grupo.name = 'fiscais-bandeiras'; grupo.visible = false; scene.add(grupo);
  let fiscais = [], chegada = null;
  function colocar(obj, s, d, emEst, direita, altura) { // altura(x, z): o chão desenhado ali (ou null)
    const e = emEst(s), [rx, rz] = direita(e.ang), x = e.x + rx * d, z = e.z + rz * d;
    obj.position.set(x, altura?.(x, z) ?? e.y, z);
    obj.rotation.y = -e.ang + (d > 0 ? Math.PI / 2 : -Math.PI / 2); // de frente para a pista
    grupo.add(obj);
  }
  function mostrar(f, tipo, t, k) {
    const u = f.userData;
    u.pano.visible = !!tipo; u.enrolada.visible = !tipo;
    if (tipo) {
      if (u.pano.material.map !== tex[tipo]) { u.pano.material.map = tex[tipo]; u.pano.material.needsUpdate = true; }
      u.ombro.rotation.z = -0.4 + Math.sin(t * 7 + k) * 0.55; // agitando
    } else u.ombro.rotation.z = 0.15;
  }
  return {
    // postos: [{ s, d }] do plano de Interlagos; sChegada: s da linha (na volta); emEst/direita do jogo
    montar(postos, sChegada, emEst, direita, altura = null) {
      const antes = fiscais; if (antes.length !== postos.length) this.limpar(); // (montar roda duas vezes por largada: reaproveita os bonecos)
      fiscais = postos.map((p, i) => { const f = (antes.length === postos.length && antes[i]) || fiscal(mats); colocar(f, p.s, p.d - Math.sign(p.d) * 1.5, emEst, direita, altura); f.userData.s = p.s; return f; });
      chegada ||= fiscal(mats); colocar(chegada, sChegada + 2, BAND.dChegada, emEst, direita, altura);
      grupo.visible = true;
    },
    limpar() { for (const f of [...fiscais, chegada]) if (f) { grupo.remove(f); f.traverse((o) => { if (o.isMesh) o.geometry.dispose(); }); f.userData.pano.material.dispose(); } fiscais = []; chegada = null; grupo.visible = false; },
    // s: corredor (absoluto); volta, total; obstaculos: s absolutos; azul: alguém chegando para passar; t: tempo
    // devolve a bandeira que está sendo mostrada logo à frente (para o aviso na tela)
    atualizar({ s, volta, total, obstaculos, azul, t }) {
      if (!grupo.visible) return null;
      const sv = ((s % volta) + volta) % volta, obsV = obstaculos.map((o) => ((o % volta) + volta) % volta);
      let vista = null;
      fiscais.forEach((f, k) => {
        let dP = adiante(sv, f.userData.s, volta); if (dP > volta - BAND.depois) dP -= volta;
        const tipo = bandeiraDoPosto({ dPosto: dP, obstaculos: obsV, posto: f.userData.s, azul });
        f.visible = Math.abs(dP) < 400; mostrar(f, tipo, t, k);
        if (tipo && dP > 0 && !vista) vista = tipo;
      });
      if (chegada) {
        const q = total - s >= 0 && total - s < BAND.quadriculada ? 'quadriculada' : null;
        mostrar(chegada, q, t, 9);
        if (q && !vista) vista = q;
      }
      return vista;
    }
  };
}
