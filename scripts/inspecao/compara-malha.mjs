#!/usr/bin/env node
// Compara duas rodadas do inspetor (--json), feitas com os mesmos parâmetros, antes e depois da malha urbana unificada:
// frestas reais, asfalto sobreposto, calçada sobre asfalto, ilhas cercadas (só informativo) e os defeitos antigos
// (chão sobre a pista, boca solta, urbano sobre a pista, chão sobre rua urbana), na prova inteira, por km e, se pedido,
// numa caixa (a área do piloto) e no anel em volta da borda dela (a costura do piloto com as ruas antigas).
// uso: node scripts/inspecao/compara-malha.mjs antes.json depois.json [--desloca dx,dz]
//        [--caixa X0,Z0,X1,Z1 (dados)] [--anel 25] [--margem 15] [--saida relatorio.json]
//   --desloca: dados → jogo (jogo = dados − desloca); na Indaiatuba o ajuste é só uma translação (45,95, 2522,55)
//   --caixa: área em coordenadas dos dados; "área" = caixa menos --margem; "anel" = faixa de --anel m para cada lado da borda
import fs from 'node:fs';

const arg = (k, pad) => { const i = process.argv.indexOf(k); return i < 0 ? pad : process.argv[i + 1]; };
const [fa, fd] = process.argv.slice(2);
const antes = JSON.parse(fs.readFileSync(fa, 'utf8')), depois = JSON.parse(fs.readFileSync(fd, 'utf8'));
const [dx, dz] = arg('--desloca', '0,0').split(',').map(Number), MG = +arg('--margem', 15), ANEL = +arg('--anel', 25);
const cx = arg('--caixa', null)?.split(',').map(Number);
const cj = cx && { x0: cx[0] - dx, z0: cx[1] - dz, x1: cx[2] - dx, z1: cx[3] - dz };
const naCaixa = (a, m) => a.x >= cj.x0 + m && a.x <= cj.x1 - m && a.z >= cj.z0 + m && a.z <= cj.z1 - m;
const dentro = (a) => naCaixa(a, MG), noAnel = (a) => naCaixa(a, -ANEL) && !naCaixa(a, ANEL);
const soma = (l) => ({ n: l.length, m2: +l.reduce((t, a) => t + a.m2, 0).toFixed(1) });
const TIPOS = { frestas: 'frestas reais', sobreposto: 'asfalto sobreposto', invasao: 'calçada sobre asfalto', ilhas: 'ilhas cercadas (informativo)' };
const ANTIGOS = ['chao-sobre-pista', 'boca-solta', 'urbano-sobre-pista', 'chao-sobre-rua-urbana'];
const conta = (reg, f = () => true) => Object.fromEntries(Object.keys(TIPOS).map((k) => [k, soma(reg[k].filter(f))]));
const antigos = (reg) => Object.fromEntries(ANTIGOS.map((t) => [t, (reg.outros || []).filter((o) => o.tipo === t).map((o) => `${(o.ini / 1000).toFixed(3)}–${(o.fim / 1000).toFixed(3)} km, até ${o.max.toFixed(2)} m`)]));
const lado = (A, D) => Object.fromEntries(Object.entries(TIPOS).map(([k, nome]) => [nome, { antes: A[k], depois: D[k] }]));
const out = [];
for (const a of antes) {
  const d = depois.find((x) => x.slug === a.slug && x.dist === a.dist); if (!d) continue;
  const km = Math.ceil(Math.max(0, ...['frestas', 'sobreposto', 'invasao'].flatMap((k) => [...a[k], ...d[k]].map((v) => v.s))) / 1000);
  const porKm = [];
  for (let i = 0; i < km; i++) {
    const f = (v) => v.s >= i * 1000 && v.s < (i + 1) * 1000, A = conta(a, f), D = conta(d, f);
    porKm.push({ km: `${i}–${i + 1}`, frestas: [A.frestas, D.frestas], sobreposto: [A.sobreposto, D.sobreposto], invasao: [A.invasao, D.invasao] });
  }
  const Aa = antigos(a), Da = antigos(d);
  const r = {
    slug: a.slug, dist: a.dist, malha: d.malha,
    provaInteira: lado(conta(a), conta(d)),
    defeitosAntigos: Object.fromEntries(ANTIGOS.map((t) => [t, { antes: Aa[t], depois: Da[t], novos: Da[t].filter((x) => !Aa[t].includes(x)) }])),
    porKm,
    restam: Object.fromEntries(['frestas', 'sobreposto', 'invasao'].map((k) => [k, d[k].filter((v) => v.m2 >= 0.5).map((v) => ({ x: +v.x.toFixed(1), z: +v.z.toFixed(1), m2: +v.m2.toFixed(1), km: +(v.s / 1000).toFixed(3), dist: +(v.dist ?? 0).toFixed(1) }))])),
  };
  if (cj) Object.assign(r, { caixaJogo: cj, margem: MG, anel: ANEL, naCaixa: lado(conta(a, dentro), conta(d, dentro)), naBorda: lado(conta(a, noAnel), conta(d, noAnel)) });
  out.push(r);
}
if (arg('--saida', null)) fs.writeFileSync(arg('--saida'), JSON.stringify(out, null, 1));
const linha = (nome, v) => console.log(`  ${nome.padEnd(30)} ${String(v.antes.n).padStart(5)} (${String(v.antes.m2).padStart(7)} m²) → ${String(v.depois.n).padStart(5)} (${String(v.depois.m2).padStart(7)} m²)`);
for (const r of out) {
  console.log(`${r.slug} ${r.dist} — prova inteira`); for (const [n, v] of Object.entries(r.provaInteira)) linha(n, v);
  for (const [t, v] of Object.entries(r.defeitosAntigos)) console.log(`  ${t.padEnd(30)} ${String(v.antes.length).padStart(5)} → ${String(v.depois.length).padStart(5)}${v.novos.length ? '  NOVOS: ' + v.novos.join('; ') : ''}`);
  if (r.naCaixa) {
    console.log(`  caixa (${r.margem} m para dentro):`); for (const [n, v] of Object.entries(r.naCaixa)) linha(n, v);
    console.log(`  borda da caixa (±${r.anel} m):`); for (const [n, v] of Object.entries(r.naBorda)) linha(n, v);
  }
  console.log('  por km (frestas, sobreposto, calçada s/ asfalto: antes → depois)');
  for (const k of r.porKm) console.log(`   ${k.km.padEnd(5)} ${['frestas', 'sobreposto', 'invasao'].map((t) => `${k[t][0].n}/${k[t][0].m2} → ${k[t][1].n}/${k[t][1].m2}`).join('   ')}`);
}
