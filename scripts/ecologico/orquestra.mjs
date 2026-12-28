// Gera public/ecologico/orquestra.json (precisa do servidor de dev na 5191): node scripts/ecologico/orquestra.mjs
import { writeFileSync } from 'node:fs'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright'), b = await chromium.launch(), p = await b.newPage(); await p.goto('http://localhost:5191/taquaral/parque.json');
const { saida } = await p.evaluate(async () => (await import('/scripts/ecologico/orquestra-pagina.js')).gerar()); writeFileSync(new URL('../../public/ecologico/orquestra.json', import.meta.url), JSON.stringify(saida)); console.log(Object.keys(saida).length, 'movimentos'); await b.close();
