// Run for Girls: onde há espaço livre ao lado da rua para cada surpresa: node docs/auditoria-ruas/ferramentas/livre-ao-lado.mjs
// Para cada surpresa da tabela (src/runforgirls.js), o menor afastamento da frente (e o deslocamento ao longo da rua, se
// preciso) em que o retângulo do conjunto não cai em cima de rua nem de lago da camada urbana (casas e árvores saem das
// faixas das surpresas). A camada urbana vem num referencial com origem em lat0/lon0 do Mundo Real; aqui vai para o da pista.
import fs from 'node:fs';
import { PistaReal, conversorLocal } from '../../../src/pista.js';
import { refinarDistancias } from '../../../src/refino.js';
import * as RG from '../../../src/runforgirls.js';
const SLUG = 'run-for-girls-2027-2027-03-07';
const dados = JSON.parse(fs.readFileSync(new URL(`../../../public/locais/${SLUG}.json`, import.meta.url)));
const U = JSON.parse(fs.readFileSync(new URL(`../../../public/urbano/${SLUG}/percurso.json`, import.meta.url)));
const pistas = Object.fromEntries(refinarDistancias(dados.corrida_distancias.map((d) => ({ rotulo: d.rotulo, km: d.km, percurso: d.percurso }))).map((d) => [d.rotulo, new PistaReal(d.percurso, { exagero: 1.6 })]));
const M0 = JSON.parse(fs.readFileSync(new URL(`../../../public/mundo/${SLUG}/dados.json`, import.meta.url)));
const primeiro = dados.corrida_distancias[0].percurso[0];
const kxU = (lat0) => 111320 * Math.cos(lat0 * Math.PI / 180), MLAT = 110574;
const paraPista = conversorLocal(primeiro[0], primeiro[1]);
const converter = ([u, v]) => { const lat = M0.lat0 - v / 110574, lon = M0.lon0 + u / (111320 * Math.cos(M0.lat0 * Math.PI / 180)); const q = paraPista(lat, lon); return [q.x, q.z]; };
for (const r of U.ruas) r[1] = r[1].map(converter);
U.aguas = U.aguas.map((a) => a.map(converter));
U.casas.forEach((c) => { const [x, z] = converter([c[1], c[2]]); c[1] = x; c[2] = z; });
const COM_AGUA = new Set(['pescadora', 'piracema', 'capivaras']);
const dSeg = (px, pz, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz; let t = l2 ? ((px - a[0]) * dx + (pz - a[1]) * dz) / l2 : 0; t = Math.max(0, Math.min(1, t)); return Math.hypot(px - a[0] - t * dx, pz - a[1] - t * dz); };
const dPoli = (px, pz, pts) => { let m = 1e9; for (let i = 0; i < pts.length - 1; i++) m = Math.min(m, dSeg(px, pz, pts[i], pts[i + 1])); return m; };
const dentro = (px, pz, pts) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, zi] = pts[i], [xj, zj] = pts[j]; if ((zi > pz) !== (zj > pz) && px < (xj - xi) * (pz - zi) / (zj - zi) + xi) c = !c; } return c; };
const q0 = pistas['5K'].em(0); console.log('início', q0.x.toFixed(0), q0.z.toFixed(0), 'ruas perto:', U.ruas.filter(([w, pts]) => dPoli(q0.x, q0.z, pts) < 6).length);
for (const rot of ['5K', '10K', '15K']) {
  const P = pistas[rot], els = RG.surpresasDaProva(P, rot);
  for (const e0 of els) for (const lado of process.env.LADOS ? [-1, 1] : [e0.lado]) {
    const e = { ...e0, lado }; if (e.extra?.repete) continue;
    const m0 = RG.OVOS[e.tipo], m = { larg: m0.larg * RG.ESCALA, prof: m0.prof * RG.ESCALA }, res = [];
    // ruas próprias: as que passam a menos de 5 m do percurso perto de e.s (a rua da corrida e a que ela cruza ficam fora do teste só se for a da corrida)
    const trilha = []; for (let s = 0; s <= P.total; s += 4) { const q = P.em(s); if (Math.hypot(q.x - P.em(e.s).x, q.z - P.em(e.s).z) < 140) trilha.push([q.x, q.z]); }
    const proprias = new Set();
    for (let s = e.s - 60; s <= e.s + 60; s += 5) { const q = P.em(Math.max(0, Math.min(P.total, s))); U.ruas.forEach(([w, pts], i) => { if (dPoli(q.x, q.z, pts) < 7) proprias.add(i); }); }
    const ruas = U.ruas.map(([w, pts], i) => ({ w, pts, i })).filter((r) => !proprias.has(r.i));
    const livre = (d, off = 0) => {
      for (let s = e.s + off - m.larg / 2 - 2; s <= e.s + off + m.larg / 2 + 2; s += 3) {
        const q = P.em(Math.max(0, Math.min(P.total, s))), rx = Math.cos(q.ang), rz = Math.sin(q.ang);
        for (let k = -2; k <= m.prof + 2; k += 3) {
          const x = q.x + rx * e.lado * (d + k), z = q.z + rz * e.lado * (d + k);
          if (k >= 0 && k <= m.prof) for (const [qx, qz] of trilha) if (Math.hypot(qx - x, qz - z) < 8.4) return 'prova'; // a outra mão da prova (ida e volta separadas)
          for (const r of ruas) if (dPoli(x, z, r.pts) < r.w / 2 + 1.5) { if (process.env.DBG && d === +process.env.DBG) console.log('   bloqueia rua', r.i, 'larg', r.w, 'em', Math.round(s - e.s), Math.round(d + k)); return 'rua'; }
          if (!COM_AGUA.has(e.tipo)) for (const a of U.aguas) if (dentro(x, z, a)) return 'agua';
          if (process.env.CASAS) for (const c of U.casas) if (Math.hypot(c[1] - x, c[2] - z) < 6 + Math.max(c[4], c[5]) / 2) return 'casa';
        }
      }
      return null;
    };
    let ok = null, why = [], desl = 0;
    for (const off of [0, 5, -5, 10, -10, 15, -15, 20, -20, 30, -30, 40, -40, 50, -50, 60, -60, 80, -80]) { for (let d = 8.8; d <= 45; d += 1) { const r = livre(d, off); if (!r) { ok = d; break; } if (!why.length || why[why.length - 1] !== r) why.push(r); } if (ok) { desl = off; break; } }
    console.log(rot, e.tipo.padEnd(10), 'lado', e.lado, e.lado === e0.lado ? '*' : ' ', 'dist', e.distReal.toFixed(1), 'd hoje', RG.dDaSurpresa(e), 's', Math.round(e.s), 'próprias', proprias.size, '=> d livre', ok, 'deslocar', desl, why.join('>'));
  }
}
