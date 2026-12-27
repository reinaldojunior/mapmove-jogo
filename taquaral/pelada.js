// Pelada do campo de futebol: conta pura, sem Three.js (testada em test/camposTaquaral.test.js).
// u ao longo do campo, v na largura, metros a partir do centro. Time 0 ataca para +u, time 1 para −u. Quem passeia no parque pode chutar a bola.
const prende = (v, a, b) => Math.max(a, Math.min(b, v)), RAIO = 0.13;
// lugares de cada um no time que ataca para +u, em fração do meio campo (o goleiro é o primeiro)
const FORMA = [[-0.97, 0], [-0.55, -0.32], [-0.55, 0.34], [-0.12, -0.55], [-0.08, 0.5], [0.34, 0.04]];

export function criarPelada({ a = 34, b = 21, gol = 3, alto = 2.4, porTime = 6, semente = 11 } = {}) {
  let sem = semente; const R = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
  const gente = [0, 1].flatMap((t) => ({ 4: [0, 2, 3, 5], 5: [0, 1, 3, 4, 5] }[porTime] || [0, 1, 2, 3, 4, 5]).map((k) => FORMA[k]).map(([u, v], i) => { const s = t ? -1 : 1; return { t, i, bu: u * a * s, bv: v * b * s, u: u * a * s, v: v * b * s, ang: 0, vel: 0, chute: 0, pausa: 0 }; }));
  const bola = { u: 0, v: 0, y: RAIO, vu: 0, vv: 0, vy: 0, giro: 0 }, S = { gente, bola, placar: [0, 0], festa: 0, dono: null, ult: null, quem: 0, espera: 1 };
  const centro = (t) => { Object.assign(bola, { u: 0, v: 0, y: RAIO, vu: 0, vv: 0, vy: 0 }); S.dono = null; S.ult = null; S.espera = 1.2; S.saida = t; };
  const D = (p, u, v) => Math.hypot(p.u - u, p.v - v);
  const bate = (p, u, v, vel, sobe) => { const d = Math.hypot(u - bola.u, v - bola.v) || 1; bola.vu = (u - bola.u) / d * vel; bola.vv = (v - bola.v) / d * vel; bola.vy = sobe; S.dono = null; S.ult = p; S.quem = 0.45; if (p) { p.chute = 0.45; p.ang = Math.atan2(u - p.u, v - p.v); } };
  const corre = (p, u, v, max, dt) => { const d = D(p, u, v), q = d < 0.25 ? 0 : Math.min(max, d * 1.8); p.vel += (q - p.vel) * Math.min(1, dt * 5); if (d > 0.05) { p.u += (u - p.u) / d * p.vel * dt; p.v += (v - p.v) / d * p.vel * dt; } const alvo = p.vel > 0.4 ? Math.atan2(u - p.u, v - p.v) : Math.atan2(bola.u - p.u, bola.v - p.v), e = ((alvo - p.ang + Math.PI) % 6.28318 + 6.28318) % 6.28318 - Math.PI; p.ang += e * Math.min(1, dt * 9); };
  const passe = (p) => { const s = p.t ? -1 : 1; let m = null; for (const q of gente) if (q.t === p.t && q !== p && q.i) { const d = D(q, p.u, p.v); if (d < 5 || d > 30) continue; const livre = Math.min(9, ...gente.filter((o) => o.t !== p.t).map((o) => D(o, q.u, q.v))), n = (q.u - p.u) * s * 0.75 + livre * 1.6 - d * 0.12 + R() * 5; if (!m || n > m[0]) m = [n, q, d]; } if (!m) return false; const [, q, d] = m; bate(p, q.u + s * 1.6, q.v, 5.5 + d * 0.42, d > 17 ? 3.4 : 0.6); return true; };
  const perto1 = () => gente.filter((p) => p.i).reduce((m, p) => (D(p, bola.u, bola.v) < D(m, bola.u, bola.v) ? p : m));
  // o corredor encosta na bola: ela vai para onde ele corre
  S.toca = (u, v, du, dv, vel) => { if (S.festa > 0 || D(bola, u, v) > 0.85 || bola.y > 1.4 || vel < 0.4) return false; const d = Math.hypot(du, dv) || 1; bate(null, bola.u + du / d, bola.v + dv / d, 4 + vel * 2.1, vel > 4 ? 3 : 1); return true; };
  S.anda = (dt) => {
    let novo = null; S.quem = Math.max(0, S.quem - dt); S.espera = Math.max(0, S.espera - dt); for (const p of gente) p.chute = Math.max(0, p.chute - dt);
    if (S.festa > 0) { S.festa -= dt; for (const p of gente) p.t === S.fez && p.i ? corre(p, S.canto[0] + (p.i % 3) * 1.1 - 1, S.canto[1] + (p.i % 2) * 1.2, 5, dt) : corre(p, p.bu, p.bv, 2, dt); if (S.festa <= 0) centro(1 - S.fez); }
    else {
      const perto = [0, 1].map((t) => gente.filter((p) => p.t === t && p.i).reduce((m, p) => (!m || D(p, bola.u, bola.v) < D(m, bola.u, bola.v) ? p : m), null));
      for (const p of gente) { const s = p.t ? -1 : 1, tem = S.dono === p; if (S.busca === p && !S.dono) continue;
        if (!p.i) { const x = -s * (a - 0.9), sai = D(p, bola.u, bola.v) < 7 && !S.dono; if (tem) { p.vel *= 0.9; if ((p.pausa -= dt) <= 0 && !passe(p)) bate(p, p.u + s * 18, p.v + (R() - 0.5) * 20, 14, 5); } else corre(p, sai ? prende(bola.u, Math.min(x, x + s * 6), Math.max(x, x + s * 6)) : x, prende(bola.v * 0.42, -gol, gol), sai ? 5 : 3.4, dt); continue; }
        if (S.espera > 0 && !S.dono) { corre(p, p.t === S.saida && p.i === porTime - 1 ? -s * 0.6 : p.bu * 0.86 - s * 2, p.t === S.saida && p.i === porTime - 1 ? 0 : p.bv, 4.6, dt); continue; }
        if (tem) { // conduz para o gol, desvia de quem chega, passa ou chuta
          const alvo = [s * a, 0], d = D(p, ...alvo), marca = gente.filter((o) => o.t !== p.t && o.i).reduce((m, o) => (D(o, p.u, p.v) < D(m, p.u, p.v) ? o : m)), dm = D(marca, p.u, p.v); p.pausa -= dt;
          if (d < 17 && Math.abs(p.v) < 12 && p.pausa < 0.9) { bate(p, s * (a + 0.4), (R() - 0.5) * gol * 2.7, 12 + R() * 5, 1 + R() * 3.4); continue; }
          if (p.pausa <= 0 && (dm < 3.2 || R() < dt * 0.9) && passe(p)) continue;
          const foge = dm < 4 ? (p.v >= marca.v ? 1 : -1) * 4 : 0; corre(p, prende(p.u + s * 6, -a + 1, a - 1), prende(p.v + foge + (0 - p.v) * 0.12, -b + 1, b - 1), dm < 4 ? 4.9 : 4.2, dt); continue; }
        if (S.dono && S.dono.t !== p.t && perto[p.t] === p || !S.dono && perto[p.t] === p) { const k = S.dono ? 0 : Math.min(0.9, D(p, bola.u, bola.v) / 9); corre(p, bola.u + bola.vu * k, bola.v + bola.vv * k, 5.6, dt); continue; }
        corre(p, prende(p.bu + bola.u * 0.55, -a + 2, a - 2), prende(p.bv + bola.v * 0.28, -b + 1, b - 1), 3.6, dt); }
      for (let i = 0; i < gente.length; i++) for (let j = i + 1; j < gente.length; j++) { const p = gente[i], q = gente[j], d = D(p, q.u, q.v); if (d < 0.75 && d > 1e-3) { const k = (0.75 - d) / 2 / d; p.u += (p.u - q.u) * k; p.v += (p.v - q.v) * k; q.u -= (p.u - q.u) * k; q.v -= (p.v - q.v) * k; } }
    }
    const p = S.dono; if (p) { // bola no pé: dois toques por passada
      const f = 0.55 + 0.22 * Math.abs(Math.sin((S.passada = (S.passada || 0) + dt * 5))), x = p.u + Math.sin(p.ang) * f, y = p.v + Math.cos(p.ang) * f, k = Math.min(1, dt * 14); bola.giro = p.vel; bola.vu = (x - bola.u) / Math.max(dt, 1e-3) * 0.2; bola.vv = (y - bola.v) / Math.max(dt, 1e-3) * 0.2; bola.u += (x - bola.u) * k; bola.v += (y - bola.v) * k; bola.y = RAIO;
      if (S.quem <= 0) for (const o of gente) if (o.t !== p.t && D(o, bola.u, bola.v) < 0.95 && R() < dt * 2.2) { S.dono = o; o.pausa = 0.9 + R(); S.quem = 0.5; break; }
    } else {
      bola.vy -= 9.8 * dt; bola.u += bola.vu * dt; bola.v += bola.vv * dt; bola.y += bola.vy * dt; bola.giro = Math.hypot(bola.vu, bola.vv); if (bola.y < RAIO) { bola.y = RAIO; bola.vy = bola.vy < -1 ? -bola.vy * 0.52 : 0; } const at = Math.exp(-dt * (bola.y <= RAIO + 0.01 ? 0.62 : 0.12)); bola.vu *= at; bola.vv *= at;
      const lado = Math.sign(bola.u), noGol = Math.abs(bola.v) < gol && bola.y < alto;
      if (S.festa > 0) { if (Math.abs(bola.u) > a + 1.5) { bola.u = lado * (a + 1.5); bola.vu = 0; bola.vv *= 0.4; } }
      else if (Math.abs(bola.u) > a + RAIO && noGol) { const f = lado > 0 ? 0 : 1; S.placar[f]++; S.fez = f; S.festa = 4.2; S.canto = [lado * (a - 7), (R() < 0.5 ? -1 : 1) * (b - 7)]; novo = 'gol'; }
      else if (Math.abs(bola.u) > a + 0.5 || Math.abs(bola.v) > b + 0.5) { // saiu: repõe quem está mais perto, do time que não tocou por último
        const t = S.ult ? 1 - S.ult.t : R() < 0.5 ? 0 : 1, fundo = Math.abs(bola.u) > a + 0.5, q = fundo && (lado > 0) === (t === 1) ? gente.find((o) => o.t === t && !o.i) : gente.filter((o) => o.t === t && o.i).reduce((m, o) => (!m || D(o, bola.u, bola.v) < D(m, bola.u, bola.v) ? o : m), null);
        bola.u = prende(bola.u, -a + 0.2, a - 0.2); bola.v = prende(bola.v, -b + 0.2, b - 0.2); bola.vu = bola.vv = bola.vy = 0; bola.y = RAIO; S.busca = q; S.quem = 0; novo = 'fora'; }
      if (S.festa <= 0 && S.espera <= 0 && S.quem < 0.3 && bola.y < 1.9) for (const q of gente) { if (q === S.ult && S.quem > 0) continue; if (S.busca && q !== S.busca && D(q, bola.u, bola.v) < 3) continue; const v = Math.hypot(bola.vu, bola.vv), al = q.i ? 0.85 : 1.35; if (D(q, bola.u, bola.v) > al || q.i && bola.y > 1) continue; if (R() > (q.i ? v > 11 ? 0.1 : 0.7 : v > 14 ? 0.24 : 0.75)) continue; S.dono = q; S.ult = q; S.busca = null; q.pausa = q.i ? 0.5 + R() * 1.6 : 1.1; S.quem = 0.35; break; }
      if (S.busca && S.festa <= 0 && S.espera <= 0) corre(S.busca, bola.u, bola.v, 6, dt); if (bola.giro < 0.3 && S.festa <= 0 && S.espera <= 0) { if ((S.parada = (S.parada || 0) + dt) > 5) { S.parada = 0; S.quem = 0; S.busca = null; S.dono = S.ult = perto1(); S.dono.pausa = 1; bola.u = S.dono.u; bola.v = S.dono.v; } } else S.parada = 0;
    }
    return novo;
  };
  centro(0); return S;
}
