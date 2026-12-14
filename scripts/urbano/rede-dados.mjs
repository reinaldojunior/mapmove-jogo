// Rede de ruas do percurso.json nas coordenadas dos dados (o mesmo montarRede do jogo, sem cortar nada na prova),
// para o gerador da malha unificada (malha.py).
// uso: node scripts/urbano/rede-dados.mjs public/urbano/<slug>/percurso.json > rede.json
import fs from 'node:fs';
import { montarRede } from '../../src/redeRuas.js';

const dados = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const rede = montarRede((dados.ruas || []).map(([w, linha, tipo, ponte, mao = 0, fx = 0]) => ({ w, pts: linha.map(([X, Z]) => [X, Z]), tipo, ponte, mao, fx })));
const r2 = (v) => Math.round(v * 100) / 100;
process.stdout.write(JSON.stringify({
  arestas: rede.arestas.map((a) => ({ w: a.w, tipo: a.tipo, ponte: a.ponte, mao: a.mao, fx: a.fx, linha: a.linha.map(([x, z]) => [r2(x), r2(z)]), nos: a.nos, fim: a.fim })),
  nos: rede.nos.map((n) => ({ x: r2(n.x), z: r2(n.z), ruas: n.ruas.map((r) => [r.e, r.p, r2(r.tau || 0)]) })),
  casas: (dados.casas || []).map((c) => [r2(c[1]), r2(c[2])]),
}));
