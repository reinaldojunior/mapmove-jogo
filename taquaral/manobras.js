// Manobras que as duas pistas de skate usam (Taquaral, em Campinas, e Parque Ecológico, em Indaiatuba): só contas, sem tela.
//  • powerslide e manobras paradas (Primo, Casper, Pogo);  • metas escondidas;
//  • jeitos de pular: Boneless, No Comply e Nollie;  • parede: Wallride e Wallplant;  • vãos: pular de uma rampa para outra, com nome e pontos.
// As paredes não são uma lista à parte: saem do relevo de cada pista. Só se anda onde existe um degrau de verdade com altura para isso.
// S = estado do skatista; pista = { relevo, dentro, barra } (barra = guarda-corpo entre dois pontos numa altura); vaos = ver `VAOS` em cada pista.
export const SAIDAS = { boneless: { nome: 'Boneless', pts: 250, sobe: 1.16 }, nocomply: { nome: 'No Comply', pts: 150, sobe: 1 }, nollie: { nome: 'Nollie', pts: 100, sobe: 1 } };
export const PAREDE = { wallride: { nome: 'Wallride', pts: 200 }, wallplant: { nome: 'Wallplant', pts: 300 } };
export const PARADAS_NO_CHAO = [{ nome: 'Primo', pts: 150 }, { nome: 'Casper', pts: 250 }, { nome: 'Pogo', pts: 200 }], TRIO = PARADAS_NO_CHAO.map((q) => q.nome), VALE_ESCONDIDA = 1000;
const GAR = 10.5, lim = (x, a, b) => Math.max(a, Math.min(b, x)), LADOS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const ALTO_MIN = 0.5; // quanto a parede ainda precisa passar da prancha, em metros

export function criarManobras({ S, soma, diz, noAr, pulo, equilibra, cai, sorte, pista: { relevo, dentro, barra = () => false }, vaos = [], escondidas = [] }) {
  let y0 = 0, cimas = [], baixo = -9, toque = false; S.vaos = {};
  // alavanca: conta os toques para cima e para baixo; um toque vale se veio com o pulo já apertado (ou um instante antes)
  function alavanca(c) { const y = c.y > 0.6 ? 1 : c.y < -0.6 ? -1 : 0; toque = y === 1 && y0 !== 1; if (y !== y0) { if (y === 1) cimas = [...cimas.slice(-1), S.t]; if (y === -1) baixo = S.t; } y0 = y; }
  const querNollie = () => y0 === -1 && S.t - baixo < S.carga + 0.02; // puxar para baixo com o pulo apertado prepara o nollie: não freia
  // soltou o pulo: que jeito foi? devolve quanto a mais ele sobe
  function sai(naCurva) {
    const de = S.t - S.carga - 0.3, n = cimas.filter((t) => t >= de).length, q = n > 1 ? SAIDAS.boneless : naCurva ? null : n && y0 === 1 ? SAIDAS.nocomply : querNollie() ? SAIDAS.nollie : null;
    cimas = []; S.saida = q && { nome: q.nome, t: 0, y: S.y }; if (!q) return 1; soma(q.nome, q.pts); return q.sobe;
  }
  const nomeFlip = (m) => (S.saida?.nome === 'Nollie' ? 'Nollie ' : '') + m.nome;

  // ─── parede ───
  // procura, para o lado (du, dv), um degrau que passe da prancha: devolve a que distância ele está e até onde sobe
  function paredeEm(u, v, y, du, dv, longe) {
    if (relevo(u + du * longe, v + dv * longe)[0] < y + ALTO_MIN) return null; let a = 0, b = longe; while (b - a > 0.004) { const m = (a + b) / 2; if (relevo(u + du * m, v + dv * m)[0] < y + ALTO_MIN * 0.5) a = m; else b = m; }
    const antes = relevo(u + du * (a - 0.05), v + dv * (a - 0.05)), depois = relevo(u + du * (b + 0.04), v + dv * (b + 0.04)); return antes[3] === 'q' || antes[0] > y + 0.06 || depois[0] < y + ALTO_MIN ? null : { d: a, topo: depois[0] };
  }
  function bateParede() {
    if (S.vert || S.daParede > 0 || S.y - relevo(S.u, S.v)[0] < 0.08 || (S.flip && S.flip.k < 0.6)) return false; const v = Math.hypot(S.vu, S.vv); if (v < 1.5) return false;
    for (const [du, dv] of LADOS) {
      const contra = S.vu * du + S.vv * dv; if (contra < 0.5) continue; const p = paredeEm(S.u, S.v, S.y, du, dv, 0.45); if (!p) continue;
      const ao = S.vu * -dv + S.vv * du, sen = Math.sign(ao) || 1, planta = contra / v > 0.8 || !paredeEm(S.u - dv * sen * 1.1, S.v + du * sen * 1.1, S.y, du, dv, 0.5), m = planta ? PAREDE.wallplant : PAREDE.wallride; /* de frente, ou parede curta: bate o pé e volta */ soma(m.nome, m.pts);
      Object.assign(S, { u: S.u + du * (p.d - 0.02), v: S.v + dv * (p.d - 0.02), modo: 'parede', parede: { nome: m.nome, planta, nu: -du, nv: -dv, tu: -dv * sen, tv: du * sen, topo: p.topo, t: 0, contra }, s: planta ? Math.abs(ao) * 0.3 : Math.max(3.6, v * 0.95), vy: planta ? 0 : lim(S.vy, 0.6, 2.4), flip: null, grab: null, saida: null, transf: null, giro: 0, inverte: 0, carga: 0 });
      S.metas.parede = true; S.a = planta ? Math.atan2(du, -dv) : Math.atan2(S.parede.tu, -S.parede.tv); return true;
    }
    return false;
  }
  function larga(vy, fora) { const p = S.parede; S.parede = null; S.daParede = 0.45; S.vert = null; noAr(vy, p.nu * fora + p.tu * S.s, p.nv * fora + p.tv * S.s); S.a = Math.atan2(S.vu, -S.vv); S.u += p.nu * 0.05; S.v += p.nv * 0.05; }
  function anda(dt, c, sol) {
    const p = S.parede; p.t += dt; S.folga = 0.4; S.agacha += ((p.planta ? 1 : 0.6) - S.agacha) * Math.min(1, dt * 10); if (c.ollie) S.carga += dt;
    if (p.planta) { if (p.t > 0.24) { S.estalo = 1; larga(4.3, lim(p.contra * 0.75, 2, 4.5)); } return; }
    S.bases += 170 * dt; if (sol.ollie) { larga(pulo(0.85), 2.4); return; }
    S.vy -= 4.4 * dt; let y = S.y + S.vy * dt; if (y > p.topo - 0.35) { y = Math.max(S.y - dt, p.topo - 0.35); S.vy = Math.min(0, S.vy); } const nu = S.u + p.tu * S.s * dt, nv = S.v + p.tv * S.s * dt, chao = relevo(nu, nv)[0];
    if (!dentro(nu, nv) || chao > y + 0.05 || barra(S.u, S.v, nu, nv, y)) { S.s *= 0.35; larga(0.6, 1.6); return; } // a parede acabou noutra peça: solta para fora
    S.u = nu; S.v = nv; S.y = y; if (y < chao + 0.14 || p.t > 1.5 || !paredeEm(nu, nv, Math.min(y, p.topo - ALTO_MIN), -p.nu, -p.nv, 0.12)) larga(Math.max(0.7, S.vy), 1.1);
  }

  // ─── voo de uma rampa para a outra ───
  // na curva sobe-se reto; um toque para cima enquanto ainda sobe leva para a frente, por cima do deck, se houver onde cair e altura para isso
  function voo() {
    const { nu, nv } = S.vert, du = -nu, dv = -nv, ao = [S.vu, S.vv]; let quase = false;
    const cabe = (D) => {
      let P = [S.u + du * D, S.v + dv * D], r = relevo(...P), t = 0, vel = 0; for (let i = 0; i < 3; i++) { const q = S.vy * S.vy + 2 * GAR * (S.y - r[0]); if (q < 0) return null; t = (S.vy + Math.sqrt(q)) / GAR; vel = D / t; P = [S.u + du * D + ao[0] * t, S.v + dv * D + ao[1] * t]; if (!dentro(...P)) return null; r = relevo(...P); }
      const g = r[1] * du + r[2] * dv; if (r[3] === 'q' ? g > -0.25 || g < -1.5 : Math.abs(g) > 0.1 || r[3] === 'd' || [0.5, 1, 1.6].some((k) => { const q = [P[0] + du * k, P[1] + dv * k]; return !dentro(...q) || Math.abs(relevo(...q)[0] - r[0]) > 0.1; })) return null;
      if (vel > 6.6) { quase = true; return null; } let a = [S.u, S.v, S.y]; for (let k = 1 / 60; k < t - 1 / 30; k += 1 / 60) { const b = [S.u + (du * vel + ao[0]) * k, S.v + (dv * vel + ao[1]) * k, S.y + S.vy * k - GAR * k * k / 2]; if (relevo(b[0], b[1])[0] > b[2] - 0.02 || barra(a[0], a[1], b[0], b[1], b[2])) { quase = true; return null; } a = b; }
      return { vel, t, r };
    };
    let melhor = null; for (let D = 0.9; D < 8.5 && !(melhor?.r[3] === 'q'); D += 0.12) { const q = cabe(D); if (q && (q.r[3] === 'q' || !melhor)) melhor = q; } if (!melhor) { if (quase) diz('Mais alto!'); return; }
    const { vel, t, r } = melhor; S.transf = { t: 0, T: t, de: [nu, 0.72, nv], para: [-lim(r[1], -0.7, 0.7), 1, -lim(r[2], -0.7, 0.7)] }; S.a = Math.atan2(du, -dv); S.giro = 0; S.vu = ao[0] + du * vel; S.vv = ao[1] + dv * vel; S.vert = null;
  }
  // conta do ar, chamada antes de mover: a saída, a parede e o voo
  function noVoo(dt, buf) {
    S.daParede = Math.max(0, (S.daParede || 0) - dt); if (S.saida) S.saida.t += dt; if (S.transf) S.transf.t += dt; if (S.vert && toque && S.vy > 0.4) { toque = false; voo(); } return buf > 0 && bateParede();
  }
  // caiu em pé: o voo passou por algum vão com nome?
  const em = (p, [a, b, c, d]) => p[0] >= a && p[0] <= b && p[1] >= c && p[1] <= d;
  function pousou(jaFoi) {
    const de = S.de, para = [S.u, S.v], foi = S.transf; S.ult = { de, para, n: (S.ult?.n || 0) + 1 }; S.saida = S.transf = null; S.daParede = 0; if (!de) return; const q = vaos.find((k) => (em(de, k.de) && em(para, k.para)) || (k.volta && em(de, k.para) && em(para, k.de)));
    if (q) { soma(q.nome, q.pts); S.vaos[q.nome] = true; diz(q.nome + '!'); if (Object.keys(S.vaos).length >= 3) S.metas.vaos = true; } else if (foi && !jaFoi) soma('Transfer', 400);
  }

  // ─── no chão: freada de lado (powerslide) e manobras paradas ───
  // Desliza + lado, andando no plano: a prancha atravessa e raspa até parar ou até soltar. Quase parado, Segura monta na primeira manobra parada.
  let quer = 0;
  function noChao(dt, c, ap, gu, gv) {
    const plano = Math.hypot(gu, gv) < 0.12; if (S.deSolo && (S.deSolo.t += dt) > 0.3) S.deSolo = null;
    if (S.slide) { const q = S.slide; q.t += dt; if (q.t > 0.2 && !q.valeu) { q.valeu = true; soma('Powerslide', 150, !S.feitos.Powerslide); } if (q.valeu && S.s > 0.6) { S.bases += 130 * dt; S.folga = 0.8; } if (!c.grind || c.ollie || !plano) S.slide = null; }
    else { quer = c.grind && Math.abs(c.x) > 0.6 && !c.ollie && plano && !S.manual && S.s > 3 && !(S.reverte > 0) ? quer + dt : 0; if (quer > 0.06) { quer = 0; S.slide = { sen: Math.sign(c.x), t: 0, valeu: false }; } }
    if (ap.grab && S.s < 1.5 && plano && !S.manual && !S.deSolo) { Object.assign(S, { modo: 'solo', s: 0, slide: null, carga: 0, rema: 0, vira: 0, eq: (sorte() < 0.5 ? -1 : 1) * 0.1, eqv: 0, solo: { i: -1, T: 0 } }); proxima(); return true; } return false;
  }
  function proxima() { const q = S.solo, i = (q.i + 1) % 3, m = PARADAS_NO_CHAO[i]; soma(m.nome, m.pts, !S.feitos[m.nome]); Object.assign(q, { de: q.i, para: i, i, t: 0, nome: m.nome }); }
  const desce = () => { S.deSolo = { de: S.solo.i, para: -1, t: 0 }; S.solo = null; S.folga = 0.9; };
  function parado(dt, c, ap, sol) { // Flip passa para a próxima, Segura volta para a prancha, Pular sai pulando
    const q = S.solo; q.t += dt; q.T += dt; S.bases += 120 * dt; S.folga = 0.5; S.agacha += ((c.ollie ? 1 : 0.3) - S.agacha) * Math.min(1, dt * 9); if (c.ollie) S.carga += dt; if (!equilibra(dt, c.x, q.T * 0.6)) { cai(); return; }
    if (sol.ollie) { desce(); S.s = 1.6; S.vert = null; noAr(pulo(0.8), Math.sin(S.a) * 1.6, -Math.cos(S.a) * 1.6); } else if (ap.grab && q.t > 0.3) { desce(); S.modo = 'chao'; S.s = 0.5; S.carga = 0; } else if (ap.flip && q.t > 0.3) proxima();
  }

  // ─── metas escondidas: cada pista tem as suas; cada uma olha o estado e diz se aconteceu. `m` é a memória dela nesta volta ───
  const mem = {}; S.achou = {}; let quedas = 0;
  function vigia() { const caiu = (S.caiu || 0) !== quedas; quedas = S.caiu || 0; for (const e of escondidas) if (!S.achou[e.k] && e.quando(S, mem[e.k] ??= new Set(), caiu)) { S.achou[e.k] = S.metas['x_' + e.k] = true; S.pontos += VALE_ESCONDIDA; diz('Achou: ' + e.nome + '!'); } }
  const limpa = () => { S.saida = S.parede = S.transf = S.slide = S.solo = S.deSolo = null; S.daParede = 0; cimas = []; quer = 0; };
  return { alavanca, querNollie, sai, nomeFlip, noVoo, anda, pousou, limpa, noChao, parado, vigia };
}
