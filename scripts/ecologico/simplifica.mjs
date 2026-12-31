// Reduz malhas com o meshoptimizer (MIT) que já vem no three. Entrada: JSON na entrada padrão {p, n, u, i, metas}; saída: uma lista de índices por meta.
import { MeshoptSimplifier as S } from 'three/examples/jsm/libs/meshopt_simplifier.module.js';
let s = ''; for await (const c of process.stdin) s += c;
const { p, n, u, i, metas } = JSON.parse(s), I = Uint32Array.from(i), P = Float32Array.from(p), N = p.length / 3, A = new Float32Array(N * 5); await S.ready;
for (let k = 0; k < N; k++) { A.set(n.slice(k * 3, k * 3 + 3), k * 5); A.set(u.slice(k * 2, k * 2 + 2), k * 5 + 3); }
console.log(JSON.stringify(metas.map(([tri, erro, solto]) => { const [r, e] = S.simplifyWithAttributes(I, P, 3, A, 5, [0.35, 0.35, 0.35, 1.2, 1.2], null, tri * 3, erro, solto ? ['Permissive'] : []); return { i: [...r], e }; })));
