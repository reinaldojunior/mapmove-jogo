// Chão do quarteirão do Lago dos Pedalinhos: as duas grades prontas de public/ecologico/pedalinhos.bin (feitas por scripts/ecologico/relevo-dos-pedalinhos.mjs a partir do satélite).
import { leitor } from './quarteirao-relevo.js';
export const FINA = { x0: 1160, z0: -450, p: 2.5, nx: 249, nz: 181 }; // 1160 a 1780, -450 a 0: tudo onde se anda e as duas avenidas
export const LARGA = { x0: 1150, z0: -700, p: 10, nx: 116, nz: 108 }; // 1150 a 2300, -700 a 370: bairros dos dois lados e a raia de remo
export const lerAlturasP = leitor(FINA, LARGA);
