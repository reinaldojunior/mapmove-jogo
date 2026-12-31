// Detalhes das fachadas da avenida (x de 262 a 508): geometria inteira, custo dentro do teto, nada na altura da cabeça sobre a calçada e nenhum texto.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { comercioLeste } from '../ecologico/comercio-leste.js';
import { texturasLeste } from '../ecologico/fachadasLeste.js';
import { curvaAv } from '../ecologico/entorno.js';

const L = [], VID = [], CORES = Object.fromEntries(['grama', 'asfalto', 'concreto', 'bloquete', 'terra'].map((k, i) => [k, 0x100000 + i]));
comercioLeste(L, VID, { CORES, marca: (g, c) => { g.userData.m = c; return g; }, curvaAv });
const M = texturasLeste(() => 0, VID), tri = (g) => (g.index ? g.index.count : g.attributes.position.count) / 3;

test('fachadas leste: toda a geometria é finita', () => {
  for (const g of [...L, ...M.map((m) => m.geometry)]) for (const k of ['position', 'normal', 'color']) if (g.attributes[k]) assert.ok(!g.attributes[k].array.some((v) => !Number.isFinite(v)), `${k} com número inválido`);
  assert.ok(VID.every((v) => v.flat().every((x) => typeof x !== 'number' || Number.isFinite(x))));
});

test('fachadas leste: até 25 mil triângulos a mais que os 67.740 de antes, e quatro malhas novas', () => {
  const total = [...L, ...M.map((m) => m.geometry)].reduce((s, g) => s + tri(g), 0);
  assert.ok(total - 67740 <= 25000, `${total - 67740} triângulos a mais`); assert.equal(M.length, 4); assert.ok(M.every((m) => tri(m.geometry) > 0));
});

test('fachadas leste: nada entre 1 e 2,1 m de altura nos 3 m de calçada junto da guia', () => {
  for (const g of [...L, ...M.filter((m) => /miúdas/.test(m.name)).map((m) => m.geometry)]) { if (g.userData.piso) continue; const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const [x, h, z] = [p.getX(i), p.getY(i) - 2.5, p.getZ(i)], d = z - curvaAv(x) - 16.2; if (x < 262 || x > 484 || (x > 456 && x < 459)) continue; // em 457 fica o fim do muro que já existia
    assert.ok(d <= 0 || d >= 3 || h <= 1 || h >= 2.1, `peça a ${h.toFixed(2)} m do chão em ${x.toFixed(1)}, ${z.toFixed(1)}`); } }
});

test('fachadas leste: placas lisas, sem desenhar texto nem carregar imagem', () => {
  assert.doesNotMatch(readFileSync(new URL('../ecologico/fachadasLeste.js', import.meta.url), 'utf8'), /fillText|strokeText|TextureLoader|https?:|\.(png|jpe?g|webp)/);
});
