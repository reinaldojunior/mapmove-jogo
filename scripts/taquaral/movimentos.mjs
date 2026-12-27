// Gera public/taquaral/movimentos.json (precisa do servidor de dev na 5191): node scripts/taquaral/movimentos.mjs
import { writeFileSync } from 'node:fs'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright'), b = await chromium.launch(), p = await b.newPage(); await p.goto('http://localhost:5191/taquaral/parque.json');
const { saida, info } = await p.evaluate(async () => (await import('/scripts/taquaral/movimentos-pagina.js')).gerar()); console.log(info.join('\n')); writeFileSync(new URL('../../public/taquaral/movimentos.json', import.meta.url), JSON.stringify(saida)); await b.close();
