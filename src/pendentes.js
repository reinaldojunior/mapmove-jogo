// Corridas e fantasmas que não chegaram ao servidor (celular sem internet, servidor fora do ar): ficam no aparelho e vão depois.
// Cada corrida tem o seu código (clienteId) e o servidor não aceita o mesmo código duas vezes: reenviar não conta em dobro.
const CHAVE = 'mapmove-pendentes', MAX = 20, VALE = 7 * 864e5; // no máximo 20 itens, por 7 dias

const deposito = (st) => st ?? globalThis.localStorage;
export function lerPendentes(st, agora = Date.now()) {
  try { return (JSON.parse(deposito(st).getItem(CHAVE)) || []).filter((p) => p?.id && p.uid && agora - p.em < VALE); } catch { return []; }
}
const gravar = (lista, st) => { try { deposito(st).setItem(CHAVE, JSON.stringify(lista.slice(-MAX))); return true; } catch { return false; } };
// item: { id, uid, tipo: 'corrida' | 'fantasma', dados }; o mesmo id troca o anterior
export function guardar(item, st, agora = Date.now()) { return gravar([...lerPendentes(st, agora).filter((p) => p.id !== item.id), { ...item, em: agora }], st); }
export function tirar(id, st) { return gravar(lerPendentes(st).filter((p) => p.id !== id), st); }

// o servidor respondeu e recusou (já tem essa corrida, dado inválido, sem permissão): tentar de novo não adianta.
// Sem resposta, erro 5xx ou sessão vencida: tenta depois
export const recusado = (e) => /^(2[23]|42|P0)/.test(e?.code || '');

// tenta mandar tudo o que é desta conta; enviar(item) devolve promessa. Devolve quantos foram
export async function reenviar(uid, enviar, st) {
  let foram = 0;
  for (const p of lerPendentes(st).filter((x) => x.uid === uid)) {
    try { await enviar(p); foram++; tirar(p.id, st); } catch (e) { if (recusado(e)) tirar(p.id, st); else break; } // (sem rede: para aqui)
  }
  return foram;
}

// espera no máximo `ms` por uma resposta: servidor travado deixava o botão desligado para sempre
export function comLimite(promessa, ms = 10000) {
  let t; return Promise.race([promessa, new Promise((_, nao) => { t = setTimeout(() => nao(new Error('o servidor não respondeu')), ms); })]).finally(() => clearTimeout(t));
}
