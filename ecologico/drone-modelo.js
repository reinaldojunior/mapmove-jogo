// O drone de corrida: corpo gerado no Meshy a partir de uma imagem nossa (scripts/ecologico/drone.py; sem marca nem letra), pedido do dono em 02/01/2027. Hélices, luzes e a cor de cada piloto são postas aqui; a placa de luz na traseira é para se conhecer quem vai na frente.
// Nariz para +x, pé 3,3 cm abaixo do meio, 38 cm de ponta a ponta. Só baixa quando alguém chega perto da pista; sem internet fica o desenho simples de drone-oculos.js.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { juntar, pinta } from '../taquaral/pecas.js';

const MOTOR = [0.1463, 0.0285, 0.162], LARANJA = 0xe8622c; let pedido = null;
/** a tinta entra onde o canal alfa da textura manda; brilho = quanto ela acende à noite */
function tinta(mapa, cor, brilho) {
  const m = new THREE.MeshStandardMaterial({ map: mapa, roughness: 0.42, metalness: 0.08 }), uCor = { value: new THREE.Color(cor) }; m.onBeforeCompile = (s) => { s.uniforms.uTinta = uCor; s.uniforms.uBrilho = brilho; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uTinta; uniform float uBrilho; float lata = 0.0;')
    .replace('#include <map_fragment>', 'vec4 tx = texture2D(map, vMapUv); lata = clamp(tx.a * 2.0 - 1.0, 0.0, 1.0); diffuseColor.rgb = mix(tx.rgb, tx.rgb * uTinta, lata);').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += uTinta * lata * uBrilho;'); }; m.customProgramCacheKey = () => 'drone-corrida'; return m;
}
/** baixa o corpo uma vez só. Devolve monta(cor, longe) → o drone pronto, com .hel (hélices) e .luz */
export function pedeDrone(loader, nivel = 0, brilho = { value: 0 }) {
  return pedido ||= loader.loadAsync('/modelos/drone-corrida.glb').then(({ scene }) => { const o = (n) => scene.getObjectByName(n), mapa = o('perto').material.map, geo = { perto: o(nivel ? 'meio' : 'perto').geometry, longe: o(nivel ? 'longe' : 'meio').geometry }, gPa = {}, nos4 = (faz) => [1, -1].flatMap((a) => [1, -1].map((b) => faz().toNonIndexed().translate(a * MOTOR[0], 0, b * MOTOR[2]))), gDiscos = mergeGeometries(nos4(() => new THREE.CircleGeometry(0.086, 24).rotateX(-Math.PI / 2).translate(0, MOTOR[1], 0))), gPlaca = new THREE.ExtrudeGeometry(new THREE.Shape([[-0.04, -0.006], [-0.026, -0.02], [0.026, -0.02], [0.04, -0.006], [0.04, 0.006], [0.026, 0.02], [-0.026, 0.02], [-0.04, 0.006]].map((p) => new THREE.Vector2(...p))), { depth: 0.004, bevelEnabled: false }).rotateY(-Math.PI / 2).translate(-0.141, 0.022, 0), gLuzes = mergeGeometries([...nos4(() => new THREE.TorusGeometry(0.026, 0.0045, 5, 16).rotateX(Math.PI / 2).translate(0, -0.0235, 0)), gPlaca]); mapa.anisotropy = nivel > 1 ? 2 : 8;
    return (cor = LARANJA, longe = false) => { const d = new THREE.Group(), corpo = new THREE.Mesh(longe ? geo.longe : geo.perto, tinta(mapa, cor, brilho)), luz = [], hel = [], mL = new THREE.MeshBasicMaterial({ color: new THREE.Color(cor).lerp(new THREE.Color(0xffffff), 0.35) }), mD = new THREE.MeshBasicMaterial({ color: new THREE.Color(cor).lerp(new THREE.Color(0xffffff), 0.45), transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false }); corpo.castShadow = !longe; d.add(corpo); d.name = 'drone';
      const luzes = new THREE.Mesh(gLuzes, mL), disco = new THREE.Mesh(gDiscos, mD); luz.push(luzes); d.add(luzes, disco); // anéis, placa de trás e discos das hélices: duas peças só, para pesar pouco com quatro drones
      for (const a of [1, -1]) for (const b of [1, -1]) { const h = new THREE.Group(), pas = new THREE.Mesh(gPa[cor + a] ||= juntar([0, 1, 2].map((i) => pinta(new THREE.BoxGeometry(0.08, 0.003, 0.017).translate(0.043, 0, 0).rotateY(i * Math.PI * 2 / 3), a > 0 ? cor : 0xd9d6cd))).geometry, mPas); h.position.set(a * MOTOR[0], MOTOR[1], b * MOTOR[2]); h.add(pas); Object.assign(h, { pas, disco, lado: a * b }); hel.push(h); }
      d.add(...hel); return Object.assign(d, { corpo, luz, hel }); }; }).catch((e) => { pedido = null; throw e; });
}
const mPas = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5 });
