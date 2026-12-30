// Endereço e chave pública usados só para as pessoas se verem no parque. Durante o teste é o projeto do Portal, com autorização do dono (30/12/2026):
// passa só a conexão ao vivo; nenhuma tabela, conta, recorde ou ranking é lido ou gravado. A chave pública é a mesma que o jogo já traz; a secreta nunca entra aqui.
// Só liga na prévia da Vercel: publicado, o parque continua sem isto até ter um projeto separado ou plano pago (o limite grátis é o mesmo do Portal).
export const PREVIA = typeof __MAPMOVE_PREVIA__ !== 'undefined' && __MAPMOVE_PREVIA__ === true;
const TESTE = { url: 'https://ssfsxdmzbubvygctdjgf.supabase.co', chave: 'sb_publishable_s2yoUApfYl_ZvSUkqYYrVw_uXwKsybM' };
export const LIGACAO = PREVIA ? TESTE : { url: '', chave: '' };
