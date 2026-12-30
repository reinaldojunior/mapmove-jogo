// O trajeto de cada rua do Parque Ecológico (só x e z, como o GPX numa prova), tirado do desenho do parque. Quem dá a altura é relevo-do-parque.py.
import { CERCA, CORREGO, QUADRA, SOLAR, curvaAv } from '../../ecologico/entorno.js';
import { eixoOeste } from '../../ecologico/oeste.js';
import { CAMPO } from '../../ecologico/leste-lugares.js';
import { AVENIDA_N, EIXO_ALCA, EIXO_ALCA2 } from '../../ecologico/alca-lugares.js';
import { guiaSul } from '../../ecologico/norte.js';
const passos = (a, b, p) => Array.from({ length: Math.round((b - a) / p) + 1 }, (_, i) => a + i * p), av = (d) => passos(-70, 690, 5).map((x) => [x, curvaAv(x) + d]);
const guiaDoLeste = (x) => { let i = 1; while (i < AVENIDA_N.length - 1 && AVENIDA_N[i][0] < x) i++; const [a, b] = [AVENIDA_N[i - 1], AVENIDA_N[i]]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); }; // a avenida de lá segue descendo depois do supermercado
const volta = (r) => [[r.x0, r.z0], [r.x1, r.z0], [r.x1, r.z1], [r.x0, r.z1], [r.x0, r.z0]];
console.log(JSON.stringify({ linhas: { ciclovia: av(1.95), mao1: av(11), mao2: av(26), oeste: passos(-110, 58, 4).reverse().map((z) => [eixoOeste(Math.min(42, z)) - 3, z]), norte: [...passos(-36, 639, 5).map((x) => [x, guiaSul(x) - 7]), ...passos(644, 739, 5).map((x) => [x, guiaDoLeste(x) - 7])] /* meio do asfalto: ali o satélite vê o chão, sem copa nem barranco do lago */, trilha: CORREGO, alca1: EIXO_ALCA, alca2: EIXO_ALCA2 }, platos: { pista: [...CERCA, CERCA[0]], quadra: volta(QUADRA), solar: volta(SOLAR) }, planos: { bmx: volta({ x0: 275, x1: 365, z0: -112, z1: -66 }), campo: CAMPO } }));
