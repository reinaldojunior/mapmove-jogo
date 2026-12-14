#!/usr/bin/env node
// Compara duas rodadas do inspetor (--json) dentro da área de uma malha urbana unificada: frestas reais, asfalto
// sobreposto, calçada sobre asfalto e ilhas cercadas (só informativo), com os mesmos parâmetros nas duas.
// uso: node scripts/inspecao/compara-malha.mjs antes.json depois.json public/urbano/<slug>/malha.json --desloca dx,dz
//      [--margem 15] [--saida relatorio.json]
//   --desloca: dados → jogo (jogo = dados − desloca); na Indaiatuba o ajuste é só uma translação (45,95, 2522,55)
import fs from 'node:fs';

const arg = (k, pad) => { const i = process.argv.indexOf(k); return i < 0 ? pad : process.argv[i + 1]; };
const [fa, fd, fm] = process.argv.slice(2);
const antes = JSON.parse(fs.readFileSync(fa, 'utf8')), depois = JSON.parse(fs.readFileSync(fd, 'utf8')), malha = JSON.parse(fs.readFileSync(fm, 'utf8'));
const [dx, dz] = arg('--desloca', '0,0').split(',').map(Number), MG = +arg('--margem', 15);
const [X0, Z0, X1, Z1] = malha.caixa, caixa = { x0: X0 - dx + MG, z0: Z0 - dz + MG, x1: X1 - dx - MG, z1: Z1 - dz - MG };
const dentro = (a) => a.x >= caixa.x0 && a.x <= caixa.x1 && a.z >= caixa.z0 && a.z <= caixa.z1;
const soma = (l) => ({ n: l.length, m2: +l.reduce((t, a) => t + a.m2, 0).toFixed(1) });
const TIPOS = { frestas: 'frestas reais', sobreposto: 'asfalto sobreposto', invasao: 'calçada sobre asfalto', ilhas: 'ilhas cercadas (informativo)' };
const conta = (reg) => {
  const r = { area: {}, prova: {} };
  for (const k of Object.keys(TIPOS)) { r.area[k] = soma(reg[k].filter(dentro)); r.prova[k] = soma(reg[k]); }
  r.lista = Object.fromEntries(Object.keys(TIPOS).map((k) => [k, reg[k].filter(dentro).map((a) => ({ x: +a.x.toFixed(1), z: +a.z.toFixed(1), m2: +a.m2.toFixed(1), km: +(a.s / 1000).toFixed(3) }))]));
  r.outros = (reg.outros || []).map((t) => `${t.tipo} ${(t.ini / 1000).toFixed(3)}–${(t.fim / 1000).toFixed(3)} km`);
  return r;
};
const out = [];
for (const a of antes) {
  const d = depois.find((x) => x.slug === a.slug && x.dist === a.dist); if (!d) continue;
  const A = conta(a), D = conta(d);
  out.push({
    slug: a.slug, dist: a.dist, caixaJogo: caixa, margem: MG, malha: d.malha,
    naArea: Object.fromEntries(Object.entries(TIPOS).map(([k, nome]) => [nome, { antes: A.area[k], depois: D.area[k] }])),
    provaInteira: Object.fromEntries(Object.entries(TIPOS).map(([k, nome]) => [nome, { antes: A.prova[k], depois: D.prova[k] }])),
    defeitosAntigos: { antes: A.outros, depois: D.outros, novos: D.outros.filter((t) => !A.outros.includes(t)), sumiram: A.outros.filter((t) => !D.outros.includes(t)) },
    restamNaArea: D.lista,
  });
}
const txt = JSON.stringify(out, null, 1);
if (arg('--saida', null)) fs.writeFileSync(arg('--saida'), txt);
for (const r of out) {
  console.log(`${r.slug} ${r.dist} — área da malha (${MG} m para dentro da caixa)`);
  for (const [nome, v] of Object.entries(r.naArea)) console.log(`  ${nome.padEnd(30)} ${String(v.antes.n).padStart(4)} (${v.antes.m2} m²) → ${String(v.depois.n).padStart(4)} (${v.depois.m2} m²)`);
  console.log('  prova inteira:'); for (const [nome, v] of Object.entries(r.provaInteira)) console.log(`  ${nome.padEnd(30)} ${String(v.antes.n).padStart(4)} → ${String(v.depois.n).padStart(4)}`);
  console.log(`  defeitos antigos (chão, boca, urbano-sobre-pista): ${r.defeitosAntigos.antes.length} → ${r.defeitosAntigos.depois.length}; novos: ${JSON.stringify(r.defeitosAntigos.novos)}`);
}
