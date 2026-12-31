// Endereço e chave pública usados só para as pessoas se verem no parque: é o projeto do Portal, com autorização do dono (30/12/2026).
// Passa só a conexão ao vivo; nenhuma tabela, conta, recorde ou ranking é lido ou gravado. A chave pública é a mesma que o jogo já traz; a secreta nunca entra aqui.
// O limite grátis é dividido com o Portal: por isso o freio em juntos-rede.js (LOTA, PARADO, intervalo). Para desligar tudo, deixar url e chave vazias.
const LOCAL = typeof location === 'undefined' || /^(localhost|127\.|\[::1\])/.test(location.hostname); // no computador de quem programa não conecta
export const PREVIA = typeof __MAPMOVE_PREVIA__ !== 'undefined' && __MAPMOVE_PREVIA__ === true;
export const LIGACAO = LOCAL ? { url: '', chave: '' } : { url: 'https://ssfsxdmzbubvygctdjgf.supabase.co', chave: 'sb_publishable_s2yoUApfYl_ZvSUkqYYrVw_uXwKsybM', canal: PREVIA ? 'previa' : 'parque' }; // quem testa a prévia não se mistura com quem joga
