// Céu do planetário: estrelas de verdade (ascensão reta em horas, declinação em graus, brilho) vistas da latitude de Campinas. Só conta, sem desenho.
export const LAT = -22.9;
const E = (t) => t.trim().split(/\s*;\s*/).map((l) => { const [n, a, d, m] = l.split(','); return { n, ra: +a, dec: +d, mag: +m }; });
export const ESTRELAS = E(`acrux,12.443,-63.10,0.8;mimosa,12.795,-59.69,1.25;gacrux,12.519,-57.11,1.6;delcru,12.252,-58.75,2.8;epscru,12.356,-60.40,3.6;rigilk,14.660,-60.83,-0.3;hadar,14.064,-60.37,0.6;
antares,16.490,-26.43,1.0;shaula,17.560,-37.10,1.6;sargas,17.622,-43.00,1.9;dschubba,16.006,-22.62,2.3;acrab,16.091,-19.81,2.6;pisco,15.981,-26.11,2.9;sigsco,16.353,-25.59,2.9;tausco,16.598,-28.22,2.8;epssco,16.836,-34.29,2.3;musco,16.864,-38.05,3.0;zetsco,16.910,-42.36,3.6;etasco,17.203,-43.24,3.3;iotsco,17.793,-40.13,3.0;kapsco,17.708,-39.03,2.4;
betelgeuse,5.919,7.41,0.5;rigel,5.242,-8.20,0.1;bellatrix,5.418,6.35,1.6;saiph,5.796,-9.67,2.1;alnitak,5.679,-1.94,1.8;alnilam,5.604,-1.20,1.7;mintaka,5.533,-0.30,2.2;hatysa,5.590,-5.91,2.8;meissa,5.585,9.93,3.4;
sirius,6.752,-16.72,-1.46;canopus,6.399,-52.70,-0.7;procyon,7.655,5.22,0.4;achernar,1.629,-57.24,0.5;fomalhaut,22.961,-29.62,1.2;spica,13.420,-11.16,1.0;regulus,10.139,11.97,1.4;aldebaran,4.599,16.51,0.9;arcturus,14.261,19.18,-0.05;altair,19.846,8.87,0.8;vega,18.616,38.78,0.0;pollux,7.755,28.03,1.1;castor,7.577,31.89,1.6;adhara,6.977,-28.97,1.5;wezen,7.140,-26.39,1.8;mirzam,6.378,-17.96,2.0;avior,8.375,-59.51,1.9;miaplacidus,9.220,-69.72,1.7;regor,8.159,-47.34,1.8;suhail,9.133,-43.43,2.2;atria,16.811,-69.03,1.9;peacock,20.427,-56.74,1.9;alnair,22.137,-46.96,1.7;kaus,18.403,-34.38,1.8;nunki,18.921,-26.30,2.1`);
export const FIGURAS = [
  { nome: 'Órion e as Três Marias', dica: 'As três do meio são as Três Marias', lst: 5.6, liga: ['betelgeuse,bellatrix', 'betelgeuse,alnitak', 'bellatrix,mintaka', 'alnitak,alnilam', 'alnilam,mintaka', 'alnitak,saiph', 'mintaka,rigel', 'saiph,rigel', 'betelgeuse,meissa', 'bellatrix,meissa'], centro: 'alnilam' },
  { nome: 'Cruzeiro do Sul', dica: 'O braço comprido aponta para o sul', lst: 12.7, liga: ['acrux,gacrux', 'mimosa,delcru', 'rigilk,hadar'], centro: 'mimosa' },
  { nome: 'Escorpião', dica: 'A estrela vermelha é Antares, o coração', lst: 14.1, liga: ['acrab,dschubba', 'dschubba,pisco', 'dschubba,sigsco', 'sigsco,antares', 'antares,tausco', 'tausco,epssco', 'epssco,musco', 'musco,zetsco', 'zetsco,etasco', 'etasco,sargas', 'sargas,iotsco', 'iotsco,kapsco', 'kapsco,shaula'], centro: 'epssco' }];
const G = Math.PI / 180, s = Math.sin(-LAT * G), c = Math.cos(-LAT * G);
export const POLO = [0, -s, -c]; // polo norte celeste, abaixo do horizonte norte; x leste, y alto, z sul
// direção com o relógio das estrelas em zero; o céu inteiro gira −lst em torno do polo
export function direcao(ra, dec) { const H = -ra * 15 * G, d = dec * G, a = Math.cos(d) * Math.cos(H), b = Math.cos(d) * Math.sin(H), k = Math.sin(d); return [-b, a * c - k * s, -a * s - k * c]; }
export function noHorario([x, y, z], lst) { const t = -lst * 15 * G, C = Math.cos(t), S = Math.sin(t), [u, v, w] = POLO, p = (u * x + v * y + w * z) * (1 - C); return [x * C + (v * z - w * y) * S + u * p, y * C + (w * x - u * z) * S + v * p, z * C + (u * y - v * x) * S + w * p]; }
// linha de cada hora no relógio de sol deitado: ângulo a partir do sul, positivo para oeste (manhã)
export const linhaDaHora = (h) => { const H = (12 - h) * 15 * G; return Math.atan2(s * Math.sin(H), Math.cos(H)); };
