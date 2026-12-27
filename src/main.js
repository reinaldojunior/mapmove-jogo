import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import './style.css';
import { PistaReal, JANELA_SEPARADAS, PistaReta, frente, direita, difAngulo, avancoMax, anguloDe } from './pista.js';
import * as R from './regras.js';
import { criarControles } from './controles.js';
import { encontrarTravessas, travessasGenericas, buscarVias } from './travessas.js';
import { criarSom } from './som.js';
import * as P from './perfil.js';
import * as TR from './treinos.js';
import * as MS from './missoes.js';
import * as EX from './eixos.js';
import * as L from './loja.js';
import * as Conta from './conta.js';
import { rigarQuadrupede, animarQuadrupede } from './quadrupede.js';
import { preencherBordas } from './textura.js';
import { criarVitrine } from './vitrine.js';
import { ligarVoltar } from './voltar.js';
import { criarBandana } from './bandana.js';
import { itensDoCorpo, ehTenis, carregarItemPadrao, prenderItem, calcar, OUTRA_COR, pintarItem } from './itensPadrao.js';
import { criarCeu } from './ceu.js';
import * as TX from '../teste-grafico/texturas.js';
import * as CF from './chaoFoto.js';
import * as TN from './torcida.js';
import { criarCidade, baixarCidade, cidadePronta, modoCidade, usaCidadeNova } from './cidade/index.js';
import { montarFachadas, mapaCalcado, materialDasFachadas } from './cidade/fachadas.js';
import { repetirPecas, juntarPecas, soltarPecas, congelar } from './cidade/leve.js';
import * as CL from './clima.js';
import { CEUS } from './ceus.js';
import { refinarDistancias, repetirVolta, chegadaNaLargada } from './refino.js';
import { modoPercurso, aplicarPercursoAjustado, usaAjustado, usaRuasOSM, sufixo, JANELA as JANELA_AJUSTADO, modoRuas, aplicarRuasOSM } from './percursoAjustado.js';
import { montarRuas, pinturaRuas, conesDosRetornos, eixoDaPista } from './ruasOSM.js';
import * as PL from './pelotao.js';
import * as LG from './ligas.js';
import * as MA from './maestria.js';
import * as RC from './recordes.js';
import * as DS from './desafios.js';
import * as MD from './medalhas.js';
import * as PR from './prestigio.js';
import * as TMP from './temporadas.js';
import * as DD from './desafioDia.js';
import * as PD from './pendentes.js';
import { gerarCartao } from './cartao.js';
import { dataDoSlug, nomeCurto, kmCartao, paceCartao, MODELOS, modeloValido } from './cartaoLayout.js';
import { fotografarAtleta, fotografarComemoracao } from './fotoAtleta.js';
import * as FT from './fantasma.js';
import { manchasDeGrama, criarTufos, balancoDeArvore } from './grama.js';
import { clone as clonarComOssos } from 'three/addons/utils/SkeletonUtils.js';
import * as FZ from './fazenda.js';
import * as FM from './fazendaModelos.js';
import { criarPoeira, MAX_POR_NIVEL } from './poeira.js';
import * as IM from './impacto.js';
import * as AM from './americana.js';
import * as AMM from './americanaModelos.js';
import * as CP from './campinas.js';
import * as CPM from './campinasModelos.js';
import * as RG from './runforgirls.js';
import * as RFC from './rfg/comida.js';
import * as RFE from './rfg/esporte.js';
import * as RFD from './rfg/cidade.js';
import * as BN from './bonecos.js';
import { pistasDuplas, duplaEm, viadutosDoPercurso, elevadosSobreRuas } from './osm.js';
import { criarBaterista } from './baterista.js';
import { criarTeloes } from './telao.js';
import { criarHelicoptero } from './helicoptero.js';
import { criarAviaozinho } from './aviaozinho.js';
import { criarSegredosRibeirao } from './segredosRibeirao.js';
import { criarPiracicaba } from './piracicaba.js';
import { criarArcoIris, fasesDoArco } from './arcoIris.js';
import { criarBandeiras } from './bandeiras.js';
import { criarPodio, noPodio, PODIO } from './podio.js';
import { criarKarts, KART } from './karts.js';
import { definirGfx2, gfx2, gfx2Pedido, instalarNevoaAerea, ambienteDoCeu, texFoto, texAsfaltoPista } from './gfx2.js'; // prova de conceito gráfica (?gfx=2)
import { posicaoSafetyCar, modeloSafetyCar, piscarSafetyCar } from './safetyCar.js';
import * as IE from './interlagosEstruturas.js';
import * as IA from './interlagosArvores.js';
import { criarHorizonte } from './horizonte.js';
import { montarInterlagos } from './interlagosEstruturasModelos.js';
import * as OBJ from './objetos.js';
import * as PT from './pontes.js';
import { construirViadutos as montarViadutos, ajustarCameraViaduto, definirTabuleirosDeFora } from './viaduto.js';
import { prepararRibeirao, POR_CIMA } from './ribeirao.js';
import TABULEIROS_SP from './meiaSPTabuleiros.json';
import RUAS_SP from './meiaSPRuas.json';
import MAOS_SP from './meiaSPMaos.json';
import { fatiar } from './fatiar.js';
import { malhaDeJuncao } from './juncao.js';
import { criarMotoBatedora } from './motoBatedora.js';
import { criarSombraLonga, receberSombraLonga, forcaDaSombraLonga } from './sombraLonga.js';
import { criarMeiaSP, carregarMeiaSP, meiaSPPronta, placasDaMeiaSP, tintaGasta } from './meiaSP.js';
import { POSTOS, coresDaProva, lugaresDosPostos, noPosto, naFrenteDoPosto, predioNoPosto, entradaDoPosto, baseDoPosto } from './postos.js';
import { rigarVaqueiro, animarVaqueiro } from '../rustica-nova/vaqueiro.js';
import { criarMundo, prepararDadosMundo, dadosProntos } from './mundoReal.js';
import { criarConstrucoesUrbanas, carregarUrbano, urbanoPronto } from './construcoesUrbanas.js';
import { criarAutodromo, lagoNoRelevo } from './autodromoVivo.js';
import { posicaoEstendida, amostrasDoPercurso, planoFita, limitarLateral, faixasAvenida, faixasComuns, amostrasAvenida, buracosDaRua } from './faixas.js';
import { prepararInstalarApp } from './instalarApp.js';
import { prepararOSM, zonasDoPercurso, zonaEm, areaEm, pontoNoPoligono, placasDoPercurso, abreviarRua } from './osm.js';

const SUPABASE_URL = 'https://ssfsxdmzbubvygctdjgf.supabase.co';
const SUPABASE_KEY = 'sb_publishable_s2yoUApfYl_ZvSUkqYYrVw_uXwKsybM';
// provas do jogo: percurso vem do Portal (Supabase) e o entorno de public/osm/<slug>.json.
// O nome mostrado é genérico (sem o nome oficial do evento, para não usar a marca dos organizadores).
// dificuldade: selo na escolha da prova (só informação; não muda nada na corrida)
const DIFICULDADES = { facil: { nome: 'Fácil', n: 1 }, media: { nome: 'Média', n: 2 }, dificil: { nome: 'Difícil', n: 3 } };
const PROVAS = [
  { slug: '1-meia-maratona-de-indaiatuba-2026-12-13', cidade: 'Indaiatuba', mundo: '/mundo/1-meia-maratona-de-indaiatuba-2026-12-13/', urbano: '/urbano/1-meia-maratona-de-indaiatuba-2026-12-13/percurso.json', elevados: true, nome: 'Meia de Indaiatuba', curto: 'Meia de Indaiatuba', dificuldade: 'media',
    curvaAutomaticaEm: ['10K', '21K'] }, // retornos em U de raio curto (10K km 3,2; 21K km 2,7, 3,2, 5,6, 8,0 e 8,5): a 3:00–5:00/km não dava para fazer no dedo; o 6K não tem
  { slug: 'corrida-upar-2026-11-28', cidade: 'Indaiatuba', mundo: '/mundo/corrida-upar-2026-11-28/', urbano: '/urbano/corrida-upar-2026-11-28/percurso.json', beiraDagua: true, curvasFechadas: true, nome: 'Corrida no Parque do Mirim', curto: 'Parque do Mirim', relevo: 0, // plano: com relevo a grama cobria os lagos
    dificuldade: 'facil', // plano, sem carros e sem retorno
    // prova dentro do parque (caminhos do parque, represa de captação): sem carros e sem pintura de rua
    // o 10K são duas voltas do circuito do 5K (o GPX de 10K do Portal veio errado: outro começo e o fim cortado)
    voltas: { '10K': ['5K', 2] },
    parque: true, ponte: [-23.03311, -47.18930], barragem: [-23.03088, -47.20423], mirante: [-23.03044, -47.20310],
    quiosques: [[-23.03287, -47.20011], [-23.03226, -47.19904], [-23.03337, -47.20155], [-23.03224, -47.19687], [-23.03212, -47.19804],
      [-23.03307, -47.19472], [-23.03263, -47.20355], [-23.03347, -47.20485]] },
  // relevo: 0 = desenho plano (Sorocaba tem morros e trechos de ida e volta lado a lado: com o relevo desenhado
  // a rua ficava em barrancos e com placas flutuando). A subida/descida continua valendo no jogo e no HUD.
  // dentro do autódromo de Piracicaba (Esporte Clube Piracicabano de Automobilismo): volta na pista grande, trecho no
  // kartódromo e outra volta na pista grande; as voltas passam pelo mesmo asfalto (relevo plano, como no parque)
  { slug: 'vikings-run-2027-2027-01-23', cidade: 'Piracicaba', relevo: 0, autodromo: true, vikings: true, nome: 'Vikings Run', curto: 'Vikings Run',
    local: '/locais/vikings-run-2027-2027-01-23.json', // a ordem de passagem do Portal em cima da pista de verdade (gerado por vikings.mjs)
    mundo: '/mundo/vikings-run-2027-2027-01-23/', curvasFechadas: true, encostasSuaves: true, passadasNivel: 6, calcadaCede: true, // kartódromo em ladeira; a beira de um grampo entrava na pista do outro
    maosSeparadas: true, mundoVivo: { em: ['5K'], calcada: 'placa' },
    dificuldade: 'dificil' }, // curvas fechadas e meias-voltas do autódromo e do kartódromo
  // na Fazenda Espírito Santo, perto da Rodovia João Ceccon: estradas de terra da fazenda e a Rota dos Cavaleiros (o antigo
  // leito do Ramal de Piracicaba da E. F. Sorocabana). Estrada de terra, capim e cerca de arame; sem prédio nem carro
  // relevo: 0 = desenho plano (o 10K sobe 168 m: com o relevo desenhado a estrada e as árvores ficavam no ar, acima do
  // chão de fundo, e aparecia céu no lugar do pasto). A subida continua valendo no ritmo e no aviso da tela.
  { slug: '10-corrida-rustica-de-indaiatuba-2027-01-10', cidade: 'Indaiatuba', relevo: 0, mundo: '/rustica-nova/', urbano: '/urbano/10-corrida-rustica-de-indaiatuba-2027-01-10/percurso.json', nome: 'Corrida Rústica de Indaiatuba', curto: 'Rústica de Indaiatuba',
    // largada e chegada pelo mesmo caminho ao lado da rodovia, mas o GPS desenhou a volta a 15–40 m da ida (duas
    // estradas com grama no meio): os últimos metros encostam no traçado da largada
    chegadaNaLargada: { '6K': 600, '10K': 520 },
    terra: true, fazenda: FZ.FAZENDA_RUSTICA, dificuldade: 'dificil' }, // terra e subidas: o 10K sobe 168 m
  // circuito de rua no centro de Americana (prefeitura, Smart Mall, Jardim Botânico): 5K, 10K e 21K; desenho plano
  // (com o relevo desenhado aparecia céu no lugar do chão no km 14 do 21K)
  { slug: 'circuito-de-corridas-pague-menos-2-etapa-americana-2027-2027-03-14', cidade: 'Americana', relevo: 0, nome: 'Corrida de Americana',
    mundo: '/mundo/circuito-de-corridas-pague-menos-2-etapa-americana-2027-2027-03-14/', urbano: '/urbano/circuito-de-corridas-pague-menos-2-etapa-americana-2027-2027-03-14/percurso.json',
    curto: 'Corrida de Americana', dificuldade: 'media', // o 21K sobe 119 m
    retornoGuiado: true, // retorno em U na mesma rua (10K km 2,2; 21K km 8,3): vira curva automática, como na fazenda
    americana: true }, // três surpresas: fábrica de tecidos, lago com patos e garças, maria-fumaça (src/americana.js)
  // volta na Lagoa do Taquaral (Parque Portugal), largada e chegada no mesmo ponto: 5K e 10K; desenho plano, como Americana
  { slug: 'circuito-de-corridas-pague-menos-3-etapa-campinas-2027-2027-04-18', cidade: 'Campinas', relevo: 0, nome: 'Corrida de Campinas',
    mundo: '/mundo/circuito-de-corridas-pague-menos-3-etapa-campinas-2027-2027-04-18/', urbano: '/urbano/circuito-de-corridas-pague-menos-3-etapa-campinas-2027-2027-04-18/percurso.json',
    curto: 'Corrida de Campinas', dificuldade: 'facil', // em volta da lagoa: o 10K sobe 84 m
    campinas: true }, // surpresas: caravela, bondinho, planetário, concha, chafariz e mais (src/campinas.js)
  // Av. Maurílio Biagi e Av. Dr. Francisco Junqueira, ida por uma pista e volta pela outra, com o córrego no canteiro: só 5K,
  // quase plano (9 m de subida); desenho plano, como Americana e Campinas
  { slug: 'circuito-de-corridas-pague-menos-4-etapa-ribeirao-preto-2027-2027-06-13', cidade: 'Ribeirão Preto', relevo: 0, nome: 'Corrida de Ribeirão Preto',
    mundo: '/mundo/circuito-de-corridas-pague-menos-4-etapa-ribeirao-preto-2027-2027-06-13/', urbano: '/urbano/circuito-de-corridas-pague-menos-4-etapa-ribeirao-preto-2027-2027-06-13/percurso.json',
    curto: 'Corrida de Ribeirão', dificuldade: 'facil', curvasFechadas: true, encostasSuaves: true, passadasNivel: 6, retornoGuiado: true, foraDoDesafio: true, chaoLimpo: true, buscaLarga: true, ribeirao: true, mundoVivo: { em: ['5K'], calcada: 'sextavada' }, // torcida, asfalto e calçada de foto (em teste, só no 5K)
    voltas: { '10K': ['5K', 2] }, malhaDe: { '10K': '5K' } }, // 10K = duas voltas do 5K (o Portal só tem o 5K; a chegada fica 12 m antes da largada, no mesmo rumo); as ruas são as mesmas
  // pista do Autódromo de Interlagos, no sentido da Fórmula 1, largada e chegada na reta dos boxes: 1, 2 e 3 voltas.
  // A prova não tem GPS no Portal: o percurso vem da pista do OpenStreetMap (gerado pelo volta-interlagos.py, na pasta de scripts de percurso)
  { slug: 'corrida-em-interlagos', cidade: 'São Paulo', relevo: 0, autodromo: true, interlagos: true, local: '/locais/corrida-em-interlagos.json',
    mundo: '/mundo/corrida-em-interlagos/', urbano: '/urbano/corrida-em-interlagos/percurso.json',
    nome: 'Corrida em Interlagos', curto: 'Interlagos', dificuldade: 'media' }, // sobe e desce: a volta tem 43 m de desnível
  // Corrida da Virada (nome do jogo, sem a marca da prova real): 15 km no centro de São Paulo, do percurso de 2025
  // (GPX de referência) ajustado às ruas do OpenStreetMap; prova do próprio jogo, como Interlagos (nada no Portal)
  { slug: 'corrida-da-virada-sp', cidade: 'São Paulo', relevo: 0, local: '/locais/corrida-da-virada-sp.json',
    mundo: '/mundo/corrida-da-virada-sp/', urbano: '/urbano/corrida-da-virada-sp/percurso.json', curvasFechadas: true, encostasSuaves: true, passadasNivel: 6,
    cidade3d: '/cidade/corrida-da-virada-sp/', cidadePadrao: 'nova', foraDoDesafio: true, cruzamentosLimpos: true, noite: true, nome: 'Corrida da Virada', curto: 'Virada SP', dificuldade: 'dificil' }, // a subida do km 12,4 ao 13,2 (+57 m)
  // Run for Girls (Piracicaba): largada no Parque Regional de Lazer do Bongue (Av. Jaime Pereira), 5K, 10K e 15K de rua pelo Bongue, Jupiá
  // e o Parque da Rua do Porto (lago). O pino da prova no Portal (-22,725 / -47,649) está a ~4 km da largada: vale o GPS, que cai no parque certo
  { slug: 'run-for-girls-2027-2027-03-07', cidade: 'Piracicaba', relevo: 0, nome: 'Run for Girls', curto: 'Run for Girls',
    local: '/locais/run-for-girls-2027-2027-03-07.json', mundo: '/mundo/run-for-girls-2027-2027-03-07/', urbano: '/urbano/run-for-girls-2027-2027-03-07/percurso.json', dificuldade: 'facil',
    curvasFechadas: true, encostasSuaves: true, passadasNivel: 6, buscaLarga: true, retornoGuiado: true, curvasSeguras: true, cruzamentosLimpos: true, maosSeparadas: true, rioEmDesnivel: true, runforgirls: true, mundoVivo: { em: ['5K'], calcada: 'placa' } }, // surpresas: pescadora, torcida mirim, vôlei, capivaras, skate, peixe no tambor, piracema, engenho, pamonha... (src/runforgirls.js)
  // Meia de São Paulo (15K e 21K, GPX do percurso de 2026): Ibirapuera, 23 de Maio, Centro, Minhocão e Pacaembu. Não está no Portal
  { slug: 'meia-de-sao-paulo', cidade: 'São Paulo', relevo: 0, nome: 'Meia de São Paulo', curto: 'Meia de SP', local: '/locais/meia-de-sao-paulo.json',
    mundo: '/mundo/meia-de-sao-paulo/', urbano: '/urbano/meia-de-sao-paulo/percurso.json', dificuldade: 'dificil', curvasFechadas: true, encostasSuaves: true, passadasNivel: 6, buscaLarga: true, retornoGuiado: true,
    foraDoDesafio: true, chaoLimpo: true, cruzamentosLimpos: true, viadutosPorCima: true, meiaSP: true, calcadaCede: true, corDaAgua: 0x33492f, mundoVivo: { em: ['15K', '21K'], calcada: 'placa' } },
  // Maratona de Piracicaba: 5K e 10K do Parque da Rua do Porto, atravessando o rio pela ponte Pedro Chiquito e voltando do Engenho Central pela Ponte Pênsil
  // (o pino do Portal está a 560 m da largada: vale o GPS). `longas`: 21K, 30K e 42K largam em outro lugar e correm em outra área da cidade: têm percurso,
  // relevo, mapa e ruas próprios, e o que está ali substitui o da ficha só nelas (ver fichaDa); a distância que vem escolhida continua sendo o 10K
  { slug: '2-maratona-de-piracicaba-2027-05-02', cidade: 'Piracicaba', relevo: 0, nome: 'Maratona de Piracicaba', curto: 'Maratona Pira',
    local: '/locais/2-maratona-de-piracicaba-2027-05-02.json', mundo: '/mundo/2-maratona-de-piracicaba-2027-05-02/', urbano: '/urbano/2-maratona-de-piracicaba-2027-05-02/percurso.json', dificuldade: 'facil',
    curvasFechadas: true, encostasSuaves: true, passadasNivel: 6, buscaLarga: true, retornoGuiado: true, curvasSeguras: true, cruzamentosLimpos: true, maosSeparadas: true, rioEmDesnivel: true, beiraDagua: true, leitoDoPercurso: true, vistaDoRio: true, corDaAgua: 0x5e5638, calcadaCede: true, piracicaba: true, foraDoDesafio: true, mundoVivo: { em: ['5K', '10K'], calcada: 'placa' },
    pontesDoRio: [{ nome: 'Ponte Pedro Chiquito', tipo: 'concreto', de: [-22.7257336, -47.6661383], ate: [-22.7247408, -47.665928] }, { nome: 'Ponte Pênsil', tipo: 'pensil', de: [-22.7181395, -47.6551208], ate: [-22.7184579, -47.6540612] }],
    longas: { em: ['21K', '30K', '42K'], osm: '2-maratona-de-piracicaba-2027-05-02-longas', local: '/locais/2-maratona-de-piracicaba-2027-05-02-longas.json', mundo: '/mundo/2-maratona-de-piracicaba-2027-05-02-longas/',
      urbano: '/urbano/2-maratona-de-piracicaba-2027-05-02-longas/percurso.json', viadutosPorCima: true, rioNoPercurso: true, mundoVivo: { em: ['21K', '30K', '42K'], calcada: 'placa' },
      pontesDoRio: [{ nome: 'Ponte Pedro Chiquito', tipo: 'concreto', de: [-22.72469, -47.66621], ate: [-22.72569, -47.66641] }, { nome: 'Ponte Pênsil', tipo: 'pensil', de: [-22.7181395, -47.6551208], ate: [-22.7184579, -47.6540612] },
        { nome: 'Ponte Zé do Prato', tipo: 'concreto', de: [-22.70497, -47.6475], ate: [-22.70622, -47.64716] }, { nome: 'Ponte Caio Tabajara', tipo: 'concreto', de: [-22.71476, -47.65034], ate: [-22.71396, -47.65217] }] } },
  { slug: '9-maratona-sorocaba-novembro-azul-2026-11-21', cidade: 'Sorocaba', relevo: 0, mundo: '/mundo/9-maratona-sorocaba-novembro-azul-2026-11-21/', curvasFechadas: true, encostasSuaves: true, beiraDagua: true, passadasNivel: 6, nome: 'Desafio 42K – Bora correr em Sorocaba', curto: 'Desafio 42K', dificuldade: 'media' } // morros e retornos
];
// a ficha da prova valendo para uma distância: `longas` troca percurso, mapa, relevo e ruas nas distâncias dela
const fichaDa = (rotulo) => { const p = PROVAS.find((q) => q.slug === PROVA_SLUG); return p?.longas?.em.includes(rotulo) ? { ...p, ...p.longas } : p; };
const osmDa = (rotulo) => fichaDa(rotulo)?.osm || PROVA_SLUG; // nome do arquivo do mapa (public/osm)
const PROVAS_DO_DESAFIO = PROVAS.filter((p) => !p.foraDoDesafio); // a Virada não tem 5K/10K/21K; fora do sorteio, o desafio das outras não muda
// percurso ajustado ao OSM (etapa 3): padrão em Sorocaba (PADRAO_AJUSTADO); ?percurso=ajustado / ?percurso=gps forçam (src/percursoAjustado.js)
const MODO_PERCURSO = modoPercurso();
// desenho das ruas a partir do mapa (etapa 4, modo de teste): ?ruas=osm liga, ?ruas=atual desliga; só com o percurso
// ajustado. Sem isso, o desenho é o de sempre.
const MODO_RUAS = modoRuas();
let PROVA_SLUG = (() => { try { const s = localStorage.getItem('mapmove-prova'); if (PROVAS.some((p) => p.slug === s)) return s; } catch { /* sem storage */ } return PROVAS[0].slug; })();
const NOME_NO_JOGO = Object.fromEntries(PROVAS.map((p) => [p.slug, p.nome]));

const $ = (s) => document.querySelector(s);
const palco = $('#palco');

// ─── RENDER ───────────────────────────────────────────────────────────────────

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.outputColorSpace = THREE.SRGBColorSpace;
// cores mais vivas (pedido de 20/12): o ACES de sempre e, depois dele, um pouco mais de saturação. Custa uma conta
// por pixel no mesmo passe (sem pós-processamento)
THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace(
  'vec3 CustomToneMapping( vec3 color ) { return color; }',
  'vec3 CustomToneMapping( vec3 color ) { vec3 c = ACESFilmicToneMapping( color ); float l = dot( c, vec3( 0.2126, 0.7152, 0.0722 ) ); return clamp( mix( vec3( l ), c, 1.25 ), 0.0, 1.0 ); }');
renderer.toneMapping = THREE.CustomToneMapping;
renderer.toneMappingExposure = 0.97;
if (gfx2Pedido()) instalarNevoaAerea(); // ?gfx=2: névoa com perspectiva aérea (só age onde a névoa vier com near < 0)
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
palco.prepend(renderer.domElement);

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xcfe9ff, 80, 230);
const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 700);
let mundo = null; // relevo real da prova (montarMundo)
let autodromo = null; // pista do mapa, discos do meio e barreiras de pneus da Vikings Run (src/autodromoVivo.js)
let torcidaNova = null; // torcida das provas com `mundoVivo` (src/torcida.js)
// reconstrução urbana (ruas, casas e malha da cidade ao lado da prova; só nas provas com `urbano`, hoje a Meia de
// Indaiatuba): ligada por padrão desde 15/12. ?urbano=0 no endereço desliga (o jogo de antes, para comparar)
const URBANO = (() => { try { return new URLSearchParams(location.search).get('urbano') !== '0'; } catch { return false; } })();
// créditos das fontes da reconstrução urbana (CC BY pede atribuição visível)
if (URBANO) document.querySelectorAll('.creditos').forEach((el) => el.insertAdjacentHTML('beforeend', ' · Imagens CBERS-4A/INPE · Construções: Google Open Buildings (CC BY 4.0)'));
let urbano = null;
// cidade nova (src/cidade): padrão só na Corrida da Virada (`cidadePadrao`); ?cidade=original volta ao cenário original, ?cidade=nova força
let meiaSP = null, plantandoSP = false; // árvores e marcos da Meia de São Paulo (src/meiaSP.js)
let ribeirao = null; // canal e viadutos de Ribeirão Preto (src/ribeirao.js)
let lugaresPosto = []; // postos de combustível da prova (src/postos.js): lugar reservado antes das casas
let cidadeNova = null;
// ?cidade=nova&largar=11.3 (km): atalho para olhar o cenário sem correr a prova toda. A corrida feita por ele não conta para nada:
// nem recorde, ranking, XP, desafio, fantasma ou gasto da mochila (ver iniciar, salvarPerfil e terminar)
const LARGAR_KM = modoCidade() === 'nova' ? Math.max(0, Number(new URLSearchParams(location.search).get('largar')) || 0) : 0;
let perfilAntesDoAtalho = null;
const inicioDaProva = () => (prova && cidadeNova && LARGAR_KM ? Math.min(LARGAR_KM * 1000, pista.total - 200) : 0);

// luz de ambiente gerada na hora (sem arquivo): dá brilho e reflexo aos materiais
const LUZ = { env: null, envMundo: null };
{
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = LUZ.env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.3;
  pmrem.dispose();
}
const hemi = new THREE.HemisphereLight(0xcfe8ff, 0x55703f, 0.95);
scene.add(hemi);
// sol de manhã, com sombra só perto do corredor (a caixa da sombra acompanha ele)
const sol = new THREE.DirectionalLight(0xffe9c4, 3.25); // sol um pouco mais quente
const SOL_OFFSET = new THREE.Vector3(-14, 26, 9), SOL_PADRAO = SOL_OFFSET.clone();
sol.castShadow = true;
sol.shadow.mapSize.set(1024, 1024);
Object.assign(sol.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 80 });
sol.shadow.bias = -0.0006;
sol.shadow.normalBias = 0.03;
scene.add(sol, sol.target);

// sombra de contato: mancha oval de borda suave sob quem pisa no chão (corredor, pelotão, cachorros, capivaras).
// Funciona em qualquer qualidade; com a sombra de verdade ligada fica mais clara (só "assenta" no chão)
const matSombraContato = new THREE.MeshBasicMaterial({
  color: 0x000000, transparent: true, opacity: 0.42, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
  alphaMap: (() => {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, '#fff'); r.addColorStop(0.5, '#d0d0d0'); r.addColorStop(0.8, '#555'); r.addColorStop(1, '#000');
    g.fillStyle = r; g.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  })()
});
const GEO_SOMBRA = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
function sombraContato(x, z) { // tamanho em x (lado) e z (frente/trás) no referencial de quem a usa
  const m = new THREE.Mesh(GEO_SOMBRA, matSombraContato);
  m.scale.set(x, 1, z); m.position.y = 0.03; m.renderOrder = 1; m.castShadow = false; m.receiveShadow = false;
  return m;
}

// qualidade gráfica: começa alta e desce sozinha se o celular não aguentar
const NIVEIS = [
  { nome: 'alta', pr: Math.min(window.devicePixelRatio, 1.75), sombra: true },
  { nome: 'média', pr: Math.min(window.devicePixelRatio, 1.25), sombra: true },
  { nome: 'baixa', pr: 1, sombra: false }
];
let nivel = 0;
try { nivel = Math.max(0, Math.min(2, Number(localStorage.getItem('mapmove-qualidade')) || 0)); } catch { /* sem storage */ }
function aplicarQualidade(n) {
  nivel = n;
  renderer.setPixelRatio(NIVEIS[n].pr);
  sol.castShadow = NIVEIS[n].sombra;
  try { localStorage.setItem('mapmove-qualidade', String(n)); } catch { /* sem storage */ }
  if (typeof poeira !== 'undefined' && poeira) poeira.nivel(n);
  if (typeof montarTufos === 'function' && typeof estado !== 'undefined') montarTufos();
  mundo?.definirNivel(n); urbano?.definirNivel(n); cidadeNova?.definirNivel(n); torcidaNova?.definirNivel(n); // relevo real: o chão e a mata seguem a qualidade (remontados aos poucos)
  if (typeof redimensionar === 'function') redimensionar();
}

function redimensionar() {
  const w = palco.clientWidth, h = palco.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', redimensionar);

// ─── TEXTURAS DESENHADAS EM CANVAS ────────────────────────────────────────────

function textura(w, h, desenhar, repeticao = [1, 1]) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  desenhar(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(...repeticao);
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return t;
}

function texTexto(txt, { w = 512, h = 128, fundo = '#1e88ff', cor = '#fff', tam = 72, borda } = {}) {
  return textura(w, h, (g) => {
    g.fillStyle = fundo; g.fillRect(0, 0, w, h);
    if (borda) { g.strokeStyle = borda; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10); }
    g.fillStyle = cor;
    g.font = `800 ${tam}px "Baloo 2", system-ui, sans-serif`;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(txt, w / 2, h / 2 + 4);
  });
}

scene.background = textura(16, 256, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, '#3d9bff'); gr.addColorStop(0.6, '#9fd6ff'); gr.addColorStop(1, '#e6f6ff');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
});

// céu de verdade: degradê, sol e nuvens de ruído andando (o degradê acima fica de reserva)
const ceu = criarCeu();
ceu.material.uniforms.uSol.value.copy(SOL_OFFSET).normalize(); // sol do céu no mesmo lugar da luz do jogo
scene.add(ceu);

// ─── CLIMA: céu, névoa, luz, asfalto molhado e chuva caindo ─────────────────────
const CEU_PADRAO = { zen: 0x1c6fe6, meio: 0x6fb6ff, hor: 0xc4e4ff }; // azul mais forte no alto
const CEU_FECHADO = { zen: 0x76828f, meio: 0xa3adb8, hor: 0xc3cad1 };
const chuva = (() => {
  const N = 1400, pos = new Float32Array(N * 6);
  for (let i = 0; i < N; i++) {
    const x = (Math.random() - 0.5) * 50, y = Math.random() * 26, z = (Math.random() - 0.5) * 50;
    pos.set([x, y, z, x + 0.05, y - 0.7, z + 0.05], i * 6);
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const l = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0xc8d4e0, transparent: true, opacity: 0.45, fog: false }));
  l.frustumCulled = false; l.visible = false;
  return l;
})();
scene.add(chuva);
const arcoIris = criarArcoIris(scene); // arco-íris quando a chuva para, perto do fim (src/arcoIris.js)
function aplicarClima(c) {
  corDeSaoPaulo(false); if (sombraSP) sombraSP.vestida = false; // o tom da Meia de São Paulo entra de novo por cima da cor deste clima
  const fechado = c ? Math.max(0, (c.nuvens - 0.5) / 0.5) : 0; // 0 = céu aberto, 1 = fechado
  const u = ceu.material.uniforms, mistura = (a, b) => new THREE.Color(a).lerp(new THREE.Color(b), fechado);
  u.uZenite.value.copy(mistura(CEU_PADRAO.zen, CEU_FECHADO.zen));
  u.uMeio.value.copy(mistura(CEU_PADRAO.meio, CEU_FECHADO.meio));
  u.uHorizonte.value.copy(mistura(CEU_PADRAO.hor, CEU_FECHADO.hor));
  u.uCobertura.value = c ? 0.32 + c.nuvens * 0.45 : 0.5;
  u.uEscuro.value = c?.chuva ? 0.9 : fechado * 0.4;
  scene.fog.color.copy(u.uHorizonte.value);
  scene.fog.near = c?.chuva ? 45 : 80; scene.fog.far = c?.chuva ? 160 : 230;
  sol.intensity = 3.25 * (1 - 0.6 * fechado);
  // asfalto molhado: mais escuro e brilhante
  for (const m of [matRua, matRuaFaixas, matRuaOutra]) { m.roughness = c?.chuva ? 0.38 : 0.95; m.color.setScalar(c?.chuva ? 0.78 : 1); }
  matPistaF1.roughness = c?.chuva ? 0.38 : 0.9; matPistaF1.color.setScalar(c?.chuva ? 0.78 : 1); // Interlagos: a pista ficava seca na chuva
  ajustarVista(c);
  chuva.visible = !!c?.chuva;
  chuva.geometry.setDrawRange(0, [2800, 1600, 700][nivel] || 700);
}
// Interlagos: o arco-íris nasce na descida do Mergulho e a pista vira depois: fica no rumo da subida até a chegada, onde ele está mais forte
const rumoDaChegada = () => { const a = pista.em(pista.total - 620), b = pista.em(pista.total - 120); return Math.atan2(b.x - a.x, -(b.z - a.z)); };
function animarChuva(dt) {
  // provas com chuva: perto do fim ela vai parando, o céu clareia e aparece o arco-íris (a pista segue molhada)
  if (estado?.clima?.chuva && pista && Number.isFinite(pista.total) && estado.modo !== 'menu') {
    const { parou, arco } = fasesDoArco(Math.max(0, estado.sMax) / pista.total);
    chuva.material.opacity = 0.45 * (1 - parou);
    chuva.visible = parou < 0.98;
    if (prova?.noite) arcoIris.limpar(); // de noite a chuva só para: o céu não clareia nem tem arco-íris
    else { ceu.material.uniforms.uEscuro.value = 0.9 - 0.5 * parou; arcoIris.atualizar(camera.position, frente(prova?.interlagos ? rumoDaChegada() : estado.ang), arco); }
  } else arcoIris.limpar();
  if (!chuva.visible) return;
  chuva.position.set(camera.position.x, camera.position.y - 6, camera.position.z);
  const a = chuva.geometry.attributes.position, p = a.array, queda = 24 * dt;
  for (let i = 0; i < p.length; i += 6) {
    p[i + 1] -= queda; p[i + 4] -= queda;
    if (p[i + 4] < 0) { const y = 26 + Math.random() * 2; p[i + 1] = y; p[i + 4] = y - 0.7; }
  }
  a.needsUpdate = true;
}

// asfalto de 8 m de largura por 8 m de comprimento por repetição
// manchas do asfalto: borradas e fracas (os retângulos escuros pareciam defeito de desenho na pista)
function manchaAsfalto(g, w, h) {
  const x = Math.random() * w, y = Math.random() * h, r = 30 + Math.random() * 60;
  const gr = g.createRadialGradient(x, y, 0, x, y, r), cor = Math.random() < 0.5 ? '30,32,36' : '95,98,104';
  gr.addColorStop(0, `rgba(${cor},0.16)`); gr.addColorStop(1, `rgba(${cor},0)`);
  g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, r, r * (0.5 + Math.random() * 0.5), Math.random() * 3, 0, Math.PI * 2); g.fill();
}
const texAsfalto = textura(512, 512, (g, w, h) => {
  g.fillStyle = '#4a4e55'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 6; i++) {
    manchaAsfalto(g, w, h);
  }
  for (let i = 0; i < 4000; i++) {
    const c = 55 + Math.random() * 50;
    g.fillStyle = `rgba(${c},${c},${c + 6},0.5)`;
    g.fillRect(Math.random() * w, Math.random() * h, 2, 2);
  }
  const px = (x) => ((x + 4) / 8) * w;
  // (a linha azul da prova não fica mais na textura: é uma faixa própria por baixo do asfalto, ver BORDA_AZUL)
  g.fillStyle = 'rgba(255,255,255,0.85)';
  for (let y = 0; y < h; y += 256) g.fillRect(px(0) - 5, y + 30, 10, 140);
});

// asfalto de avenida (mão única, 3 faixas): tracejado a cada terço; `azul` = linhas azuis da prova nas bordas
function texAsfaltoFaixas(azul) {
  return textura(512, 512, (g, w, h) => {
    g.fillStyle = '#4a4e55'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 6; i++) {
      manchaAsfalto(g, w, h);
    }
    for (let i = 0; i < 4000; i++) { const c = 55 + Math.random() * 50; g.fillStyle = `rgba(${c},${c},${c + 6},0.5)`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
    const px = (x) => ((x + 4) / 8) * w;
    if (!azul) { g.fillStyle = 'rgba(255,255,255,0.8)'; for (const x of [-3.8, 3.8]) g.fillRect(px(x) - 4, 0, 8, h); }
    g.fillStyle = 'rgba(255,255,255,0.85)';
    for (const x of [-1.33, 1.33]) for (let y = 0; y < h; y += 256) g.fillRect(px(x) - 5, y + 30, 10, 140);
  });
}

// calçada de placas de concreto (a ondulada preta e branca virava um borrão listrado de longe)
const texCalcada = textura(256, 256, (g, w, h) => {
  g.fillStyle = '#d3cfc6'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 1500; i++) { const c = 190 + Math.random() * 40; g.fillStyle = `rgba(${c},${c - 3},${c - 10},0.5)`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
  g.fillStyle = 'rgba(120,115,105,0.55)';
  for (let y = 0; y < h; y += 64) g.fillRect(0, y, w, 3);
  g.fillRect(0, 0, 3, h); g.fillRect(w / 2, 0, 3, h);
});

const texGrama = textura(128, 128, (g, w, h) => {
  g.fillStyle = '#6cba52'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) {
    const v = Math.random();
    g.fillStyle = v < 0.4 ? '#5ba843' : v < 0.85 ? '#7ccb5f' : '#a6c76a';
    g.fillRect(Math.random() * w, Math.random() * h, 1.5, 2 + Math.random() * 3);
  }
});

// gramado claro e manchado: multiplica a cor de cada área (parque, mata, campo)
const texGramado = textura(256, 256, (g, w, h) => {
  g.fillStyle = '#e9eee4'; g.fillRect(0, 0, w, h);
  const mancha = (x, y, r, cor) => {
    for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) {
      const gr = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r);
      gr.addColorStop(0, cor); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(x + dx - r, y + dy - r, r * 2, r * 2);
    }
  };
  for (let i = 0; i < 26; i++) mancha(Math.random() * w, Math.random() * h, 20 + Math.random() * 50, Math.random() < 0.5 ? 'rgba(255,255,235,0.3)' : 'rgba(60,90,30,0.08)');
  for (let i = 0; i < 2600; i++) {
    const v = Math.random();
    g.fillStyle = v < 0.45 ? 'rgba(70,110,40,0.22)' : v < 0.9 ? 'rgba(255,255,230,0.3)' : 'rgba(190,170,90,0.25)';
    g.fillRect(Math.random() * w, Math.random() * h, 1.5, 2 + Math.random() * 3);
  }
});

// ondinhas da água: mapa de normais feito de senos que fecham na borda (repete sem emenda)
const texAguaNormal = (() => {
  const N = 128, c = document.createElement('canvas'); c.width = c.height = N;
  const g = c.getContext('2d'), img = g.createImageData(N, N);
  const ondas = [[1, 2, 0.6], [3, -1, 0.35], [-2, 3, 0.3], [5, 4, 0.12], [-6, 1, 0.1]];
  const alt = (x, y) => ondas.reduce((a, [kx, ky, amp]) => a + amp * Math.sin(((kx * x + ky * y) / N) * Math.PI * 2), 0);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const dx = alt(x + 1, y) - alt(x - 1, y), dy = alt(x, y + 1) - alt(x, y - 1);
    const nx = -dx * 2.2, ny = -dy * 2.2, l = Math.hypot(nx, ny, 1), i = (y * N + x) * 4;
    img.data[i] = (nx / l * 0.5 + 0.5) * 255; img.data[i + 1] = (ny / l * 0.5 + 0.5) * 255; img.data[i + 2] = (1 / l * 0.5 + 0.5) * 255; img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
})();

const texJanelas = textura(128, 256, (g, w, h) => {
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(40,70,110,0.55)';
  for (let y = 12; y < h; y += 32) for (let x = 10; x < w; x += 30) g.fillRect(x, y, 18, 20);
});

const texListras = textura(256, 64, (g, w, h) => {
  g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#ff6a00';
  for (let x = -h; x < w + h; x += 64) {
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 32, 0); g.lineTo(x + 32 - h, h); g.lineTo(x - h, h); g.fill();
  }
});

const texFaixaPedestre = textura(256, 64, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,255,255,0.92)';
  for (let x = 6; x < w; x += 32) g.fillRect(x, 0, 18, h);
});

const texNumero = texTexto('1273', { w: 256, h: 192, fundo: '#ffffff', cor: '#111', tam: 96, borda: '#1e88ff' });
const texHidratacao = texTexto('💧 HIDRATAÇÃO', { w: 512, h: 128, fundo: '#1e88ff', cor: '#fff', tam: 64 });

// faixas da grade da torcida: nome da prova alternando com frases motivacionais
const FRASES = ['CADA KM É UMA VITÓRIA!', 'RESPIRA E VAI QUE VOCÊ CONSEGUE!', 'A DOR PASSA, A MEDALHA FICA!', 'SEU ÚNICO ADVERSÁRIO É VOCÊ!'];
function texFaixa(txt) {
  return textura(1024, 128, (g, w, h) => {
    g.fillStyle = '#1356c9'; g.fillRect(0, 0, w, h);
    let tam = 76;
    const fonte = () => { g.font = `800 ${tam}px "Baloo 2", system-ui, sans-serif`; };
    fonte();
    while (g.measureText(txt).width > w - 60 && tam > 30) { tam -= 4; fonte(); }
    g.fillStyle = '#ffd21f'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(txt, w / 2, h / 2 + 4);
  });
}
let matsFaixa = [];
function definirFaixas(nome) {
  for (const m of matsFaixa) { m.map.dispose(); m.dispose(); }
  matsFaixa = [nome.toUpperCase(), ...FRASES].map((t) => new THREE.MeshStandardMaterial({ map: texFaixa(t) }));
}

// ─── MATERIAIS E GEOMETRIAS COMPARTILHADAS ────────────────────────────────────

const matCache = new Map();
const mat = (cor, extra = {}) => {
  const k = cor + JSON.stringify(extra);
  if (!matCache.has(k)) matCache.set(k, new THREE.MeshStandardMaterial({ color: cor, roughness: 0.75, ...extra }));
  return matCache.get(k);
};
const malha = (geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); return o; };

const G = {
  caixa: new THREE.BoxGeometry(1, 1, 1),
  esfera: new THREE.SphereGeometry(1, 12, 8),
  cilindro: new THREE.CylinderGeometry(1, 1, 1, 12),
  capsula: new THREE.CapsuleGeometry(0.5, 1, 3, 8),
  cone: new THREE.ConeGeometry(1, 1, 18),
  roda: new THREE.TorusGeometry(0.42, 0.06, 8, 24),
  moeda: new THREE.CylinderGeometry(0.42, 0.42, 0.1, 24),
  tronco: new THREE.CylinderGeometry(0.12, 0.2, 1, 8),
  // copa facetada (estilo low poly): normais por face
  copa: (() => { const g = new THREE.IcosahedronGeometry(1, 1).toNonIndexed(); g.computeVertexNormals(); return g; })()
};
const PELES = [0xf1c27d, 0xe0ac69, 0xc68642, 0x8d5524, 0x5c3a1e];
const escolher = (arr) => arr[Math.floor(Math.random() * arr.length)];
const aleat = (a, b) => a + Math.random() * (b - a);

// junta as peças sem textura num único mesh com cores por vértice: 1 desenho por objeto
const matVertice = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 });
const matVerticePiso = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -12 }); // piso da ponte, por cima do caminho
const matArvore = balancoDeArvore(matVertice.clone()); // copa balançando com o vento
const matTorcida = BN.matTorcida(matVertice); // torcida pulando e acenando (vertex shader, bonecos.js)
function achatar(grupo) {
  grupo.updateMatrixWorld(true);
  const inv = grupo.matrixWorld.clone().invert();
  const geos = [], comTextura = [];
  grupo.traverse((o) => {
    if (!o.isMesh) return;
    if (Array.isArray(o.material) || o.material.map || o.material.transparent) { comTextura.push(o); return; }
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld));
    const cor = o.material.color, n = g.attributes.position.count, c = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { c[i * 3] = cor.r; c[i * 3 + 1] = cor.g; c[i * 3 + 2] = cor.b; }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    geos.push(g);
  });
  // as peças ficam relativas ao grupo; o grupo novo herda a escala dele (posição e giro vêm de quem usa)
  const novo = new THREE.Group();
  novo.scale.copy(grupo.scale);
  if (geos.length) { const m = new THREE.Mesh(mergeGeometries(geos), grupo.userData.balanca ? matArvore : matVertice); m.castShadow = true; novo.add(m); }
  for (const o of comTextura) {
    new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld).decompose(o.position, o.quaternion, o.scale);
    novo.add(o);
  }
  return novo;
}

// ─── CORREDOR ─────────────────────────────────────────────────────────────────

function membro(comp, raio, m) {
  const piv = new THREE.Group();
  const o = malha(G.capsula, m, 0, -comp / 2, 0);
  o.scale.set(raio * 2, comp / 2, raio * 2);
  piv.add(o);
  return piv;
}

function criarCorredor() {
  const g = new THREE.Group();
  const pele = mat(0xc68642), camisa = mat(0xf2d600), detalhe = mat(0x1fae5b), short = mat(0x161616);
  const tenis = mat(0x7ed957), cabelo = mat(0x2b1a10);

  const corpo = new THREE.Group();
  g.add(corpo);

  const torso = malha(G.caixa, camisa, 0, 1.55, 0); torso.scale.set(0.72, 0.82, 0.42); corpo.add(torso);
  const gola = malha(G.caixa, detalhe, 0, 1.94, 0); gola.scale.set(0.5, 0.06, 0.44); corpo.add(gola);
  const numero = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.34), new THREE.MeshBasicMaterial({ map: texNumero }));
  numero.position.set(0, 1.55, 0.215); corpo.add(numero);
  const quadril = malha(G.caixa, short, 0, 1.08, 0); quadril.scale.set(0.7, 0.34, 0.44); corpo.add(quadril);

  const cabeca = new THREE.Group(); cabeca.position.set(0, 2.25, 0); corpo.add(cabeca);
  const rosto = malha(G.esfera, pele); rosto.scale.setScalar(0.27); cabeca.add(rosto);
  const cab = malha(G.esfera, cabelo, 0, 0.07, 0.02); cab.scale.set(0.285, 0.24, 0.285); cabeca.add(cab);
  const faixa = malha(G.cilindro, mat(0xffd21f), 0, 0.06, 0); faixa.scale.set(0.29, 0.07, 0.29); cabeca.add(faixa);

  const pernas = [], joelhos = [], bracos = [], cotovelos = [];
  for (const lado of [-1, 1]) {
    const coxa = membro(0.5, 0.13, pele); coxa.position.set(lado * 0.18, 0.98, 0); corpo.add(coxa);
    const shortPerna = malha(G.caixa, short, 0, -0.12, 0); shortPerna.scale.set(0.3, 0.26, 0.32); coxa.add(shortPerna);
    const joelho = membro(0.48, 0.11, pele); joelho.position.set(0, -0.5, 0); coxa.add(joelho);
    const pe = malha(G.caixa, tenis, 0, -0.5, -0.08); pe.scale.set(0.2, 0.14, 0.36); joelho.add(pe);
    pernas.push(coxa); joelhos.push(joelho);

    const ombro = membro(0.42, 0.09, pele); ombro.position.set(lado * 0.46, 1.9, 0); corpo.add(ombro);
    const manga = malha(G.esfera, camisa, 0, -0.04, 0); manga.scale.setScalar(0.13); ombro.add(manga);
    const ante = membro(0.38, 0.08, pele); ante.position.set(0, -0.42, 0); ombro.add(ante);
    if (lado < 0) { const relogio = malha(G.cilindro, mat(0x111111), 0, -0.3, 0); relogio.scale.set(0.09, 0.06, 0.09); ante.add(relogio); }
    bracos.push(ombro); cotovelos.push(ante);
  }

  // sombra de contato oval, mais comprida no sentido da corrida (o grupo gira com o corredor)
  const sombra = new THREE.Group(); sombra.add(sombraContato(1.1, 1.5));
  scene.add(sombra);

  g.scale.setScalar(0.92);
  scene.add(g);
  return { g, corpo, pernas, joelhos, bracos, cotovelos, sombra };
}

const ALTURA_ATLETA = 2.15;
// personagens jogáveis: cada um com as animações de correr, parado e comemorar (yaw corrige a direção do arquivo)
const CLIPES_PADRAO = { caminhar: 'Walking', correr: 'Run_02', parado: 'Parado', aquecer: 'jumping_jacks', comemorar: 'Cheer_with_Both_Hands_Up', pular: 'Run_Jump_and_Roll' };
const PERSONAGENS = {
  portal: { nome: 'Corredor Mapmove', desc: 'Colete de prova e sorriso no rosto: aquece com polichinelos e pula os carros com rolamento.', emoji: '🏃',
    // refeito em 12/2026 (docs/personagens/corredor-2026-12/): medida padrão, com os itens da loja feitos sobre o corpo dele
    padrao: 'corredor',
    arquivo: 'corredor.glb', clipes: CLIPES_PADRAO },
  // Corredora de Elite, feita em 12/2026 (docs/personagens/atleta-elite-feminina-2026-12/) no lugar da antiga Corredora; o id é o mesmo para quem
  // já jogava com ela. O arquivo corredora.glb continua em uso (outros corredores da prova e quem está com a versão antiga)
  corredora: { nome: 'Corredora de Elite', desc: 'Leve e veloz: regata de prova, coque baixo e passada de maratonista. Aquece com polichinelos e pula os carros com rolamento.', emoji: '🏃🏾‍♀️',
    padrao: 'eliteEla',
    // um arquivo com várias animações: estado do jogo → nome da animação no arquivo
    arquivo: 'atleta-elite-ela.glb', clipes: CLIPES_PADRAO },
  corredoraRosa: { nome: 'Corredora Rosa', desc: 'Regata rosa e rabo de cavalo que balança na corrida: aquece com polichinelos e pula os carros com rolamento.', emoji: '🏃‍♀️',
    // refeita em 12/2026 (docs/personagens/corredora-2026-12/), com os itens da loja feitos sobre o corpo dela. O arquivo antigo
    // (corredora-rosa.glb) fica no ar até a versão nova ter chegado a todos
    padrao: 'corredora',
    arquivo: 'corredora-rosa-2.glb', clipes: CLIPES_PADRAO },
  // Atleta de Elite, feito em 12/2026 (docs/personagens/atleta-elite-2026-12/) no lugar do Maratonista; o id é o mesmo para quem já jogava com
  // ele. Os arquivos maratonista-*.glb continuam em uso (outros corredores da prova e quem está com a versão antiga)
  maratonista: { nome: 'Atleta de Elite', desc: 'Leve e veloz: regata de prova, bermuda justa e passada de maratonista. Aquece com polichinelos e pula os carros com rolamento.', emoji: '🏃🏾',
    padrao: 'elite',
    arquivo: 'atleta-elite.glb', clipes: CLIPES_PADRAO },
  // seis personagens exóticos, escolhidos pelo dono (12/2026, docs/personagens/exoticos-2026-12/): mesma altura e mesmos itens dos outros
  androide: { nome: 'Androide', desc: 'Corredor de lata, mas com fôlego de sobra: bateria cheia, passada calculada e sorriso discreto. Mede o pace até a segunda casa.', emoji: '🤖',
    padrao: 'androide', arquivo: 'androide.glb', clipes: CLIPES_PADRAO },
  extraterrestre: { nome: 'Extraterrestre', desc: 'Veio de longe só para correr: olhos enormes, camiseta roxa e curiosidade por todo posto de hidratação.', emoji: '👽',
    padrao: 'et', arquivo: 'extraterrestre.glb', clipes: CLIPES_PADRAO },
  capivara: { nome: 'Capivara', desc: 'A mais tranquila do parque resolveu treinar: regata verde e amarela, passada firme e calma de sobra na largada.', emoji: '🦫', ela: true,
    padrao: 'capivara', arquivo: 'capivara-corredora.glb', clipes: CLIPES_PADRAO },
  onca: { nome: 'Onça-pintada', desc: 'Pintas, bigodes e arrancada de quem manda na mata: camiseta turquesa e tênis branco, pronta para o sprint.', emoji: '🐆', ela: true,
    padrao: 'onca', arquivo: 'onca-corredora.glb', clipes: CLIPES_PADRAO },
  neon: { nome: 'Corredora Neon', desc: 'Cabelo rosa e azul e roupa preta com linhas acesas em ciano e magenta: a cara das provas noturnas.', emoji: '⚡', ela: true,
    padrao: 'neon', arquivo: 'corredora-neon.glb', clipes: CLIPES_PADRAO },
  viking: { nome: 'Viking', desc: 'Barba trançada, coque ruivo e regata azul-petróleo: atravessou o mar para buscar a medalha.', emoji: '🪓',
    padrao: 'viking', arquivo: 'viking.glb', clipes: CLIPES_PADRAO },
  // cinco tipos que todo mundo conhece da corrida de rua, escolhidos pelo dono (12/2026, docs/personagens/tipos-2026-12/)
  tiozao: { nome: 'Tiozão do Churrasco', desc: 'Barriguinha, bigode e meia até a canela. Larga rápido demais e jura que treinou a semana inteira.', emoji: '🍖',
    padrao: 'tiozao', arquivo: 'tiozao.glb', clipes: CLIPES_PADRAO },
  blogueira: { nome: 'Blogueira Fitness', desc: 'Conjunto lilás combinando e rabo de cavalo alto que balança na corrida: cabelo impecável até no km 42.', emoji: '🤳', ela: true,
    padrao: 'blogueira', arquivo: 'blogueira.glb', clipes: CLIPES_PADRAO },
  marombeiro: { nome: 'Marombeiro', desc: 'Braço enorme, regata cavada e a perna que ele esqueceu de treinar. Hoje o cardio não escapa.', emoji: '💪',
    padrao: 'marombeiro', arquivo: 'marombeiro.glb', clipes: CLIPES_PADRAO },
  roqueiro: { nome: 'Roqueiro', desc: 'Cabelo comprido, barba, camiseta preta e bermuda jeans cortada: corre no ritmo do solo de guitarra.', emoji: '🎸',
    padrao: 'roqueiro', arquivo: 'roqueiro.glb', clipes: CLIPES_PADRAO },
  vovo: { nome: 'Vovó Maratonista', desc: 'Cabelo branco preso, sorriso largo e fôlego de dar inveja: passa todo mundo na subida.', emoji: '👵', ela: true,
    padrao: 'vovo', arquivo: 'vovo.glb', clipes: CLIPES_PADRAO },
  // terceira leva (docs/personagens/leva3-2026-12/). corpo = altura até o alto da cabeça ÷ altura total: a orelha em pé não encolhe o Coelho
  coelho: { nome: 'Coelho', desc: 'Na corrida, "coelho" é quem marca o ritmo. Aqui é de verdade.', emoji: '🐇', corpo: 0.9021,
    padrao: 'coelho', arquivo: 'coelho.glb', clipes: CLIPES_PADRAO },
  triatleta: { nome: 'Triatleta', desc: 'Macaquinho justo e marca de sol. Conta que é triatleta antes do bom-dia.', emoji: '🚴',
    padrao: 'triatleta', arquivo: 'triatleta.glb', clipes: CLIPES_PADRAO },
  bailarina: { nome: 'Bailarina', desc: 'Saia de tule e legging: cruza a chegada na ponta do pé.', emoji: '🩰', ela: true,
    padrao: 'bailarina', arquivo: 'bailarina.glb', clipes: CLIPES_PADRAO },
  executivo: { nome: 'Executivo Atrasado', desc: 'Camisa social, gravata e short. Corre como se fosse perder a reunião.', emoji: '💼',
    padrao: 'executivo', arquivo: 'executivo.glb', clipes: CLIPES_PADRAO }
};
let vitrine = null; // vitrine 3D dos personagens (loja), criada na primeira vez
// celular sem memória para um segundo 3D: fica sem o boneco na abertura e na loja, e tenta de novo na próxima vez; o resto do jogo segue
function abrirVitrine() {
  if (!vitrine) try { vitrine = criarVitrine({ loader: gltfLoader, preparar: prepararMalhaAtleta, personagens: PERSONAGENS }); } catch (e) { console.warn('vitrine sem 3D', e); }
  return vitrine;
}
const gltfLoader = new GLTFLoader();
// modelos exportados do Meshy vêm com a malha comprimida (Draco)
gltfLoader.setDRACOLoader(new DRACOLoader().setDecoderPath('/draco/'));

let carregandoAtleta = 0;
async function carregarAtleta(c, id = 'portal') {
  const vez = ++carregandoAtleta;
  const pers = PERSONAGENS[id] || PERSONAGENS.portal;
  if (pers.arquivo) return emPreparo(carregarAtletaUnico(c, pers, id, vez));
  // carrega tudo antes de trocar, para o corredor não sumir no meio
  const gltfs = await Promise.all(pers.anims.map(([, arquivo]) => gltfLoader.loadAsync(`/modelos/${arquivo}`)));
  if (vez !== carregandoAtleta) return;
  if (c.atleta?.holder) c.g.remove(c.atleta.holder);
  const pedida = c.atleta?.pedida;
  const holder = new THREE.Group();
  c.g.add(holder);
  c.atleta = { holder, partes: {}, atual: null, pedida, id };
  for (const [k, [nome, , yaw]] of pers.anims.entries()) {
    const gltf = gltfs[k];
    const model = gltf.scene;
    model.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(model, true), h = (box.max.y - box.min.y) || 1;
    model.position.set(-(box.min.x + box.max.x) / 2, -box.min.y, -(box.min.z + box.max.z) / 2);
    model.traverse((o) => {
      if (!o.isMesh) return;
      o.castShadow = true; o.frustumCulled = false;
      // modelos do Meshy vêm com mapa de metal/brilho: com o sol do jogo viram manchas brancas; deixa a pele e a roupa foscas
      for (const m of [].concat(o.material)) {
        if (!m?.isMeshStandardMaterial || !m.metalnessMap) continue;
        m.metalness = 0; m.metalnessMap = null;
        m.roughness = 1; m.envMapIntensity = 0.6;
        m.needsUpdate = true;
      }
    });
    BN.contornoDeLuz(model);
    // o modelo olha para +z; o corredor do jogo olha para -z
    const grp = new THREE.Group(); grp.add(model);
    grp.scale.setScalar(ALTURA_ATLETA / c.g.scale.x / h);
    grp.rotation.y = Math.PI + (yaw * Math.PI) / 180;
    grp.visible = false;
    holder.add(grp);
    const mixer = new THREE.AnimationMixer(model);
    const acao = mixer.clipAction(gltf.animations[0]);
    acao.play();
    c.atleta.partes[nome] = { grp, mixer, acao, model, h, minY: box.min.y };
    if (nome === 'correr') { c.corpo.visible = false; trocarAnimacao(c, 'parado'); }
  }
  trocarAnimacao(c, pedida || 'parado');
  vestirAtleta();
}

// objetos 3D (carro, mesa de água, barreira): carregados uma vez e clonados para cada uso
const PROPS = {
  carro: { arquivo: 'carro.glb', comprimento: 3.6, eixo: 'x', giro: 0 },
  // carros do pacote Free Low Poly Vehicles (Rgsdev, CC0): rodas separadas que giram no jogo; a frente vai para +x
  'carro-sedan': { arquivo: 'carros/sedan.glb', comprimento: 4.4, eixo: 'x', giro: 0 },
  'carro-hatch': { arquivo: 'carros/hatchback.glb', comprimento: 4.2, eixo: 'x', giro: 0 },
  'carro-suv': { arquivo: 'carros/suv.glb', comprimento: 4.6, eixo: 'x', giro: 0 },
  'carro-taxi': { arquivo: 'carros/taxi.glb', comprimento: 4.5, eixo: 'x', giro: 0 },
  'carro-picape': { arquivo: 'carros/pickup.glb', comprimento: 5.0, eixo: 'x', giro: 0 },
  'carro-van': { arquivo: 'carros/van.glb', comprimento: 5.0, eixo: 'x', giro: 0 },
  'carro-classico': { arquivo: 'carros/muscle.glb', comprimento: 4.8, eixo: 'x', giro: 0 },
  'carro-esporte': { arquivo: 'carros/sports.glb', comprimento: 4.5, eixo: 'x', giro: 0 },
  'carro-policia': { arquivo: 'carros/police-sedan.glb', comprimento: 4.6, eixo: 'x', giro: 0 },
  ambulancia: { arquivo: 'carros/ambulance.glb', comprimento: 5.6, eixo: 'z', giro: 0 },
  // carro desgovernado (Meshy): malha única; as rodas são recortadas na carga para poderem girar. Frente para -x
  'carro-festa': { arquivo: 'carros/carro-festa.glb', comprimento: 4.3, eixo: 'x', giro: 0, preparar: (m) => separarRodas(m, RODAS_FESTA) },
  // mesa e cavalete vão pela altura real; o comprimento sai da proporção do modelo
  mesa: { arquivo: 'mesa-agua.glb', altura: 1.0, eixo: 'z', giro: 0 },
  barreira: { arquivo: 'barreira.glb', altura: 1.12, eixo: 'x', giro: 0 },
  // cenário de parque
  ipe: { arquivo: 'ipe2.glb', altura: 6.5, balanca: true },
  placa: { arquivo: 'placa.glb', altura: 4.2 },
  arvoreGrande: { arquivo: 'arvore.glb', altura: 8, balanca: true },
  banco: { arquivo: 'banco.glb', comprimento: 1.8, eixo: 'x', giro: 0 },
  poste: { arquivo: 'poste.glb', altura: 5 },
  pedalinho: { arquivo: 'pedalinho.glb', comprimento: 2.4, eixo: 'z', giro: 0 },
  torcedor: { arquivo: 'torcedor.glb', altura: 1.75 },
  // lugares do mapa (modelos Higgsfield); a frente do modelo fica para +z
  igreja: { arquivo: 'igreja.glb', altura: 16, giro: -Math.PI / 2 },
  escola: { arquivo: 'escola.glb', comprimento: 26, giro: -Math.PI / 2 },
  padaria: { arquivo: 'padaria.glb', comprimento: 10, giro: -Math.PI / 2 },
  mercado: { arquivo: 'mercado.glb', comprimento: 15, giro: 0 },
  // postos de combustível (docs/personagens/posto/): o mesmo modelo em três cores, sem nome nem logotipo. Só baixa as
  // cores da prova escolhida (src/postos.js); `posto` é o de prova sem lugar marcado, no ponto do mapa
  posto: { arquivo: 'posto-verde.glb', comprimento: 18, giro: 0, soQuando: (pv) => !POSTOS[pv.slug] },
  postoAmarelo: { arquivo: 'posto-amarelo.glb', comprimento: 18, giro: 0, soQuando: (pv) => coresDaProva(pv.slug).includes('amarelo') },
  postoVerde: { arquivo: 'posto-verde.glb', comprimento: 18, giro: 0, soQuando: (pv) => coresDaProva(pv.slug).includes('verde') },
  postoAzul: { arquivo: 'posto-azul.glb', comprimento: 18, giro: 0, soQuando: (pv) => coresDaProva(pv.slug).includes('azul') },
  // Centro Cultural "Piano" (modelo do Meshy, reduzido para 20 mil triângulos)
  piano: { arquivo: 'piano.glb', comprimento: 46, eixo: 'x', giro: 0 },
};

async function carregarProp(nome) {
  const cfg = PROPS[nome];
  const gltf = await gltfLoader.loadAsync(`/modelos/${cfg.arquivo}`);
  const model = gltf.scene;
  if (cfg.balanca) model.traverse((o) => { if (o.isMesh) o.material = balancoDeArvore(o.material.clone(), { altura: cfg.altura || 7 }); });
  cfg.preparar?.(model);
  OBJ.ajustarProp(nome, model); // materiais (rodas, vidro, faróis, pintura); não muda o tamanho
  model.updateMatrixWorld(true);
  let box = new THREE.Box3().setFromObject(model, true);
  const tam = box.getSize(new THREE.Vector3());
  // deixa o lado comprido no eixo pedido
  const longoEmX = tam.x >= tam.z;
  if (cfg.eixo && (cfg.eixo === 'x') !== longoEmX) model.rotation.y = Math.PI / 2;
  model.rotation.y += cfg.giro || 0;
  model.updateMatrixWorld(true);
  box = new THREE.Box3().setFromObject(model, true);
  const t2 = box.getSize(new THREE.Vector3());
  const escala = cfg.altura ? cfg.altura / Math.max(t2.y, 0.001) : cfg.comprimento / Math.max(t2.x, t2.z, 0.001);
  const g = new THREE.Group();
  model.position.set(-(box.min.x + box.max.x) / 2, -box.min.y, -(box.min.z + box.max.z) / 2);
  g.add(model);
  g.scale.setScalar(escala);
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  if (cfg.balanca) g.userData.balanca = true; // peças sem textura, ao serem juntadas, também balançam
  cfg.modelo = g;
  cfg.tamanho = t2.multiplyScalar(escala);
  OBJ.sombraDoProp(nome, g, cfg.tamanho, sombraContato); // depois de medir: a sombra não entra no tamanho
}

// clone do modelo 3D, ou null enquanto não carregou (aí usa o desenho de blocos)
function prop(nome) {
  const m = PROPS[nome]?.modelo;
  return m ? m.clone() : null;
}

// materiais do Meshy vêm com mapa de metal/brilho: com o sol do jogo viram manchas brancas; deixa foscos
function prepararMalhaAtleta(model) {
  // corpo, tênis e meia do corredor novo dividem a mesma imagem: a borda só pode ser preenchida fora de todos eles
  const usam = new Map();
  model.traverse((o) => { if (o.isMesh) for (const m of [].concat(o.material)) if (m?.map) usam.set(m.map, [...(usam.get(m.map) || []), o.geometry]); });
  calcar(model, false);
  model.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = true; o.frustumCulled = false;
    for (const m of [].concat(o.material)) {
      if (!m?.isMeshStandardMaterial) continue;
      // as peças da textura (pele, roupa) ficam coladas no atlas com uma borda branca entre elas, que vazava
      // e virava manchas brancas no celular: preenche a borda com a cor da peça vizinha
      preencherBordas([m.map, m.normalMap, m.roughnessMap], usam.get(m.map) || [o.geometry], 8);
      // o Meshy picota o boneco em centenas de pedacinhos no atlas: ler sem misturar vizinhos (nem mipmaps)
      // evita que o branco da regata invada a pele quando o corredor fica pequeno na tela
      for (const t of [m.map, m.normalMap, m.roughnessMap]) {
        if (!t) continue;
        t.generateMipmaps = false; t.minFilter = THREE.NearestFilter; t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
      }
      // o relevo picotado também gera brilhos falsos nas emendas: dispensa
      if (m.normalMap) { m.normalMap = null; m.needsUpdate = true; }
      if (!m.metalnessMap && !/^(corpo|tenis|meia)$/.test(m.name)) continue;
      m.metalness = 0; m.metalnessMap = null;
      m.roughness = 1; m.envMapIntensity = 0.6;
      m.needsUpdate = true;
    }
  });
}

// salto com rolamento: trava o avanço do quadril (quem anda é a pista) e tira a subida (quem sobe é o jogo)
function clipeDeSalto(clipe) {
  const c = clipe.clone();
  for (const tr of c.tracks) {
    if (!/Hips\.position$/.test(tr.name)) continue;
    const v = tr.values, x0 = v[0], y0 = v[1], z0 = v[2];
    for (let i = 0; i < v.length; i += 3) { v[i] = x0; v[i + 1] = Math.min(v[i + 1], y0); v[i + 2] = z0; }
  }
  return c;
}
const SALTO_ANIM = { de: 0.8, ate: 3.3, duracao: 1.5 }; // trecho do clipe: decolagem → de pé de novo

async function carregarAtletaUnico(c, pers, id, vez) {
  const gltf = await gltfLoader.loadAsync(`/modelos/${pers.arquivo}`);
  if (vez !== carregandoAtleta) return;
  if (c.atleta?.holder) c.g.remove(c.atleta.holder);
  const pedida = c.atleta?.pedida;
  const holder = new THREE.Group();
  c.g.add(holder);
  c.atleta = { holder, partes: {}, atual: null, pedida, id };
  const model = gltf.scene;
  model.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(model, true), h = ((box.max.y - box.min.y) || 1) * (pers.corpo || 1);
  model.position.set(-(box.min.x + box.max.x) / 2, -box.min.y, -(box.min.z + box.max.z) / 2);
  prepararMalhaAtleta(model);
  BN.contornoDeLuz(model); // luz de contorno leve: o corredor se destaca do asfalto
  const grp = new THREE.Group(); grp.add(model);
  grp.scale.setScalar(ALTURA_ATLETA / c.g.scale.x / h);
  grp.rotation.y = Math.PI;
  holder.add(grp);
  const mixer = new THREE.AnimationMixer(model);
  for (const [estado, nomeClipe] of Object.entries(pers.clipes)) {
    let clipe = gltf.animations.find((a) => a.name === nomeClipe);
    if (!clipe) continue;
    if (estado === 'pular') clipe = clipeDeSalto(clipe);
    const acao = mixer.clipAction(clipe);
    if (estado === 'pular' || estado === 'comemorar') { acao.setLoop(estado === 'pular' ? THREE.LoopOnce : THREE.LoopRepeat); acao.clampWhenFinished = true; }
    c.atleta.partes[estado] = { grp, mixer, acao, model, h, minY: box.min.y, unico: true };
  }
  c.corpo.visible = false;
  trocarAnimacao(c, pedida || 'parado');
  vestirAtleta();
}

function trocarAnimacao(c, nome) {
  const a = c.atleta;
  if (!a) return;
  a.pedida = nome;
  // quem não tem aquecimento fica parado; quem não tem salto corre no ar
  const parte = a.partes[nome] || (nome === 'aquecer' && a.partes.parado) || a.partes.correr;
  // (caminhar e pular sem animação própria caem na corrida)
  if (!parte || a.atual === parte) return;
  if (a.atual && a.atual.grp === parte.grp) {
    // mesmo boneco, outra animação: transição suave
    a.atual.acao.fadeOut(0.15);
    parte.acao.reset().fadeIn(0.15).play();
    if (nome === 'pular') parte.acao.time = SALTO_ANIM.de;
  } else {
    if (a.atual) a.atual.grp.visible = false;
    parte.grp.visible = true;
    parte.acao.reset().play();
  }
  a.atual = parte;
}

// modelos 3D em preparo (corredor, pelotão, cachorro): o preparo das texturas trava o celular alguns instantes, então
// a largada espera por eles atrás da tela parada "Carregando mapa"
const preparando = new Set();
function emPreparo(p) { preparando.add(p); const fim = () => preparando.delete(p); p.then(fim, fim); return p; }

// ─── WEB WORKER: pré-processa OSM fora da main thread ────────────────────────
// prepararOSM (conversão GPS → metros locais) roda no worker em paralelo com a
// construção Three.js, liberando a main thread e mantendo a barra animada.
const osmWorker = (() => {
  try { return new Worker(new URL('./osmWorker.js', import.meta.url), { type: 'module' }); }
  catch { return null; }
})();
const cacheOsmWorker = new Map(); // slug → Promise<osm|null>

function osmWorkerProcessar(slug, lat0, lng0) {
  if (!osmWorker) return null;
  if (!cacheOsmWorker.has(slug)) {
    const p = new Promise(resolve => {
      const ouvir = ({ data }) => {
        if (data.tipo === 'osm_pronto' && data.slug === slug) {
          osmWorker.removeEventListener('message', ouvir);
          if (!data.osm) cacheOsmWorker.delete(slug); // não baixou: a próxima largada tenta de novo
          resolve(data.osm);
        }
      };
      osmWorker.addEventListener('message', ouvir);
      osmWorker.postMessage({ tipo: 'processar', slug, lat0, lng0 });
    });
    cacheOsmWorker.set(slug, p);
  }
  return cacheOsmWorker.get(slug);
}

function osmWorkerPrefetch(slug) {
  if (osmWorker && !cacheOsmWorker.has(slug)) osmWorker.postMessage({ tipo: 'prefetch', slug });
}

// pré-busca o JSON do OSM da prova inicial assim que o app carrega
osmWorkerPrefetch(PROVA_SLUG);

// ─── PELOTÃO: OUTROS CORREDORES (NPCs), MOTO BATEDORA E CARRO LÍDER ─────────────
const NPC_POR_NIVEL = [14, 9, 5];
const NPC_TOTAL = 100; // no máximo 100 inscritos virtuais na prova (só os perto de você aparecem)
// bonecos desenhados perto do corredor
const npcVisiveis = () => NPC_POR_NIVEL[nivel] || 3;
const NPC_PARQUE = 40; // prova do parque: menos inscritos (mais leve e mais espalhado)
const npcModelos = [];
let pelotao = [], npcPool = [];
emPreparo((async () => {
  for (const [arq, clipe] of [['corredora.glb', 'Run_02'], ['maratonista-corrida.glb', null]]) {
    try {
      const g = await gltfLoader.loadAsync(`/modelos/${arq}`);
      prepararMalhaAtleta(g.scene);
      BN.marcarAlturas(g.scene); // cada corredor do pelotão ganha roupa e pele próprias (bonecos.js)
      g.scene.updateMatrixWorld(true);
      const clip = (clipe && g.animations.find((a) => a.name === clipe)) || g.animations[0];
      npcModelos.push({ cena: g.scene, clip, box: new THREE.Box3().setFromObject(g.scene, true) });
    } catch (e) { console.warn('npc', arq, e); }
  }
})());
function criarNpc(k) {
  const m = npcModelos[k % npcModelos.length];
  const model = clonarComOssos(m.cena), b = m.box, h = (b.max.y - b.min.y) || 1;
  model.position.set(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2);
  model.traverse((o) => { if (o.isMesh) { o.castShadow = nivel === 0; o.frustumCulled = false; } });
  BN.vestirNpc(model); // regata, short, tênis e tom de pele sorteados (sem gêmeos no pelotão)
  const jeito = BN.jeitoDeCorrer(); // altura, corpo e cadência de cada um
  const grp = new THREE.Group(); grp.add(model);
  grp.scale.set((ALTURA_ATLETA * jeito.altura * jeito.largura) / h, (ALTURA_ATLETA * jeito.altura) / h, (ALTURA_ATLETA * jeito.altura * jeito.largura) / h); grp.rotation.y = Math.PI;
  const holder = new THREE.Group(); holder.add(grp, sombraContato(0.75, 0.95)); holder.visible = false; scene.add(holder);
  const mixer = new THREE.AnimationMixer(model), acao = mixer.clipAction(m.clip);
  acao.play(); mixer.update(Math.random() * m.clip.duration);
  // Vikings Run (autódromo): 1 em cada 3 do pelotão corre de capacete de chifre e escudo nas costas
  let viking = null;
  if (k % 3 === 0) {
    const ossos = {}; model.traverse((o) => { if (['Head', 'headfront', 'Spine02'].includes(o.name)) ossos[o.name] = o; });
    if (ossos.Head && ossos.headfront && ossos.Spine02) { viking = { ...ossos, ...trajeViking() }; holder.add(viking.capacete, viking.escudo); }
  }
  return { holder, mixer, npc: null, viking, jeito };
}
// capacete com chifres e escudo redondo (feitos no código, sem marca); geometrias e materiais compartilhados
const VIK = (() => {
  const metal = new THREE.MeshStandardMaterial({ color: 0x9aa3ad, roughness: 0.45, metalness: 0.6 });
  const osso = new THREE.MeshStandardMaterial({ color: 0xf1e6cc, roughness: 0.7 });
  const madeira = new THREE.MeshStandardMaterial({ color: 0x9a5b2e, roughness: 0.9 });
  const pintura = new THREE.MeshStandardMaterial({ color: 0xc62828, roughness: 0.8 });
  return {
    metal, osso, madeira, pintura,
    cupula: new THREE.SphereGeometry(0.125, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2),
    aba: new THREE.TorusGeometry(0.124, 0.014, 6, 18).rotateX(Math.PI / 2),
    chifre: new THREE.ConeGeometry(0.03, 0.17, 8).translate(0, 0.085, 0),
    disco: new THREE.CylinderGeometry(0.27, 0.27, 0.03, 20).rotateX(Math.PI / 2),
    faixa: new THREE.CylinderGeometry(0.2, 0.2, 0.034, 20, 1, false, 0, Math.PI / 2).rotateX(Math.PI / 2),
    bossa: new THREE.SphereGeometry(0.06, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2)
  };
})();
function trajeViking() {
  const capacete = new THREE.Group();
  capacete.add(new THREE.Mesh(VIK.cupula, VIK.metal), new THREE.Mesh(VIK.aba, VIK.metal));
  for (const lado of [-1, 1]) {
    const h = new THREE.Mesh(VIK.chifre, VIK.osso);
    h.position.set(lado * 0.11, 0.05, 0); h.rotation.z = -lado * 0.95;
    capacete.add(h);
  }
  const escudo = new THREE.Group();
  escudo.add(new THREE.Mesh(VIK.disco, VIK.madeira));
  for (const q of [0, 2]) { const f = new THREE.Mesh(VIK.faixa, VIK.pintura); f.rotation.z = (q * Math.PI) / 2; f.position.z = 0.002; escudo.add(f); }
  const b = new THREE.Mesh(VIK.bossa, VIK.metal); b.position.z = 0.016; escudo.add(b);
  for (const g of [capacete, escudo]) { g.visible = false; g.traverse((o) => { if (o.isMesh) o.castShadow = false; }); }
  return { capacete, escudo };
}
// acompanha a cabeça e as costas do boneco a cada quadro (posição dos ossos depois da animação)
const _vA = new THREE.Vector3(), _vB = new THREE.Vector3(), _vC = new THREE.Vector3();
function vestirViking(p) {
  const v = p.viking;
  if (!v) return;
  const on = !!prova?.vikings && p.holder.visible;
  v.capacete.visible = v.escudo.visible = on;
  if (!on) return;
  p.holder.updateMatrixWorld(true);
  const cab = p.holder.worldToLocal(v.Head.getWorldPosition(_vA));
  const frente = p.holder.worldToLocal(v.headfront.getWorldPosition(_vB)).sub(cab); frente.y = 0; frente.normalize();
  const costas = p.holder.worldToLocal(v.Spine02.getWorldPosition(_vC));
  v.capacete.position.copy(cab).addScaledVector(frente, -0.01); v.capacete.position.y += 0.1;
  v.capacete.rotation.y = Math.atan2(frente.x, frente.z);
  v.escudo.position.copy(costas).addScaledVector(frente, -0.17);
  v.escudo.rotation.y = Math.atan2(frente.x, frente.z);
}
function prepararPelotao() {
  pelotao = prova ? PL.criarPelotao(prova.parque ? NPC_PARQUE : NPC_TOTAL, estado.paceBase || R.PACE_BASE, Math.random, LG.limitesNPC(LG.divisaoPorXp(perfil.xp || 0))) : [];
  const n = npcModelos.length ? npcVisiveis() : 0;
  while (npcPool.length < n) npcPool.push(criarNpc(npcPool.length));
  for (const p of npcPool) { p.npc = null; p.holder.visible = false; }
  estado.posicao = null;
}
// corrida de conscientização (prova no parque): cachorro correndo junto, preso na cintura por uma guia
const matGuiaCao = new THREE.LineBasicMaterial({ color: 0xe53935 });
const CORES_CAO = [0xffffff, 0x3a3a3a, 0xd9a066, 0x9a6a40, 0xb8b8b8]; // mesmo modelo, pelagens diferentes (reserva)
// raças da corrida do parque (Meshy, reduzidas a ~10 mil triângulos com a textura refeita). Na prova do parque a largada
// espera por elas (corredores com cachorro); nas outras (menos o autódromo) baixam ao fundo, sem segurar a largada, e
// variam o cachorro que cruza a rua
const RACAS_CAO = [
  { id: 'border-collie', nome: 'Border Collie', mesmoDoJogo: true }, // o cachorro 3D principal do jogo (cao-meshy.glb)
  { id: 'cao-1', nome: 'Caramelo', altura: 0.88 },
  { id: 'cao-2', nome: 'Dobermann', altura: 1.0 },
  { id: 'cao-3', nome: 'Labrador', altura: 0.95 },
  { id: 'cao-4', nome: 'Weimaraner', altura: 1.0 }
];
const racasModelo = {}; // id -> malha com esqueleto do jogo
let racasPedidas = null; // promessas do download (uma por raça)
function carregarRacas(prender = true) {
  // já pedidas ao fundo e agora a prova do parque: a largada passa a esperar pelas que ainda estão chegando
  if (racasPedidas) { if (prender) racasPedidas.forEach(emPreparo); return; }
  racasPedidas = RACAS_CAO.map((r) => r.mesmoDoJogo ? caoPronto.then(() => { if (caoModelo) racasModelo[r.id] = caoModelo; }) : gltfLoader.loadAsync(`/modelos/${r.id}.glb`).then((g) => {
    prepararMalhaAtleta(g.scene);
    racasModelo[r.id] = rigarQuadrupede(g.scene, r.altura, { inverter: !!r.inverter });
  }).catch((e) => console.warn('cachorro', r.id, e)));
  if (prender) racasPedidas.forEach(emPreparo);
}
const racasProntas = () => RACAS_CAO.filter((r) => racasModelo[r.id]).map((r) => r.id);
// parceiro de corrida (prova do parque): um id de RACAS_CAO ou 'nenhum'; começa com o border collie
let parceiroCao = (() => { try { const v = localStorage.getItem('mapmove-parceiro'); return v && v !== 'aleatorio' ? v : 'border-collie'; } catch { return 'border-collie'; } })();
function sortearParceiro() {
  if (parceiroCao === 'nenhum') return null;
  const prontas = racasProntas();
  if (prontas.includes(parceiroCao)) return parceiroCao;
  return prontas[0] || (caoModelo ? 'reserva' : null); // a raça escolhida não carregou: a primeira pronta
}
const PONTOS_GUIA = 12;
function novoCaoJunto(escala, cor = 0xffffff, modelo = caoModelo) {
  const malha = clonarComOssos(modelo), g = new THREE.Group(); g.add(malha); g.scale.setScalar(escala);
  malha.traverse((o) => { if (!o.isMesh) return; o.castShadow = true; o.frustumCulled = false; if (cor !== 0xffffff) { o.material = o.material.clone(); o.material.color.multiply(new THREE.Color(cor)); } });
  const guia = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(PONTOS_GUIA * 3), 3)), matGuiaCao);
  guia.frustumCulled = false;
  const sombra = sombraContato(1.15, 0.5); g.add(sombra); // frente do cachorro = +x
  return { g, malha, guia, sombra };
}
// guia frouxa: barriga para baixo no meio, maior quando o cachorro chega perto
function ligarGuia(guia, a, b, comp = 1.9) {
  const p = guia.geometry.attributes.position, d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const barriga = 0.12 + Math.max(0, comp - d) * 0.45;
  for (let i = 0; i < PONTOS_GUIA; i++) {
    const k = i / (PONTOS_GUIA - 1);
    p.setXYZ(i, a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - Math.sin(Math.PI * k) * barriga, a[2] + (b[2] - a[2]) * k);
  }
  p.needsUpdate = true;
}
// um em cada quatro corredores do pelotão leva cachorro, cada um de uma cor (referencial do boneco: frente = -z)
function caoDoNpc(p, k, dt) {
  const prontas = racasProntas(), quer = !!prova?.parque && (prontas.length > 0 || !!caoModelo) && k % 4 === 1;
  if (quer && !p.cao) {
    // raça sorteada para cada corredor; sem as raças, o cachorro de reserva com outra pelagem
    p.cao = prontas.length ? novoCaoJunto(0.78, 0xffffff, racasModelo[prontas[Math.floor(Math.random() * prontas.length)]])
      : novoCaoJunto(0.78, CORES_CAO[(k >> 2) % CORES_CAO.length]);
    p.cao.g.position.set(0.9, 0, -1.2); p.cao.g.rotation.y = Math.PI / 2;
    p.holder.add(p.cao.g, p.cao.guia); ligarGuia(p.cao.guia, [0.2, 1.0, 0], [0.9, 0.5, -1.55]);
  }
  if (!p.cao) return;
  p.cao.g.visible = p.cao.guia.visible = quer;
  if (quer) animarQuadrupede(p.cao.malha, relogio.elapsedTime + k, estado.modo === 'jogando');
}
let caoJunto = null;
const _quadril = new THREE.Vector3();
function quadrilDoCorredor() {
  const m = corredor.atleta?.atual?.model;
  if (!m) return null;
  if (m.userData.quadril === undefined) { let b = null; m.traverse((o) => { if (!b && o.isBone && /hips|pelvis/i.test(o.name)) b = o; }); m.userData.quadril = b; }
  return m.userData.quadril ? m.userData.quadril.getWorldPosition(_quadril) : null;
}
function desenharCaoJunto(chao, dt) {
  const s = estado, id = s.parceiro, modelo = id === 'reserva' ? caoModelo : racasModelo[id];
  const quer = !!prova?.parque && !!modelo && ['jogando', 'contagem', 'fim'].includes(s.modo);
  if (caoJunto && caoJunto.id !== id && quer) { scene.remove(caoJunto.g, caoJunto.guia); caoJunto = null; } // trocou de parceiro
  if (quer && !caoJunto) { caoJunto = novoCaoJunto(0.82, id === 'reserva' ? 0xd9a066 : 0xffffff, modelo); caoJunto.id = id; scene.add(caoJunto.g, caoJunto.guia); }
  if (!caoJunto) return;
  caoJunto.g.visible = caoJunto.guia.visible = quer;
  if (!quer) return;
  const [fx, fz] = frente(s.ang), [rx, rz] = direita(s.ang);
  // o cachorro vai à frente, no ritmo do corredor (qualquer velocidade); só a posição em relação a ele se ajeita com
  // atraso, então nas viradas ele demora um pouco a mudar de lado, mas nunca fica para trás
  const ox = rx * 0.9 + fx * 2.6, oz = rz * 0.9 + fz * 2.6, c = caoJunto;
  if (!c.pos || !c.off || Math.hypot(s.x + c.off.x - c.pos.x, s.z + c.off.z - c.pos.z) > 8) {
    c.off = { x: ox, z: oz }; c.pos = { x: s.x + ox, z: s.z + oz, ang: s.ang, y: 0 };
  }
  const k = Math.min(1, (dt || 0.016) * 3.5);
  c.off.x += (ox - c.off.x) * k; c.off.z += (oz - c.off.z) * k;
  c.pos.x = s.x + c.off.x; c.pos.z = s.z + c.off.z;
  c.pos.ang += difAngulo(s.ang, c.pos.ang) * Math.min(1, (dt || 0.016) * 3);
  // pula junto: acompanha a altura do salto do corredor, um instante depois
  c.pos.y += (s.y - c.pos.y) * Math.min(1, (dt || 0.016) * 12);
  c.g.position.set(c.pos.x, chao + c.pos.y, c.pos.z); c.g.rotation.y = Math.PI / 2 - c.pos.ang;
  c.sombra.position.y = 0.03 - c.pos.y / c.g.scale.y; // a sombra fica no chão quando ele pula
  animarQuadrupede(c.malha, relogio.elapsedTime, s.modo === 'jogando' && s.v > 0.3 && c.pos.y < 0.1);
  const [cx, cz] = frente(c.pos.ang);
  // a guia sai da cintura do corredor (osso do quadril do boneco, que acompanha a passada), um pouco à frente e à
  // direita, colada ao corpo; sem o boneco 3D, um ponto fixo na altura da cintura
  const q = quadrilDoCorredor();
  const cintura = q ? [q.x + rx * 0.1 + fx * 0.08, q.y - 0.02, q.z + rz * 0.1 + fz * 0.08] : [s.x + rx * 0.12 + fx * 0.08, chao + s.y + 0.98, s.z + rz * 0.12 + fz * 0.08];
  ligarGuia(c.guia, cintura, [c.pos.x + cx * 0.35, chao + c.pos.y + 0.52, c.pos.z + cz * 0.35], 2.8);
}

// prova no parque (40 inscritos): metade dos bonecos para quem está perto (até 60 m) e metade para quem está longe
// (até 300 m, espalhados), para ver os dois; quem já tem boneco continua enquanto estiver no alcance (não pisca)
function escolherNoParque(s, n) {
  const noAlcance = (c) => c.s > s.s - 12 && c.s < s.s + 300, perto = (c) => c.s - s.s < 60;
  const lista = [];
  for (const p of npcPool) if (p.npc && noAlcance(p.npc) && lista.length < n) lista.push(p.npc);
  const vagasPerto = Math.ceil(n / 2);
  const cand = pelotao.filter((c) => noAlcance(c) && !lista.includes(c));
  const pertos = cand.filter(perto).sort((a, b) => Math.abs(a.s - s.s) - Math.abs(b.s - s.s));
  const longes = cand.filter((c) => !perto(c)).sort((a, b) => a.s - b.s);
  for (const c of pertos) { if (lista.length >= n || lista.filter(perto).length >= vagasPerto) break; lista.push(c); }
  for (const c of longes) {
    if (lista.length >= n) break;
    if (lista.some((o) => !perto(o) && Math.abs(o.s - c.s) < 15)) continue; // longe: espalhados
    lista.push(c);
  }
  for (const c of pertos) { if (lista.length >= n) break; if (!lista.includes(c)) lista.push(c); } // sobrou vaga
  return lista;
}

function desenharPelotao(dt) {
  const s = estado, n = Math.min(npcPool.length, npcVisiveis());
  // os mais perto do corredor (um pouco atrás até bem à frente) ganham um boneco
  // quem vem à frente ganha boneco primeiro e de longe (até ~240 m), para não "brotar" perto; atrás, só os colados (1 em 6 bonecos)
  const perto = prova?.parque ? escolherNoParque(s, n) : (() => {
    const naLinha = !!prova?.interlagos && s.modo === 'contagem'; // na contagem todos estão atrás da linha: sem isso o pelotão só aparecia no VAI
    const atras = pelotao.filter((c) => c.s <= s.s && c.s > s.s - 12).sort((a, b) => b.s - a.s).slice(0, naLinha ? n : Math.max(1, Math.floor(n / 6)));
    const frente = pelotao.filter((c) => c.s > s.s && c.s < s.s + 240).sort((a, b) => a.s - b.s).slice(0, n - atras.length);
    return [...frente, ...atras];
  })();
  const usados = new Set(perto);
  for (const p of npcPool) if (p.npc && !usados.has(p.npc)) { p.npc = null; p.holder.visible = false; }
  for (const c of perto) {
    let p = npcPool.find((q) => q.npc === c);
    if (!p) { p = npcPool.slice(0, n).find((q) => !q.npc); if (!p) continue; p.npc = c; }
    const e = emVolta(c.s), [rx, rz] = direita(e.ang);
    p.holder.position.set(e.x + rx * c.d, e.y + (c.y || 0), e.z + rz * c.d); // c.y: pulando um obstáculo
    p.holder.rotation.y = -e.ang;
    p.holder.visible = true;
    caoDoNpc(p, npcPool.indexOf(p), dt);
    // passada no mesmo critério da do jogador (antes seguia o pace base do jogador e o pelotão "patinava")
    p.mixer.update(s.modo === 'jogando' ? dt * BN.ritmoAnimNpc({ pace: c.pace, paceRef: R.PACE_BASE, rapidez: rapidez(), fator: PL.fatorTropecoNpc(c), cadencia: p.jeito.cadencia, noAr: c.y > 0 }) : 0);
    vestirViking(p);
  }
  for (const p of npcPool) if (p.viking && !p.holder.visible) p.viking.capacete.visible = p.viking.escudo.visible = false;
  desenharLideres();
  if (prova?.terra || batedor.c) desenharBatedor(dt); // fazenda: cavaleiro batedor no lugar da moto
  if (prova?.terra) poeiraDoPelotao(dt);
}

// moto batedora com giroflex e carro líder com o cronômetro da prova, abrindo caminho para quem lidera
const lideres = (() => {
  const { moto, luzes } = criarMotoBatedora(); // src/motoBatedora.js
  moto.visible = false; scene.add(moto);
  const carro = new THREE.Group(); carro.visible = false; scene.add(carro);
  const c = document.createElement('canvas'); c.width = 256; c.height = 96;
  const texCrono = new THREE.CanvasTexture(c);
  return { moto, luzes, carro, c, texCrono, montado: false, seg: -1 };
})();
function desenharLideres() {
  const s = estado, L = lideres;
  const ativo = !!prova && !prova.parque && !prova.terra && (s.modo === 'jogando' || s.modo === 'contagem'); // no parque e na fazenda não há carro líder nem moto
  const frente = ativo ? PL.lider(pelotao, s.s) : 0;
  if (ativo && !L.montado && PROPS['carro-picape']?.modelo) {
    const m = prop('carro-picape');
    const painel = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.56), new THREE.MeshBasicMaterial({ map: L.texCrono }));
    painel.position.set(-1.2 / m.scale.x, 2.1 / m.scale.x, 0); painel.rotation.y = -Math.PI / 2; painel.scale.setScalar(1 / m.scale.x);
    m.add(painel); L.painel = painel;
    const suporte = malha(G.caixa, mat(0x222222), -1.2 / m.scale.x, 1.75 / m.scale.x, 0); suporte.scale.set(0.1 / m.scale.x, 0.5 / m.scale.x, 1.6 / m.scale.x); m.add(suporte);
    L.carro.add(m); L.montado = true;
  }
  if (cidadeNova && L.montado && !L.leve) { L.leve = true; juntarPecas(L.carro, [L.painel]); } // 87 peças da picape: 1 desenho por cor
  const pos = (obj, sAlvo, giro) => {
    const e = emEst(sAlvo), [rx, rz] = direita(e.ang);
    // capivara baterista no meio da rua (elevado da Meia): passam pela direita dela, abrindo aos poucos
    const db = baterista.s == null ? 99 : Math.abs(sAlvo - baterista.s), k = Math.max(0, Math.min(1, (30 - db) / 22)), d = 0.6 + 2.9 * k * k * (3 - 2 * k);
    obj.position.set(e.x + rx * d, e.y, e.z + rz * d); obj.rotation.y = -e.ang + giro;
    obj.visible = ativo && sAlvo > s.s - 15 && sAlvo < s.s + 220;
  };
  // a moto batedora abre caminho bem na sua frente (ou na frente do líder, se você estiver lá na ponta)
  pos(L.moto, Math.min(frente + 28, s.s + 38), 0);
  pos(L.carro, frente + 52, Math.PI / 2);
  // Interlagos: no lugar da picape do cronômetro, o safety car (entra na pit lane em cada volta e volta mais adiante)
  if (prova?.interlagos) {
    if (!L.sc) { L.sc = modeloSafetyCar(); L.sc.visible = false; scene.add(L.sc); L.scEst = { gap: 52 }; L.scT = s.t; }
    if (s.t < L.scT || !ativo) L.scEst = { gap: 52 };
    const p = posicaoSafetyCar(frente, IE.comprimentoDaVolta(pista.total), L.scEst, Math.max(0, Math.min(0.1, s.t - L.scT)));
    L.scT = s.t;
    const e = emVolta(p.s), [rx, rz] = direita(e.ang);
    L.sc.position.set(e.x + rx * p.d, e.y, e.z + rz * p.d);
    L.sc.rotation.y = -e.ang - Math.atan(p.giro || 0); // descendo para a pit lane, a frente aponta para onde ele vai
    L.sc.visible = ativo && p.s > s.s - 15 && p.s < s.s + 260;
    piscarSafetyCar(L.sc, s.t);
    L.carro.visible = false;
  } else if (L.sc) L.sc.visible = false;
  const pisca = Math.floor(s.t * 6) % 2;
  L.luzes[0].visible = !!pisca; L.luzes[1].visible = !pisca;
  // cronômetro da prova no carro (atualiza uma vez por segundo)
  const seg = Math.floor(s.tempoReal || 0);
  if (L.carro.visible && seg !== L.seg) {
    L.seg = seg;
    const g = L.c.getContext('2d');
    g.fillStyle = '#0b0b0b'; g.fillRect(0, 0, 256, 96);
    g.fillStyle = '#ffde3b'; g.font = 'bold 62px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(R.formatarTempo(seg), 128, 50);
    L.texCrono.needsUpdate = true;
  }
}

function animarAtleta(c, dt, { anim, ritmo = 1, noAr = false, agachado = false }) {
  const a = c.atleta;
  if (!a?.atual && !a?.partes.correr) return false;
  trocarAnimacao(c, anim);
  const parte = a.atual;
  if (!parte) return false;
  parte.acao.timeScale = anim === 'pular' && a.partes.pular ? (SALTO_ANIM.ate - SALTO_ANIM.de) / SALTO_ANIM.duracao : noAr ? 0.25 : ritmo;
  parte.mixer.update(dt);
  a.holder.scale.y = agachado ? 0.62 : 1;
  a.holder.rotation.x = agachado ? 0.35 : noAr && !(anim === 'pular' && a.partes.pular) ? -0.15 : 0;
  return true;
}

function animarCorredor(c, fase, { noAr = false, agachado = false, parado = false } = {}) {
  c.corpo.scale.y = agachado ? 0.58 : 1;
  if (noAr) {
    c.pernas[0].rotation.x = 1.0; c.joelhos[0].rotation.x = -1.6;
    c.pernas[1].rotation.x = -0.5; c.joelhos[1].rotation.x = -1.1;
    c.bracos[0].rotation.x = -1.1; c.bracos[1].rotation.x = 0.9;
    c.cotovelos[0].rotation.x = c.cotovelos[1].rotation.x = 1.0;
    c.corpo.position.y = 0;
    return;
  }
  const s = parado ? 0 : Math.sin(fase);
  for (let i = 0; i < 2; i++) {
    const lado = i === 0 ? 1 : -1;
    c.pernas[i].rotation.x = s * 0.85 * lado;
    c.joelhos[i].rotation.x = -Math.max(0, -s * lado) * 1.5 - 0.15;
    c.bracos[i].rotation.x = -s * 0.75 * lado;
    c.cotovelos[i].rotation.x = 1.25;
  }
  c.corpo.position.y = parado ? 0 : Math.abs(Math.cos(fase)) * 0.12;
  c.corpo.rotation.x = agachado ? 0.5 : 0.12;
}

// ─── CENÁRIO ──────────────────────────────────────────────────────────────────

// Corrida de Campinas: torcida dividida, um trecho da grade alvinegro e outro alviverde (só as cores, sem escudo,
// nome de time nem marca)
const TORCIDAS_CAMPINAS = [[0x161616, 0xf7f7f7], [0x1f8a3c, 0xf7f7f7]];
// gente feita no código (bonecos.js): pernas, tronco, braços, cabelo e rosto sorrindo, em poses variadas. O primeiro
// filho é o tronco (o fiscal e os voluntários trocam o material dele pelo colete laranja)
function torcedor(cores = null, pose = 'baixo', colete = null) {
  return BN.pessoa(BN.sortearPessoa(Math.random, cores), pose, { colete });
}

// grade da torcida no limite da calçada; o grupo fica na borda (d = ±7,7) e as pessoas atrás
function segmentoTorcida(lado) {
  const g = new THREE.Group();
  const placa = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 0.9), escolher(matsFaixa));
  placa.position.set(0, 0.7, 0); placa.rotation.y = -lado * Math.PI / 2; g.add(placa);
  const topo = malha(G.caixa, mat(0xdfe6ee), 0, 1.2, 0); topo.scale.set(0.08, 0.08, 6.6); g.add(topo);
  g.add(OBJ.gradeTorcida()); // montantes, pés e travessa de baixo da grade (entra no achatar: nenhum desenho a mais)
  const cores = prova?.campinas ? escolher(TORCIDAS_CAMPINAS) : null;
  const modelo = cores ? null : prop('torcedor'); // em Campinas, só os de cor de time
  if (modelo) {
    modelo.position.set(lado * aleat(0.7, 1.2), 0, aleat(-1.5, 1.5));
    modelo.rotation.y = (lado > 0 ? Math.PI : 0) + aleat(-0.4, 0.4);
    g.add(modelo);
  }
  // a torcida se mexe (pula, balança, acena com a bandeirinha): achatarTorcida grava quem é quem para o shader
  const pessoas = [];
  for (let i = modelo ? 1 : 0; i < (modelo ? 3 : 4); i++) {
    const pose = BN.sortearPose();
    const p = torcedor(cores, pose);
    // quem se apoia na grade fica colado nela
    p.position.set(lado * (pose === 'grade' ? aleat(0.55, 0.7) : aleat(0.7, 2.2)), 0, -2.6 + i * 1.7 + aleat(0, 0.4));
    p.rotation.y = -lado * Math.PI / 2 + aleat(-0.3, 0.3);
    g.add(p);
    pessoas.push({ grupo: p, modo: BN.modoDaPose(pose), fase: aleat(0, Math.PI * 2) });
  }
  // qualidade alta (pedido de 20/12): mais público, uma segunda fileira atrás da primeira (sem apoiar na grade).
  // Entra no mesmo achatar da torcida: mais triângulos, nenhum desenho a mais
  if (nivel === 0) for (let i = 0; i < 3; i++) {
    const pose = ((q) => (q === 'grade' ? 'acena' : q))(BN.sortearPose());
    const p = torcedor(cores, pose);
    p.position.set(lado * aleat(2.5, 3.4), 0, -2.2 + i * 2 + aleat(-0.3, 0.3));
    p.rotation.y = -lado * Math.PI / 2 + aleat(-0.3, 0.3);
    g.add(p);
    pessoas.push({ grupo: p, modo: BN.modoDaPose(pose), fase: aleat(0, Math.PI * 2) });
  }
  g.userData.pessoas = pessoas;
  return g;
}

const VERDES = [0x2f9e44, 0x3cb371, 0x4caf50, 0x2e7d32, 0x5bbf4a];
function arvore(escala = 1) {
  const g = new THREE.Group();
  const madeira = mat(0x8a5a2b);
  const tronco = malha(G.tronco, madeira, 0, 1.3, 0); tronco.scale.set(1, 2.6, 1); g.add(tronco);
  for (const lado of [-1, 1]) {
    const ramo = malha(G.tronco, madeira, lado * 0.32, 2.35, 0); ramo.scale.set(0.5, 0.9, 0.5); ramo.rotation.z = -lado * 0.7; g.add(ramo);
  }
  const base = escolher(VERDES);
  for (const [x, y, z, r] of [[0, 3.0, 0, 1.2], [0.75, 2.65, 0.2, 0.82], [-0.7, 2.7, -0.15, 0.88], [0.1, 3.65, 0.1, 0.8], [0, 2.55, -0.65, 0.75], [-0.15, 2.6, 0.7, 0.72]]) {
    const c = malha(G.copa, mat(Math.random() < 0.6 ? base : escolher(VERDES)), x, y, z);
    c.scale.setScalar(r * aleat(0.9, 1.1)); c.rotation.set(aleat(0, 3), aleat(0, 3), 0); g.add(c);
  }
  g.scale.setScalar(escala);
  g.userData.balanca = true;
  return g;
}

function palmeira() {
  const g = new THREE.Group();
  const tronco = malha(G.cilindro, mat(0x9c7b4f), 0, 2.6, 0); tronco.scale.set(0.16, 5.2, 0.16); tronco.rotation.z = 0.08; g.add(tronco);
  const folha = mat(0x2e8b57);
  for (let i = 0; i < 7; i++) {
    const f = malha(G.esfera, folha, 0, 5.3, 0); f.scale.set(1.5, 0.12, 0.35);
    f.rotation.y = (i / 7) * Math.PI * 2; f.rotation.z = -0.35; f.translateX(1.1); g.add(f);
  }
  g.userData.balanca = true;
  return g;
}

function predio(baixo = false) {
  const h = baixo ? aleat(5, 10) : aleat(7, 22), w = aleat(6, 10), d = aleat(6, 9);
  const cores = [0xf4d7b5, 0xd6e4f0, 0xf7f1e3, 0xe8c4a0, 0xcfe8d5, 0xf0d0d8];
  const map = texJanelas.clone(); map.needsUpdate = true; map.repeat.set(Math.round(w / 2), Math.round(h / 4));
  const o = new THREE.Mesh(G.caixa, new THREE.MeshStandardMaterial({ color: escolher(cores), map, roughness: 0.9 }));
  o.scale.set(d, h, w); o.position.y = h / 2;
  const g = new THREE.Group(); g.add(o);
  return g;
}

// ─── PISTA (FITAS DE RUA, CALÇADA E GRAMA SEGUINDO O PERCURSO) ────────────────

let pista = new PistaReta();
let prova = null; // { nome, rotulo, total } quando é percurso real
let visual = new THREE.Group();
scene.add(visual);
const fundo = new THREE.Group();
scene.add(fundo);
{
  const morroMat = new THREE.MeshStandardMaterial({ color: 0x5f8f5a, roughness: 1, fog: false });
  for (const [x, z, sx, sy, sz] of [[-34, -330, 9, 30, 9], [-20, -350, 14, 16, 12], [38, -340, 11, 34, 10], [52, -360, 20, 18, 14]]) {
    const m = new THREE.Mesh(G.esfera, morroMat); m.position.set(x, 0, z); m.scale.set(sx, sy, sz); fundo.add(m);
  }
  const cristo = malha(G.caixa, new THREE.MeshStandardMaterial({ color: 0xf2f2f2, fog: false }), 38, 35.5, -340);
  cristo.scale.set(0.6, 3, 0.6); fundo.add(cristo);
  const bracos = malha(G.caixa, cristo.material, 38, 36.4, -340); bracos.scale.set(3.4, 0.45, 0.5); fundo.add(bracos);
}

// posição da pista também antes da largada e depois da chegada (segue reto)
const emEst = (s) => posicaoEstendida(pista, s);
// Interlagos: quem já cruzou a chegada (pelotão, safety car) segue pela pista, no começo da volta; reto, atravessava o muro da reta.
// Só o desenho: o metro da prova de cada um não muda. A diferença de poucos metros entre a chegada e a largada some em 25 m
const emVolta = (s) => {
  if (!prova?.interlagos || !(s > pista.total)) return emEst(s);
  const u = s - pista.total, a = pista.em(0), b = pista.em(pista.total), [fx, fz] = frente(a.ang), ds = (b.x - a.x) * fx + (b.z - a.z) * fz, e = pista.em(Math.max(0, u + ds)), k = Math.max(0, 1 - u / 25);
  if (u + ds < 0) return emEst(s);
  const c = pista.em(Math.max(0, ds)); return { ...e, x: e.x + (b.x - c.x) * k, y: e.y + (b.y - c.y) * k, z: e.z + (b.z - c.z) * k };
};

// quanto o percurso vira (rad) de um pouco atrás até alguns metros à frente de s: mede curvas fechadas e retornos.
// Guardado a cada 4 m (o pelotão inteiro consulta a cada quadro); zera quando a pista muda.
let cacheCurva = new Map(), pistaDaCurva = null;
function curvaEm(s) {
  if (pistaDaCurva !== pista) { cacheCurva = new Map(); pistaDaCurva = pista; }
  const k = Math.round(s / 4);
  let c = cacheCurva.get(k);
  if (c === undefined) {
    const s0 = k * 4, atras = emEst(s0 - R.CURVA.atras).ang, aqui = emEst(s0).ang;
    c = 0;
    for (const m of R.CURVA.olhar) {
      const a = emEst(s0 + m).ang;
      c = Math.max(c, Math.abs(difAngulo(a, atras)), Math.abs(difAngulo(a, aqui)));
    }
    cacheCurva.set(k, c);
  }
  return c;
}

// (Interlagos: menos da metade da força; a reta dos boxes é desenhada lisa, e o asfalto azul e vinho parecia mancha. A subida continua no painel)
// (Run for Girls: sem a cor. Com a ida e a volta lado a lado, uma mão sobe e a outra desce: vinho de um lado e azul do outro parecia asfalto trocado)
const corInclinacao = (inc, out) => {
  if (prova?.maosSeparadas) return out.setRGB(1, 1, 1);
  if (prova?.mundoVivo) inc = Math.sign(inc) * (0.01 + Math.max(0, Math.min(0.06, Math.abs(inc) - 0.01)) * 0.3); // asfalto de foto: 1% de subida virava asfalto marrom; fica só um tom nas ladeiras de verdade
  if (prova?.interlagos) inc = Math.sign(inc) * (0.01 + Math.max(0, Math.min(0.06, Math.abs(inc) - 0.01)) * 0.4);
  if (inc > 0.01) { const f = Math.min(1, (inc - 0.01) / 0.06); out.setRGB(1, 1 - f * 0.48, 1 - f * 0.6); }
  else if (inc < -0.01) { const f = Math.min(1, (-inc - 0.01) / 0.06); out.setRGB(1 - f * 0.5, 1 - f * 0.25, 1); }
  else out.setRGB(1, 1, 1);
  return out;
};

// faixa (rua, calçada, grama...) entre os afastamentos d0..d1 ao longo das amostras; a planta (com os limites que
// evitam invadir outro trecho do percurso) vem de planoFita em src/faixas.js, a mesma que o checador usa
function fita(amostras, d0, d1, material, { vCada = 8, dy = 0, inclinacao = false, semLimite = false, uDe = null, pula = null } = {}) {
  const n = amostras.length;
  const { xz, u, ativo } = planoFita(amostras, d0, d1, { semLimite });
  const pos = new Float32Array(n * 2 * 3), uv = new Float32Array(n * 2 * 2), cor = inclinacao ? new Float32Array(n * 2 * 3) : null;
  const c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const a = amostras[i];
    if (cor) corInclinacao(a.inclinacao, c);
    for (let k = 0; k < 2; k++) {
      const j = i * 2 + k;
      pos[j * 3] = xz[i * 4 + k * 2]; pos[j * 3 + 1] = a.y + dy; pos[j * 3 + 2] = xz[i * 4 + k * 2 + 1];
      // uDe = [a, b]: a textura vai de a até b (rua desenhada em partes continua com o tracejado no lugar)
      uv[j * 2] = uDe && typeof d0 === 'number' && typeof d1 === 'number' ? (d0 + u[j] * (d1 - d0) - uDe[0]) / (uDe[1] - uDe[0]) : u[j];
      uv[j * 2 + 1] = a.s / vCada;
      if (cor) { cor[j * 3] = c.r; cor[j * 3 + 1] = c.g; cor[j * 3 + 2] = c.b; }
    }
  }
  const idx = [];
  for (let i = 0; i < n - 1; i++) { if (!ativo[i] || pula?.(amostras[i].s, amostras[i + 1].s)) continue; const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  if (cor) geo.setAttribute('color', new THREE.BufferAttribute(cor, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, material);
  m.receiveShadow = true;
  m.userData.ativo = ativo; // trechos desenhados (a malha urbana pergunta onde a calçada da prova abre)
  return m;
}

// nos zigue-zagues a grama de um trecho cobre a rua de outro: rua e calçada sempre por cima
// o polygonOffset com fator alto cobria a parte de baixo dos carros e do corredor (pareciam afundados no asfalto)
const matRua = new THREE.MeshStandardMaterial({ map: texAsfalto, roughness: 0.95, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 });
// linha azul da prova: faixa própria logo por baixo do asfalto (polygonOffset menor que o da rua). A rua é desenhada
// em partes que deixam livre a faixa da borda; onde a rua de outra passagem do percurso passa por cima (retornos,
// largada dentro de um retorno, ida e volta encostadas), o asfalto dela cobre a linha e não sobra "borda no meio da rua"
const BORDA_AZUL = [3.48, 3.72];
const matBordaAzul = new THREE.MeshStandardMaterial({ color: 0x1e88ff, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -3 });
// amostras (por s) em que o ponto a d metros do eixo cai no asfalto de outra passagem que cruza esta (mais de ~25° entre as duas)
function naRuaDeOutra(amostras, d, L = R.MEIA_RUA - 0.45) {
  const S = pista.s, X = pista.x, Z = pista.z, n = X.length, some = new Set(), juntas = !!prova?.separadas; // mãos separadas que se juntam na esquina chegam quase de lado (2 a 6°): sobrava calçada até 1,2 m para dentro da rua
  amostras.forEach((a, i) => {
    const b = amostras[Math.min(amostras.length - 1, i + 1)], [rx, rz] = direita(a.ang), [tx, tz] = direita(b.ang), da = juntas && a.lat ? limitarLateral(a.lat, d) : d, db = juntas && b.lat ? limitarLateral(b.lat, d) : d;
    for (const f of juntas || prova?.vikings ? [0.1, 0.5, 0.9] : [0.5]) { if (some.has(a.s)) break; const g = 1 - f, px = (a.x + rx * da) * g + (b.x + tx * db) * f, pz = (a.z + rz * da) * g + (b.z + tz * db) * f;
    for (let j = 0; j < n - 1; j++) {
      const ex = px - X[j], ez = pz - Z[j]; if (ex > 9 || ex < -9 || ez > 9 || ez < -9) continue; const mesma = Math.abs(S[j] - a.s) < 40; if (mesma && !prova?.meiaSP && !prova?.vikings) continue;
      const ux = X[j + 1] - X[j], uz = Z[j + 1] - Z[j], l2 = ux * ux + uz * uz || 1, t = Math.max(0, Math.min(1, (ex * ux + ez * uz) / l2)), longe = Math.hypot(ex - ux * t, ez - uz * t); if (longe > L) continue;
      if (mesma) { if (longe < Math.abs(d) - 0.4) { some.add(a.s); break; } continue; } // curva muito fechada (alça do Minhocão): por dentro dela a linha dobrava e virava rabisco no meio da rua
      if (Math.abs(ux * rx + uz * rz) / Math.sqrt(l2) > (juntas ? -1 : prova?.meiaSP || prova?.vikings ? 0.06 : 0.42)) { some.add(a.s); break; }
    } }
  });
  return some;
}
function ruaComBorda(amostras, grupo, opts) {
  if (pistaDeCorrida()) { grupo.add(fita(amostras, -R.MEIA_RUA, R.MEIA_RUA, matPistaCorrida(), { ...opts, uDe: [-R.MEIA_RUA, R.MEIA_RUA] })); linhasBrancasF1(amostras, grupo); zebrasDoAutodromo(amostras, grupo); return; }
  const [b0, b1] = BORDA_AZUL, M = R.MEIA_RUA, o = { ...opts, uDe: [-M, M] }, mr = prova?.parque ? matTrilha : prova?.terra ? matTerra : matRua;
  const mb = prova?.parque ? matMeioFio : prova?.terra ? matTerra : matBordaAzul; // no parque, meio-fio verde no lugar da linha azul
  const ob = prova?.terra ? o : {}; // na terra não há linha: a faixa da borda continua a textura da estrada
  if ((cidadeNova || prova?.calcadaCede) && Number.isFinite(pista.total)) { // esquina em que a prova passa duas vezes (Ipiranga com São João): a linha de uma passagem atravessava a rua da outra
    grupo.add(fita(amostras, -b0, b0, mr, o));
    for (const lado of [1, -1]) {
      const de = (a, b) => (lado > 0 ? [a, b] : [-b, -a]), some = naRuaDeOutra(amostras, lado * (b0 + b1) / 2), pula = (a) => some.has(a), liso = 1.5 * lado; // liso: pedaço da textura sem a linha branca da beira
      grupo.add(fita(amostras, ...de(b0, b1), mb, { pula }), fita(amostras, ...de(b1, M), mr, { ...o, pula }));
      if (some.size) grupo.add(fita(amostras, ...de(b0, M), mr, { ...o, uDe: [liso - M, liso + M], pula: (a) => !pula(a) }));
    }
    return;
  }
  const partes = [[-b0, b0, mr, o], [b1, M, mr, o], [-M, -b1, mr, o], [b0, b1, mb, ob], [-b1, -b0, mb, ob]];
  for (const [d0, d1, m, op] of partes) grupo.add(fita(amostras, d0, d1, m, op));
}
// remendo dos buracos que a fita deixa perto do eixo (buracosDaRua em src/faixas.js): um quadrado de asfalto em cada
// ponto sem rua, 1 cm abaixo da fita (onde encosta nela, a fita fica por cima), com a mesma textura e cor
function remendosDaRua(amostras, grupo) {
  const [b0, b1] = BORDA_AZUL, M = R.MEIA_RUA;
  const bur = buracosDaRua(amostras, pista, [[-b0, b0], [b1, M], [-M, -b1], [b0, b1], [-b1, -b0]], { juntar: prova?.maosSeparadas ? 12 : 0 });
  if (!bur.length) return;
  if (cidadeNova) { visual.userData.buracos = bur; grupo.add(remendosEmLeque(bur, matRua)); return; }
  const pos = [], uv = [], cor = [], idx = [], c = new THREE.Color();
  for (const { s, d0, d1 } of bur) {
    const base = pos.length / 3;
    for (const sv of [Math.max(0, s - 0.5), Math.min(pista.total, s + 0.5)]) {
      const q = pista.em(sv), [rx, rz] = direita(q.ang);
      corInclinacao(q.inclinacao || 0, c);
      for (const d of [d0, d1]) { pos.push(q.x + rx * d, q.y - 0.01, q.z + rz * d); uv.push((d + M) / (2 * M), sv / 8); cor.push(c.r, c.g, c.b); }
    }
    idx.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, pistaDeCorrida() ? matPistaCorrida() : prova?.parque ? matTrilha : prova?.terra ? matTerra : matRua); // Interlagos: asfalto da pista, não o de rua com tracejado
  m.receiveShadow = true;
  grupo.add(m);
}
// na cidade nova (esquinas de 90° em ladeira): o quadrado de um lado ao outro da quina torcia, subia até 24 cm por cima da pista e
// às vezes virava de cabeça para baixo (triângulo preto). Aqui ele gira com a pista, em passos curtos, na altura do ponto mais perto dela
function remendosEmLeque(bur, material, alto = -0.01) {
  const M = R.MEIA_RUA, N = 8, pos = [], uv = [], cor = [], idx = [], c = new THREE.Color();
  for (const { s, d0, d1 } of bur) {
    const base = pos.length / 3, C = Math.max(1, Math.ceil((d1 - d0) / 1.5));
    for (let i = 0; i <= N; i++) {
      const sv = Math.min(pista.total, Math.max(0, s - 0.5 + i / N)), q = pista.em(sv), [rx, rz] = direita(q.ang); corInclinacao(q.inclinacao || 0, c);
      for (let j = 0; j <= C; j++) { const d = d0 + (d1 - d0) * j / C, x = q.x + rx * d, z = q.z + rz * d, p = pista.pertoDe(x, z, 20), dy = p.y - q.y; pos.push(x, q.y + (dy < 0 && dy > -0.6 ? dy : 0) + alto, z); uv.push((d + M) / (2 * M), sv / 8); cor.push(c.r, c.g, c.b); }
    }
    for (let i = 0; i < N; i++) for (let j = 0; j < C; j++) { const a = base + i * (C + 1) + j, b = a + C + 1; for (const t of [[a, a + 1, b], [a + 1, b + 1, b]]) {
      const [p, q, r] = t.map((k) => k * 3), cima = (pos[q + 2] - pos[p + 2]) * (pos[r] - pos[p]) - (pos[q] - pos[p]) * (pos[r + 2] - pos[p + 2]); // para que lado o triângulo olha
      if (Math.abs(cima) > 1e-7) idx.push(...(cima > 0 ? t : [t[0], t[2], t[1]]));
    } }
  }
  const geo = new THREE.BufferGeometry(), n = pos.length / 3; geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(Float32Array.from({ length: n * 3 }, (_, k) => +(k % 3 === 1)), 3)); geo.setIndex(idx);
  const m = new THREE.Mesh(geo, material); m.receiveShadow = true; m.name = 'remendos'; return m;
}
const matCalcada = new THREE.MeshStandardMaterial({ map: texCalcada, roughness: 1, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
const matGrama = new THREE.MeshStandardMaterial({ map: texGrama, roughness: 1, depthWrite: false });
// Mundo Real na cidade: o asfalto gasto (remendos, rachaduras, óleo, brita) e a calçada de placas de concreto da rua
// de teste (teste-grafico/texturas.js), com relevo de luz (normal map). Nas outras provas voltam as texturas de sempre
let texRuaReal = null, texRuaFoto = null;
function ruaReal(ligar) {
  if (ligar && gfx2()) { // ?gfx=2: fotos de asfalto e calçada (placas de ~55 cm, a foto cobre 4,5 m)
    if (!texRuaFoto) {
      const a = { cor: texAsfaltoPista(), normal: texFoto('asfalto', { normal: true }) }, c = { cor: texFoto('calcada'), normal: texFoto('calcada', { normal: true }) };
      a.normal.wrapS = THREE.ClampToEdgeWrapping;
      for (const t of [c.cor, c.normal]) t.repeat.set((R.LIMITE_CALCADA - R.MEIA_RUA) / 4.5, 4 / 4.5);
      texRuaFoto = { a, c };
    }
    if (matRua.map === texRuaFoto.a.cor) return;
    matRua.map = texRuaFoto.a.cor; matRua.normalMap = texRuaFoto.a.normal; matRua.normalScale.set(0.8, 0.8);
    matCalcada.map = texRuaFoto.c.cor; matCalcada.normalMap = texRuaFoto.c.normal; matCalcada.normalScale.set(0.6, 0.6);
    matCalcada.roughness = 0.9; matRua.color.set(0xdde3ea); matCalcada.color.set(0xe4e8ec); // fotos um pouco quentes: puxa para o cinza
    // ruas do mapa (OSM, o começo da prova): mesma foto, repetindo a cada 8 m (asfalto) e 4 m (calçada, UV de 4 m)
    const aR = texFoto('asfalto'), aN = texFoto('asfalto', { normal: true }), cR = texFoto('calcada'), cN = texFoto('calcada', { normal: true });
    for (const t of [cR, cN]) t.repeat.set(4 / 4.5, 4 / 4.5);
    for (const m of [matRuaOSM, matRuaOSMToco, matAcostamentoOSM]) { m.map = aR; m.normalMap = aN; m.normalScale.set(0.8, 0.8); m.needsUpdate = true; }
    matRuaOSM.color.set(0xdde3ea); matRuaOSMToco.color.set(0xdde3ea);
    // avenidas de pista dupla (3 faixas): a mesma foto com o tracejado a cada terço (e as bordas brancas na outra pista)
    const faixas = (azul) => (g, w, h) => {
      const px = (x) => ((x + 4) / 8) * w;
      if (!azul) { g.fillStyle = 'rgba(255,255,255,0.8)'; for (const x of [-3.8, 3.8]) g.fillRect(px(x) - 8, 0, 16, h); }
      g.fillStyle = 'rgba(240,240,232,0.88)';
      for (const x of [-1.33, 1.33]) for (let y = 0; y < h; y += 512) g.fillRect(px(x) - 10, y + 60, 20, 280);
    };
    for (const [m, azul] of [[matRuaFaixas, true], [matRuaOutra, false]]) {
      const t = texAsfaltoPista(faixas(azul)); t.wrapS = THREE.RepeatWrapping; t.repeat.copy(m.map.repeat);
      m.map = t; m.normalMap = aN; m.normalScale.set(0.8, 0.8); m.color.set(0xdde3ea); m.needsUpdate = true;
    }
    for (const m of [matCalcadaOSM, matCalcadaOSMToco]) { m.map = cR; m.normalMap = cN; m.normalScale.set(0.6, 0.6); m.color.set(0xe4e8ec); m.roughness = 0.9; m.needsUpdate = true; }
    matRua.needsUpdate = matCalcada.needsUpdate = true;
    return;
  }
  if (ligar && !texRuaReal) {
    const a = TX.asfalto(nivel >= 2 ? 512 : 1024, false), c = TX.calcada(nivel >= 2 ? 256 : 512);
    for (const t of [c.cor, c.normal]) t.repeat.set((R.LIMITE_CALCADA - R.MEIA_RUA) / 2.25, 4 / 2.25); // placas de 1,1 m
    texRuaReal = { a, c };
  }
  if (!!matRua.normalMap === ligar && (!texRuaFoto || matRua.map !== texRuaFoto.a.cor)) return;
  matRua.map = ligar ? texRuaReal.a.cor : texAsfalto; matRua.normalMap = ligar ? texRuaReal.a.normal : null; matRua.normalScale.set(0.6, 0.6);
  matCalcada.map = ligar ? texRuaReal.c.cor : texCalcada; matCalcada.normalMap = ligar ? texRuaReal.c.normal : null; matCalcada.normalScale.set(0.5, 0.5);
  matCalcada.roughness = ligar ? 0.9 : 1;
  matRua.needsUpdate = matCalcada.needsUpdate = true;
}
// provas com `mundoVivo`: asfalto e calçada de foto (src/chaoFoto.js) por cima dos materiais acima; ao sair da prova volta tudo
let tirarChaoDeFoto = null;
function chaoDeFoto(ligar) {
  tirarChaoDeFoto?.(); tirarChaoDeFoto = null; if (!ligar) return;
  const simples = nivel >= 2, volta = [[matRua, 'rua'], [matRuaFaixas, 'faixas'], [matRuaOutra, 'outra'], [matRuaOSM, 'nenhuma'], [matRuaOSMToco, 'nenhuma'], [matAcostamentoOSM, 'nenhuma'], [matPistaTrackday, 'nenhuma']].map(([m, p]) => CF.vestirAsfalto(m, p, simples));
  // calçada da prova: u = largura (3,6 m), v = 4 m; a das ruas do mapa: 4 m por unidade
  for (const [m, uM] of [[matCalcada, R.LIMITE_CALCADA - R.MEIA_RUA], [matCalcadaOSM, 4], [matCalcadaOSMToco, 4]]) {
    const antes = { map: m.map, normalMap: m.normalMap, escala: m.normalScale.clone(), roughness: m.roughness, cor: m.color.clone() }, [cor, normal] = CF.texCalcadaFoto(uM, 4);
    m.map = cor; m.normalMap = normal; m.normalScale.set(0.9, 0.9); m.roughness = 0.92; m.needsUpdate = true;
    volta.push(() => { m.map = antes.map; m.normalMap = antes.normalMap; m.normalScale.copy(antes.escala); m.roughness = antes.roughness; m.color.copy(antes.cor); m.needsUpdate = true; cor.dispose(); normal.dispose(); });
  }
  tirarChaoDeFoto = () => volta.forEach((f) => f());
}
// prova no parque: caminho sem pintura de rua e grama no lugar da calçada (mesma geometria, só muda o material)
const matBeiraParque = new THREE.MeshStandardMaterial({ map: texGrama, roughness: 1, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
// prova no autódromo: a pista de corrida é larga; no lugar da calçada, mais asfalto (um pouco mais escuro, sem pintura)
const matPistaAutodromo = new THREE.MeshStandardMaterial({ map: texAsfalto, color: 0xb4b4b4, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
const texChao = texGramado.clone(); texChao.repeat.set(9000 / 9, 9000 / 9);
// Interlagos (pista de F1): asfalto liso, sem tracejado e sem linha azul; dos dois lados, a faixa verde-limão pintada
// (área de escape) com a linha branca na beira do asfalto; zebras verde, amarelo e azul na parte de dentro das curvas
const texZebraF1 = textura(64, 192, (g, w, h) => {
  ['#f2c81e', '#1f9e4a', '#1f5fbf'].forEach((c, i) => { g.fillStyle = c; g.fillRect(0, (i * h) / 3, w, h / 3); });
});
const matZebraF1 = new THREE.MeshStandardMaterial({ map: texZebraF1, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -5 });
// Vikings Run (autódromo de Piracicaba, pista de trackday): o mesmo asfalto liso de pista, zebra vermelha e branca e grama
// na beira (antes era rua com faixa no meio e acostamento)
const texZebraTrackday = textura(64, 128, (g, w, h) => { g.fillStyle = '#d42a24'; g.fillRect(0, 0, w, h / 2); g.fillStyle = '#f2f2ee'; g.fillRect(0, h / 2, w, h / 2); });
const matZebraTrackday = new THREE.MeshStandardMaterial({ map: texZebraTrackday, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -5 });
const pistaDeCorrida = () => !!(prova?.interlagos || prova?.vikings);
// linha branca de 25 cm na beira do asfalto, entre a pista e a faixa verde
const matLinhaF1 = new THREE.MeshStandardMaterial({ color: 0xf2f2ee, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -5 });
function linhasBrancasF1(amostras, grupo) {
  const M = R.MEIA_RUA, pula = autodromo ? (lado) => ({ pula: semLinhaNaBeira(amostras, lado) }) : () => ({});
  grupo.add(fita(amostras, M - 0.25, M, matLinhaF1, { dy: 0.02, ...pula(1) }), fita(amostras, -M, -M + 0.25, matLinhaF1, { dy: 0.02, ...pula(-1) }));
}
// Vikings Run no Mundo Vivo: a beira (linha branca, zebra) some entre as duas mãos da pista e na boca das pistas do mapa que chegam na prova
function semLinhaNaBeira(amostras, lado) {
  const outra = naRuaDeOutra(amostras, lado * (R.MEIA_RUA + 0.35), R.MEIA_RUA + 0.25);
  for (const a of amostras) { if (autodromo.outraMao(a.s) === lado) { outra.add(a.s); continue; } const [rx, rz] = direita(a.ang), d = lado * (R.MEIA_RUA + 1.6); if (autodromo.noAsfalto(a.x + rx * d, a.z + rz * d)) outra.add(a.s); }
  return (a) => outra.has(a);
}
// zebras (7 m de corda a cada listra de 1,5 m) do lado de dentro das curvas: curva = giro de mais de ~7° em 40 m
function zebrasDoAutodromo(amostras, grupo) {
  const M = R.MEIA_RUA, lados = { 1: [], [-1]: [] }, n = amostras.length, J = 5;
  const dirv = (i) => { const q = amostras[Math.min(n - 1, i + 1)], r = amostras[Math.max(0, i - 1)]; const dx = q.x - r.x, dz = q.z - r.z, l = Math.hypot(dx, dz) || 1; return [dx / l, dz / l]; };
  const giro = new Array(n).fill(0), lado = new Array(n).fill(0);
  for (let i = J; i < n - J; i++) {
    const [ax, az] = dirv(i - J), [bx, bz] = dirv(i + J), [rx, rz] = direita(amostras[i].ang);
    giro[i] = Math.acos(Math.max(-1, Math.min(1, ax * bx + az * bz)));
    lado[i] = (bx - ax) * rx + (bz - az) * rz > 0 ? 1 : -1; // vira para a direita: a zebra de dentro é a da direita
  }
  const dentro = (i) => giro[i] > 0.2; // > ~11° em 40 m (raio < ~200 m)
  for (const s of [1, -1]) {
    const some = autodromo ? semLinhaNaBeira(amostras, s) : null, pula = (a, b) => { const i = amostras.findIndex((q) => q.s >= a); return some?.(a) || !(i >= 0 && dentro(i) && lado[i] === s); };
    grupo.add(fita(amostras, s > 0 ? M : -M - 1.2, s > 0 ? M + 1.2 : -M, prova?.vikings ? matZebraTrackday : matZebraF1, { vCada: prova?.vikings ? 2.4 : 3.6, dy: 0.09, pula, semLimite: true }));
  }
}
const matChao = new THREE.MeshStandardMaterial({ color: 0x7fc062, map: texChao, roughness: 1, depthWrite: false });
// a grama repete a textura a cada 4 m nos dois sentidos
texGrama.repeat.set(6, 1);
// manchas naturais (mais verde / mais seca) calculadas na placa de vídeo: some o "papel de parede" repetido
manchasDeGrama(matGrama); manchasDeGrama(matChao);

// tufos de grama balançando na beira da pista, perto do corredor (menos no gráfico médio, nenhum no baixo)
const TUFOS_POR_NIVEL = [1500, 700, 0];
const tufos = criarTufos(TUFOS_POR_NIVEL[0]);
scene.add(tufos.malha);
function ondeTufo(s, d) {
  const fora = Number.isFinite(pista.total) && (s > pista.total + 60 || s < -40);
  if (fora) return { ok: false };
  const p = emEst(s);
  const [rx, rz] = direita(p.ang);
  const x = p.x + rx * d, z = p.z + rz * d;
  // nada de grama nas ruas que cruzam nem em cima de outro trecho do percurso
  if (travessas.some((t) => Math.abs(t.s - s) < 5 + (t.vao || 0) / 2 && t.lados.includes(Math.sign(d)))) return { ok: false };
  if (Number.isFinite(pista.total) && pista.pertoDe(x, z, 20).dist < R.LIMITE_CALCADA + 0.3) return { ok: false };
  if (pista.elevacao?.(s) > 0.3) return { ok: false };
  const du = duplaEm(duplas, s);
  if (du && Math.sign(d) === du.lado && Math.abs(d) > du.dist - 4.8 && Math.abs(d) < du.dist + 7) return { ok: false };
  return { ok: true, x, y: p.y - 0.02, z };
}
// Interlagos: dentro do laço da pista ou a menos de 90 m dela é autódromo (sem casa nem prédio da cidade).
// Número de voltas em torno do ponto (o 8K e o 12K repetem o laço: dá 2 ou 3, nunca 0 dentro)
const memoInterlagos = new Map();
function dentroDeInterlagos(x, z) {
  const k = `${pista.total}|${Math.round(x / 5)}|${Math.round(z / 5)}`; // por quadrado de 5 m
  if (!memoInterlagos.has(k)) memoInterlagos.set(k, lacoDeInterlagos(x, z));
  return memoInterlagos.get(k);
}
function lacoDeInterlagos(x, z) {
  if (pista.pertoDe(x, z, 90).dist < 90) return true;
  let w = 0; const n = pista.x.length;
  for (let i = 0; i < n - 1; i++) {
    const ax = pista.x[i] - x, az = pista.z[i] - z, bx = pista.x[i + 1] - x, bz = pista.z[i + 1] - z;
    if (az <= 0) { if (bz > 0 && ax * bz - bx * az > 0) w++; } else if (bz <= 0 && ax * bz - bx * az < 0) w--;
  }
  return w !== 0;
}
function montarTufos() { tufos.montar(mundo ? 0 : TUFOS_POR_NIVEL[nivel] || 0, estado?.s || 0, ondeTufo); } // relevo real: o capim vem do mundo

function descartarGrupo(grupo) {
  grupo.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
}

// metros da prova (entre a e b) onde uma rua da reconstrução urbana chega na calçada dela (elevado: onde a rampa acaba)
function ruasQueChegam(p, a, b) {
  if (!urbano || !Number.isFinite(p.total)) return [];
  const amo = [], r = [];
  for (let s = Math.max(0, a); s <= Math.min(p.total, b); s += 4) { const q = p.em(s); amo.push([q.x, q.z]); }
  for (const boca of urbano.bocas(amo)) {
    for (const [x, z] of boca) {
      const q0 = p.pertoDe(x, z, 30); if (!(q0.dist < 30)) continue;
      const q = p.projetar(x, z, q0.s, 30, 30);
      if (Math.abs(q.d) <= R.LIMITE_CALCADA + 2.5 && q.s >= a && q.s <= b) r.push(q.s);
    }
  }
  return r;
}
// bocas das ruas da reconstrução urbana na calçada da prova: { 1: [[s0, s1], ...], -1: [...] } (lado direito e esquerdo)
function bocasDaCalcada(amostras) {
  const r = { 1: [], [-1]: [] };
  for (const b of urbano.bocas(amostras.map((q) => [q.x, q.z]))) {
    const pts = [];
    for (const [x, z] of b) {
      const p = pista.pertoDe(x, z, 30); if (!(p.dist < 30)) continue;
      const q = pista.projetar(x, z, p.s, 30, 30);
      if (Math.abs(q.d) > R.LIMITE_CALCADA + 2.5) continue;
      if (pista.elevacao?.(q.s) > 0.3) continue; // elevado: a rua passa por baixo, a calçada de cima não abre
      pts.push(q);
    }
    // um trecho por passagem: onde a prova passa duas vezes no mesmo lugar (21K, voltas), pontos da mesma boca caem
    // em voltas diferentes, e juntar tudo abria a calçada de 1,06 a 10,87 km
    pts.sort((p, q) => p.s - q.s);
    // cidade nova: cada lado por si. Na rua que atravessa a prova os dois lados se anulavam na soma, a calçada não abria e o asfalto dela
    // ficava 4 cm embaixo (4,45 km); com um canto só na faixa, abre 2,5 m para cada lado dele
    if (cidadeNova) {
      for (const lado of [1, -1]) {
        const l = pts.filter((q) => q.d * lado > 0).map((q) => q.s);
        for (let i = 0; i < l.length;) { let j = i + 1; while (j < l.length && l[j] - l[j - 1] <= 40) j++; const f = l[j - 1] - l[i] < 1 ? 2.5 : 1; r[lado].push([l[i] - f, l[j - 1] + f]); i = j; }
      }
      continue;
    }
    for (let i = 0; i < pts.length;) {
      let j = i + 1; while (j < pts.length && pts[j].s - pts[j - 1].s <= 40) j++;
      const s0 = pts[i].s, s1 = pts[j - 1].s, soma = pts.slice(i, j).reduce((t, q) => t + Math.sign(q.d), 0);
      if (s1 > s0 && soma) r[Math.sign(soma)].push([s0 - 0.3, s1 + 0.3]);
      i = j;
    }
  }
  return r;
}
// Interlagos: o fim da volta encosta no começo e a conta de largura (ceder a vez a outra rua) estreitava os últimos ~40 m: sumiam a faixa
// verde e a linha branca atrás da largada, com um corte reto de cor. Só o desenho: largura inteira ali, 1 cm abaixo do começo onde os
// dois se cobrem, e a cor da inclinação chega igual dos dois lados
function emendaDaVolta(amostras) {
  const V = IE.comprimentoDaVolta(pista.total), ref = amostras.find((a) => a.s >= V - 60), ini = pista.em(0).inclinacao || 0;
  if (!ref?.lat) return;
  for (const a of amostras) {
    if (a.lat?.dup || a.s <= V - 50 || a.s > V + 12) continue;
    a.lat = { ...ref.lat };
    const f = Math.max(0, Math.min(1, (a.s - (V - 28)) / 24)); a.inclinacao = (a.inclinacao || 0) + (ini - (a.inclinacao || 0)) * f;
    if (a.s > V - 10) a.y -= 0.012 * Math.min(1, (a.s - (V - 10)) / 4);
  }
}
function construirVisual() {
  descartarGrupo(visual);
  scene.remove(visual);
  visual = new THREE.Group();
  // amostras a cada 4 m (sem o pedaço extra depois da chegada num circuito, que caía em cima da largada)
  // (malha urbana unificada: a prova termina na linha final; depois dela vem a esquina da malha)
  const amostras = amostrasDoPercurso(pista, { ateFim: !!urbano?.comMalha && !prova?.ruasOSM, inicio: prova?.interlagos ? 0 : -60 });
  const MATS = { rua: matRua, calcada: prova?.interlagos ? matBeiraF1 : autodromo ? mundo.materialDoChao : prova?.parque || prova?.vikings ? matBeiraParque : prova?.autodromo ? matPistaAutodromo : prova?.terra ? matBeiraTerra : matCalcada, grama: matGrama };
  matChao.color.set(prova?.terra ? 0x9db45a : 0x7fc062); // na fazenda, pasto mais seco
  visual.userData.amostras = amostras;
  // Interlagos: a faixa verde não abre para rua interna (src/construcoesUrbanas.js: elas param a 18 m da pista)
  const bocasUrbanas = urbano && !prova?.interlagos && Number.isFinite(pista.total) ? bocasDaCalcada(amostras) : null, ruasSP = prova?.meiaSP && RUAS_SP[prova.rotulo];
  // Meia de São Paulo: avenida mais larga que a pista, cruzamento e elevado: a calçada da prova vira rua (scripts/meia-sp/ruas.py)
  if (ruasSP && bocasUrbanas) { const k = pista.total / ruasSP.total; for (const [lado, l] of [[1, ruasSP.d], [-1, ruasSP.e]]) bocasUrbanas[lado].push(...l.map(([a, b]) => [a * k, b * k])); }
  if (prova?.interlagos) emendaDaVolta(amostras);
  visual.userData.grama = [];
  const vaosBeira = mundo ? [...vaosDoParque(), ...pontes.filter((p) => p.tipo === 'pensil').map((p) => [p.s0, p.s1])] : []; // ponte do parque com o relevo real: sem beira boiando fora do guarda-corpo
  const abertos = { 1: [], [-1]: [] }; // trechos sem calçada da prova (boca de rua ou cedeu a vez a outro trecho), por lado
  const desenharFita = (amo, acimaRua = 0) => {
    const amoRua = acimaRua ? amo.map((q) => ({ ...q, y: q.y + acimaRua })) : amo;
    for (const [d0, d1, tipo, opts] of faixasComuns(false)) {
      if (mundo && (prova?.terra || tipo === 'grama')) continue; // Mundo Real: estrada de terra, beira e pasto são do mundo (src/mundoReal.js); na cidade ficam rua e calçada
      if (tipo === 'rua') { ruaComBorda(amoRua, visual, opts); continue; } // relevo real: a beira e o pasto são o chão do mundo
      // reconstrução urbana: a calçada da prova abre onde uma rua de verdade chega (o asfalto dela vem até a pista)
      const bo = tipo === 'calcada' && typeof d0 === 'number' && [...(bocasUrbanas?.[Math.sign(d0 + d1)] || []), ...vaosBeira, ...(cidadeNova?.trechos || [])];
      // (na beira da área reconstruída, que corta a rua de viés, a calçada antiga entra até o pedaço inteiro estar dentro: faltavam 4 m dela)
      const pulaBoca = bo?.length ? (a, b) => bo.some(([s0, s1], k) => (cidadeNova && k >= bo.length - cidadeNova.trechos.length ? a >= s0 && b <= s1 : b > s0 && a < s1)) : null;
      // a prova volta para uma avenida por onde já passou (Maratona de Piracicaba 10K, 4,49 km): a calçada de uma passagem atravessava o asfalto da outra
      const cede = tipo === 'calcada' && typeof d0 === 'number' && prova?.calcadaCede ? new Set((prova.separadas || prova.vikings ? [0.04, 0.35, 0.65, 0.96] : [0.15, 0.5, 0.85]).flatMap((k) => [...naRuaDeOutra(amo, d0 + (d1 - d0) * k, R.MEIA_RUA)])) : null;
      if (autodromo && cede) for (const a of amo) if (autodromo.outraMao(a.s) === Math.sign(d0 + d1)) cede.add(a.s); // entre as duas mãos é asfalto (src/autodromoVivo.js)
      const pula = cede?.size ? (a, b) => cede.has(a) || !!pulaBoca?.(a, b) : pulaBoca;
      const f = fita(amo, d0, d1, MATS[tipo], pula ? { ...opts, pula } : opts); if (tipo === 'calcada') f.name = 'calcadaDaProva'; // (nome para o inspetor)
      if (autodromo && tipo === 'calcada') { const P = f.geometry.attributes.position.array, U = f.geometry.attributes.uv; for (let i = 0; i < U.count; i++) U.setXY(i, P[i * 3] / 3, P[i * 3 + 2] / 3); } // a mesma grama do chão em volta, sem emenda
      // cidade nova: na boca aberta, asfalto da beira da pista até o fim da calçada (a rua do mapa termina cortada de viés e sobrava um vão de
      // grama ou piso); 2 cm abaixo da pista, a rua do mapa passa por cima
      // (Ribeirão também: a abertura era mais larga que a rua e, perto do córrego, sobrava um buraco de meio metro ao lado da pista)
      if ((cidadeNova || prova?.ribeirao || prova?.meiaSP) && tipo === 'calcada' && typeof d0 === 'number' && bocasUrbanas) {
        const lado = Math.sign(d0 + d1), bocas = bocasUrbanas[lado], liso = 3.87 * lado, naArea = (s) => !!cidadeNova?.trechos.some(([p, q]) => s >= p && s <= q);
        if (bocas.length) visual.add(fita(amo, lado > 0 ? R.MEIA_RUA - 0.05 : d0, lado > 0 ? d1 : 0.05 - R.MEIA_RUA, matRua, { dy: -0.02, inclinacao: true, uDe: [liso - R.MEIA_RUA, liso + R.MEIA_RUA], pula: (a, b) => naArea((a + b) / 2) || !bocas.some(([s0, s1]) => b > s0 && a < s1) }));
      }
      if (tipo === 'calcada' && typeof d0 === 'number') {
        const l = abertos[Math.sign(d0 + d1)], at = f.userData.ativo;
        for (let i = 0; i < amo.length - 1; i++) {
          const a = amo[i].s, b = amo[i + 1].s; if (at[i] && !pula?.(a, b)) continue;
          if (l.length && Math.abs(l[l.length - 1][1] - a) < 1e-6) l[l.length - 1][1] = b; else l.push([a, b]);
        }
      }
      if (tipo === 'grama') { f.renderOrder = -1; visual.userData.grama.push(f); }
      visual.add(f);
    }
  };
  const fitaNaZona = (a, b) => { const amo = amostras.filter((q) => q.s >= a - 4 && q.s <= b + 4); if (amo.length > 1) desenharFita(amo, ACIMA_RUA); };
  // (*) nas zonas a fita vai uma amostra além de cada ponta — o desenho novo tira o triângulo que fica todo dentro da
  // zona, e sem isso sobrava uma fresta de grama de 1–4 m na emenda — e o asfalto dela fica na altura do asfalto do
  // desenho novo (ACIMA_RUA), para a emenda não virar degrau de 6 cm
  if (prova?.ruasOSM) {
    // ruas do mapa (etapa 4, ?ruas=osm): a fita de sempre só nas zonas listadas no arquivo (fallback, alturas que não
    // batem, cruzamento torto do mapa); a ponte (4d) usa o desenho novo, com a estrutura de src/viaduto.js
    for (const [a, b] of prova.ruasOSM.zonasFita) fitaNaZona(a, b); // (*)
    visual.add(malhasRuasOSM(prova.ruasOSM));
    urbano?.definirBocas(null); // (a malha unificada não espera mais a calçada da prova)
  } else {
    desenharFita(amostras); if (Number.isFinite(pista.total) && !(mundo && prova?.terra)) remendosDaRua(amostras, visual); // (pista reta: sem fim)
    if (urbano?.comMalha) visual.userData.bocasMalha = { abertos, mudou: urbano.definirBocas(abertos) }; // malha unificada: o asfalto dela só entra debaixo da calçada da prova onde ela abre
  }
  construirViadutos(amostras);
  let minY = 0, cx = 0, cz = 0;
  for (const a of amostras) { minY = Math.min(minY, a.y); cx += a.x; cz += a.z; }
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(9000, 9000), matChao);
  chao.rotation.x = -Math.PI / 2;
  chao.position.set(cx / amostras.length, minY - 1.5, cz / amostras.length);
  // prova no parque (relevo plano): o chão vai antes das áreas do mapa, senão cobre os lagos
  chao.renderOrder = prova?.parque || prova?.autodromo ? -3 : -2;
  if (mundo) { chao.position.y = minY - 60; chao.renderOrder = -4; } // relevo real: só cobre o que fica além dos dados
  visual.add(chao);
  // morros ao fundo (Pão de Açúcar e Corcovado) só no treino
  fundo.visible = !Number.isFinite(pista.total);
  scene.add(visual);
}

// ─── RUAS DO MAPA (etapa 4b, só com ?ruas=osm e o percurso ajustado) ─────────
// triângulos de src/ruasOSM.js (montarRuas) em duas malhas: asfalto (ruas do mapa e remendos D1) e calçada. Textura
// presa ao chão (u, v = x, z) para os pedaços que se sobrepõem ficarem iguais. O asfalto fica 1 cm acima da calçada.
// asfalto liso (sem o tracejado da textura da fita: a pintura das ruas do mapa vem na etapa 4e)
const texAsfaltoLiso = textura(512, 512, (g, w, h) => {
  g.fillStyle = '#4a4e55'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 6; i++) manchaAsfalto(g, w, h);
  for (let i = 0; i < 4000; i++) { const c = 55 + Math.random() * 50; g.fillStyle = `rgba(${c},${c},${c + 6},0.5)`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
});
const matBeiraF1 = new THREE.MeshStandardMaterial({ color: 0x26a84c, roughness: 0.85, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
// asfalto de pista de corrida (Interlagos): cinza neutro de grão fino, sem manchas grandes; a trajetória (faixa do meio)
// mais escura de borracha, com riscos de pneu ao comprido, e as beiradas um pouco mais claras. u atravessa a pista
const texAsfaltoF1 = textura(512, 512, (g, w, h) => {
  g.fillStyle = '#6a6b6c'; g.fillRect(0, 0, w, h); // cinza neutro (quente demais fica rosado no sol)
  const gr = g.createLinearGradient(0, 0, w, 0); // beiradas claras, meio escuro (borracha)
  gr.addColorStop(0, 'rgba(255,255,255,0.10)'); gr.addColorStop(0.22, 'rgba(0,0,0,0)'); gr.addColorStop(0.38, 'rgba(20,20,22,0.22)');
  gr.addColorStop(0.62, 'rgba(20,20,22,0.22)'); gr.addColorStop(0.78, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(255,255,255,0.10)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 25; i++) { // riscos de pneu ao comprido, mais no meio
    const x = w * (0.5 + (Math.random() + Math.random() - 1) * 0.3), y = Math.random() * h;
    g.fillStyle = `rgba(18,18,20,${0.03 + Math.random() * 0.04})`; g.fillRect(x, y, 2 + Math.random() * 5, 80 + Math.random() * 300);
  }
  for (let i = 0; i < 26000; i++) { // grão da brita
    const c = 70 + Math.random() * 90, a = 0.18 + Math.random() * 0.3;
    g.fillStyle = `rgba(${c},${c},${c},${a})`; g.fillRect(Math.random() * w, Math.random() * h, 1 + (Math.random() < 0.3), 1 + (Math.random() < 0.3));
  }
});
texAsfaltoF1.anisotropy = 8;
// relevo do asfalto (normal map): pedrinhas da brita que pegam a luz; sem ele o asfalto parecia tinta lisa
const texAsfaltoF1Normal = (() => {
  const N = 512, alt = new Float32Array(N * N);
  for (let i = 0; i < 9000; i++) { // pedrinhas: montinhos de 1 a 3 px
    const cx = Math.random() * N, cy = Math.random() * N, r = 0.7 + Math.random() * 1.3, a = 0.4 + Math.random() * 0.6;
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) {
      const d = Math.hypot(x - cx, y - cy) / r; if (d > 1) continue;
      const k = ((y + N) % N) * N + ((x + N) % N); alt[k] = Math.max(alt[k], a * (1 - d * d));
    }
  }
  const c = document.createElement('canvas'); c.width = c.height = N;
  const g = c.getContext('2d'), im = g.createImageData(N, N), H = (x, y) => alt[((y + N) % N) * N + ((x + N) % N)];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const dx = (H(x - 1, y) - H(x + 1, y)) * 1.6, dy = (H(x, y - 1) - H(x, y + 1)) * 1.6, l = Math.hypot(dx, dy, 1), o = (y * N + x) * 4;
    im.data[o] = (dx / l * 0.5 + 0.5) * 255; im.data[o + 1] = (dy / l * 0.5 + 0.5) * 255; im.data[o + 2] = (1 / l * 0.5 + 0.5) * 255; im.data[o + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  const tx = new THREE.CanvasTexture(c); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.anisotropy = 8;
  return tx;
})();
// manchas grandes (remendos, borracha, sol): ruído suave no espaço do mundo, para a textura não se repetir a cada 8 m
const texAsfaltoF1Manchas = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'); g.fillStyle = '#808080'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 140; i++) {
    const x = Math.random() * 256, y = Math.random() * 256, r = 8 + Math.random() * 40, v = Math.random() < 0.5 ? 0 : 255;
    for (const ox of [-256, 0, 256]) for (const oy of [-256, 0, 256]) { // repete nas bordas: emenda sem costura
      const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r);
      gr.addColorStop(0, `rgba(${v},${v},${v},${0.05 + Math.random() * 0.07})`); gr.addColorStop(1, `rgba(${v},${v},${v},0)`);
      g.fillStyle = gr; g.fillRect(x + ox - r, y + oy - r, 2 * r, 2 * r);
    }
  }
  const tx = new THREE.CanvasTexture(c); tx.wrapS = tx.wrapT = THREE.RepeatWrapping;
  return tx;
})();
// rastros de pneu: marcas pretas de borracha em pares (as rodas de um carro, 1,6 m), serpenteando de leve ao longo
// de 160 m de pista (v da textura = s / 160), mais na trajetória do meio; somem e voltam (freada, saída de curva)
const texRastros = (() => {
  const W = 256, H = 2048, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.lineCap = 'round';
  for (let k = 0; k < 24; k++) {
    const x0 = W * (0.5 + (Math.random() + Math.random() - 1) * 0.42), y0 = Math.random() * H, L = 120 + Math.random() * 700;
    const amp = 4 + Math.random() * 14, fase = Math.random() * 6, onda = 200 + Math.random() * 400, a = 0.2 + Math.random() * 0.35;
    const larg = 2.2 + Math.random() * 1.6, entre = W * (1.6 / 8);
    for (const lado of [0, 1]) for (const oy of [-H, 0, H]) { // repete em cima e embaixo: emenda sem costura
      g.beginPath();
      for (let y = 0; y <= L; y += 8) {
        const x = x0 + lado * entre + Math.sin(fase + y / onda * 6.28) * amp, py = y0 + y + oy;
        if (y === 0) g.moveTo(x, py); else g.lineTo(x, py);
      }
      const gr = g.createLinearGradient(0, y0 + oy, 0, y0 + oy + L); // começa forte (freada) e vai sumindo
      gr.addColorStop(0, `rgba(20,20,22,${a})`); gr.addColorStop(0.7, `rgba(20,20,22,${a * 0.5})`); gr.addColorStop(1, 'rgba(20,20,22,0)');
      g.strokeStyle = gr; g.lineWidth = larg; g.stroke();
    }
  }
  const tx = new THREE.CanvasTexture(c); tx.wrapS = THREE.ClampToEdgeWrapping; tx.wrapT = THREE.RepeatWrapping; tx.anisotropy = 8;
  return tx;
})();
// rastros de freada e derrapagem: nos pontos onde os carros freiam forte e escorregam, muito mais borracha, mais
// escura, abrindo para os lados (o carro sai de traseira). Textura de 80 m (v = s / 80) que só aparece nas ZONAS
const texRastrosFreada = (() => {
  const W = 256, H = 1024, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.lineCap = 'round';
  for (let k = 0; k < 30; k++) {
    const x0 = W * (0.15 + Math.random() * 0.55), y0 = Math.random() * H, L = 60 + Math.random() * 420;
    const desvio = (Math.random() - 0.5) * 90, a = 0.3 + Math.random() * 0.4, larg = 2.6 + Math.random() * 2;
    const entre = W * (1.6 / 8), tremor = Math.random() * 3;
    for (const lado of [0, 1]) for (const oy of [-H, 0, H]) {
      g.beginPath();
      for (let y = 0; y <= L; y += 6) {
        const f = y / L, x = x0 + lado * entre + desvio * f * f + Math.sin(y / 9 + k) * tremor, py = y0 + y + oy; // abre em curva no fim (derrapagem)
        if (y === 0) g.moveTo(x, py); else g.lineTo(x, py);
      }
      const gr = g.createLinearGradient(0, y0 + oy, 0, y0 + oy + L);
      gr.addColorStop(0, `rgba(14,14,16,${a})`); gr.addColorStop(0.6, `rgba(14,14,16,${a * 0.75})`); gr.addColorStop(1, 'rgba(14,14,16,0)');
      g.strokeStyle = gr; g.lineWidth = larg; g.stroke();
    }
  }
  const tx = new THREE.CanvasTexture(c); tx.wrapS = THREE.ClampToEdgeWrapping; tx.wrapT = THREE.RepeatWrapping; tx.anisotropy = 8;
  return tx;
})();
// zonas de freada [início, fim] em s da volta: da freada até a saída da curva
const ZONAS_FREADA = [[470, 660], [1540, 1700], [2320, 2440], [2600, 2750], [2900, 3050], [3360, 3530]];
const uVoltaF1 = { value: 4293 }; // comprimento de uma volta (as provas de 2 e 3 voltas repetem as zonas)
// Vikings Run (kartódromo com grampos de raio < 4 m): asfalto só com o grão, sem as listras de borracha do de F1, que
// nos grampos viravam anéis em volta do corredor
const texAsfaltoTrackday = textura(512, 512, (g, w, h) => {
  g.fillStyle = '#56595d'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 6; i++) manchaAsfalto(g, w, h);
  for (let i = 0; i < 5000; i++) { const c = 60 + Math.random() * 50; g.fillStyle = `rgba(${c},${c},${c + 4},0.5)`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
});
const matPistaTrackday = new THREE.MeshStandardMaterial({ map: texAsfaltoTrackday, color: 0xffffff, roughness: 0.92, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 });
const matPistaCorrida = () => (prova?.vikings ? matPistaTrackday : matPistaF1);
const matPistaF1 = new THREE.MeshStandardMaterial({ map: texAsfaltoF1, normalMap: texAsfaltoF1Normal, normalScale: new THREE.Vector2(0.18, 0.18), color: 0xffffff, roughness: 0.9, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 });
matPistaF1.onBeforeCompile = (sh) => {
  sh.uniforms.uManchas = { value: texAsfaltoF1Manchas }; sh.uniforms.uRastros = { value: texRastros };
  sh.uniforms.uFreada = { value: texRastrosFreada }; sh.uniforms.uVolta = uVoltaF1;
  sh.vertexShader = 'varying vec2 vMundoF1;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vMundoF1 = (modelMatrix * vec4(transformed, 1.0)).xz;');
  sh.fragmentShader = 'uniform sampler2D uManchas, uRastros, uFreada; uniform float uVolta; varying vec2 vMundoF1;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
    float mF1 = texture2D(uManchas, vMundoF1 / 70.0).r * 0.65 + texture2D(uManchas, vMundoF1 / 17.0 + 0.37).r * 0.35;
    diffuseColor.rgb *= 0.78 + 0.44 * mF1;
    diffuseColor.rgb *= mix(1.0, texture2D(uRastros, vec2(vMapUv.x, vMapUv.y * 8.0 / 160.0)).r, 0.85);
    float sF1 = mod(vMapUv.y * 8.0, uVolta), zF1 = 0.0;
    ${ZONAS_FREADA.map(([a, b]) => `zF1 = max(zF1, smoothstep(${a - 30}.0, ${a}.0, sF1) * (1.0 - smoothstep(${b}.0, ${b + 30}.0, sF1)));`).join(' ')}
    diffuseColor.rgb *= mix(1.0, texture2D(uFreada, vec2(vMapUv.x, vMapUv.y * 8.0 / 80.0)).r, 0.9 * zF1);`);
};
// prova no parque: pista de caminhada de asfalto avermelhado, sem faixas de rua
// pista do parque: ciclovia de mão dupla (asfalto, tracejado amarelo no meio), faixa vermelha e branca separando a
// pista de pedestres (asfalto mais claro); o meio-fio verde fica na borda (matMeioFio)
const texTrilha = textura(512, 512, (g, w, h) => {
  const px = (x) => ((4 - x) / 8) * w; // espelhado: ciclovia à direita do corredor, pedestres à esquerda
  // as duas metades com a mesma largura: ciclovia (x < 0, tracejado amarelo no meio dela) e pedestres (x > 0)
  g.fillStyle = '#55595f'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 6; i++) manchaAsfalto(g, w, h);
  g.fillStyle = 'rgba(150,150,145,0.35)'; g.fillRect(px(0.25), 0, px(4) - px(0.25), h);
  for (let i = 0; i < 5000; i++) { const c = 60 + Math.random() * 50; g.fillStyle = `rgba(${c},${c},${c + 6},0.35)`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
  g.fillStyle = '#c8433a'; g.fillRect(px(-0.25), 0, px(0) - px(-0.25), h);
  g.fillStyle = '#f2f2ee'; g.fillRect(px(0), 0, px(0.25) - px(0), h);
  g.fillStyle = '#f0c22a'; for (let y = 0; y < h; y += 256) g.fillRect(px(-1.85) - 6, y + 40, 12, 120);
});
const matMeioFio = new THREE.MeshStandardMaterial({ color: 0x2f9e57, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -3 });
const matTrilha = new THREE.MeshStandardMaterial({ map: texTrilha, roughness: 0.95, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 });
// prova na terra (estrada de fazenda): terra vermelha do interior, sulcos de pneu, pedrinhas e capim entrando pelas beiradas
const texTerra = textura(512, 512, (g, w, h) => {
  const px = (x) => ((x + 4) / 8) * w;
  // a faixa de terra tem ~5,6 m (estrada de fazenda); de 2,8 m até a borda da fita é capim (a área de correr não muda)
  const T = 2.8;
  g.fillStyle = '#a9693f'; g.fillRect(0, 0, w, h);
  const mancha = (x, y, r, cor) => { for (const dy of [-h, 0, h]) { const gr = g.createRadialGradient(x, y + dy, 0, x, y + dy, r); gr.addColorStop(0, cor); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y + dy - r, 2 * r, 2 * r); } };
  for (let i = 0; i < 22; i++) mancha(px(-T) + Math.random() * (px(T) - px(-T)), Math.random() * h, 25 + Math.random() * 60, Math.random() < 0.5 ? 'rgba(118,66,36,0.28)' : 'rgba(200,146,98,0.3)');
  for (const x of [-0.85, 0.85]) { // os dois sulcos das rodas
    const gr = g.createLinearGradient(px(x) - 20, 0, px(x) + 20, 0);
    gr.addColorStop(0, 'rgba(92,50,28,0)'); gr.addColorStop(0.5, 'rgba(92,50,28,0.38)'); gr.addColorStop(1, 'rgba(92,50,28,0)');
    g.fillStyle = gr; g.fillRect(px(x) - 20, 0, 40, h);
  }
  for (let i = 0; i < 4500; i++) { g.fillStyle = Math.random() < 0.55 ? 'rgba(84,46,24,0.5)' : 'rgba(226,186,146,0.55)'; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
  // capim das beiradas: base verde-seca e transição irregular para a terra
  for (const lado of [-1, 1]) {
    const x0 = lado < 0 ? 0 : px(T), x1 = lado < 0 ? px(-T) : w;
    g.fillStyle = '#8aa64a'; g.fillRect(x0, 0, x1 - x0, h);
  }
  for (let i = 0; i < 9000; i++) {
    const lado = Math.random() < 0.5 ? -1 : 1, d = T - 0.45 + Math.random() * (4 - T + 0.45);
    const dentro = d < T; if (dentro && Math.random() > (d - (T - 0.45)) / 0.45) continue; // tufos esparsos entrando na terra
    const v = Math.random();
    g.fillStyle = v < 0.35 ? '#6e9238' : v < 0.7 ? '#9cb555' : v < 0.9 ? '#c2b968' : '#5f8233';
    g.fillRect(px(lado * d) - 1, Math.random() * h, 1.5 + Math.random(), 3 + Math.random() * 5);
  }
  for (let i = 0; i < 500; i++) { g.fillStyle = Math.random() < 0.5 ? '#7d9d42' : '#9cb555'; g.fillRect(px(aleat(-0.25, 0.25)), Math.random() * h, 1.5, 2 + Math.random() * 4); } // capim ralo no meio
});
const matTerra = new THREE.MeshStandardMaterial({ map: texTerra, roughness: 1, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 });
// beira da estrada de terra: capim mais alto e seco, com terra aparecendo
const texCapim = textura(128, 128, (g, w, h) => {
  g.fillStyle = '#8aa64a'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(150,98,60,0.25)'; g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, 4 + Math.random() * 8, 2 + Math.random() * 5, 0, 0, Math.PI * 2); g.fill(); }
  for (let i = 0; i < 1100; i++) { const v = Math.random(); g.fillStyle = v < 0.35 ? '#6e9238' : v < 0.7 ? '#9cb555' : v < 0.9 ? '#c2b968' : '#5f8233'; g.fillRect(Math.random() * w, Math.random() * h, 1.5, 3 + Math.random() * 5); }
}, [3, 1]);
const matBeiraTerra = new THREE.MeshStandardMaterial({ map: texCapim, roughness: 1, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
const matRuaOSM = new THREE.MeshStandardMaterial({ map: texAsfaltoLiso, roughness: 0.95, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 });
const matCalcadaOSM = new THREE.MeshStandardMaterial({ map: texCalcada, roughness: 1, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
const ACIMA_RUA = 0.06; // = ACIMA em src/ruasOSM.js
// 4e: acostamento (o asfalto que a regra D1 pôs além da largura real) um tom mais claro; pintura viária
const matAcostamentoOSM = new THREE.MeshStandardMaterial({ map: texAsfaltoLiso, color: 0xc4c6ca, roughness: 1, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 });
const matPinturaBranca = new THREE.MeshStandardMaterial({ color: 0xf2f2f0, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 });
const matPinturaAmarela = new THREE.MeshStandardMaterial({ color: 0xf0c22a, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 });
const matRuaOSMToco = new THREE.MeshStandardMaterial({ map: texAsfaltoLiso, roughness: 0.95, vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -3 });
const matCalcadaOSMToco = new THREE.MeshStandardMaterial({ map: texCalcada, roughness: 1, vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
function malhasRuasOSM(dados) {
  const grupo = new THREE.Group();
  // asfalto ACIMA (6 cm) acima da calçada: pequenas diferenças de altura numa rampa não deixam a calçada aparecer por
  // cima do asfalto; as ruas que cruzam (4c) somem no fim (alfa por vértice) e ficam numa malha transparente própria
  // (4e) asfalto e acostamento com a cor da inclinação (avermelhado na subida, azulado na descida, como a fita de
  // sempre: corInclinacao); pintura, linha azul e cones são só enfeite, sem colisão
  const porMat = [[['asfalto', 'alargamento', 'cruzamento'], matRuaOSM, ACIMA_RUA, 8, 'inclinacao'], [['acostamento'], matAcostamentoOSM, ACIMA_RUA, 8, 'inclinacao'],
    [['calcada', 'alargamentoCalcada'], matCalcadaOSM, 0, 4, null],
    [['toco'], matRuaOSMToco, ACIMA_RUA - 0.01, 8, 'alfa'], [['tocoCalcada'], matCalcadaOSMToco, -0.01, 4, 'alfa'],
    [['pinturaBranca'], matPinturaBranca, ACIMA_RUA + 0.015, 1, null], [['pinturaAmarela'], matPinturaAmarela, ACIMA_RUA + 0.015, 1, null], [['azul'], matBordaAzul, ACIMA_RUA + 0.012, 1, null]];
  const E = eixoDaPista(pista), tris = montarRuas(pista, dados, { eixo: E });
  tris.push(...pinturaRuas(pista, dados, tris, { eixo: E }));
  const c = new THREE.Color();
  for (const [tipos, material, dy, rep, modoCor] of porMat) {
    const lista = tris.filter((q) => tipos.includes(q.tipo));
    if (!lista.length) continue;
    const n = modoCor === 'alfa' ? 4 : 3;
    const pos = new Float32Array(lista.length * 9), uv = new Float32Array(lista.length * 6), cor = modoCor ? new Float32Array(lista.length * 3 * n) : null;
    lista.forEach((q, i) => {
      let [a, b, cc] = q.t, [ya, yb, yc] = q.y, [aa, ab, ac] = q.a || [1, 1, 1], [sa, sb, sc] = q.s || [0, 0, 0];
      // face para cima (normal +y): senão o triângulo some com o corte de faces de trás
      if ((b[1] - a[1]) * (cc[0] - a[0]) - (b[0] - a[0]) * (cc[1] - a[1]) < 0) { [b, cc] = [cc, b]; [yb, yc] = [yc, yb]; [ab, ac] = [ac, ab]; [sb, sc] = [sc, sb]; }
      [[a, ya, aa, sa], [b, yb, ab, sb], [cc, yc, ac, sc]].forEach(([p, y, al, s], k) => {
        pos.set([p[0], y + dy, p[1]], i * 9 + k * 3); uv.set([p[0] / rep, p[1] / rep], i * 6 + k * 2);
        if (modoCor === 'alfa') cor.set([1, 1, 1, al], (i * 3 + k) * 4);
        else if (modoCor === 'inclinacao') { corInclinacao(s >= 0 ? pista.em(s).inclinacao : 0, c); cor.set([c.r, c.g, c.b], (i * 3 + k) * 3); }
      });
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    if (cor) geo.setAttribute('color', new THREE.BufferAttribute(cor, n));
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, material); m.receiveShadow = true; m.name = 'ruasOSM';
    grupo.add(m);
  }
  // cones dos retornos (enfeite, sem colisão), numa instância só
  const cones = conesDosRetornos(pista, dados);
  if (cones.length) {
    const inst = new THREE.InstancedMesh(OBJ.GEO_CONE_PEQ, OBJ.matCone, cones.length), o = new THREE.Object3D();
    cones.forEach(([x, y, z], k) => { o.position.set(x, y + ACIMA_RUA, z); o.rotation.y = k * 0.7; o.updateMatrix(); inst.setMatrixAt(k, o.matrix); inst.setColorAt(k, OBJ.corDoCone(k)); });
    inst.name = 'ruasOSM'; grupo.add(inst);
  }
  return grupo;
}

// ─── VIADUTO / PONTE (estrutura em src/viaduto.js) ───────────────────────────
function construirViadutos(amostras) {
  if (pontes.length && mundo) { const g = PT.construirPontes({ pista, pontes, amostras, altura: mundo.altura, osm, vizinhas: urbano?.pontesDaMalha() }); if (g) visual.add(g); return; }
  if (!pista.elev) { montarViadutos({ pista }); return; } // sem viaduto (limpa o da prova anterior)
  // ruas do mapa (4e): juntas de dilatação por cima do asfalto novo (6 cm acima) e da calçada nova
  const g = montarViadutos({ pista, amostras, osm, matAgua: matRio, abreNaAlca: !!prova?.meiaSP, ...(prova?.ruasOSM ? { alturaJunta: { rua: ACIMA_RUA + 0.02, calcada: 0.02 } } : {}) });
  if (prova?.meiaSP) { const j = malhaDeJuncao(pista, matRuaOSM); if (j) visual.add(j); }
  if (g) visual.add(prova?.meiaSP ? fatiar(g, 240) : g); // 6 km de tabuleiro num desenho só: 226 mil triângulos em qualquer lugar da prova
}

// pontes da prova sobre o rio (src/pontes.js): refeitas a cada largada, antes do Mundo Real
let pontes = [], vistasRio = []; // vistasRio: [s0, s1, lado] sem torcida, para ver a água
const vaosDoRio = () => pontes.map((p) => [p.s0, p.s1]);
const noAlto = (s) => pista.elevacao?.(s) > 0.3 || (pontes.length > 0 && !!PT.naPonte(pontes, s, 1)); // em cima de viaduto ou ponte: nada fora da beira
const semBeira = (s, d) => (Math.abs(d) > R.LIMITE_CALCADA && pista.elevacao?.(s) > 0.3) || (pontes.length > 0 && PT.foraDaPonte(pontes, s, d));

// cenário reciclado numa janela à frente do corredor
const JANELA = 300;
let cenario = [];
let areasSemArvore = [];
let vistasLivres = []; // [s0, s1, lado]: trecho da beira sem árvores para ver um prédio marcante que vem chegando
const naVistaLivre = (s, lado) => vistasLivres.some(([a, b, l]) => s >= a && s <= b && l === lado); // [x, z, raio] dos marcos da cidade: sem árvores nem enfeites em volta
let zonas = null; // zonas do percurso (parque, cidade, livre) quando há dados do OpenStreetMap
let duplas = [], duplasDesenhadas = []; // trechos de avenida com canteiro e outra pista ao lado (ver pistasDuplas); os que o jogo desenha
const giroAleatorio = () => aleat(0, Math.PI * 2);
const arvoreDaBeira = () => {
  const r = Math.random();
  // fazenda: eucalipto, mangueira e árvore grande (sem ipê e sem palmeira, que são de cidade)
  if (prova?.terra) {
    if (r < 0.4) return eucalipto();
    if (r < 0.75) return mangueira();
    const m = prop('arvoreGrande');
    if (m) { m.scale.multiplyScalar(aleat(0.85, 1.1)); m.rotation.y = giroAleatorio(); return m; }
    return mangueira();
  }
  const m = r < 0.35 ? prop('ipe') : r < 0.75 ? prop('arvoreGrande') : null;
  if (m) { m.scale.multiplyScalar(aleat(0.85, 1.1)); m.rotation.y = giroAleatorio(); return m; }
  return Math.random() < 0.3 ? palmeira() : arvore(aleat(0.75, 0.95));
};
// ─── CONE INSTANCIADO ─────────────────────────────────────────────────────────
// Geometria canônica calculada uma vez; todos os cones compartilham o mesmo IM.
// (cone com base de borracha e faixas refletivas: src/objetos.js; a colisão continua 0,8 × 0,8 × 0,95)
const GEO_CONE_IM = OBJ.GEO_CONE;
const MAX_IM_CONES = 200;
const GEO_SOMBRA_CONE = GEO_SOMBRA.clone().scale(0.95, 1, 0.95).translate(0, 0.03, 0);
const M4_ESCALA0 = new THREE.Matrix4().makeScale(0, 0, 0);
let imCone = null, imConeIdx = 0;
const _imM4 = new THREE.Matrix4(), _imPos = new THREE.Vector3(), _imQuat = new THREE.Quaternion();
const _imEixoY = new THREE.Vector3(0, 1, 0), _imS1 = new THREE.Vector3(1, 1, 1);
function getImCone() {
  if (!imCone) {
    imCone = new THREE.InstancedMesh(GEO_CONE_IM, OBJ.matCone, MAX_IM_CONES);
    imCone.castShadow = true;
    // cada cone com um desgaste (cor por instância) e uma sombra de contato que usa as mesmas matrizes (1 desenho a mais)
    for (let i = 0; i < MAX_IM_CONES; i++) imCone.setColorAt(i, OBJ.corDoCone(i));
    const sombras = new THREE.InstancedMesh(GEO_SOMBRA_CONE, matSombraContato, MAX_IM_CONES);
    sombras.instanceMatrix = imCone.instanceMatrix; sombras.frustumCulled = false; sombras.renderOrder = 1;
    imCone.add(sombras);
    // sem isto os cones somem longe da largada (mas a colisão continua): o three calcula a esfera de recorte da
    // instância uma vez só, no primeiro quadro, quando todos os cones ainda têm escala zero perto da origem, e depois
    // descarta a malha inteira sempre que a origem sai da tela
    imCone.frustumCulled = false;
    for (let i = 0; i < MAX_IM_CONES; i++) imCone.setMatrixAt(i, M4_ESCALA0);
    imCone.instanceMatrix.needsUpdate = true;
    scene.add(imCone);
  }
  return imCone;
}

const eucaliptoDaFazenda = () => eucalipto();
const MOLDES = [
  { passo: 7, d: 7.75, criar: (lado) => segmentoTorcida(lado), torcida: true, folga: 7.4, vao: 8, densidade: { parque: 0.3, livre: 0.75, cidade: 1 }, noAutodromo: 0.3, naTerra: 0.08 },
  { passo: 15, d: () => aleat(10.5, 12.5), criar: arvoreDaBeira, folga: 9.5, vao: 7, densidade: { parque: 1, livre: 0.9, cidade: 0.6 } },
  { passo: 17, d: () => aleat(19, 24), criar: () => predio(!!prova), predio: true, folga: 14, vao: 13, densidade: { parque: 0, livre: 0.12, cidade: 0.6 } },
  { passo: 30, d: 8.6, atrasDaTorcida: 10.6, criar: () => prop('poste'), folga: 8, vao: 4, densidade: { parque: 1, livre: 0.4, cidade: 0 }, rot: (lado) => lado * Math.PI / 2, foraDoAutodromo: true, foraDaTerra: true, foraDaRua: true },
  { passo: 44, d: 9.8, atrasDaTorcida: 11.6, criar: () => prop('banco'), folga: 9, vao: 4, densidade: { parque: 1, livre: 0.3, cidade: 0 }, rot: (lado) => lado * Math.PI / 2, foraDoAutodromo: true, foraDaTerra: true, foraDaRua: true },
  // fazenda (prova na terra): cerca de arame com mourões na beira, fora do limite da pista, e eucaliptos mais longe
  { passo: 6, d: 8.4, criar: () => cercaDeArame(6), folga: 8, vao: 6, terra: true, foraDaRua: true, densidade: { parque: 0.9, livre: 0.9, cidade: 0.9 }, naTerra: 0.92 },
  { passo: 11, d: () => aleat(18, 40), criar: eucaliptoDaFazenda, folga: 15, vao: 6, terra: true, densidade: { parque: 0.5, livre: 0.5, cidade: 0.5 }, naTerra: 0.35 },
  // autódromo: pneus empilhados na beira da pista (fora do asfalto, nunca no caminho) e eucaliptos mais longe
  { passo: 5, d: 8.3, criar: () => pilhaDePneus(), folga: 8, vao: 4, autodromo: true, semInterlagos: true, semVivo: true, // (Mundo Vivo: barreira só nas curvas, src/autodromoVivo.js)
    densidade: { parque: 0.7, livre: 0.7, cidade: 0.7 } },
  { passo: 9, d: () => aleat(16, 34), criar: () => eucalipto(), folga: 14, vao: 6, autodromo: true, semInterlagos: true, semVivo: true, // Interlagos não tem árvore na pista
    densidade: { parque: 1, livre: 1, cidade: 1 } }
];
// cerca de arame da fazenda: mourões de eucalipto a cada 3 m e três fios ao longo da estrada (eixo z)
const GEO_MOURAO = new THREE.CylinderGeometry(0.055, 0.07, 1.35, 5).translate(0, 0.62, 0);
const GEO_FIO = new THREE.BoxGeometry(0.018, 0.018, 1);
const matMourao = new THREE.MeshStandardMaterial({ color: 0x8b6a47, roughness: 1, flatShading: true });
const matFio = new THREE.MeshStandardMaterial({ color: 0x55585c, roughness: 0.6, metalness: 0.3 });
function cercaDeArame(comp) {
  const g = new THREE.Group();
  for (let z = -comp / 2; z < comp / 2 - 0.01; z += 3) {
    const m = new THREE.Mesh(GEO_MOURAO, matMourao); m.position.z = z; m.rotation.y = giroAleatorio(); m.rotation.z = aleat(-0.05, 0.05); m.castShadow = true; g.add(m);
  }
  for (const y of [0.45, 0.8, 1.15]) { const f = new THREE.Mesh(GEO_FIO, matFio); f.scale.z = comp; f.position.y = y + aleat(-0.03, 0.03); g.add(f); }
  return g;
}
// pilha de 3 pneus (barreira de pneus do autódromo); geometria e material compartilhados
const GEO_PNEU = new THREE.TorusGeometry(0.33, 0.14, 8, 16).rotateX(Math.PI / 2);
const matPneu = new THREE.MeshStandardMaterial({ color: 0x1d1d1f, roughness: 0.9 });
function pilhaDePneus() {
  const g = new THREE.Group();
  for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(GEO_PNEU, matPneu); m.position.y = 0.14 + i * 0.27; m.castShadow = true; g.add(m); }
  return g;
}
// eucalipto: tronco alto e claro e copa estreita (os bosques em volta do autódromo)
const GEO_TRONCO_EUC = new THREE.CylinderGeometry(0.16, 0.26, 12, 6).translate(0, 6, 0);
const GEO_COPA_EUC = new THREE.IcosahedronGeometry(1, 0);
const matTroncoEuc = new THREE.MeshStandardMaterial({ color: 0xd8cbb0, roughness: 1 });
const matCopaEuc = new THREE.MeshStandardMaterial({ color: 0x5f7f45, roughness: 1, flatShading: true });
function eucalipto() {
  const g = new THREE.Group(), h = aleat(0.8, 1.25);
  g.add(new THREE.Mesh(GEO_TRONCO_EUC, matTroncoEuc));
  for (const [y, sx, sy] of [[11, 2.4, 2.2], [13, 1.9, 2.0], [9.4, 2.0, 1.6]]) {
    const c = new THREE.Mesh(GEO_COPA_EUC, matCopaEuc); c.position.set(aleat(-0.6, 0.6), y, aleat(-0.6, 0.6)); c.scale.set(sx, sy, sx); g.add(c);
  }
  g.scale.setScalar(h); g.rotation.y = giroAleatorio();
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return g;
}
// mangueira de fazenda: tronco curto e grosso e copa larga, baixa e verde-escura (a árvore de sombra do pasto)
const GEO_TRONCO_MANGA = new THREE.CylinderGeometry(0.28, 0.4, 2.4, 6).translate(0, 1.2, 0);
const matTroncoManga = new THREE.MeshStandardMaterial({ color: 0x6b4a2e, roughness: 1, flatShading: true });
const matsCopaManga = [0x2f5d2a, 0x3b6b30, 0x466f2c].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 1, flatShading: true }));
function mangueira(fixa = false) {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(GEO_TRONCO_MANGA, matTroncoManga));
  const copas = [[0, 4.2, 0, 3.0, 2.1], [1.6, 3.7, 0.6, 2.2, 1.6], [-1.5, 3.8, -0.5, 2.3, 1.7], [0.2, 3.6, -1.6, 2.0, 1.5], [-0.3, 5.3, 0.4, 1.9, 1.4]];
  copas.forEach(([x, y, z, sx, sy], i) => {
    const c = new THREE.Mesh(GEO_COPA_EUC, matsCopaManga[i % 3]); c.position.set(x, y, z); c.scale.set(sx, sy, sx); g.add(c);
  });
  if (!fixa) { g.scale.setScalar(aleat(0.85, 1.2)); g.rotation.y = giroAleatorio(); }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return g;
}
// sorteio fixo por posição: o mesmo trecho mostra sempre a mesma coisa
const sorteio = (s, k) => { const v = Math.sin(s * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };

let aguasCenario = [], trechosAgua = []; // lagos do mapa e trechos de ponte/barragem (prova no parque)
function posicionarCenario(item, s) {
  item.s = s;
  const fora = Number.isFinite(pista.total) && (s > pista.total + 60 || s < -40);
  const p = emEst(s);
  const [rx, rz] = direita(p.ang);
  const x = p.x + rx * item.d, z = p.z + rz * item.d;
  // nas esquinas o objeto pode cair em cima de outro trecho da rua: esconde
  let invade = false;
  // (confere o percurso inteiro: ida e volta e voltas passam de novo perto do mesmo lugar)
  if (!fora && Number.isFinite(pista.total)) invade = pista.pertoDe(x, z, item.folga + 40).dist < item.folga;
  // abre espaço na grade, nas árvores e nos prédios onde chega uma travessa
  const naTravessa = travessas.some((t) => Math.abs(t.s - s) < item.vao + (t.vao || 0) / 2 && t.lados.includes(Math.sign(item.d)))
    || (!!prova?.terra && fazenda.aberturas.some((a) => Math.abs(a.s - s) < a.meia + item.vao / 2 && (a.lado === 0 || a.lado === Math.sign(item.d)))); // trilha dos cavaleiros e ponte
  // sem dados do mapa (treino) vale "cidade"; com dados, cada trecho mostra o que combina com ele
  const zona = zonas ? zonaEm(zonas, s, Math.sign(item.d)) : (item.molde.densidade.cidade ? 'cidade' : 'nenhuma');
  const combina = sorteio(s, item.k) < (prova?.autodromo && item.molde.noAutodromo != null ? item.molde.noAutodromo
    : prova?.terra && item.molde.naTerra != null ? item.molde.naTerra : (item.molde.densidade[zona] ?? 0));
  // nada de enfeite (árvore, poste, banco) na frente dos marcos da cidade
  const naFrenteDeMarco = areasSemArvore.some(([ax, az, r]) => (x - ax) ** 2 + (z - az) ** 2 < (r + 6) * (r + 6));
  // avenida dupla: nada de torcida, árvore ou prédio no canteiro e na outra pista
  const du = duplaEm(duplas, s);
  const naAvenida = du && Math.sign(item.d) === du.lado && Math.abs(item.d) < du.dist + 7;
  const tampaVista = item.molde.criar === arvoreDaBeira && naVistaLivre(s, Math.sign(item.d));
  // Ribeirão: as pessoas ficam atrás da grade (até 2,2 m; 3,4 m com a segunda fileira) e, no trecho estreito, isso já é dentro do córrego
  const genteNoCorrego = !!ribeirao && !fora && !!item.molde.torcida && [1.2, nivel === 0 ? 3.4 : 2.2].some((m) => [-2.8, 0, 2.8].some((a) =>
    ribeirao.ocupa(x + rx * Math.sign(item.d) * m + Math.sin(p.ang) * a, z + rz * Math.sign(item.d) * m - Math.cos(p.ang) * a)));
  const noViaduto = genteNoCorrego || (vistasRio.length > 0 && !!item.molde.torcida && vistasRio.some(([a, b, l]) => l === Math.sign(item.d) && s > a - 3 && s < b + 3)) || (!!ribeirao && !fora && (item.molde.torcida ? segredos.semTorcida(s, Math.sign(item.d)) : segredos.ocupa(s, item.d, 0.4))) || (!!prova?.piracicaba && !fora && (item.molde.torcida ? pira.semTorcida(s, Math.sign(item.d)) : pira.ocupa(s, item.d, 0.4) || pira.noEngenho(x, z, 1))) || noAlto(s) || (!!ribeirao && !fora && ribeirao.ocupa(x, z, 0.3)); // (ou no canal e debaixo dos viadutos de Ribeirão)
  // prova no parque: nada de árvore, torcida ou banco dentro da água (lagos do mapa, ponte e barragem)
  // Corrida de Americana: nada de árvore, prédio genérico, poste ou banco em cima da fábrica, do lago e do trilho
  // e, na beira do lago, sem a grade da torcida na frente (com ela o espelho d'água, rente ao chão, não aparecia)
  const naSurpresa = !!prova?.americana && !fora && americana.faixas.length > 0
    && (AM.ocupado(pista, americana.faixas, x, z, item.molde.predio ? 5 : Math.abs(item.d) < 8 ? 0 : 1.5)
      || (!!item.molde.torcida && AM.naBeiraDoLago(americana.els, s, Math.sign(item.d))));
  // Corrida de Campinas: o mesmo nas faixas das surpresas; sem a grade da torcida na beira das lagoas, na frente da
  // barraca, da ciclovia e da academia
  const naSurpresaCp = !!prova?.campinas && !fora && campinas.faixas.length > 0
    && (CP.ocupado(pista, campinas.faixas, x, z, item.molde.predio ? 5 : Math.abs(item.d) < 8 ? 0 : 1.5)
      || (!!item.molde.torcida && CP.semTorcida(campinas.els, s, Math.sign(item.d))));
  // Run for Girls: o mesmo nas faixas das surpresas
  const naSurpresaRg = !!prova?.runforgirls && !fora && rfg.faixas.length > 0
    && (RG.ocupado(pista, rfg.faixas, x, z, item.molde.predio ? 5 : Math.abs(item.d) < 8 ? 0 : 1.5)
      || (!!item.molde.torcida && RG.semTorcida(rfg.els, s, Math.sign(item.d))));
  const naAgua = !!prova?.parque && !fora && (trechosAgua.some(([a, b]) => s > a && s < b)
    || [0, 2.5].some((m) => { const xx = x + rx * Math.sign(item.d) * m, zz = z + rz * Math.sign(item.d) * m; return aguasCenario.some(({ caixa: [x0, z0, x1, z1], pts }) => xx >= x0 && xx <= x1 && zz >= z0 && zz <= z1 && pontoNoPoligono(xx, zz, pts)); }));
  const noLotePosto = !fora && lugaresPosto.length > 0 && (item.molde.predio || item.molde.torcida ? naFrenteDoPosto(lugaresPosto, x, z, item.molde.torcida ? 1 : 6) : noPosto(lugaresPosto, x, z, 1)); // nem prédio ou grade na frente do posto, nem banco ou árvore no lote e na entrada
  const naUrbano = !!urbano && !fora && !!item.molde.predio && urbano.cobre(x, z) || (!!item.molde.predio && !!(cidadeNova || prova?.meiaSP) && !!osm); // (sem o mapa, que é de onde vêm os prédios dela, ficam os genéricos) área reconstruída: sem o prédio genérico (torcida, grades e o resto ficam); na cidade nova, em lugar nenhum: os do mapa já estão lá
  // malha unificada: poste, banco e cerca da fazenda fora do leito das ruas; na terra também a torcida (Rústica: a
  // rodovia passa a 9 m da estrada de terra na largada e na chegada, e a grade da torcida ficava no asfalto dela)
  // (a torcida em pé fica até 1,2 m para fora da grade, que tem 6,6 m: confere onde ficam as pessoas, nas pontas e no meio)
  const torcidaNaTerra = !!prova?.terra && !!item.molde.torcida, fx = Math.sin(p.ang), fz = -Math.cos(p.ang), sd = Math.sign(item.d);
  const naRuaMalha = !!urbano && !fora && (!!item.molde.foraDaRua ? urbano.noLeitoDaMalha(x, z)
    : torcidaNaTerra && [-3, 0, 3].some((a) => urbano.noLeitoDaMalha(x + rx * sd * 1.2 + fx * a, z + rz * sd * 1.2 + fz * a)));
  item.obj.visible = !fora && !invade && !noLotePosto && !naUrbano && !naRuaMalha && !naTravessa && combina && !naFrenteDeMarco && !naAvenida && !tampaVista && !noViaduto && !naAgua && !naSurpresa && !naSurpresaCp && !naSurpresaRg && !(prova?.interlagos && IE.ocupado(interlagos?.plano, s, item.d)) && !((prova?.parque || prova?.autodromo || prova?.terra) && item.molde.predio)
    && (!item.molde.autodromo || !!prova?.autodromo) && !(prova?.autodromo && item.molde.foraDoAutodromo) && !(prova?.interlagos && item.molde.semInterlagos) && !(autodromo && item.molde.semVivo)
    && (!item.molde.terra || !!prova?.terra) && !(prova?.terra && item.molde.foraDaTerra);
  // relevo real: no chão de verdade; as árvores do jogo saem (a mata vem dos dados)
  if (mundo && (item.molde.criar === arvoreDaBeira || item.molde.criar === eucaliptoDaFazenda)) item.obj.visible = false;
  let y = mundo && Math.abs(item.d) > 4.6 ? alturaChao(x, z) : p.y;
  // Interlagos: sem grade de torcida onde o chão embaixo das pessoas (1 a 3 m atrás dela) foge da altura da grade
  if (prova?.interlagos && mundo && item.molde.torcida && item.obj.visible) { const sd = Math.sign(item.d); if ([1, 3].some((m) => Math.abs(alturaChao(x + rx * sd * m, z + rz * sd * m) - y) > 0.35)) item.obj.visible = false; }
  // malha unificada: em cima do piso dela quando cai sobre ele (o chão embaixo pode ficar mais baixo, escondido)
  if (urbano?.comMalha && !fora && Math.abs(item.d) > 4.6) { const yp = urbano.alturaPisoMalha(x, z); if (yp !== null && yp > y) y = yp; }
  item.obj.position.set(x, y, z);
  item.obj.rotation.y = -p.ang + (item.rot || 0);
  if (item.molde.torcida) torcidaNova?.posicionar(item); // quem fica atrás da grade, na altura do chão dali
}
// chão desenhado num ponto fora da pista: o maior entre o relevo e o piso das ruas do mapa (y = o que vale sem Mundo Real)
// (alturaVista.perto = o chão como ele é desenhado perto do corredor: fica até 25 cm abaixo do calculado, e a torcida antiga flutuava)
const chaoDaTorcida = (x, z, y) => { if (!mundo) return y; const h = mundo.alturaVista.perto(x, z), p = urbano?.comMalha ? urbano.alturaPisoMalha(x, z) : null; return p !== null && p > h ? p : h; };

function construirCenario() {
  torcidaNova?.descartar(); torcidaNova = null;
  if (prova?.mundoVivo && TN.torcidaPronta()) { const g = OBJ.gradeInteira(); torcidaNova = TN.criarTorcidaNova({ scene, faixas: matsFaixa, geoGrade: g.geo, matGrade: g.mat, em: emEst, altura: chaoDaTorcida, nivel, livre: (x, z) => (!lugaresPosto.length || !naFrenteDoPosto(lugaresPosto, x, z)) && !naBaseDePosto(x, z),
    aoEixo: (x, z) => pista.pertoDe(x, z, 14)?.dist ?? 99, extras: prova.piracicaba ? pira.extras : null, naPista: prova.meiaSP ? (x, z) => pista.pertoDe(x, z, 40).dist < 7.7 : null }); }
  for (const it of cenario) { descartarGrupo(it.obj); scene.remove(it.obj); }
  cenario = [];
  MOLDES.forEach((m, k) => {
    if (prova?.autodromo ? m.foraDoAutodromo : m.autodromo) return; // pneus e eucaliptos só no autódromo
    if (prova?.interlagos && m.semInterlagos) return;
    const n = Math.ceil(JANELA / m.passo);
    for (const lado of [-1, 1]) {
      for (let i = 0; i < n; i++) {
        const criado = m.torcida && torcidaNova ? new THREE.Group() : m.criar(lado); // torcida nova: o grupo só marca o lugar da grade
        if (!criado) return; // modelo 3D ainda não carregou: esse tipo fica de fora desta vez
        const obj = criado.userData.pessoas ? BN.achatarTorcida(criado, criado.userData.pessoas, matTorcida) : achatar(criado);
        scene.add(obj);
        const it = { obj, molde: m, k, d: lado * (typeof m.d === 'function' ? m.d() : torcidaNova && m.atrasDaTorcida || m.d), rot: m.rot?.(lado), folga: m.folga, vao: m.vao, ciclo: n * m.passo };
        posicionarCenario(it, -30 + i * m.passo + aleat(0, m.passo * 0.3));
        cenario.push(it);
      }
    }
  });
}

function atualizarCenario(sCorredor) {
  for (const it of cenario) if (it.s < sCorredor - 30) posicionarCenario(it, it.s + it.ciclo);
}

// ─── OBSTÁCULOS E ITENS (EM COORDENADAS DA PISTA: s AO LONGO, d PARA OS LADOS) ─

let entidades = [];
if (import.meta.env.DEV) window.__dbg = { THREE, scene, cenario: () => cenario, torcida: () => torcidaNova, posicionarCenario, mundo: () => mundo, cidade: () => cidadeNova, postes: () => postesDaProva(), teloes: () => teloes.info(), heli: () => helicoptero.info(), karts: () => karts.info(), heliVoar: () => helicoptero.voarAgora(), imagemTelao: (plano) => teloes.imagem(plano), baterista: () => baterista, qualidade: (n) => aplicarQualidade(n), camera: () => camera, desenhar: (dt) => desenhar(dt), pista: () => pista, prova: () => prova, pelotao: () => pelotao, renderer: () => renderer, passo: (dt) => passo(dt), curva: (s) => curvaEm(s), ents: () => entidades, carro: (...a) => carro(...a), bicho: (s) => cachorro(s), caoJunto: () => caoJunto?.pos, npcs: () => npcPool.filter((p) => p.holder.visible).length, desenharPelotao: (dt) => desenharPelotao(dt), curvas: () => curvasDaPista(), npcDist: () => npcPool.filter((p) => p.holder.visible).map((p) => Math.round(p.npc.s - estado.s)), capivaraPronta: () => !!capivaraModelo, barco: () => barcoViking && { x: barcoViking.x, z: barcoViking.z }, estado: () => estado, cena: () => scene, em: (s) => emEst(s), clima: (id) => { estado.clima = { ...CL.CLIMAS.find((c) => c.id === id), ventoDe: 0 }; aplicarClima(estado.clima); }, desafio: (d) => { desafio = d; abrirDesafioQuandoPronto(); }, festa: (modo) => { estado.festaEm = estado.s + 1; estado.festaModo = modo; }, trav: () => travessas, fazenda: () => fazenda, americana: () => americana, campinas: () => campinas, rfg: () => rfg, interlagos: () => interlagos, batedorObj: () => batedor.c?.obj, poeira: () => poeira?.info(), batedor: () => batedor.s, superficie: (s, d) => superficie(s, d), forcar: (tipo, s, lado = -1) => criarDaFazenda({ tipo, s, lado, extra: {} }), orcamento: () => { const med = () => { renderer.render(scene, camera); return [renderer.info.render.calls, renderer.info.render.triangles]; }; const com = med(), fz = []; scene.traverse((o) => { if ((o.userData.fazenda || o.userData.americana || o.userData.campinas || o.userData.runforgirls) && o.visible) fz.push(o); }); fz.forEach((o) => { o.visible = false; }); const sem = med(); fz.forEach((o) => { o.visible = true; }); return { com, sem, extra: [com[0] - sem[0], com[1] - sem[1]] }; }, chao: (x, z) => { const r = new THREE.Raycaster(new THREE.Vector3(x, 500, z), new THREE.Vector3(0, -1, 0)); return r.intersectObjects(scene.children, true).filter((h) => h.object.isMesh).slice(0, 6).map((h) => [+h.point.y.toFixed(2), h.object.name || h.object.material?.name || h.object.material?.color?.getHexString(), h.object.receiveShadow, h.object.material?.type]); } }; // só no modo de desenvolvimento, para testes
let postos = [];
let travessas = [];
// fazenda da prova na terra (montada em prepararFazenda) e a poeira; ficam aqui porque o cenário já as consulta
let fazenda = { els: [], ponte: [], asfalto: [], aberturas: [], cavaleiros: [] };
let poeira = null;
let cavaloGLB = null, vacaGLB = null, fazendaPedida = false; // modelos do Meshy (carregarFazenda)
// Corrida de Americana: as três surpresas (montadas em prepararAmericana e montarAmericana)
let americana = { els: [], faixas: [], texturas: [] };
// Corrida de Campinas: as surpresas em volta da Lagoa do Taquaral (montadas em prepararCampinas e montarCampinas)
let campinas = { els: [], faixas: [], texturas: [], grupos: [] };
// Run for Girls: as surpresas de Piracicaba (prepararRfg / montarRfg / passoRfg)
let rfg = { els: [], faixas: [], grupos: [] };
// Corrida em Interlagos: arquibancadas azuis cobertas da reta dos boxes (src/interlagosEstruturasModelos.js)
let interlagos = null;
let horizonte = null; // horizonte de São Paulo (src/horizonte.js), só em Interlagos com o Mundo Real
// Corrida em Interlagos: telões ao vivo mostrando o corredor (src/telao.js; montados com o mapa, só em Interlagos)
const teloes = criarTeloes({ scene, renderer, emEst: (s) => emEst(s), pista: () => pista, estado: () => estado, nivel: () => nivel,
  // gráficos da transmissão no telão: posição, tempo, distância e pace do corredor
  placar: () => { const f = Math.min(estado.sMax, pista.total); return { pos: estado.posicao?.posicao, tempo: R.formatarTempo(estado.tempoReal), pace: R.formatarPace(estado.v), km: f < 1000 ? `${Math.round(f)} m` : `${(f / 1000).toFixed(2).replace('.', ',')} km` }; } });

// Corrida em Interlagos: helicóptero de TV que passa bem alto de vez em quando (src/helicoptero.js)
// fiscais com bandeiras de verdade nos postos de Interlagos (src/bandeiras.js)
const bandeiras = criarBandeiras(scene);
const karts = criarKarts({ scene, paraLocal: (la, ln) => pista.paraLocal(la, ln), chao: (x, z) => (mundo ? mundo.alturaVista(x, z) : alturaChao(x, z)), longeDaPista: (x, z) => { const q = pista.pertoDe(x, z, 60); return q.dist > KART.folga && !IE.ocupado(interlagos?.plano, q.s, q.dist + KART.larg / 2); }, distPista: (x, z) => pista.pertoDe(x, z, 300).dist }); // Interlagos: karts no kartódromo (cenário)
const podio = criarPodio(scene); // Interlagos: pódio com confete para quem termina entre os 3 primeiros
let ultimaBandeira = { tipo: null, t: -99 };
const helicoptero = criarHelicoptero({ scene, estado: () => estado, som: () => som, chao: (s) => emEst(s).y });
// Ribeirão Preto: o aviãozinho antigo que voa ao lado do corredor na volta (src/aviaozinho.js)
const aviaozinho = criarAviaozinho({ scene, estado: () => estado, som: () => som, em: (s) => emEst(s), localizar: (la, lo) => pista.localizar(la, lo), volta: () => prova?.voltaM || 0, aviso: (...a) => aviso(...a), avisoLivre: () => $('#aviso').hidden,
  velocidade: () => estado.v * escalaTempo(), tela: () => { const c = renderer.domElement.getBoundingClientRect(), h = $('#hudEnergiaBox').getBoundingClientRect(); return [c.height, h.bottom - c.top]; } }); // (medida uma vez, quando ele chega)
// Ribeirão Preto: Curupira, cano lendário, relógio do calorão e a Pantera com o Leão (src/segredosRibeirao.js)
const segredos = criarSegredosRibeirao({ scene, estado: () => estado, som: () => som, em: (s) => emEst(s), localizar: (la, lo) => pista.localizar(la, lo), volta: () => prova?.voltaM || 0, chao: (x, z) => urbano?.alturaPisoMalha(x, z) ?? (mundo ? mundo.altura(x, z) : alturaChao(x, z)),
  aviso: (...a) => aviso(...a), avisoLivre: () => $('#aviso').hidden, velocidade: () => estado.v * escalaTempo(), visao: () => [Math.tan(camera.fov * Math.PI / 360) * camera.aspect, CAMERAS[modoCamera].tras], carregar: (url) => gltfLoader.loadAsync(url), preparar: (cena) => prepararMalhaAtleta(cena) });
// Maratona de Piracicaba: Engenho Central, Barcos do Divino, bonecos pescadores, carro da pamonha e pedalinhos (src/piracicaba.js) e as surpresas (src/surpresasPiracicaba.js)
const pira = criarPiracicaba({ scene, estado: () => estado, em: (s) => emEst(s), lugar: (la, lo) => pista.paraLocal(la, lo), passagens: (la, lo) => pista.passagensPerto(la, lo, 16), chao: (x, z) => urbano?.alturaPisoMalha(x, z) ?? (mundo ? mundo.altura(x, z) : alturaChao(x, z)),
  agua: (x, z) => mundo?.aguaEm(x, z) ?? NaN, aviso: (...a) => aviso(...a), avisoLivre: () => $('#aviso').hidden, prop: (nome) => prop(nome), tocar: (nome) => som.efeito(nome), ritmo: () => (estado.v > 0.5 ? 1000 / estado.v : 0), viola: (vol, canta) => som.cururu(vol, canta) });

// fiscais de Interlagos: amarela com obstáculo depois do posto, azul com alguém chegando para te passar, quadriculada
// na chegada; a primeira vez que cada uma aparece à frente, um aviso curto explica
function atualizarBandeiras() {
  const s = estado;
  if (s.modo !== 'jogando') return;
  const obstaculos = entidades.filter((e) => e.motivo && !e.atingido && e.s > s.s - 5 && e.s < s.s + 400).map((e) => e.s);
  const azul = pelotao.some((c) => c.s < s.s && s.s - c.s < 14 && R.mps(c.pace) > (s.v || 0) * 1.02);
  const tipo = bandeiras.atualizar({ s: s.s, volta: IE.comprimentoDaVolta(pista.total), total: pista.total, obstaculos, azul, t: s.t });
  if (tipo && tipo !== 'quadriculada' && (tipo !== ultimaBandeira.tipo || s.t - ultimaBandeira.t > 25)) {
    aviso(tipo === 'amarela' ? '🟨 Bandeira amarela: obstáculo à frente' : '🟦 Bandeira azul: vem alguém te passar', '', 1400);
    ultimaBandeira = { tipo, t: s.t };
  } else if (tipo === 'quadriculada' && ultimaBandeira.tipo !== 'quadriculada') { aviso('🏁 Bandeira quadriculada: reta final!', 'km', 1600); ultimaBandeira = { tipo, t: s.t }; }
}

function addEntidade(e) {
  e.rot = e.rot || 0;
  if (e.obj) {
    if (e.tipo !== 'decor') e.obj.traverse((o) => { if (o.isMesh && !o.material.transparent) o.castShadow = true; });
    scene.add(e.obj);
  }
  entidades.push(e);
  colocar(e);
  return e;
}

function colocar(e) {
  if (!e.obj && e.imCone == null) return; // galinha do bando: quem desenha é o grupo
  const p = emEst(e.s);
  const [rx, rz] = direita(p.ang);
  const x = p.x + rx * e.d, z = p.z + rz * e.d;
  // relevo real: fora da estrada, no chão de verdade (o pasto sobe e desce ao lado dela)
  const y = (mundo && Math.abs(e.d) > 4.6 ? alturaChao(x, z) : p.y) + (e.dy || 0);
  const rotY = -p.ang + e.rot;
  if (e.imCone != null) {
    const hide = semBeira(e.s, e.d);
    if (hide) {
      imCone.setMatrixAt(e.imCone, M4_ESCALA0);
    } else {
      _imQuat.setFromAxisAngle(_imEixoY, rotY);
      _imM4.compose(_imPos.set(x, y, z), _imQuat, _imS1);
      imCone.setMatrixAt(e.imCone, _imM4);
    }
    imCone.instanceMatrix.needsUpdate = true;
    return;
  }
  e.obj.position.set(x, y, z);
  e.obj.rotation.y = rotY;
  // em cima do viaduto não há nada fora da beira (ficaria flutuando)
  if (semBeira(e.s, e.d)) e.obj.visible = false;
}

function cone(s, d) {
  const im = getImCone();
  const idx = imConeIdx < MAX_IM_CONES ? imConeIdx++ : -1;
  if (idx >= 0) {
    return addEntidade({ tipo: 'cone', motivo: 'Tropeçou no cone', obj: null, imCone: idx, s, d, larg: 0.8, prof: 0.8, h: 0.95 });
  }
  // fallback: mais de MAX_IM_CONES cones na mesma corrida (improvável)
  const g = new THREE.Group(), c = new THREE.Mesh(GEO_CONE_IM, OBJ.matCone); c.castShadow = true; g.add(c, sombraContato(0.95, 0.95));
  return addEntidade({ tipo: 'cone', motivo: 'Tropeçou no cone', obj: g, s, d, larg: 0.8, prof: 0.8, h: 0.95 });
}

function barreira(s, d) {
  const g = new THREE.Group();
  const placa = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.38, 0.08), [mat(0xffffff), mat(0xffffff), mat(0xffffff), mat(0xffffff), new THREE.MeshStandardMaterial({ map: texListras }), new THREE.MeshStandardMaterial({ map: texListras })]);
  placa.position.y = 0.85; g.add(placa);
  for (const lado of [-1, 1]) {
    const perna = malha(G.caixa, mat(0xc98a4b), lado * 1.6, 0.5, 0); perna.scale.set(0.1, 1, 0.1); perna.rotation.x = 0.2; g.add(perna);
    const perna2 = perna.clone(); perna2.rotation.x = -0.2; g.add(perna2);
  }
  // com o modelo 3D, cavaletes lado a lado fecham os mesmos 3,6 m
  let obj = g;
  const unico = prop('barreira');
  if (unico) {
    const larg = PROPS.barreira.tamanho.x, n = Math.max(1, Math.round(3.6 / larg));
    obj = new THREE.Group();
    for (let i = 0; i < n; i++) { const c = i ? prop('barreira') : unico; c.position.x = (i - (n - 1) / 2) * (3.6 / n); obj.add(c); }
  }
  obj.add(sombraContato(3.9, 0.85)); // só visual: a colisão segue 3,6 × 0,5
  return addEntidade({ tipo: 'barreira', motivo: 'Bateu na barreira', obj, s, d, larg: 3.6, prof: 0.5, h: 1.08 });
}


// border collie 3D (Higgsfield) com esqueleto montado pelo jogo; enquanto não carrega, o caramelo de blocos
let caoModelo = null;
// o do Meshy (feito a partir das fotos) é o principal; o do Higgsfield fica de reserva
const caoPronto = emPreparo(gltfLoader.loadAsync('/modelos/cao-meshy.glb').catch(() => gltfLoader.loadAsync('/modelos/border-collie.glb')).then((g) => {
  prepararMalhaAtleta(g.scene); // tira o brilho de metal que vira mancha branca
  caoModelo = rigarQuadrupede(g.scene, 0.95);
}).catch(() => {}));

// capivara 3D (Meshy, a partir da ficha de 3 vistas em docs/personagens/capivara/) com esqueleto montado pelo jogo;
// enquanto não carrega (ou se falhar), a capivara de blocos abaixo
// (só baixa quando a prova escolhida é no parque)
let capivaraModelo = null, capivaraPedida = false;
function carregarCapivara(slug) {
  carregarFazenda(slug); // prova na terra: cavalo e vaca do Meshy, se existirem
  const pv = PROVAS.find((p) => p.slug === slug);
  for (const [nome, c] of Object.entries(PROPS)) if (pv && c.soQuando?.(pv) && !c.pedido) { c.pedido = true; emPreparo(carregarProp(nome).catch(() => { c.pedido = false; })); } // objeto de uma prova só
  if (pv && !pv.parque && !pv.autodromo) carregarRacas(false); // raças do cachorro que cruza a rua, ao fundo
  if (capivaraPedida || !pv?.parque) return;
  capivaraPedida = true;
  carregarRacas();
  emPreparo(gltfLoader.loadAsync('/modelos/capivara.glb').then((g) => {
    prepararMalhaAtleta(g.scene); // tira o brilho de metal que vira mancha branca
    capivaraModelo = rigarQuadrupede(g.scene, 0.72);
  }).catch(() => {}));
}
carregarCapivara(PROVA_SLUG);

// vira-lata caramelo atravessando a rua em galope (frente do cachorro para +x)
// capivara (prova no parque, no lugar do cachorro): mesmo comportamento e a mesma caixa de colisão do cachorro
function capivara(s) {
  if (capivaraModelo) {
    const malha = clonarComOssos(capivaraModelo), g = new THREE.Group(); g.add(malha, sombraContato(1.05, 0.55));
    const lado = Math.random() < 0.5 ? -1 : 1;
    return addEntidade({
      tipo: 'cachorro', motivo: 'Esbarrou na capivara', obj: g, s, d: lado * 6.2, rot: lado > 0 ? Math.PI : 0,
      larg: 1.5, prof: 0.6, h: 0.95, malha, gatilho: 34,
      // parada: quase imóvel, mastigando; atravessando: galope com as quatro patas (capivara não tem rabo)
      anima(t) { animarQuadrupede(this.malha, t, !!this.vd, { rabo: false, ritmo: 0.85 }); }
    });
  }
  // cores e formas da ficha de 3 vistas (docs/personagens/capivara/): pelo laranja-ferrugem, focinho e patas marrons
  const g = new THREE.Group();
  const pelo = mat(0xc4682c), escuro = mat(0x6a4330), preto = mat(0x1a1210);
  const corpo = new THREE.Group(); corpo.position.y = 0.46; g.add(corpo);
  const tronco = malha(G.esfera, pelo, -0.04, 0.06, 0); tronco.scale.set(0.6, 0.38, 0.34); corpo.add(tronco); // barril
  const anca = malha(G.esfera, pelo, -0.3, 0.08, 0); anca.scale.set(0.34, 0.36, 0.33); corpo.add(anca);
  const peito = malha(G.esfera, pelo, 0.28, 0.06, 0); peito.scale.set(0.3, 0.34, 0.3); corpo.add(peito);
  const cabeca = new THREE.Group(); cabeca.position.set(0.5, 0.26, 0); corpo.add(cabeca);
  const cranio = malha(G.esfera, pelo, 0.06, 0.02, 0); cranio.scale.set(0.24, 0.2, 0.19); cabeca.add(cranio);
  const cara = malha(G.caixa, pelo, 0.2, -0.02, 0); cara.scale.set(0.2, 0.24, 0.24); cabeca.add(cara);
  const focinho = malha(G.esfera, escuro, 0.32, -0.04, 0); focinho.scale.set(0.09, 0.13, 0.13); cabeca.add(focinho);
  const orelhas = [];
  for (const lado of [-1, 1]) {
    const olho = malha(G.esfera, preto, 0.18, 0.08, lado * 0.115); olho.scale.setScalar(0.03); cabeca.add(olho);
    const narina = malha(G.esfera, preto, 0.4, 0.0, lado * 0.045); narina.scale.setScalar(0.016); cabeca.add(narina);
    const orelha = new THREE.Group(); orelha.position.set(-0.06, 0.17, lado * 0.11); cabeca.add(orelha);
    const aba = malha(G.esfera, escuro, 0, 0.02, 0); aba.scale.set(0.05, 0.055, 0.03); orelha.add(aba); orelhas.push(orelha);
  }
  const rabo = new THREE.Group(); corpo.add(rabo); // capivara não tem rabo (o grupo fica para a animação comum)
  const patas = [];
  for (const [px, pz, frente] of [[0.3, 0.15, 1], [0.3, -0.15, 1], [-0.3, 0.15, 0], [-0.3, -0.15, 0]]) {
    const coxa = membro(0.18, 0.08, pelo); coxa.position.set(px, -0.12, pz); corpo.add(coxa);
    const canela = membro(0.17, 0.055, escuro); canela.position.y = -0.18; coxa.add(canela);
    patas.push({ coxa, canela, frente });
  }
  const lado = Math.random() < 0.5 ? -1 : 1;
  return addEntidade({
    tipo: 'cachorro', motivo: 'Esbarrou na capivara', obj: g, s, d: lado * 6.2, rot: lado > 0 ? Math.PI : 0,
    larg: 1.5, prof: 0.6, h: 0.95, corpo, cabeca, rabo, orelhas, patas, gatilho: 34,
    anima(t) {
      const corre = !!this.vd, a = t * (corre ? 11 : 2);
      this.patas.forEach((p, i) => { const fase = a + (p.frente ? 0 : Math.PI) + (i % 2) * 0.4, amp = corre ? 0.7 : 0.05; p.coxa.rotation.z = Math.sin(fase) * amp; p.canela.rotation.z = Math.max(0, Math.sin(fase + 1.2)) * amp * 0.6; });
      this.corpo.position.y = 0.46 + (corre ? Math.abs(Math.sin(a)) * 0.04 : 0);
      this.cabeca.rotation.z = corre ? Math.sin(a + 0.6) * 0.06 : Math.sin(t * 1.3) * 0.08; // mastigando
    }
  });
}

// autódromo: pneu solto rolando de um lado ao outro da pista (de pé, baixinho: dá para pular)
const GEO_PNEU_PE = new THREE.TorusGeometry(0.3, 0.13, 10, 20);
const GEO_ARO = new THREE.CylinderGeometry(0.2, 0.2, 0.16, 12).rotateX(Math.PI / 2);
function pneuRolando(s) {
  const g = new THREE.Group(), roda = new THREE.Group();
  roda.position.y = 0.43; g.add(roda, sombraContato(0.7, 0.35));
  const pneu = new THREE.Mesh(GEO_PNEU_PE, matPneu); pneu.castShadow = true; roda.add(pneu);
  const aro = new THREE.Mesh(GEO_ARO, mat(0x9aa0a8)); roda.add(aro);
  const raio = new THREE.Mesh(G.caixa, mat(0xd8dde3)); raio.scale.set(0.36, 0.05, 0.17); roda.add(raio); // mostra o giro
  const lado = Math.random() < 0.5 ? -1 : 1;
  return addEntidade({
    tipo: 'cachorro', motivo: 'Tropeçou no pneu', obj: g, s, d: lado * 6.2, rot: lado > 0 ? Math.PI : 0,
    larg: 0.9, prof: 0.4, h: 0.75, gatilho: 34, d0: lado * 6.2,
    anima() { roda.rotation.z = -Math.abs(this.d - this.d0) / 0.43; }
  });
}

function cachorro(s) {
  if (prova?.parque) return capivara(s);
  if (prova?.autodromo) return pneuRolando(s);
  // raça sorteada entre as que já chegaram (border collie, caramelo, dobermann, labrador, weimaraner); sem elas, o collie
  const prontas = racasProntas(), modeloCao = prontas.length ? racasModelo[prontas[Math.floor(Math.random() * prontas.length)]] : caoModelo;
  if (modeloCao) {
    const malha = clonarComOssos(modeloCao);
    const g = new THREE.Group(); g.add(malha, sombraContato(1.15, 0.5));
    const lado = Math.random() < 0.5 ? -1 : 1;
    return addEntidade({
      tipo: 'cachorro', motivo: 'Esbarrou no cachorro', obj: g, s, d: lado * 6.2, rot: lado > 0 ? Math.PI : 0,
      larg: 1.5, prof: 0.6, h: 0.95, malha, gatilho: 34,
      anima(t) { animarQuadrupede(this.malha, t, !!this.vd); }
    });
  }
  const g = new THREE.Group();
  const caramelo = mat(0xc98a3f), claro = mat(0xf0d2a0), escuro = mat(0x7a4a1e), preto = mat(0x151515);
  const corpo = new THREE.Group(); corpo.position.y = 0.62; g.add(corpo);
  // tronco: peito mais largo na frente, barriga clara
  const tronco = malha(G.capsula, caramelo, 0, 0, 0); tronco.scale.set(0.36, 0.62, 0.34); tronco.rotation.z = Math.PI / 2; corpo.add(tronco);
  const peito = malha(G.esfera, claro, 0.26, -0.06, 0); peito.scale.set(0.2, 0.2, 0.17); corpo.add(peito);
  const barriga = malha(G.esfera, claro, -0.02, -0.12, 0); barriga.scale.set(0.34, 0.1, 0.15); corpo.add(barriga);
  // pescoço, cabeça, focinho, nariz, língua, olhos, orelhas caídas e coleira
  const cabeca = new THREE.Group(); cabeca.position.set(0.44, 0.24, 0); corpo.add(cabeca);
  const pescoco = malha(G.capsula, caramelo, -0.08, -0.1, 0); pescoco.scale.set(0.2, 0.22, 0.18); pescoco.rotation.z = -0.7; cabeca.add(pescoco);
  const cranio = malha(G.esfera, caramelo, 0.04, 0.04, 0); cranio.scale.set(0.2, 0.18, 0.17); cabeca.add(cranio);
  const focinho = malha(G.caixa, claro, 0.2, -0.02, 0); focinho.scale.set(0.18, 0.1, 0.12); cabeca.add(focinho);
  const nariz = malha(G.esfera, preto, 0.3, 0.01, 0); nariz.scale.set(0.035, 0.03, 0.045); cabeca.add(nariz);
  const lingua = malha(G.caixa, mat(0xe86a7a), 0.2, -0.08, 0); lingua.scale.set(0.1, 0.02, 0.06); lingua.rotation.z = -0.5; cabeca.add(lingua);
  const orelhas = [];
  for (const lado of [-1, 1]) {
    const olho = malha(G.esfera, preto, 0.15, 0.08, lado * 0.075); olho.scale.setScalar(0.024); cabeca.add(olho);
    const orelha = new THREE.Group(); orelha.position.set(-0.02, 0.15, lado * 0.12); cabeca.add(orelha);
    const aba = malha(G.caixa, escuro, 0, -0.08, 0); aba.scale.set(0.1, 0.16, 0.03); orelha.add(aba);
    orelha.rotation.x = lado * 0.5; orelhas.push(orelha);
  }
  const coleira = malha(G.cilindro, mat(0xd32f2f), -0.06, -0.08, 0); coleira.scale.set(0.15, 0.04, 0.15); coleira.rotation.z = -0.7; cabeca.add(coleira);
  // rabo
  const rabo = new THREE.Group(); rabo.position.set(-0.5, 0.1, 0); corpo.add(rabo);
  const raboM = malha(G.capsula, caramelo, -0.1, 0.12, 0); raboM.scale.set(0.07, 0.17, 0.07); raboM.rotation.z = 0.7; rabo.add(raboM);
  // patas com coxa e canela (pivô no ombro/quadril)
  const patas = [];
  for (const [px, pz, frente] of [[0.3, 0.13, 1], [0.3, -0.13, 1], [-0.32, 0.13, 0], [-0.32, -0.13, 0]]) {
    const coxa = membro(0.24, 0.065, caramelo); coxa.position.set(px, -0.08, pz); corpo.add(coxa);
    const canela = membro(0.24, 0.045, caramelo); canela.position.y = -0.24; coxa.add(canela);
    const pe = malha(G.esfera, claro, 0.03, -0.25, 0); pe.scale.set(0.07, 0.04, 0.06); canela.add(pe);
    patas.push({ coxa, canela, frente });
  }
  const lado = Math.random() < 0.5 ? -1 : 1;
  return addEntidade({
    tipo: 'cachorro', motivo: 'Esbarrou no cachorro', obj: g, s, d: lado * 6.2, rot: lado > 0 ? Math.PI : 0,
    larg: 1.5, prof: 0.6, h: 0.95, corpo, cabeca, rabo, orelhas, patas, gatilho: 34,
    anima(t) {
      const corre = !!this.vd;
      const f = corre ? 14 : 3, a = t * f;
      // galope: patas da frente juntas, de trás meio passo depois; corpo sobe e balança
      this.patas.forEach((p, i) => {
        const fase = a + (p.frente ? 0 : Math.PI * 0.9) + (i % 2) * 0.35;
        const amp = corre ? 0.8 : 0.08;
        p.coxa.rotation.z = Math.sin(fase) * amp;
        p.canela.rotation.z = (p.frente ? -1 : 1) * Math.max(0, Math.sin(fase + 1.2)) * amp * 0.9;
      });
      this.corpo.position.y = 0.62 + (corre ? Math.abs(Math.sin(a)) * 0.07 : 0);
      this.corpo.rotation.z = corre ? Math.sin(a) * 0.1 : 0;
      this.cabeca.rotation.z = corre ? Math.sin(a + 0.6) * 0.12 : Math.sin(t * 2) * 0.05;
      this.rabo.rotation.x = Math.sin(t * 16) * 0.7;
      this.orelhas.forEach((o, i) => { o.rotation.z = corre ? Math.sin(a + i) * 0.4 : 0; });
    }
  });
}

function ciclista(s, d) {
  const g = new THREE.Group();
  const quadro = mat(0x111111);
  for (const pz of [-0.55, 0.55]) { const r = malha(G.roda, quadro, 0, 0.48, pz); r.rotation.y = Math.PI / 2; g.add(r); }
  const barra = malha(G.caixa, mat(0xff3b30), 0, 0.85, 0); barra.scale.set(0.07, 0.07, 1.1); barra.rotation.x = -0.15; g.add(barra);
  const banco = malha(G.caixa, quadro, 0, 1.12, 0.38); banco.scale.set(0.15, 0.06, 0.3); g.add(banco);
  const guidao = malha(G.caixa, quadro, 0, 1.15, -0.5); guidao.scale.set(0.6, 0.05, 0.05); g.add(guidao);
  const roupa = mat(escolher([0x1e88ff, 0xff8c1a, 0x2ecc71]));
  const tronco = malha(G.capsula, roupa, 0, 1.55, 0.05); tronco.scale.set(0.5, 0.45, 0.4); tronco.rotation.x = -0.55; g.add(tronco);
  const cabeca = malha(G.esfera, mat(escolher(PELES)), 0, 2.05, -0.3); cabeca.scale.setScalar(0.2); g.add(cabeca);
  const capacete = malha(G.esfera, mat(0xffffff), 0, 2.12, -0.3); capacete.scale.set(0.23, 0.15, 0.27); g.add(capacete);
  const pernas = [];
  for (const lado of [-1, 1]) { const p = membro(0.75, 0.09, mat(0x161616)); p.position.set(lado * 0.17, 1.15, 0.3); g.add(p); pernas.push(p); }
  // pedala mais devagar que o corredor: é preciso ultrapassar
  return addEntidade({
    tipo: 'ciclista', motivo: 'Bateu na bicicleta', obj: g, s, d, larg: 0.9, prof: 1.8, h: 2.3,
    vs: R.mps(estado.paceBase || R.PACE_BASE) * escalaTempo() * 0.45, pernas,
    anima(t) { this.pernas.forEach((p, i) => { p.rotation.x = Math.sin(t * 9 + i * Math.PI) * 0.6 - 0.3; }); }
  });
}

// rodas do carro-festa no espaço do modelo (medidas na malha): centro x, centro y, lado (z), raio
const PROVA_DO_CARRO = '9-maratona-sorocaba-novembro-azul-2026-11-21'; // o carro desgovernado só aparece nas provas de Sorocaba
// um carro por km, num ponto sorteado dentro do km (nada na largada nem colado na chegada)
function proximoCarroKm(sAtual, inicio = false) {
  const s = inicio ? aleat(350, 850) : (Math.floor(sAtual / 1000) + 1) * 1000 + aleat(150, 850); // sempre no km seguinte
  return s < pista.total - 120 ? s : 0;
}
const RODAS_FESTA = { raio: 0.15, zMin: 0.24, lista: [[-0.59, -0.274, 1], [0.61, -0.274, 1], [-0.59, -0.274, -1], [0.61, -0.274, -1]] };
// recorta da malha única os triângulos de cada roda e põe cada uma num grupo próprio, centrado no eixo
function separarRodas(model, cfg) {
  let malha = null; model.traverse((o) => { if (o.isMesh && !malha) malha = o; });
  if (!malha?.geometry.index) return;
  const g = malha.geometry, pos = g.attributes.position, idx = g.index.array, R = cfg.raio * 1.08;
  const resto = [], porRoda = cfg.lista.map(() => []);
  const daRoda = (v) => {
    const x = pos.getX(v), y = pos.getY(v), z = pos.getZ(v);
    return cfg.lista.findIndex(([cx, cy, lado]) => Math.sign(z) === lado && Math.abs(z) > cfg.zMin && Math.hypot(x - cx, y - cy) < R);
  };
  for (let i = 0; i < idx.length; i += 3) {
    const a = daRoda(idx[i]);
    if (a >= 0 && daRoda(idx[i + 1]) === a && daRoda(idx[i + 2]) === a) porRoda[a].push(idx[i], idx[i + 1], idx[i + 2]);
    else resto.push(idx[i], idx[i + 1], idx[i + 2]);
  }
  const comIndice = (lista) => { const n = new THREE.BufferGeometry(); for (const [k, at] of Object.entries(g.attributes)) n.setAttribute(k, at); n.setIndex(lista); return n; };
  malha.geometry = comIndice(resto);
  cfg.lista.forEach(([cx, cy, lado], k) => {
    if (!porRoda[k].length) return;
    const roda = new THREE.Group(); roda.name = `roda_festa_${k}`;
    roda.position.set(cx, cy, 0);
    const m = new THREE.Mesh(comIndice(porRoda[k]), malha.material); m.position.set(-cx, -cy, 0); m.castShadow = true;
    roda.add(m); (malha.parent || model).add(roda);
  });
}

const CARROS = ['carro-sedan', 'carro-sedan', 'carro-hatch', 'carro-hatch', 'carro-suv', 'carro-suv', 'carro-picape', 'carro-taxi', 'carro-van', 'carro-classico', 'carro-esporte', 'carro-policia'];
// cores de carro de rua para variar a pintura (táxi e polícia ficam com as cores deles)
const PINTURAS = [0xf2f2f2, 0xc9ced6, 0x8a929c, 0x2b2f36, 0x1f3f8f, 0xb3202a, 0x2f6b3a, 0xd9c7a1, 0x5a2a7a, 0xe07b24];
const PINTA = new Set(['carro-sedan', 'carro-hatch', 'carro-suv', 'carro-picape', 'carro-van', 'carro-classico', 'carro-esporte']);
function carro(s, lado, incl = 0) {
  const g = new THREE.Group();
  const cor = mat(escolher([0xd9d9d9, 0xe63946, 0x1d4ed8, 0xfacc15, 0x111827]), { roughness: 0.35, metalness: 0.3 });
  const base = malha(G.caixa, cor, 0, 0.6, 0); base.scale.set(3.1, 0.7, 1.6); g.add(base);
  const cabine = malha(G.caixa, cor, -0.15, 1.2, 0); cabine.scale.set(1.7, 0.6, 1.45); g.add(cabine);
  const vidro = malha(G.caixa, mat(0x9ad0ff, { roughness: 0.1 }), -0.15, 1.22, 0); vidro.scale.set(1.72, 0.42, 1.47); g.add(vidro);
  for (const px of [-0.95, 0.95]) for (const pz of [-0.78, 0.78]) {
    const r = malha(G.cilindro, mat(0x111111), px, 0.36, pz); r.scale.set(0.36, 0.22, 0.36); r.rotation.x = Math.PI / 2; g.add(r);
  }
  // sorteia um dos carros que já carregaram (a polícia aparece menos)
  const prontos = CARROS.filter((n) => PROPS[n].modelo);
  const nome = prontos.length ? escolher(prontos) : 'carro';
  const modelo = prop(nome) || prop('carro');
  const rodas = [];
  modelo?.traverse((o) => { if (/^wheel_(front|rear)_(left|right)$/.test(o.name)) rodas.push(o); });
  // raio da roda em metros, já com a escala do carro (sem isso o giro saía ~100× mais lento)
  modelo?.updateMatrixWorld(true);
  const raioRoda = rodas.length ? new THREE.Box3().setFromObject(rodas[0]).getSize(new THREE.Vector3()).y / 2 : 0.35;
  // altura de verdade do carro (esportivo 1,45 m, sedã 1,7, SUV 2,1, van 2,3): a batida e o salto usam a altura real
  const alturaCarro = modelo ? Math.min(2.4, Math.max(1.3, new THREE.Box3().setFromObject(modelo).getSize(new THREE.Vector3()).y)) : 1.6;
  if (modelo && PINTA.has(nome)) {
    // a pintura principal (o material "body" de cor) ganha uma cor sorteada, só neste carro
    const cor = escolher(PINTURAS);
    modelo.traverse((o) => {
      if (!o.isMesh) return;
      const ms = [].concat(o.material).map((m) => {
        if (!/^body(?!.*(white|black))/i.test(m.name)) return m;
        const n = m.clone(); n.color.setHex(cor); return n;
      });
      o.material = Array.isArray(o.material) ? ms : ms[0];
    });
  }
  // rua inclinada: começa deslocado ao longo da prova e anda na linha da rua (incl = metros ao longo por metro atravessado)
  return addEntidade({ tipo: 'carro', motivo: 'Bateu no carro', obj: modelo || achatar(g), s: s + incl * lado * 16, d: lado * 16, rot: (lado > 0 ? Math.PI : 0) + Math.atan(incl), larg: 3.4, prof: 1.7, h: alturaCarro, gatilho: 55, rodas, raioRoda, incl });
}

// ─── CARRO DESGOVERNADO: invade a prova na contramão, ziguezagueando; o pelotão desvia; a guarda vem atrás ──
let festa = null;
function carroDesgovernado(s) {
  const modelo = prop('carro-festa');
  if (!modelo) return null;
  const rodasZ = [];
  modelo.traverse((o) => { if (/^roda_festa_/.test(o.name)) rodasZ.push(o); });
  const esc = modelo.scale.x;
  const e = addEntidade({ tipo: 'carro', motivo: 'O carro desgovernado te pegou', obj: modelo, s, d: 0, rot: Math.PI / 2,
    larg: 1.9, prof: 4.2, h: 1.6, vs: -9.5, rodasZ, raioRoda: RODAS_FESTA.raio * esc, fase: Math.random() * 6,
    anima(t) {
      // ziguezague de bêbado: volta e meia cruza a rua inteira
      const alvo = Math.sin(t * 0.9 + this.fase) * 2.6 + Math.sin(t * 2.3) * 0.5;
      this.rot = Math.PI / 2 + Math.max(-0.35, Math.min(0.35, (alvo - this.d) * 0.5));
      this.d += (alvo - this.d) * Math.min(1, 1.6 * (1 / 60));
    } });
  // moto da guarda municipal vem atrás, com o giroflex
  const moto = lideres.moto.clone();
  moto.visible = true;
  const gcm = addEntidade({ tipo: 'decor', obj: moto, s: s + 16, d: 0, rot: Math.PI, vs: -9.5,
    anima(t) { this.d = e.d * 0.6; const k = Math.floor(t * 6) % 2; this.obj.children.at(-2).visible = !!k; this.obj.children.at(-1).visible = !k; } });
  return { carro: e, moto: gcm, avisado: false, passou: false };
}
// último km: a polícia vem colada atrás do carro desgovernado, com sirene
function viaturaAtras(festa) {
  const m = prop('carro-policia');
  if (!m || !festa?.carro) return;
  const ce = festa.carro;
  const rodas = [];
  m.traverse((o) => { if (/^wheel_(front|rear)_(left|right)$/.test(o.name)) rodas.push(o); });
  m.updateMatrixWorld(true);
  const raio = rodas.length ? new THREE.Box3().setFromObject(rodas[0]).getSize(new THREE.Vector3()).y / 2 : 0.35;
  festa.policia = addEntidade({ tipo: 'carro', motivo: 'A viatura te pegou', obj: m, s: ce.s + 22, d: 0, rot: -Math.PI / 2, vs: ce.vs,
    larg: 1.9, prof: 4.4, h: 1.6, rodasVs: rodas, raioRoda: raio,
    anima() { this.d += (ce.d - this.d) * 0.03; this.rot = -Math.PI / 2 + Math.max(-0.3, Math.min(0.3, (ce.d - this.d) * 0.3)); } });
}
// mesma turma furando o bloqueio numa travessa: cruza a pista na frente do corredor
function carroDesgovernadoTravessa(t) {
  const modelo = prop('carro-festa');
  if (!modelo) return null;
  const rodasZ = [];
  modelo.traverse((o) => { if (/^roda_festa_/.test(o.name)) rodasZ.push(o); });
  const lado = escolher(t.lados);
  const sCarro = t.vao ? t.s + (Math.random() < 0.5 ? -1 : 1) * t.vao / 2 : t.s;
  const e = addEntidade({ tipo: 'carro', motivo: 'O carro desgovernado te pegou', obj: modelo, s: sCarro, d: lado * 16, rot: lado > 0 ? 0 : Math.PI,
    frenteNegX: true, larg: 4.2, prof: 1.9, h: 1.6, gatilho: 60, rodasZ, raioRoda: RODAS_FESTA.raio * modelo.scale.x });
  return { carro: e, travessa: true, avisado: false, passou: false };
}

function moeda(s, d) {
  const o = malha(G.moeda, mat(0xffc400, { metalness: 0.6, roughness: 0.3, emissive: 0x6b4a00 }), 0, 0, 0);
  const g = new THREE.Group(); g.add(o); o.position.y = 1; o.rotation.x = Math.PI / 2;
  return addEntidade({ tipo: 'moeda', item: true, pontos: 10, obj: g, s, d, gira: o, anima(t) { this.gira.rotation.z = t * 4; } });
}

function gel(s, d) {
  const g = new THREE.Group();
  const sache = malha(G.caixa, mat(0xffd21f, { emissive: 0x6b5500 }), 0, 1.05, 0); sache.scale.set(0.5, 0.7, 0.12); g.add(sache);
  const raio = malha(G.caixa, mat(0x1e88ff), 0, 1.05, 0.07); raio.scale.set(0.12, 0.38, 0.02); raio.rotation.z = 0.5; g.add(raio);
  const brilho = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.66, 32), new THREE.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0.8, side: THREE.DoubleSide }));
  brilho.rotation.x = -Math.PI / 2; brilho.position.y = 0.05; g.add(brilho);
  return addEntidade({ tipo: 'gel', item: true, pontos: 50, obj: g, s, d, anima(t) { this.obj.children[0].rotation.y = t * 3; } });
}

// peças de um grupo reto (posto de água) numa curva: cada uma vai para o lugar dela pela pista, senão a haste da placa caía no meio da rua
// (km 10 da Corrida da Virada). Se ainda assim ficar dentro do asfalto, recua até a beira
function seguirACurva(g, s, lado) {
  const p0 = emEst(s), [rx, rz] = direita(p0.ang);
  for (const o of g.children) {
    const d0 = o.position.x, ds0 = -o.position.z; let p, x, z, ds = ds0;
    for (let k = 0; k < 12; k++, ds -= 2) { p = emEst(s + ds); const [ax, az] = direita(p.ang); x = p.x + ax * d0; z = p.z + az * d0; if (pista.pertoDe(x, z, 20).dist > Math.abs(d0) - 0.35) break; }
    const dx = x - p0.x, dz = z - p0.z; o.position.x = dx * rx + dz * rz; o.position.z = -dx * rz + dz * rx; o.position.y += p.y - p0.y; o.rotation.y += p0.ang - p.ang;
  }
}
// quatro mãos separadas na mesma avenida (21K, 30K e 42K de Piracicaba): os voluntários e a placa do posto ficavam na pista da mão ao lado, e o
// fotógrafo também. Troca de lado e, se os dois estiverem tomados, anda até 120 m. `pecas` = [metros para a frente, distância do eixo] (grupo rígido)
const PECAS_DO_POSTO = [[-4, 5.6], [2, 4.6], [7, 4.6], [12, 4.6]];
function lugarNaBeira(s, lado, pecas, folga = 4.35, ate = 120) {
  const livre = (sv, l) => { const p = emEst(sv), [rx, rz] = direita(p.ang), fx = Math.sin(p.ang), fz = -Math.cos(p.ang); return pecas.every(([a, d]) => pista.pertoDe(p.x + rx * l * d + fx * a, p.z + rz * l * d + fz * a, 20).dist > folga); };
  for (let k = 0; k <= ate; k += 4) for (const q of k ? [s + k, s - k] : [s]) for (const l of [lado, -lado]) if (q > 20 && q < pista.total - 40 && livre(q, l)) return { s: q, lado: l };
  return null;
}
// posto como nas provas: mesas com copos dentro da rua, encostadas numa lateral
function postoHidratacao(s, lado) {
  const g = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const v = torcedor(null, 'grade', 0xff8c1a); // voluntário de colete, braços para a frente oferecendo o copo
    v.position.set(lado * 4.6, 0, -2 - i * 5); v.rotation.y = -lado * Math.PI / 2; g.add(v);
  }
  const haste = malha(G.cilindro, mat(0xdddddd), lado * 5.6, 1.4, 4); haste.scale.set(0.06, 2.8, 0.06); g.add(haste);
  const placa = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.65), new THREE.MeshBasicMaterial({ map: texHidratacao, side: THREE.DoubleSide }));
  placa.position.set(lado * 5.6, 2.9, 4); g.add(placa);
  if (cidadeNova) seguirACurva(g, s, lado);
  addEntidade({ tipo: 'decor', fixo: !!prova, obj: achatar(g), s, d: 0 });
  for (const ds of [0, 9]) mesaAgua(s + ds, lado);
  postos.push({ s, lado, avisado: false });
  coposNoChao(s + 12, lado);
}

// ─── DETALHES DE PROVA: copos no chão, fotógrafo, ambulância, tapete do chip, fiscais nas esquinas ──
// copos amassados espalhados depois do posto (mais perto do lado da mesa)
function coposNoChao(s, lado) {
  const g = new THREE.Group(), branco = mat(0xf3f6fa), azul = mat(0x2a7de1);
  for (let i = 0; i < 26; i++) {
    const c = malha(G.cilindro, Math.random() < 0.8 ? branco : azul, 0, 0.04, 0);
    c.scale.set(0.07, 0.11, 0.07);
    c.rotation.set(Math.PI / 2, 0, Math.random() * Math.PI);
    const d = lado * Math.min(3.6, Math.abs(aleat(-1.5, 3.8))) * (Math.random() < 0.25 ? -0.6 : 1);
    c.position.set(d, 0.04, -aleat(0, 34));
    c.scale.y *= aleat(0.5, 1); // uns mais amassados
    g.add(c);
  }
  addEntidade({ tipo: 'decor', fixo: !!prova, obj: achatar(g), s, d: 0 });
}

// fotógrafo agachado na beira, com flash de vez em quando
function fotografo(s, lado) {
  const g = new THREE.Group();
  const p = torcedor(null, 'grade'); p.scale.y *= 0.72; p.rotation.y = -lado * Math.PI / 2; g.add(p); // braços para a frente, segurando a câmera
  const camera3d = malha(G.caixa, mat(0x111111), -lado * 0.25, 1.15, 0); camera3d.scale.set(0.22, 0.16, 0.14); g.add(camera3d);
  const flash = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95 }));
  flash.position.set(-lado * 0.38, 1.2, 0); flash.visible = false; g.add(flash);
  return addEntidade({ tipo: 'decor', fixo: !!prova, obj: g, s, d: lado * (R.LIMITE_CALCADA - 0.4), flash, anima(t) { this.flash.visible = (t * 1.3 + s) % 3 < 0.08; } });
}

// ambulância parada na beira com o giroflex ligado
function ambulancia(s, lado) {
  const m = prop('ambulancia');
  if (!m) return;
  const luzes = [0xff2a2a, 0x2a6bff].map((cor, i) => {
    const l = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), new THREE.MeshBasicMaterial({ color: cor }));
    l.position.set((i ? 0.3 : -0.3), 2.95, 0.5); return l;
  });
  const g = new THREE.Group(); g.add(m); for (const l of luzes) g.add(l);
  return addEntidade({ tipo: 'decor', fixo: !!prova, obj: g, s, d: lado * (R.LIMITE_CALCADA + 3.6), rot: 0, luzes, anima(t) { const k = Math.floor(t * 5) % 2; this.luzes[0].visible = !!k; this.luzes[1].visible = !k; } });
}

// tapete do chip atravessando a rua (largada e chegada)
const texTapete = textura(512, 64, (g, w, h) => {
  g.fillStyle = '#0e2a5c'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#1e88ff'; for (let x = 0; x < w; x += 64) g.fillRect(x, 0, 30, h);
  g.fillStyle = '#ffffff'; g.font = 'bold 34px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let x = 64; x < w; x += 128) g.fillText('CHIP', x, h / 2);
});
function tapeteChip(s) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 1.4), new THREE.MeshStandardMaterial({ map: texTapete, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.06;
  const g = new THREE.Group(); g.add(m);
  return addEntidade({ tipo: 'decor', fixo: true, obj: g, s, d: 0 });
}

function mesaAgua(s, lado) {
  const g = new THREE.Group();
  const azul = mat(0x2a7de1), branco = mat(0xf5f9ff);
  const tina = malha(G.caixa, azul, 0, 0.72, 0); tina.scale.set(1.1, 0.42, 3.6); g.add(tina);
  for (const px of [-0.45, 0.45]) for (const pz of [-1.6, 1.6]) { const p = malha(G.caixa, mat(0x9aa4b2), px, 0.25, pz); p.scale.set(0.06, 0.5, 0.06); g.add(p); }
  for (let i = 0; i < 18; i++) {
    const c = malha(G.cilindro, i % 3 ? branco : mat(0x8fd3ff), aleat(-0.4, 0.4), 0.98, -1.6 + (i / 17) * 3.2);
    c.scale.set(0.11, 0.14, 0.11); g.add(c);
  }
  const modelo = prop('mesa');
  const prof = modelo ? PROPS.mesa.tamanho.z : 3.7, larg = modelo ? PROPS.mesa.tamanho.x : 1.15;
  return addEntidade({ tipo: 'mesa', mesa: true, motivo: 'Bateu na mesa de água', obj: modelo || achatar(g), s, d: lado * (4 - larg / 2 - 0.1), lado, larg, prof, h: 1.0, fixo: !!prova, tentada: false });
}

// lona do pórtico: faixa azul em cima e embaixo, ilhoses nos cantos e o texto no meio (sem marca)
function texLonaPortico(texto, cor, corTexto) {
  return textura(1024, 120, (g, w, h) => {
    g.fillStyle = cor; g.fillRect(0, 0, w, h);
    g.fillStyle = '#1356c9'; g.fillRect(0, 0, w, 12); g.fillRect(0, h - 12, w, 12);
    g.fillStyle = 'rgba(0,0,0,0.08)'; for (let x = 0; x < w; x += 96) g.fillRect(x, 12, 2, h - 24); // emendas da lona
    g.fillStyle = '#c9ced4'; for (const x of [14, w - 14]) for (const y of [20, h - 20]) { g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); }
    let tam = texto.length > 10 ? 70 : 92;
    const fonte = () => { g.font = `800 ${tam}px "Baloo 2", system-ui, sans-serif`; };
    fonte(); while (g.measureText(texto).width > w - 80 && tam > 30) { tam -= 4; fonte(); }
    g.fillStyle = corTexto; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(texto, w / 2, h / 2 + 5);
  });
}
function portico(s, texto, { cor = '#ffd21f', corTexto = '#0b1d3a' } = {}) {
  // treliça de alumínio com a lona dos dois lados (src/objetos.js): 2 desenhos (antes 7), mesma altura e largura
  const tex = texLonaPortico(texto, cor, corTexto);
  const obj = OBJ.porticoTrelica(tex);
  // embaixo do pórtico a luz do poste fica atrás da lona, e ela apagava: de noite a lona tem um pouco de luz própria
  if (cidadeNova && prova?.noite) obj.traverse((o) => { if (o.material?.map === tex) { o.material.emissive.set(0xffffff); o.material.emissiveMap = tex; o.material.emissiveIntensity = 0.3; } });
  const outra = autodromo?.outraMao(s) || 0;
  if (autodromo) { const p = pista.em(s), [rx, rz] = direita(p.ang); for (const l of [-1, 1]) if (pista.pertoDe(p.x + rx * 6 * l, p.z + rz * 6 * l, 20).dist < 4.8) OBJ.semBandeira(obj, l); } // (km 1: há pista encostada dos dois lados)
  const e = addEntidade({ tipo: 'decor', fixo: true, obj, s: cidadeNova || prova?.separadas ? lugarDoPortico(s) : s, d: -0.2 * outra });
  if (e) e.descartar = () => tex.dispose(); // a lona é só deste pórtico: sobrava uma na memória a cada largada
  return e; // (a sapata da torre do meio entrava 10 cm na outra mão)
}
// Vikings Run: um pórtico só por cima das duas mãos, uma lona para cada (LARGADA e CHEGADA, km 1 e km 4 ficam no mesmo lugar da pista)
function porticoDuplo(s, ida, volta) {
  const par = autodromo?.parDe(s); if (!par) return null;
  const lonas = [texLonaPortico(...ida), texLonaPortico(...volta)], e = addEntidade({ tipo: 'decor', fixo: true, obj: OBJ.porticoDuplo(...lonas, par.lado * par.dist), s, d: 0 }); e.sAlt = [par.sVolta]; e.descartar = () => lonas.forEach((x) => x.dispose()); return e;
}
// cidade nova: na curva uma perna do pórtico caía dentro da pista (km 10 e km 11); prova com várias mãos separadas: a perna caía na mão que cruza (Piracicaba 21K, km 15 e 17). Só o desenho anda, até onde as duas pernas e as bandeiras
// ficam fora do asfalto; o quilômetro continua contado no mesmo ponto
function lugarDoPortico(s) {
  const folga = (sv) => { const p = emEst(sv), [rx, rz] = direita(p.ang); return Math.min(...[-4.4, 4.4].map((d) => pista.pertoDe(p.x + rx * d, p.z + rz * d, 20).dist)) + Math.min(0, Math.min(...[-5.6, 5.6].map((d) => pista.pertoDe(p.x + rx * d, p.z + rz * d, 20).dist)) - 5); };
  for (let k = 0; k <= 24; k++) for (const q of k ? [s + k, s - k] : [s]) if (folga(q) > 4.25) return q;
  return s;
}

// ─── GERAÇÃO DE OBSTÁCULOS AO LONGO DO CAMINHO ────────────────────────────────

const livre = (s, margem) => !postos.some((p) => Math.abs(p.s - s) < margem);

function gerarPadrao(s, nivel) {
  const r = Math.random();
  const ladoQualquer = () => (Math.random() < 0.5 ? -1 : 1);
  if (r < 0.2) {
    const n = Math.random() < 0.3 + nivel * 0.3 ? 2 : 1;
    const usados = [];
    for (let i = 0; i < n; i++) {
      let d; do { d = aleat(-3.2, 3.2); } while (usados.some((u) => Math.abs(u - d) < 2.2));
      usados.push(d); cone(s + i * aleat(0, 3), d);
    }
  } else if (r < 0.35) barreira(s, ladoQualquer() * 1.9);
  else if (r < 0.5) { const d = aleat(-2.8, 2.8); for (let i = 0; i < 5; i++) moeda(s + i * 2.6, d); } // nada de obstáculo na altura da cabeça: no lugar, moedas
  else if (r < 0.65) cachorro(s);
  else if (r < 0.78) ciclista(s, aleat(-2.6, 2.6));
  else if (r < 0.9) { const d = aleat(-2.8, 2.8); for (let i = 0; i < 6; i++) moeda(s + i * 2.6, d); }
  else {
    // trecho difícil: obstáculos em sequência com um gel de prêmio no meio
    const lado = ladoQualquer();
    barreira(s, lado * 1.9);
    cone(s + 9, -lado * 2.6);
    barreira(s + 18, -lado * 1.9);
    gel(s + 13, lado * 2.4);
    cone(s + 26, aleat(-1, 1));
    return 40;
  }
  return 0;
}

// ─── TRAVESSAS (RUAS QUE CRUZAM O PERCURSO) ───────────────────────────────────

const matTravessa = new THREE.MeshStandardMaterial({ color: 0x6a6e76, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -5 });
const matFaixaSP = new THREE.MeshStandardMaterial({ color: 0xe4ded1, roughness: 0.85, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -12 }); // faixas de pedestre do mapa (Meia de São Paulo)
const matZebra = new THREE.MeshBasicMaterial({ map: texFaixaPedestre, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 });
let grupoTravessas = new THREE.Group();
scene.add(grupoTravessas);

// plano deitado no chão; o grupo de fora gira (rumo) e inclina (subida) sem o plano "levantar"
function planoChao(w, h, material) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material);
  m.rotation.x = -Math.PI / 2;
  const g = new THREE.Group(); g.rotation.order = 'YXZ'; g.add(m);
  return g;
}

function inclinacaoVisual(s) {
  return Math.atan2(emEst(s + 2).y - emEst(s - 2).y, 4);
}

const esquinaJunta = () => !!pista && Number.isFinite(pista.total) && !prova?.terra; // cones, fiscais e faixa da esquina num grupo só, em toda prova com GPS (soltos: 2.050 desenhos no 42K de Piracicaba, 1.930 em Americana e 1.590 em Indaiatuba, 21K; o limite é 728)
function adicionarTravessa(t) {
  t.objs = [];
  // avenida com canteiro: uma pista de cada lado do canteiro central
  const meios = t.vao ? [t.s - t.vao / 2, t.s + t.vao / 2] : [t.s];
  for (const sPista of meios) adicionarPistaTravessa(t, sPista);
  if (esquinaJunta() && t.objs.length) { // cones, fiscais e faixa da mesma esquina num grupo só, com um desenho de cada
    const g = new THREE.Group(), p = emEst(t.s); g.add(...t.objs); congelar(juntarPecas(repetirPecas(g, 1e6))); g.userData.esquina = [p.x, p.z]; t.objs = [g];
  }
  for (const o of t.objs) grupoTravessas.add(o);
}

// cidade nova: do lado do canteiro da avenida a rua não chega na prova, e os cones ficavam em fila na grama. Só na esquina em que a prova
// vira eles continuam (fecham a avenida que segue reto), uma vez por esquina
function canteiroNaBoca(t, sPista, lado, emCurva) {
  if (duplaEm(duplas, sPista)?.lado !== lado && duplaEm(duplas, sPista + 6)?.lado !== lado) return false;
  return !emCurva || sPista > t.s || travessas.some((o) => o !== t && o.lados?.includes(lado) && o.s < t.s && t.s - o.s < 30);
}
function adicionarPistaTravessa(t, sPista) {
  if (t.terra) return cruzamentoDeTerra(t, sPista); // fazenda: carreador de terra e porteira
  const p = emEst(sPista);
  const [rx, rz] = direita(p.ang);
  // `cruzamentosLimpos` (Corrida da Virada): a prova vira no cruzamento ou passa duas vezes nele, e o que fecha a rua para uma
  // passagem caía no meio da outra. Cone e fiscal dentro da pista e faixa atravessada no meio da curva não são desenhados
  const naPista = (x, z) => !!prova?.cruzamentosLimpos && pista.pertoDe(x, z, 20).dist < R.LIMITE_CALCADA;
  const emCurva = !!prova?.cruzamentosLimpos && Math.cos(emEst(sPista + 6).ang - emEst(sPista - 6).ang) < Math.cos(Math.PI / 9);
  for (const lado of t.lados) {
    if (prova?.ruasOSM?.cruzamentos) continue; // ruas do mapa (4c): a rua que cruza de verdade já está desenhada
    if (urbanoNaProva()) continue; // reconstrução urbana (?urbano=1): a rua do mapa vem até a beira da calçada
    const rua = planoChao(7, 34, matTravessa);
    rua.position.set(p.x + rx * lado * 21, p.y + 0.02, p.z + rz * lado * 21);
    rua.rotation.y = Math.PI / 2 - p.ang;
    const zebra = planoChao(7, 2.6, matZebra);
    zebra.position.set(p.x + rx * lado * 9.2, p.y + 0.05, p.z + rz * lado * 9.2);
    zebra.rotation.y = Math.PI / 2 - p.ang;
    t.objs.push(rua, zebra);
  }
  if (t.principal) {
    // rua fechada para a prova: cones na boca da travessa e um fiscal de colete laranja
    for (const lado of t.lados) {
      if (cidadeNova && canteiroNaBoca(t, sPista, lado, emCurva)) continue;
      for (let k = -2; k <= 2; k++) {
        const c = OBJ.coneDeRua(); c.rotation.y = k * 0.7; // 1 desenho por cone (antes 2)
        const q = emEst(sPista + k * 1.4), [qx, qz] = direita(q.ang);
        c.position.set(q.x + qx * lado * (R.LIMITE_CALCADA + 1.2), q.y, q.z + qz * lado * (R.LIMITE_CALCADA + 1.2));
        if (!naPista(c.position.x, c.position.z)) t.objs.push(c);
      }
      let fiscal = torcedor(null, Math.random() < 0.5 ? 'baixo' : 'acena', 0xff8c1a);
      if (esquinaJunta()) { fiscal = achatar(fiscal); fiscal.userData.propria = true; } // 25 peças soltas viram 1 desenho (medido no piloto de São Paulo)
      const q = emEst(sPista + 4.2), [qx, qz] = direita(q.ang);
      fiscal.position.set(q.x + qx * lado * (R.LIMITE_CALCADA + 0.4), q.y, q.z + qz * lado * (R.LIMITE_CALCADA + 0.4));
      fiscal.rotation.y = -q.ang + (lado > 0 ? -Math.PI / 2 : Math.PI / 2);
      if (naPista(fiscal.position.x, fiscal.position.z)) { if (fiscal.userData.propria) fiscal.traverse((m) => m.geometry?.dispose()); } else t.objs.push(fiscal);
    }
    // faixa de pedestre atravessando a rua da prova, colada no asfalto (no modo ruas do mapa ela vem do OSM)
    if (prova?.ruasOSM?.cruzamentos || emCurva || prova?.meiaSP || cidadeNova?.cobre(p.x, p.z)) return; // (cidade nova: as faixas são as mapeadas)
    const zebra = planoChao(8, 2.6, matZebra);
    zebra.position.set(p.x, p.y + 0.05, p.z);
    zebra.rotation.y = -p.ang;
    zebra.rotation.x = inclinacaoVisual(sPista);
    t.objs.push(zebra);
  }
}

function definirTravessas(lista) {
  for (const t of travessas) if (t.terra) for (const o of t.objs || []) descartarGrupo(o); // carreadores da fazenda: geometria própria
  for (const t of travessas) for (const o of t.objs || []) if (o.userData.esquina) soltarPecas(o); else if (o.userData.propria) o.traverse((m) => m.geometry?.dispose());
  scene.remove(grupoTravessas);
  grupoTravessas = new THREE.Group();
  scene.add(grupoTravessas);
  travessas = lista;
  for (const t of travessas) adicionarTravessa(t);
  for (const it of cenario) posicionarCenario(it, it.s);
  montarTufos();
}

async function carregarTravessas(distancia, pistaAlvo) {
  if (prova?.terra) return definirTravessas(travessasDaFazenda()); // fazenda: só os carreadores do trator
  if (prova?.interlagos) return definirTravessas([]); // sem o arquivo do mapa entravam ruas genéricas cruzando a pista
  const chave = `mapmove-travessas-v2-${PROVA_SLUG}-${distancia.rotulo}${sufixo(distancia)}`; // posições s dependem da pista
  let lista = lerRecorde(chave);
  if (!lista) {
    const vias = await buscarVias(distancia.percurso);
    if (vias) { lista = encontrarTravessas(pistaAlvo, vias); salvarRecorde(chave, lista); }
  }
  if (pista !== pistaAlvo) return;
  definirTravessas((lista || travessasGenericas(pistaAlvo.total)).map((t) => ({ ...t, carro: false })));
}

// ─── FAZENDA (PROVA NA TERRA: CORRIDA RÚSTICA) ────────────────────────────────
// Elementos fixos por coordenada (src/fazenda.js), bichos e trator feitos no código (src/fazendaModelos.js, plano B),
// poeira (src/poeira.js), ponte no córrego e o cavaleiro batedor. Tudo só com prova.terra; as outras provas não mudam.
// Especificação: docs/percursos/rustica/DESIGN.md; o que mudou no jogo real: docs/percursos/rustica/CONSTRUCAO.md
const superficie = (s, d) => FZ.superficieEm(s, d, fazenda);
const levantaPoeira = (s, d) => !!poeira && !!prova?.terra && !(estado.clima?.chuva > 0) && superficie(s, d) === 'terra';
const _vFz = new THREE.Vector3();
// sombra de contato só sem a sombra de verdade (qualidade baixa): com as duas, era um desenho a mais por bicho
const sombraFz = (x, z) => { const m = sombraContato(x, z); m.visible = !sol.castShadow; return m; };

// modelos do Meshy (public/modelos/cavalo.glb e vaca.glb), se existirem; sem eles, os bonecos de blocos (plano B)
async function existeModelo(url) {
  try { const r = await fetch(url, { method: 'HEAD' }); return r.ok && !/text\/html/.test(r.headers.get('content-type') || ''); } catch { return false; }
}
function carregarFazenda(slug) {
  if (fazendaPedida || !PROVAS.find((p) => p.slug === slug)?.terra) return;
  fazendaPedida = true;
  for (const [nome, altura, guardar] of [['cavalo', 2.15, (m) => { cavaloGLB = m; }], ['vaca', FM.VACA.altura, (m) => { vacaGLB = m; }]]) {
    emPreparo(existeModelo(`/modelos/${nome}.glb`).then((ok) => ok && gltfLoader.loadAsync(`/modelos/${nome}.glb`).then((g) => {
      prepararMalhaAtleta(g.scene);
      const m = rigarQuadrupede(g.scene, altura);
      // altura do lombo atrás da cernelha (onde vai a sela): maior y perto do meio do corpo
      const pos = m.geometry.attributes.position, bb = m.geometry.boundingBox || (m.geometry.computeBoundingBox(), m.geometry.boundingBox);
      const L = bb.max.x - bb.min.x;
      let dorso = 0;
      for (let i = 0; i < pos.count; i++) if (Math.abs(pos.getX(i) + 0.05 * L) < 0.08 * L && Math.abs(pos.getZ(i)) < 0.1) dorso = Math.max(dorso, pos.getY(i));
      m.userData.dorso = dorso || FM.CAVALO.dorso;
      guardar(m);
    })).catch((e) => console.warn('fazenda', nome, e)));
  }
}

// cavalo com arreio e cavaleiro: o do Meshy (se carregou) com o cavaleiro de blocos na sela, ou tudo de blocos
const matsPelagemGLB = new Map();
function novoCavaleiro(opts) {
  const obj = new THREE.Group(), malhas = [];
  if (cavaloGLB) {
    const cav = clonarComOssos(cavaloGLB), tinta = FM.PELAGENS[opts.pelagem] ?? 0xffffff;
    if (opts.pelagem && opts.pelagem !== 'alazao') {
      if (!matsPelagemGLB.has(tinta)) { const m = cavaloGLB.material.clone(); m.color.multiply(new THREE.Color(tinta)); matsPelagemGLB.set(tinta, m); }
      cav.material = matsPelagemGLB.get(tinta);
    }
    const cv = clonarComOssos(FM.arreioECavaleiro(opts));
    cv.position.y = cavaloGLB.userData.dorso - FM.CAVALO.dorso;
    obj.add(cav, cv); malhas.push(cav, cv);
  } else { const m = clonarComOssos(FM.cavaloComCavaleiro(opts)); obj.add(m); malhas.push(m); }
  for (const m of malhas) m.castShadow = nivel === 0;
  const osso = (nome) => { for (const m of malhas) { const b = m.skeleton.getBoneByName(nome); if (b) return b; } return null; };
  return { obj, malhas, tronco: osso('tronco'), braco: osso('bracoD'), antebraco: osso('antebracoD'), coxa1: malhas.map((m) => m.skeleton.getBoneByName('coxa1')).filter(Boolean),
    rabo: malhas.map((m) => m.skeleton.getBoneByName('rabo')).filter(Boolean),
    animar(t, corre, ritmo = 1) { for (const m of malhas) animarQuadrupede(m, t, corre, { ritmo: cavaloGLB ? ritmo : ritmo * (9 / 13) }); } };
}

// monta a fazenda da prova: elementos, ponte, aberturas na cerca e cruzamentos de terra (depois dos postos de água)
function prepararFazenda() {
  fazenda = { els: [], ponte: [], asfalto: [], aberturas: [], cavaleiros: [] };
  if (poeira) { poeira.limpar(); poeira.pontos.visible = !!prova?.terra; }
  const cfg = PROVAS.find((p) => p.slug === PROVA_SLUG)?.fazenda;
  if (!prova?.terra || !cfg) return;
  if (!poeira) { poeira = criarPoeira(MAX_POR_NIVEL[0]); poeira.pontos.userData.fazenda = true; scene.add(poeira.pontos); }
  poeira.nivel(nivel); poeira.pontos.visible = true;
  fazenda.els = FZ.elementosDaFazenda(pista, cfg, prova.rotulo, { postos });
  for (const el of fazenda.els) {
    if (el.tipo === 'ponte') { fazenda.ponte.push([el.s - FZ.PONTE.meia, el.s + FZ.PONTE.meia]); fazenda.aberturas.push({ s: el.s, meia: 12, lado: 0 }); }
    if (el.tipo === 'cavaleiros') { fazenda.aberturas.push({ s: el.s, meia: 8, lado: el.lado }); fazenda.cavaleiros.push(el.s); }
  }
  definirTravessas(travessasDaFazenda()); // reposiciona a cerca e as árvores
}
// junções do trator: entram como travessas de terra (tiram cerca e árvore; não são "principal": o laço dos carros não usa)
const travessasDaFazenda = () => fazenda.els.filter((e) => e.tipo === 'trator' && !e.pulado)
  .map((e) => ({ s: e.s, lados: [-1, 1], principal: false, terra: true, x: !!e.extra?.x, ladoTrator: e.lado }));

// descarta o que é só deste objeto da fazenda (geometria do achatar e tábuas com texto); materiais comuns ficam
function descartarProprio(obj) {
  obj.traverse((o) => { if (!o.isMesh) return; o.geometry.dispose(); if (o.material.map) { o.material.map.dispose(); o.material.dispose(); } });
}
// cria o elemento quando o corredor chega a 260 m dele (antes da neblina)
function criarDaFazenda(el) {
  const n0 = entidades.length, e = criarElemento(el);
  for (const x of entidades.slice(n0)) if (x.obj) x.obj.userData.fazenda = true; // para medir o orçamento (__dbg)
  return e;
}
function criarElemento(el) {
  const sem = sorteio(el.s, 3);
  if (el.tipo === 'cavaleiros') return grupoDeCavaleiros(el.s, el.lado);
  if (el.tipo === 'queroquero') return queroQuero(el.s, el.lado);
  if (el.tipo === 'lama') return poca(el.s, el.lado, sem);
  if (el.tipo === 'galinhas') return bandoDeGalinhas(el.s, el.lado);
  if (el.tipo === 'trator') return trator(el.s, el.lado);
  if (el.tipo === 'vaca') return vaca(el.s, el.lado, el.extra);
  return null;
}

// carreador de terra e porteira no lugar da rua transversal
const matCarreador = new THREE.MeshStandardMaterial({ map: texTerra, roughness: 1, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -3 });
function planoCarreador(comp) {
  const g = new THREE.PlaneGeometry(4.5, comp), uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) * (comp / 8));
  const m = new THREE.Mesh(g, matCarreador); m.rotation.x = -Math.PI / 2; m.receiveShadow = true;
  const grupo = new THREE.Group(); grupo.rotation.order = 'YXZ'; grupo.add(m);
  return grupo;
}
function cruzamentoDeTerra(t, sPista) {
  const p = emEst(sPista), [rx, rz] = direita(p.ang), [fx, fz] = frente(p.ang), inc = inclinacaoVisual(sPista), geos = [];
  for (const lado of [-1, 1]) {
    const sai = lado === t.ladoTrator, comp = sai ? 26 : t.x ? 20 : 6, meio = 4 + comp / 2;
    // os dois lados do carreador numa malha só (1 desenho por cruzamento, e não 2)
    const rua = planoCarreador(comp);
    rua.position.set(rx * lado * meio, 0.015, rz * lado * meio);
    rua.rotation.y = Math.PI / 2 - p.ang; rua.rotation.z = inc;
    rua.updateMatrixWorld(true);
    const m = rua.children[0];
    geos.push(m.geometry.applyMatrix4(m.matrixWorld));
    if (!sai && !t.x) {
      // porteira aberta (100°) na linha da cerca, do lado oposto ao carreador do trator
      const pt = achatar(FM.porteira(lado * 1.75));
      pt.position.set(p.x + rx * lado * 8.4 + fx * 1.9, p.y, p.z + rz * lado * 8.4 + fz * 1.9);
      pt.rotation.y = -p.ang;
      pt.traverse((o) => { o.castShadow = false; }); // porteira fina: sem sombra (economiza desenho)
      pt.userData.fazenda = true; t.objs.push(pt);
    }
  }
  const chao = new THREE.Mesh(mergeGeometries(geos), matCarreador);
  for (const g of geos) g.dispose();
  chao.position.set(p.x, p.y, p.z); chao.receiveShadow = true; chao.userData.fazenda = true;
  t.objs.unshift(chao);
}

// ─── trator velho atravessando a estrada ───
const GEO_TRATOR = { corpo: null, rodas: {} };
const _escape = new THREE.Vector3(0.9, 2.66, -0.25);
function trator(s, lado) {
  if (!GEO_TRATOR.corpo) {
    GEO_TRATOR.corpo = achatar(FM.corpoTrator(PELES[2])).children[0].geometry;
    // as duas rodas de cada eixo numa malha só (giram juntas em volta do eixo): 2 desenhos em vez de 4
    for (const [k, r] of Object.entries(FM.RODAS_TRATOR)) {
      const par = new THREE.Group();
      for (const z of [-1, 1]) { const roda = FM.rodaTrator(r.raio, r.larg); roda.position.z = z * r.z; par.add(roda); }
      GEO_TRATOR.rodas[k] = achatar(par).children[0].geometry;
    }
  }
  const g = new THREE.Group(), rodasT = [];
  g.add(new THREE.Mesh(GEO_TRATOR.corpo, matVertice), sombraFz(3.9, 2.1));
  for (const [k, r] of Object.entries(FM.RODAS_TRATOR)) {
    const m = new THREE.Mesh(GEO_TRATOR.rodas[k], matVertice); m.position.set(r.x, r.raio, 0); g.add(m); rodasT.push({ m, raio: r.raio });
  }
  return addEntidade({
    tipo: 'trator', motivo: 'Bateu no trator', obj: g, s, d: lado * FZ.TRATOR.d0, rot: lado > 0 ? Math.PI : 0, lado,
    larg: FZ.TRATOR.larg, prof: FZ.TRATOR.prof, h: FZ.TRATOR.h, rodasT, desvio: { antes: 30, meia: 2.3 }, tFum: 0, tPo: 0,
    passo(dt, vM) {
      const s = estado;
      if (this.rodasT[0].m.castShadow) for (const r of this.rodasT) r.m.castShadow = false; // rodas sem sombra (2 desenhos a menos)
      if (!this.andando && this.s > s.s && FZ.tempoAte(this.s, s.s, vM) <= FZ.TRATOR.arranca) {
        this.andando = true; this.tAnda = 0;
        aviso(`🚜 Trator cruzando pela ${this.lado < 0 ? 'esquerda' : 'direita'}!`, 'alerta', 1800);
        som.buzinaTrator();
      }
      const d0 = this.d;
      if (this.andando) { this.tAnda += dt; this.d = FZ.dTrator(this.lado, this.tAnda); }
      const andou = Math.abs(this.d - d0);
      for (const r of this.rodasT) r.m.rotation.z -= andou / r.raio;
      this.dy = Math.sin(s.t * 40) * 0.01; // motor ligado: treme
      // fumaça do escapamento e poeira das rodas de trás (andando)
      this.tFum += dt; this.tPo += dt;
      if (poeira && this.tFum > 0.3) { this.tFum = 0; this.obj.localToWorld(_vFz.copy(_escape)); poeira.emitir(_vFz.x, _vFz.y, _vFz.z, 'fumaca'); }
      if (andou > 0 && this.tPo > 0.2 && levantaPoeira(this.s, Math.min(3.9, Math.abs(this.d)) * Math.sign(this.d))) {
        this.tPo = 0; this.obj.localToWorld(_vFz.set(-1.5, 0, 0));
        poeira.emitir(_vFz.x, _vFz.y, _vFz.z, 'trator');
      }
      if (!this.passou && s.s > this.s + this.prof / 2 + 0.5) {
        this.passou = true;
        if (!this.atingido) { s.pontos += 20; aviso('🚜 Passou do trator! +20', 'km', 1400); }
      }
    }
  });
}

// ─── vaca Nelore atravessada na estrada (e bezerro) ───
const matsBezerroGLB = new Map();
function vaca(s, lado, { bezerro = false } = {}) {
  const modelo = vacaGLB || FM.vacaNelore();
  const nova = (esc, tinta) => {
    const malha = clonarComOssos(modelo), g = new THREE.Group();
    if (tinta) {
      if (vacaGLB) { if (!matsBezerroGLB.has(tinta)) { const m = vacaGLB.material.clone(); m.color.multiply(new THREE.Color(tinta)); matsBezerroGLB.set(tinta, m); } malha.material = matsBezerroGLB.get(tinta); }
      else malha.material = FM.matBicho(tinta);
    }
    g.add(malha, sombraFz(FM.VACA.comp, 1.0)); g.scale.setScalar(esc);
    return { g, malha, cab: malha.skeleton.getBoneByName('cabeca'), rabo: malha.skeleton.getBoneByName('rabo'), fase: Math.random() * 6 };
  };
  // pastando: 4 s de cabeça baixa (mastigando) e 2 s erguida; o rabo espanta mosca; depois que o corredor passa, olha para ele
  const anima = function (t) {
    const s = estado, k = (t + this.fase) % 6, baixa = k < 4;
    this.cz = (this.cz ?? 0) + ((baixa ? -0.5 : 0) - (this.cz ?? 0)) * 0.08;
    this.cab.rotation.z = this.cz + (baixa ? Math.sin(t * 2 * Math.PI * 2) * 0.05 : 0);
    const olha = s.s > this.s + 3 ? (this.giroOlhar ?? 0.6) : 0;
    this.cy = (this.cy ?? 0) + (olha - (this.cy ?? 0)) * 0.12;
    this.cab.rotation.y = this.cy;
    if (this.rabo) this.rabo.rotation.y = Math.sin(t * 2 * Math.PI * 1.4 + this.fase) * 0.5;
  };
  const v = nova(1, 0);
  const e = addEntidade({
    tipo: 'vaca', motivo: 'Esbarrou na vaca', obj: v.g, s, d: lado * 1.0, rot: lado > 0 ? 0 : Math.PI, lado,
    larg: 2.6, prof: 0.9, h: 2.0, ...v, giroOlhar: lado > 0 ? 0.6 : -0.6, desvio: { antes: 35, meia: 1.7 }, anima,
    passo(dt, vM) {
      const s = estado, tempo = FZ.tempoAte(this.s, s.s, vM);
      if (!this.avisado && this.s > s.s && tempo <= 3.5) { this.avisado = true; aviso('🐄 Vaca na estrada!', 'alerta', 1500); }
      if (!this.mugiu && this.s > s.s && tempo <= 2) { this.mugiu = true; som.mugido(1); }
    }
  });
  if (bezerro) {
    const b = nova(0.6, 0xc9a27a);
    addEntidade({ tipo: 'vaca', motivo: 'Esbarrou no bezerro', obj: b.g, s: s + 1, d: -lado * 2.4, rot: Math.PI / 2, larg: 0.5, prof: 1.55, h: 2.0,
      ...b, giroOlhar: 0.6, desvio: { antes: 35, meia: 0.6 }, anima });
  }
  return e;
}

// ─── poça de lama no sulco do pneu ───
const matPoca = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6 });
const matEspelhoPoca = new THREE.MeshStandardMaterial({ color: 0x7f939a, roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.45, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -8 });
// 3 contornos irregulares (raio ±15%): barro escuro no meio, borda mais clara; espelhos d'água dentro
const GEO_POCA = [0, 1, 2].map((k) => {
  const N = 16, raio = Array.from({ length: N }, (_, i) => 0.85 + 0.3 * sorteio(i + 1, k + 11));
  const escuro = new THREE.Color(0x5a3a22), claro = new THREE.Color(0x7a5034), pos = [0, 0, 0], cor = [escuro.r, escuro.g, escuro.b], idx = [];
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2, r = raio[i];
    pos.push(Math.cos(a) * r * 0.82, 0, Math.sin(a) * r * 0.82, Math.cos(a) * r, 0, Math.sin(a) * r);
    cor.push(escuro.r, escuro.g, escuro.b, claro.r, claro.g, claro.b);
  }
  for (let i = 0; i < N; i++) {
    const a = 1 + i * 2, b = 1 + ((i + 1) % N) * 2;
    idx.push(0, b, a, a, b, b + 1, a, b + 1, a + 1);
  }
  const barro = new THREE.BufferGeometry();
  barro.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  barro.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
  barro.setIndex(idx); barro.computeVertexNormals();
  const espelhos = mergeGeometries([[-0.25, 0.3, 0.32], [0.3, -0.35, 0.26], [0.05, -0.05, 0.2]].slice(0, 2 + (k % 2)).map(([x, z, r]) =>
    new THREE.CircleGeometry(1, 14).rotateX(-Math.PI / 2).scale(r * 1.4, 1, r).translate(x, 0, z)));
  return { barro, espelhos };
});
function poca(s, lado, semente) {
  const k = Math.floor(semente * 3) % 3, chuva = estado.clima?.chuva > 0 ? 1.25 : 1;
  const g = new THREE.Group(), incl = new THREE.Group(); g.add(incl);
  const barro = new THREE.Mesh(GEO_POCA[k].barro, matPoca); barro.position.y = 0.02;
  const esp = new THREE.Mesh(GEO_POCA[k].espelhos, matEspelhoPoca); esp.position.y = 0.03;
  for (const m of [barro, esp]) { m.scale.set((FZ.LAMA.larg / 2) * chuva, 1, (FZ.LAMA.comp / 2) * chuva); m.receiveShadow = true; incl.add(m); }
  incl.rotation.x = inclinacaoVisual(s); // segue a subida da estrada
  const e = addEntidade({ tipo: 'lama', fixo: true, obj: g, s, d: lado * FZ.LAMA.dCentro, lado, desvio: { antes: 35, meia: 1.55 }, npcs: new Set() });
  barro.castShadow = esp.castShadow = false;
  return e;
}
function respingar(x, y, z, n, tras = null) { if (poeira) poeira.emitir(x, y, z, 'respingo', tras, n); }

// ─── quero-quero bravo (corre no chão atrás do corredor) ───
function queroQuero(s, lado) {
  const ninho = achatar(FM.ninhoQQ());
  addEntidade({ tipo: 'decor', obj: ninho, s, d: lado * FZ.QUERO.dNinho, descartar: () => descartarProprio(ninho) });
  const malha = clonarComOssos(FM.queroQueroModelo()), g = new THREE.Group(); g.add(malha, sombraFz(0.4, 0.22));
  const b = (n) => malha.skeleton.getBoneByName(n);
  return addEntidade({
    tipo: 'decor', ave: true, obj: g, s, d: lado * FZ.QUERO.dEspera, rot: lado > 0 ? Math.PI : 0, lado, sNinho: s, malha,
    ossos: { cab: b('cabeca'), asaE: b('asaE'), asaD: b('asaD'), pE: b('pernaE'), pD: b('pernaD') }, modo: 'espera', tCanto: 0, tGrito: 0,
    passo(dt, vM) {
      const s = estado;
      if (this.modo === 'espera') {
        if (!this.avisado && this.sNinho > s.s && FZ.tempoAte(this.sNinho, s.s, vM) <= 3) { this.avisado = true; aviso('🐦 Ninho de quero-quero!', '', 1300); }
        this.tCanto += dt;
        if (this.tCanto > 2 && Math.abs(this.sNinho - s.s) < 90) { this.tCanto = 0; som.queroQuero(0.4); }
        if (s.s >= this.sNinho - 2) {
          this.modo = 'persegue'; this.tP = 0; this.s0 = this.s; this.d0 = this.d;
          aviso('🐦 Quero-quero bravo! Corre!', 'alerta', 1200);
        }
      } else if (this.modo === 'persegue') {
        this.tP += dt;
        const k = Math.min(1, this.tP / 0.3);
        this.s = this.s0 + (s.s - FZ.QUERO.atras - this.s0) * k;
        this.d = this.d0 + (s.d + this.lado * FZ.QUERO.lado - this.d0) * k;
        this.rot = Math.PI / 2;
        s.sustoQQ = 0.1; // susto que dá gás (velocidade alvo × 1,05)
        this.tGrito += dt;
        if (this.tGrito > 0.32) { this.tGrito = 0; som.queroQuero(1); }
        if (!FZ.quero(this.tP, s.s, this.sNinho)) {
          this.modo = 'volta'; s.sustoQQ = 0;
          s.pontos += FZ.QUERO.pontos; aviso(`😅 Fugiu do quero-quero! +${FZ.QUERO.pontos}`, 'km', 1400);
        }
      } else {
        // volta andando para o ninho (0,8 m/s)
        const ds = this.sNinho - this.s, dd = this.lado * FZ.QUERO.dEspera - this.d, n = Math.hypot(ds, dd);
        if (n > 0.2) { const p = Math.min(n, 0.8 * dt); this.s += (ds / n) * p; this.d += (dd / n) * p; this.rot = -Math.PI / 2; }
      }
    },
    anima(t) {
      const o = this.ossos, corre = this.modo === 'persegue', anda = this.modo === 'volta';
      if (corre) {
        const a = Math.sin(t * 2 * Math.PI * 14) * FM.QQ.asaMax;
        o.asaD.rotation.x = a; o.asaE.rotation.x = -a;
        o.pE.rotation.z = Math.sin(t * 22) * 0.6; o.pD.rotation.z = -Math.sin(t * 22) * 0.6;
        this.dy = Math.abs(Math.sin(t * 18)) * FM.QQ.pulo; // saltinhos (nunca passa de 0,55 m)
        o.cab.rotation.y = 0;
      } else {
        o.asaD.rotation.x = 1.35; o.asaE.rotation.x = -1.35; // asas fechadas
        o.pE.rotation.z = anda ? Math.sin(t * 8) * 0.4 : 0; o.pD.rotation.z = anda ? -Math.sin(t * 8) * 0.4 : 0;
        this.dy = 0;
        o.cab.rotation.y = anda ? 0 : Math.sin(t * 1.5) * 0.6; // cabeça girando, vigiando o ninho
      }
    }
  });
}

// ─── bando de galinhas-d'angola atravessando em fila ───
let recGalinha = null;
const _gM = new THREE.Matrix4(), _gQ = new THREE.Quaternion(), _gP = new THREE.Vector3(), _gS = new THREE.Vector3(), _gO = new THREE.Matrix4(), _gT = new THREE.Matrix4(), _gEixoY = new THREE.Vector3(0, 1, 0);
function bandoDeGalinhas(s0, lado) {
  if (!recGalinha) {
    const geos = FM.geometriasGalinha();
    recGalinha = { geos, corpo: new THREE.MeshStandardMaterial({ map: FM.texPintas(), roughness: 0.8 }), cabeca: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 }), perna: new THREE.MeshStandardMaterial({ color: 0x8a8f96, roughness: 0.8 }) };
  }
  const n = nivel >= 2 ? 6 : 8, R0 = recGalinha;
  const imC = new THREE.InstancedMesh(R0.geos.corpo, R0.corpo, n), imH = new THREE.InstancedMesh(R0.geos.cabeca, R0.cabeca, n), imP = new THREE.InstancedMesh(R0.geos.perna, R0.perna, n * 2);
  const g = new THREE.Group();
  for (const im of [imC, imH, imP]) { im.frustumCulled = false; im.castShadow = nivel === 0; g.add(im); }
  const B = { lado, aves: [], saiu: false, t: 0, espalha: 0, atingido: false, julgado: false, noAr: false, tCanto: 0 };
  const grupo = addEntidade({
    tipo: 'decor', obj: g, s: s0, d: 0, bando: B,
    descartar() { for (const im of [imC, imH, imP]) im.dispose(); }, // geometria e material são do bando inteiro (recGalinha)
    passo(dt, vM) {
      const s = estado;
      if (!B.saiu && this.s > s.s && FZ.tempoAte(this.s, s.s, vM) <= FZ.GALINHAS.sai) { B.saiu = true; aviso("🐦 Galinhas-d'angola atravessando!", 'alerta', 1200); }
      if (B.saiu) B.t += dt;
      if (B.espalha > 0) B.espalha -= dt;
      for (const a of B.aves) {
        if (a.fs != null && B.espalha > 0) { a.s += a.fs * dt; a.d += a.fd * dt; }
        else if (a.fs == null) a.d = FZ.dGalinha(lado, a.k, B.saiu ? B.t : 0);
      }
      // "tô-fraco" a cada 0,8 s com o corredor chegando (90 a 20 m)
      B.tCanto += dt;
      const falta = this.s - s.s;
      if (B.tCanto > 0.8 && falta < 90 && falta > 20) { B.tCanto = 0; som.toFraco(0.8); }
      // pulou o bando: passou por cima no ar, sem esbarrar
      if (Math.abs(s.s - this.s) < 0.9 && s.y > FZ.GALINHAS.h) B.noAr = true;
      if (!B.julgado && s.s > this.s + 0.9) {
        B.julgado = true;
        const ds = B.aves.map((a) => a.d), dentro = s.d > Math.min(...ds) - 0.8 && s.d < Math.max(...ds) + 0.8;
        if (!B.atingido && B.noAr && dentro) { s.pontos += 10; aviso('🐦 Pulou as galinhas! +10', 'km', 1300); }
      }
    },
    anima(t) {
      // matrizes das aves no referencial do grupo (x = d, −z = à frente na pista)
      let ip = 0;
      for (const a of B.aves) {
        const anda = (B.saiu && Math.abs(a.d + lado * FZ.GALINHAS.dFim) > 0.05 && Math.abs(a.d - lado * FZ.GALINHAS.d0) > 0.01) || B.espalha > 0;
        const ph = t * 16 + a.k * 1.7, bob = anda ? Math.abs(Math.sin(ph)) * 0.04 : 0;
        const giro = B.espalha > 0 && a.fs != null ? Math.atan2(a.fs, a.fd) : lado > 0 ? Math.PI : 0;
        _gQ.setFromAxisAngle(_gEixoY, giro);
        _gO.compose(_gP.set(a.d, bob + (B.espalha > 0 ? Math.abs(Math.sin(ph * 0.7)) * 0.25 : 0), -(a.s - this.s)), _gQ, _gS.set(1, 1, 1));
        _gM.copy(_gO).multiply(_gT.compose(_gP.set(0, FM.GALINHA.yCorpo, 0), _gQ.identity(), _gS.set(...FM.GALINHA.corpo)));
        imC.setMatrixAt(a.k, _gM);
        _gM.copy(_gO).multiply(_gT.makeTranslation(anda ? Math.sin(ph * 0.5) * 0.05 : 0, 0, 0));
        imH.setMatrixAt(a.k, _gM);
        for (const z of [-0.05, 0.05]) {
          _gQ.setFromAxisAngle(new THREE.Vector3(0, 0, 1), anda ? Math.sin(ph + (z > 0 ? Math.PI : 0)) * 0.6 : 0);
          _gM.copy(_gO).multiply(_gT.compose(_gP.set(0, FM.GALINHA.quadril, z), _gQ, _gS.set(1, FM.GALINHA.quadril, 1)));
          imP.setMatrixAt(ip++, _gM);
        }
      }
      imC.instanceMatrix.needsUpdate = imH.instanceMatrix.needsUpdate = imP.instanceMatrix.needsUpdate = true;
    }
  });
  for (let k = 0; k < n; k++) {
    const ave = addEntidade({
      tipo: 'galinha', motivo: "Tropeçou nas galinhas-d'angola", obj: null, s: s0 + (sorteio(s0, k) - 0.5) * 0.5, d: lado * FZ.GALINHAS.d0, k,
      larg: FZ.GALINHAS.larg, prof: FZ.GALINHAS.prof, h: FZ.GALINHAS.h, perda: FZ.GALINHAS.perda,
      aoBater() {
        // só um esbarrão por bando: todas ficam atingidas e o bando espalha, gritando
        const s = estado;
        B.atingido = true; B.espalha = 1; som.alarmeAngola();
        for (const a of B.aves) {
          a.atingido = true;
          const ds = a.s - s.s || 0.1, dd = a.d - s.d || 0.1, n2 = Math.hypot(ds, dd);
          a.fs = (ds / n2) * 6; a.fd = (dd / n2) * 6;
        }
      }
    });
    B.aves.push(ave);
  }
  grupo.anima(0);
  return grupo;
}

// ─── cavaleiros na trilha (torcida da Rota dos Cavaleiros) ───
const PELAGENS_TRILHA = ['alazao', 'tordilho', 'baio', 'preto'];
function grupoDeCavaleiros(s0, lado) {
  const r = sorteio(s0, 7);
  let n = r < 0.2 ? 1 : r < 0.7 ? 2 : 3;
  if (nivel >= 2) n = Math.min(n, 2);
  const g = new THREE.Group(), cavalos = [];
  for (let k = 0; k < n; k++) {
    const ds = (k - (n - 1) / 2) * 2.4;
    // a 11–12,5 m do eixo; se cair perto de outra passagem do percurso, mais 2 m para fora (até 16 m)
    let d = lado * (11 + sorteio(s0, 10 + k) * 1.5);
    for (let tent = 0; tent < 3; tent++) {
      const q = emEst(s0 + ds), [rx, rz] = direita(q.ang);
      if (pista.pertoDe(q.x + rx * d, q.z + rz * d, 40).dist >= 11) break;
      d = lado * Math.min(16, Math.abs(d) + 2);
    }
    const c = novoCavaleiro({ pelagem: PELAGENS_TRILHA[Math.floor(sorteio(s0, 20 + k) * 4)], manta: FM.MANTAS[Math.floor(sorteio(s0, 30 + k) * 3)],
      tipo: sorteio(s0, 40 + k) < 0.35 ? 'amazona' : 'xadrez', pele: PELES[Math.floor(sorteio(s0, 50 + k) * PELES.length)] });
    c.obj.add(sombraFz(3.0, 1.0));
    c.obj.position.set(d, 0, -ds);
    c.obj.rotation.y = (lado < 0 ? 0 : Math.PI) + (sorteio(s0, 60 + k) - 0.5) * 0.87; // virado para a pista (±25°)
    c.fase = sorteio(s0, 70 + k) * 10; c.d = d; c.proxAceno = 1 + sorteio(s0, 80 + k) * 2; c.aceno = 0;
    g.add(c.obj); cavalos.push(c);
  }
  const perto = cavalos.reduce((a, b) => (Math.abs(b.d) < Math.abs(a.d) ? b : a));
  return addEntidade({
    tipo: 'decor', obj: g, s: s0, d: 0, cavalos,
    passo(dt) {
      // aceno: com o corredor a menos de 45 m, o cavaleiro mais perto da pista ergue o braço por 1,2 s a cada 3–5 s
      const s = estado;
      if (Math.abs(this.s - s.s) > 45) { perto.aceno = 0; return; }
      perto.proxAceno -= dt;
      if (perto.aceno > 0) perto.aceno -= dt;
      else if (perto.proxAceno <= 0) { perto.aceno = 1.2; perto.proxAceno = 3 + Math.random() * 2; }
    },
    anima(t) {
      for (const c of this.cavalos) {
        c.animar(t + c.fase, false);
        for (const r of c.rabo) r.rotation.y = Math.sin(t * 1.7 + c.fase) * 0.4; // espantando mosca
        if (c.braco) { c.braco.rotation.x = c.aceno > 0 ? -2.2 : 0; c.antebraco.rotation.x = c.aceno > 0 ? Math.sin(t * 2 * Math.PI * 6) * 0.4 : 0; }
      }
    }
  });
}
// a torcida de fundo cresce um pouco perto dos grupos de cavaleiros (eles batem palma)
const torcidaDosCavaleiros = (s) => (fazenda.cavaleiros.some((c) => Math.abs(c - s) < 60) ? 0.15 : 0);

// ─── cavaleiro batedor: abre caminho na frente do pelotão (no lugar da moto) ───
const batedor = { c: null, s: null, d: 1.2, v: 0, tPata: 4, pata: 0, tPo: 0, pulo: 0 };
// vaqueiro de chapéu de couro (public/modelos/vaqueiro-batedor.glb) com esqueleto próprio (rustica-nova/vaqueiro.js):
// galopa e pula as poças de lama. Enquanto carrega (ou se faltar), fica o cavaleiro de sempre
let vaqueiroGLB = null, vaqueiroPedido = false;
function pedirVaqueiro() {
  if (vaqueiroPedido) return; vaqueiroPedido = true;
  gltfLoader.loadAsync('/modelos/vaqueiro-batedor.glb').then((g) => { vaqueiroGLB = g.scene; }).catch((e) => console.warn('vaqueiro', e));
}
function vestirVaqueiro(B) {
  const v = rigarVaqueiro(vaqueiroGLB), esc = 2.55 / v.altura;
  v.malha.castShadow = nivel === 0; v.malha.receiveShadow = true; v.malha.material.envMapIntensity = 0.8;
  const m = new THREE.Group(); m.add(v.malha); m.scale.setScalar(esc); m.rotation.y = Math.PI / 2; // o modelo olha para +z; aqui a frente é +x
  for (const o of [...B.c.obj.children]) if (o !== B.c.sombra) o.visible = false;
  B.c.obj.add(m); B.vaq = v; B.vaqObj = m;
}
function desenharBatedor(dt) {
  const s = estado, B = batedor;
  const ativo = !!prova?.terra && (s.modo === 'jogando' || s.modo === 'contagem');
  if (!ativo) { if (B.c) B.c.obj.visible = false; B.s = null; if (prova?.terra) som.cascos(0); return; }
  if (!B.c) {
    B.c = novoCavaleiro({ pelagem: 'alazao', manta: FM.MANTAS[0], tipo: 'batedor', pele: PELES[1] });
    B.c.sombra = sombraFz(3.0, 1.0); B.c.obj.add(B.c.sombra); B.c.obj.userData.fazenda = true; scene.add(B.c.obj);
  }
  pedirVaqueiro();
  if (vaqueiroGLB && !B.vaq) vestirVaqueiro(B);
  // mesma regra da moto: min(líder + 28, corredor + 38); na contagem, parado a 38 m da linha; nunca anda para trás
  let sc = s.modo === 'contagem' ? 38 : Math.min(PL.lider(pelotao, s.s) + 28, s.s + 38);
  if (B.s != null && s.modo === 'jogando') sc = Math.max(sc, B.s);
  const vNova = B.s != null && dt > 0 ? (sc - B.s) / dt : 0;
  B.v += (vNova - B.v) * Math.min(1, dt * 6); B.s = sc;
  // passa ao lado da vaca, da poça e do trator parados na estrada (sem isso o cavalo andava colado neles): vai para
  // o d livre a até 1,5 m/s de lado
  const obst = [];
  for (const x of entidades) {
    if (x.tipo === 'vaca' || (x.tipo === 'trator' && Math.abs(x.d) < 6)) obst.push({ s: x.s, d: x.d, meia: (x.larg || 1) / 2 });
    else if (x.tipo === 'lama' && !B.vaq) obst.push({ s: x.s, d: x.d, meia: R.POCA.meiaLarg + R.POCA.folga }); // o vaqueiro pula a lama
  }
  const alvoD = FZ.dDoBatedor(obst, sc);
  B.d += Math.max(-1.5 * dt, Math.min(1.5 * dt, alvoD - B.d));
  const e = emEst(sc), [rx, rz] = direita(e.ang), o = B.c.obj;
  if (B.c.sombra) B.c.sombra.visible = !sol.castShadow;
  o.position.set(e.x + rx * B.d, e.y, e.z + rz * B.d); o.rotation.y = -e.ang + Math.PI / 2;
  o.visible = sc > s.s - 15 && sc < s.s + 220;
  const corre = B.v >= 1, ritmo = Math.max(0.6, Math.min(1.5, B.v / 18)), t = relogio.elapsedTime;
  if (B.vaq) {
    // pulo: sai ~2 m antes de uma poça no caminho dele, 0,75 s no ar (passa a poça inteira), até 1 m de altura
    if (B.pulo === 0 && corre && entidades.some((x) => x.tipo === 'lama' && x.s - sc > 1.6 && x.s - sc < 2.6 + B.v * dt && Math.abs(x.d - B.d) < FZ.LAMA.larg / 2 + 0.6)) B.pulo = 1e-4;
    if (B.pulo > 0) { B.pulo += dt / 0.75; if (B.pulo >= 1) B.pulo = 0; }
    B.vaqObj.position.y = B.pulo > 0 ? Math.sin(Math.PI * B.pulo) * 1.0 : 0;
    animarVaqueiro(B.vaq, corre ? t : 0, Math.max(0.8, ritmo), B.pulo);
    B.tPo += dt;
    if (corre && o.visible && B.pulo === 0 && B.tPo > 0.12 && levantaPoeira(sc, B.d)) { B.tPo = 0; const [fx, fz] = frente(e.ang); poeira.emitir(o.position.x - fx * 1.1, o.position.y, o.position.z - fz * 1.1, 'cavalo', [-fx, -fz]); }
    som.cascos(corre && o.visible && B.pulo === 0 ? 0.22 * Math.max(0, 1 - (sc - s.s) / 60) : 0, ritmo);
    return;
  }
  B.c.animar(t, corre, ritmo);
  if (B.c.tronco) B.c.tronco.rotation.z = corre ? -0.06 * Math.abs(Math.sin(t * 13 * ritmo * (cavaloGLB ? 1 : 9 / 13))) : 0;
  if (!corre) {
    // parado: de vez em quando raspa a pata dianteira direita
    B.tPata -= dt;
    if (B.tPata <= 0) { B.pata = 0.6; B.tPata = 3 + Math.random() * 2; }
    if (B.pata > 0) { B.pata -= dt; for (const b of B.c.coxa1) b.rotation.z = 0.5; }
  }
  B.tPo += dt;
  if (corre && o.visible && B.tPo > 0.12 && levantaPoeira(sc, B.d)) { B.tPo = 0; const [fx, fz] = frente(e.ang); poeira.emitir(o.position.x - fx * 1.1, o.position.y, o.position.z - fz * 1.1, 'cavalo', [-fx, -fz]); }
  som.cascos(corre && o.visible ? 0.22 * Math.max(0, 1 - (sc - s.s) / 60) : 0, ritmo);
}
// o pelotão sai da frente do cavalo (antes e depois dele) e nunca fica a menos de 1 m de lado dentro de ±3 m
function desviarDoBatedor(dt) {
  const sc = batedor.s;
  if (sc == null) return;
  const bd = batedor.d;
  FZ.desviarPelotao(pelotao, { s: sc, d: bd }, { antes: 6, meia: 1.0, atras: 6 }, dt);
  for (const c of pelotao) {
    if (Math.abs(c.s - sc) > 3.5 || Math.abs(c.d - bd) >= 1.05) continue;
    let lado = c.d >= bd ? 1 : -1;
    if (Math.abs(bd + lado * 1.05) > 3.4) lado = -lado; // sem espaço desse lado: passa pelo outro
    c.d = bd + lado * 1.05;
    c.alvoD = c.d;
  }
}

// ─── ponte de madeira no córrego, asfalto da rodovia e água ───
const matAguaCorrego = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.2, metalness: 0.1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6 });
const matAsfaltoRodovia = new THREE.MeshStandardMaterial({ map: texAsfalto, roughness: 0.95, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -6 });
function marcosDaFazenda() {
  if (!prova?.terra) return;
  // rodovia (via primary do mapa): a estrada vira asfalto; passos de asfalto e sem poeira ali
  fazenda.asfalto = FZ.trechosDeAsfalto(pista, osm.vias);
  const amostras = visual.userData.amostras || [];
  for (const [a, b] of fazenda.asfalto) {
    const amo = amostras.filter((q) => q.s >= a - 4 && q.s <= b + 4);
    if (amo.length > 1) { const f = fita(amo, -R.MEIA_RUA, R.MEIA_RUA, matAsfaltoRodovia, { inclinacao: true, dy: 0.004 }); f.userData.fazenda = true; grupoOSM.add(f); }
  }
  const pe = fazenda.els.find((e) => e.tipo === 'ponte');
  if (pe) construirPonte(pe.s);
  const cfg = PROVAS.find((p) => p.slug === PROVA_SLUG)?.fazenda;
  if (cfg) { placaDaRota(cfg); torresDaLinha(cfg); }
}
function construirPonte(s0) {
  const madeira = new THREE.Group(), piso = new THREE.Group(), agua = new THREE.Group();
  const viga = mat(0x6b4426), corrimao = mat(0x7a4e2b), tons = [mat(0x9c6a3c), mat(0x8a5a32), mat(0xa8774a)], cAgua = mat(0x2f6f86);
  const naPista = (s, d, y, grupo, m, e, giro = 0) => {
    const q = pista.em(s), [rx, rz] = direita(q.ang), o = malha(G.caixa, m, q.x + rx * d, q.y + y, q.z + rz * d);
    o.scale.set(...e); o.rotation.y = -q.ang + giro; grupo.add(o); return o;
  };
  // tabuleiro: 24 tábuas de 0,45 m (vão de 0,05 m), 8,2 m de largura, em três tons
  for (let k = 0; k < 24; k++) naPista(s0 - 6 + 0.25 + k * 0.5, 0, 0.06, piso, tons[k % 3], [8.2, 0.08, 0.45]);
  // água embaixo do tabuleiro (aparece nos vãos) e o córrego atravessando, de d = −30 a +50
  for (let ds = -5; ds <= 5; ds += 2) naPista(s0 + ds, 0, 0.012, agua, cAgua, [8.4, 0.02, 2.05]);
  if (mundo) { // relevo real: o córrego corre num canal aberto no chão; a água fica 60 cm abaixo das margens
    mundo.definirPonte(s0);
    const q = pista.em(s0), [rx, rz] = direita(q.ang);
    for (let d = -34; d <= 54; d += 3) {
      if (Math.abs(d) < 5) continue;
      const x = q.x + rx * d, z = q.z + rz * d;
      naPista(s0, d, mundo.alturaSemCanal(x, z) - 0.6 - q.y, agua, cAgua, [3.3, 0.02, 3.2]);
    }
  } else {
    naPista(s0, -17, 0.012, agua, cAgua, [26, 0.02, 3]);
    naPista(s0, 27, 0.012, agua, cAgua, [46, 0.02, 3]);
  }
  for (let ds = -6; ds < 6; ds += 2) for (const k of [-1, 1]) {
    naPista(s0 + ds + 1, k * 4.0, -0.25, madeira, viga, [0.3, 0.3, 2.05]);       // vigas laterais
    naPista(s0 + ds + 1, k * 4.15, 1.2, madeira, corrimao, [0.12, 0.12, 2.05]);  // corrimão
    naPista(s0 + ds + 1, k * 4.15, 0.6, madeira, corrimao, [0.08, 0.08, 2.05]);  // travessa
  }
  for (let ds = -6; ds <= 6; ds += 2) for (const k of [-1, 1]) naPista(s0 + ds, k * 4.15, 0.6, madeira, viga, [0.14, 1.2, 0.14]); // montantes
  for (const ds of [-5, 5]) for (const k of [-1, 1]) naPista(s0 + ds, k * 4.0, -0.95, madeira, viga, [0.25, 1.4, 0.25]);          // pilares
  const mm = achatar(madeira); mm.userData.fazenda = true; grupoOSM.add(mm);
  const mp = achatar(piso); mp.traverse((o) => { if (o.isMesh) { o.material = matVerticePiso; o.castShadow = false; o.receiveShadow = true; } }); mp.userData.fazenda = true; grupoOSM.add(mp);
  const ma = achatar(agua); ma.traverse((o) => { if (o.isMesh) { o.material = matAguaCorrego; o.castShadow = false; o.receiveShadow = true; } }); ma.userData.fazenda = true; grupoOSM.add(ma);
  // margens: pedras e touceiras de taboa (6 de cada por margem, a 5–12 m do eixo)
  const imP = new THREE.InstancedMesh(FM.geoPedra, mat(0x8d8478, { flatShading: true }), 12), imT = new THREE.InstancedMesh(FM.geoTaboa, matVertice, 12);
  const m4 = new THREE.Matrix4(), qt = new THREE.Quaternion(), ps = new THREE.Vector3(), sc = new THREE.Vector3();
  let i = 0;
  for (const margem of [-1.9, 1.9]) for (let k = 0; k < 6; k++) {
    const lado = k % 2 ? 1 : -1, d = lado * (5 + sorteio(s0 + margem, k) * 7);
    const q = pista.em(s0 + margem + (sorteio(k, margem) - 0.5) * 1.2), [rx, rz] = direita(q.ang);
    const r = 0.3 + sorteio(k, 5 + margem) * 0.4;
    qt.setFromAxisAngle(_gEixoY, sorteio(k, 9) * 6);
    imP.setMatrixAt(i, m4.compose(ps.set(q.x + rx * d, q.y + r * 0.3, q.z + rz * d), qt, sc.set(r, r * 0.7, r)));
    const d2 = lado * (5.5 + sorteio(s0 - margem, k) * 6.5), q2 = pista.em(s0 + margem * 1.3 + (sorteio(margem, k) - 0.5)), [r2x, r2z] = direita(q2.ang);
    imT.setMatrixAt(i, m4.compose(ps.set(q2.x + r2x * d2, q2.y, q2.z + r2z * d2), qt, sc.set(1, 0.9 + sorteio(k, 3) * 0.3, 1)));
    i++;
  }
  for (const im of [imP, imT]) { im.castShadow = false; im.computeBoundingSphere(); im.userData.fazenda = true; grupoOSM.add(im); }
  // sem eucalipto nem árvore do mapa em cima da ponte (raio de 14 m)
  const q0 = pista.em(s0);
  areasSemArvore.push([q0.x, q0.z, 14]);
}
// guarda-corpo: na ponte o corredor não passa de |d| = 3,75 (volta para dentro, perde um pouco de velocidade)
function guardaCorpo() {
  const s = estado;
  if (!fazenda.ponte.some(([a, b]) => s.s >= a && s.s <= b) || Math.abs(s.d) <= FZ.PONTE.guarda) return;
  const e = emEst(s.s), [rx, rz] = direita(e.ang);
  s.d = Math.sign(s.d) * FZ.PONTE.guarda; s.x = e.x + rx * s.d; s.z = e.z + rz * s.d;
  s.ang += difAngulo(e.ang, s.ang) * 0.5;
  if (s.t - (s.guardaT ?? -9) > 2) { s.guardaT = s.t; s.v *= 0.9; aviso('🪵 Guarda-corpo!', '', 1000); }
}

// ponte pênsil (src/pontes.js): o guarda-corpo segura o corredor; nas cabeceiras ele é levado para o meio aos poucos
function guardaCorpoDaPonte() {
  const s = estado, lim = PT.limiteLateral(pontes, s.s); if (!(Math.abs(s.d) > lim)) return;
  const e = emEst(s.s), [rx, rz] = direita(e.ang);
  s.d = Math.sign(s.d) * lim; s.x = e.x + rx * s.d; s.z = e.z + rz * s.d; s.ang += difAngulo(e.ang, s.ang) * 0.3;
}

// ─── extras da fazenda (DESIGN.md seção 15): arco rústico, estacas de km, placa da Rota dos Cavaleiros, torres ───
const matTronco = mat(0x8b6a47);
// um material só nas seis faces: com a borda num material à parte, cada face virava um desenho (6 por tábua; a placa
// da Rota dos Cavaleiros sozinha custava 13). Na quina de 6 cm a textura espremida nem aparece
function tabuaComTexto(w, h, texto, { fundo = '#a8774a', cor = '#3b2414', tam = 50 } = {}) {
  const mt = new THREE.MeshStandardMaterial({ map: texTexto(texto, { w: 512, h: Math.round(512 * h / w), fundo, cor, tam }), roughness: 0.9 });
  return new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.06), mt);
}
// O1: dois mourões de eucalipto (5,9 m), trave de tronco a 5,7 m e tábua pendurada entre 4,6 e 5,4 m
function arcoRustico(s, texto) {
  const g = new THREE.Group();
  for (const lado of [-1, 1]) { const p = malha(G.cilindro, matTronco, lado * 4.6, 2.95, 0); p.scale.set(0.18, 5.9, 0.18); g.add(p); }
  const trave = malha(G.cilindro, matTronco, 0, 5.7, 0); trave.scale.set(0.16, 10, 0.16); trave.rotation.z = Math.PI / 2; g.add(trave);
  for (const x of [-1.7, 1.7]) { const c = malha(G.caixa, mat(0x6b5a3a), x, 5.47, 0); c.scale.set(0.03, 0.3, 0.03); g.add(c); }
  const tabua = tabuaComTexto(4.0, 0.8, texto, { tam: 46 }); tabua.position.y = 5.0; g.add(tabua);
  const obj = achatar(g);
  return addEntidade({ tipo: 'decor', fixo: true, obj, s, d: 0, descartar: () => descartarProprio(obj) });
}
// estaca de km na beira direita (d = +9), tábua 0,7 × 0,5 m
function estacaKm(s, texto) {
  const g = new THREE.Group();
  const p = malha(G.caixa, mat(0x6b4426), 0, 0.7, 0); p.scale.set(0.12, 1.4, 0.12); g.add(p);
  const tabua = tabuaComTexto(0.7, 0.5, texto, { tam: 150 }); tabua.position.set(0, 1.2, 0.08); g.add(tabua);
  const obj = achatar(g);
  return addEntidade({ tipo: 'decor', fixo: true, obj, s, d: 9, descartar: () => descartarProprio(obj) });
}
// O3: poste com duas tábuas-seta no guidepost do OSM (trazido para d = +9) e dormentes velhos com um trilho
function placaDaRota(cfg) {
  const [la, lo] = cfg.placaRota || [];
  if (la == null) return;
  const qs = pista.passagensPerto(la, lo, 30);
  if (!qs.length) return;
  const q = qs.reduce((a, b) => (b.s < a.s ? b : a)), p = emEst(q.s), [rx, rz] = direita(p.ang);
  const g = new THREE.Group();
  const poste = malha(G.caixa, mat(0x6b4426), 0, 1.1, 0); poste.scale.set(0.14, 2.2, 0.14); g.add(poste);
  for (const [y, texto, fundo, cor, x] of [[1.95, 'ROTA DOS CAVALEIROS', '#2f6b3a', '#ffffff', 0.55], [1.5, 'ANTIGO RAMAL DE PIRACICABA · E. F. SOROCABANA', '#8a5a32', '#f3e6c8', -0.55]]) {
    const t = tabuaComTexto(1.5, 0.32, texto, { fundo, cor, tam: texto.length > 20 ? 24 : 44 });
    t.position.set(x * 0.5, y, 0.1); g.add(t);
    const ponta = malha(G.cone, mat(new THREE.Color(fundo).getHex()), x * 0.5 + Math.sign(x) * 0.84, y, 0.1); ponta.scale.set(0.16, 0.18, 0.03); ponta.rotation.z = -Math.sign(x) * Math.PI / 2; g.add(ponta);
  }
  for (let k = 0; k < 6; k++) { const d = malha(G.caixa, mat(0x5a4632), 2 + (k % 3) * 0.24, 0.075 + Math.floor(k / 3) * 0.15, -1.6); d.scale.set(0.2, 0.15, 2.0); g.add(d); }
  const trilho = malha(G.caixa, mat(0x7a4a2a), 2.4, 0.05, 0.6); trilho.scale.set(0.08, 0.1, 3); trilho.rotation.y = 0.5; g.add(trilho);
  const o = achatar(g);
  o.position.set(p.x + rx * 9, p.y, p.z + rz * 9); o.rotation.y = -p.ang + Math.PI; // de frente para quem vem
  o.traverse((m) => { m.castShadow = false; });
  o.userData.fazenda = true; grupoOSM.add(o);
  areasSemArvore.push([o.position.x, o.position.z, 3]);
}
// O4: torres treliçadas da LT (32 m) nas coordenadas do OSM e cabos em catenária; nada abaixo de 18 m sobre a pista
let geoTorre = null;
function torreTrelicada() {
  const geos = [], barra = (a, b, r = 0.07) => {
    const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b), comp = va.distanceTo(vb);
    const g = new THREE.BoxGeometry(r, comp, r);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize()));
    g.translate((va.x + vb.x) / 2, (va.y + vb.y) / 2, (va.z + vb.z) / 2);
    geos.push(g.toNonIndexed());
  };
  const meia = (y) => (y <= 24 ? 3 - (2.2 * y) / 24 : 0.8 - (0.3 * (y - 24)) / 8); // 6 m na base, 1,6 m a 24 m
  const niveis = [0, 4, 8, 12, 16, 20, 24, 28, 32];
  const canto = (y, i) => { const m = meia(y), sx = i & 1 ? 1 : -1, sz = i & 2 ? 1 : -1; return [sx * m, y, sz * m]; };
  for (let k = 0; k < niveis.length - 1; k++) {
    const y0 = niveis[k], y1 = niveis[k + 1];
    for (const i of [0, 1, 3, 2]) barra(canto(y0, i), canto(y1, i), 0.14); // montantes
    for (const [i, j] of [[0, 1], [1, 3], [3, 2], [2, 0]]) { barra(canto(y0, i), canto(y1, j)); barra(canto(y1, i), canto(y1, j)); } // diagonais e anéis
  }
  for (const y of [21, 25, 29]) for (const s of [-1, 1]) { barra([s * meia(y), y, -0.5], [s * (meia(y) + 3.5), y, 0], 0.1); barra([s * meia(y), y, 0.5], [s * (meia(y) + 3.5), y, 0], 0.1); }
  return mergeGeometries(geos);
}
function torresDaLinha(cfg) {
  const pts = (cfg.torres || []).map(([la, lo]) => { const { x, z } = pista.paraLocal(la, lo); return { x, z, y: alturaChao(x, z) }; });
  if (pts.length < 2) return;
  geoTorre ||= torreTrelicada();
  const im = new THREE.InstancedMesh(geoTorre, mat(0xa7adb3), pts.length), m4 = new THREE.Matrix4(), qt = new THREE.Quaternion();
  const cabos = [];
  pts.forEach((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    p.giro = Math.atan2(b.x - a.x, b.z - a.z); // braços perpendiculares à linha
    qt.setFromAxisAngle(_gEixoY, p.giro);
    im.setMatrixAt(i, m4.compose(new THREE.Vector3(p.x, p.y, p.z), qt, new THREE.Vector3(1, 1, 1)));
    areasSemArvore.push([p.x, p.z, 6]);
  });
  // 6 condutores (3 de cada lado) e o cabo-guarda, flecha de 2,5 m (o mais baixo fica a ≥ 18,5 m)
  const pontas = [[21, 1], [25, 1], [29, 1], [21, -1], [25, -1], [29, -1], [32, 0]];
  for (let i = 0; i < pts.length - 1; i++) {
    const p = pts[i], q = pts[i + 1];
    for (const [y, lado] of pontas) {
      const off = (t) => { const g = t.giro, m = lado ? (y <= 24 ? 3 - (2.2 * y) / 24 : 0.8 - (0.3 * (y - 24)) / 8) + 3.5 : 0; return [Math.cos(g) * m * lado, -Math.sin(g) * m * lado]; };
      const [ax, az] = off(p), [bx, bz] = off(q);
      let ant = null;
      for (let k = 0; k <= 16; k++) {
        const f = k / 16, v = [p.x + ax + (q.x + bx - p.x - ax) * f, p.y + y + (q.y - p.y) * f - 2.5 * 4 * f * (1 - f), p.z + az + (q.z + bz - p.z - az) * f];
        if (ant) cabos.push(...ant, ...v);
        ant = v;
      }
    }
  }
  const gc = new THREE.BufferGeometry(); gc.setAttribute('position', new THREE.Float32BufferAttribute(cabos, 3));
  const linhas = new THREE.LineSegments(gc, new THREE.LineBasicMaterial({ color: 0x3a3d40 }));
  im.castShadow = true; im.computeBoundingSphere();
  im.userData.fazenda = linhas.userData.fazenda = true;
  grupoOSM.add(im, linhas);
}

// a cada quadro (dentro de passo): elementos novos, desvio do pelotão, ponte, sons de loop
function passoFazenda(dt) {
  const s = estado;
  for (const el of fazenda.els) if (!el.criado && !el.pulado && s.sMax + 260 >= el.s) { el.criado = true; el.ent = criarDaFazenda(el); }
  let volTrator = 0;
  for (const e of entidades) {
    if (e.desvio && (e.tipo !== 'trator' || Math.abs(e.d) < 5)) FZ.desviarPelotao(pelotao, e, e.desvio, dt);
    if (e.tipo === 'trator' && e.s > s.s - 25) volTrator = Math.max(volTrator, 0.3 * Math.max(0, 1 - Math.abs(e.s - s.s) / 150) / 0.3);
    // NPC que não conseguiu desviar da poça passa e espirra barro
    if (e.tipo === 'lama' && Math.abs(e.s - s.s) < 60) {
      for (const c of pelotao) {
        if (Math.abs(c.s - e.s) > 2.5 || e.npcs.has(c) || !R.naPoca({ s: c.s, d: c.d, y: 0 }, e)) continue;
        e.npcs.add(c);
        const q = emEst(c.s), [rx, rz] = direita(q.ang);
        respingar(q.x + rx * c.d, q.y, q.z + rz * c.d, 4);
      }
    }
  }
  som.trator(volTrator);
  for (const t of travessas) if (t.terra && t.objs) { const ver = Math.abs(t.s - s.s) < 300; if (t.objs[0].visible !== ver) for (const o of t.objs) o.visible = ver; } // carreador longe: some
  if (fazenda.ponte.length) {
    for (const c of pelotao) if (fazenda.ponte.some(([a, b]) => c.s >= a && c.s <= b)) { c.d = Math.max(-3.4, Math.min(3.4, c.d)); c.alvoD = Math.max(-3.4, Math.min(3.4, c.alvoD)); }
    const p0 = fazenda.ponte[0], dist = Math.abs((p0[0] + p0[1]) / 2 - s.s);
    som.corrego(dist < 40 ? 1 - dist / 40 : 0);
  }
  desviarDoBatedor(dt);
}

// poça de lama: entrou correndo escorrega (×0,6), freando passa devagar (×0,92), pulando nada. Não conta tropeço
function pisarNaLama(c, e) {
  const s = estado;
  if (e.pisada || !R.naPoca(c, e)) return;
  e.pisada = true;
  const freando = s.freio > 0;
  s.v *= FZ.efeitoLama({ freando });
  if (!freando) s.tremor = IM.somarTremor(s.tremor, IM.TREMOR.lama);
  const [fx, fz] = frente(s.ang);
  respingar(s.x, emEst(s.s).y, s.z, freando ? 6 : 16, [-fx, -fz]);
  aviso(freando ? '🟤 Passou devagar pela lama' : '🟤 Lama! Escorregou', freando ? '' : 'alerta', 1100);
  som.lama();
}

// poeira dos NPCs: a cada 0,3 s, dos até 8 que estão a menos de 40 m do corredor (passada no chão de terra)
let tPoeiraNpc = 0;
function poeiraDoPelotao(dt) {
  const s = estado;
  tPoeiraNpc += dt;
  if (tPoeiraNpc < 0.3 || s.modo !== 'jogando') return;
  tPoeiraNpc = 0;
  let n = 0;
  for (const c of pelotao) {
    if (Math.abs(c.s - s.s) > 40 || !levantaPoeira(c.s, c.d)) continue;
    const e = emEst(c.s), [rx, rz] = direita(e.ang), [fx, fz] = frente(e.ang);
    poeira.emitir(e.x + rx * c.d, e.y, e.z + rz * c.d, 'npc', [-fx, -fz]);
    if (++n >= 8) break;
  }
}
// pouso do pulo (todas as provas): um anel de poeira em volta do pé; na chuva, respingo. Grupo próprio e pequeno, que só
// é desenhado enquanto há poeira no ar. Vai junto com o corredor em parte do caminho, senão some atrás da câmera na hora.
let tTremor = 0; // relógio do tremor da câmera, por tempo de quadro
const poeiraPouso = criarPoeira(28);
poeiraPouso.vento.tudo = true; poeiraPouso.puxar(0.9); poeiraPouso.pontos.visible = false; scene.add(poeiraPouso.pontos);
function pousar(queda) {
  const s = estado, forca = IM.forcaDoPouso(queda);
  if (!forca) return;
  s.pousoT = 0; s.pousoF = forca;
  const chao = emEst(s.s).y, y = chao + (cidadeNova?.degrau(s.x, s.z, s.d, chao) || 0), [fx, fz] = frente(s.ang), junto = s.v * escalaTempo();
  const tipo = s.clima?.chuva > 0 ? 'pousoMolhado' : prova?.terra && superficie(s.s, s.d) === 'terra' ? 'pousoTerra' : 'pouso';
  poeiraPouso.vento.x = fx * junto * 0.72; poeiraPouso.vento.z = fz * junto * 0.72;
  const n = nivel === 2 ? 8 : 13;
  for (let k = 0; k < n; k++) { const a = ((k + Math.random() * 0.6) / n) * Math.PI * 2; poeiraPouso.emitir(s.x, y, s.z, tipo, [Math.cos(a), Math.sin(a)], 1); }
  poeiraPouso.pontos.visible = true;
}
function atualizarPoeiraPouso(dt) {
  poeiraPouso.escala(renderer.domElement.height / (2 * Math.tan((camera.fov * Math.PI) / 360)));
  poeiraPouso.atualizar(dt);
  if (!poeiraPouso.info().vivas) poeiraPouso.pontos.visible = false;
}
// partículas andando com o vento (vem de clima.ventoDe, 0,3 × a força) e no tamanho certo para a tela
function atualizarPoeira(dt) {
  const cl = estado.clima, [vx, vz] = cl ? frente(cl.ventoDe || 0) : [0, 0], f = cl ? 0.3 * (cl.vento || 0) : 0;
  poeira.vento.x = -vx * f; poeira.vento.z = -vz * f;
  poeira.escala(renderer.domElement.height / (2 * Math.tan((camera.fov * Math.PI) / 360)));
  poeira.atualizar(dt);
}

// ─── CORRIDA DE AMERICANA: AS TRÊS SURPRESAS ──────────────────────────────────
// Princesa Tecelã (fábrica de tecidos de tijolo com chaminé, telhado em dente de serra, rolos de tecido e varais na
// calçada), Lago do Botânico (espelho d'água com patos, patinhos e garças que levantam voo, placa de madeira) e a
// maria-fumaça que passa num trilho paralelo à rua. Onde fica cada uma: src/americana.js; modelos:
// src/americanaModelos.js. Tudo só com prova.americana; o que é desenhado fica no grupoOSM (sai junto com ele) e nada
// disso é obstáculo nem fica sobre a pista. docs/percursos/americana/CONSTRUCAO.md
const matAguaLago = new THREE.MeshStandardMaterial({ color: 0x3f8fc4, roughness: 0.12, metalness: 0.2, normalMap: texAguaNormal, normalScale: new THREE.Vector2(0.5, 0.5),
  side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
const matMargemLago = new THREE.MeshStandardMaterial({ color: 0xa69d6a, roughness: 1, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
const _vAm = new THREE.Vector3(), _m4Am = new THREE.Matrix4(), _m4Corpo = new THREE.Matrix4(), _m4Asa = new THREE.Matrix4(), _qAm = new THREE.Quaternion(), _eAm = new THREE.Euler(), _sAm = new THREE.Vector3(), _pAm = new THREE.Vector3();

// onde ficam as surpresas desta distância (antes do mapa: o cenário e as árvores já consultam as faixas)
function prepararAmericana() {
  limparAmericana();
  americana = { els: [], faixas: [], texturas: [] };
  if (!prova?.americana) return;
  americana.els = AM.surpresasDaProva(pista, prova.rotulo);
  americana.faixas = AM.faixasDasSurpresas(americana.els);
  // fumaça da chaminé e da locomotiva: as mesmas partículas da poeira da fazenda (um desenho só)
  if (!poeira) { poeira = criarPoeira(MAX_POR_NIVEL[0]); poeira.pontos.userData.fazenda = true; scene.add(poeira.pontos); }
  poeira.limpar(); poeira.nivel(nivel); poeira.pontos.visible = true;
}
// texturas próprias (letreiro e placa) e o estado dos objetos; a geometria sai com o grupoOSM (descartarGrupo)
function limparAmericana() {
  for (const m of americana.texturas || []) { m.map?.dispose(); m.dispose(); }
  americana.texturas = [];
  // as matrizes das instâncias (dormentes, taboas, pedras, patos, garças) ficam na placa de vídeo até o dispose()
  for (const x of [americana.fab, americana.lago, americana.trem]) x?.g.traverse((o) => { if (o.isInstancedMesh) o.dispose(); });
  americana.fab = americana.lago = americana.trem = null;
  som.tremVapor(0);
}
// desenha as três (chamado em construirOSM, depois que o mapa chega)
function montarAmericana() {
  if (!prova?.americana) return;
  for (const el of americana.els) {
    if (el.tipo === 'fabrica') americana.fab = montarFabrica(el);
    else if (el.tipo === 'lago') americana.lago = montarLago(el);
    else if (el.tipo === 'trem') americana.trem = montarTrilho(el);
  }
}
// ponto do mundo a `d` m do eixo, do lado da surpresa
function noLado(el, s, d) { const p = emEst(s), [rx, rz] = direita(p.ang); return { x: p.x + rx * el.lado * d, y: p.y, z: p.z + rz * el.lado * d, ang: p.ang }; }
// rumo no mundo de uma direção (ds ao longo da rua, dd para fora dela), para um modelo com a frente em +x
function giroNoLado(el, ang, ds, dd) { const [fx, fz] = frente(ang), [rx, rz] = direita(ang); return Math.atan2(-(fz * ds + rz * el.lado * dd), fx * ds + rx * el.lado * dd); }
function grupoAm(c, raioVer) { const g = new THREE.Group(); g.userData.americana = true; grupoOSM.add(g); return { g, c: [c.x, c.z], raioVer }; }

// Princesa Tecelã: a fachada a 16 m do eixo, virada para a rua; letreiro "TECELAGEM" (sem nome de empresa) no portão
function montarFabrica(el) {
  const F = AM.FABRICA, c = noLado(el, el.s, F.dFrente + F.prof / 2), o = grupoAm(c, 330);
  // sem árvore da beira nos 90 m antes da fábrica, do lado dela: os ipês tampavam a fachada de quem vem chegando. Vale
  // em toda passagem pela avenida (o 21K passa no km 1,4 no outro sentido, com a fábrica do lado direito)
  for (const q of pista.passagensPerto(el.lat, el.lon, 25)) {
    const pr = pista.projetar(c.x, c.z, q.s, 60, 60);
    vistasLivres.push([pr.s - F.comp / 2 - 90, pr.s, Math.sign(pr.d) || el.lado]);
  }
  const m = AMM.fabricaDeTecidos(F);
  m.grupo.position.set(c.x, c.y - 0.05, c.z);
  m.grupo.rotation.y = -c.ang + Math.PI / 2 + (el.lado < 0 ? Math.PI : 0);
  const L = m.letreiro, placa = tabuaComTexto(L.w, L.h, 'TECELAGEM', { fundo: '#efe4cc', cor: '#7a2e1c', tam: 62 });
  placa.position.set(L.x, L.y, L.z); m.grupo.add(placa); americana.texturas.push(placa.material);
  o.g.add(m.grupo);
  m.grupo.updateMatrixWorld(true);
  return { ...o, el, panos: m.panos, topo: m.grupo.localToWorld(m.topoChamine.clone()), tFum: 0, apitou: false, avisou: false };
}

// Lago do Botânico: espelho d'água de 64 m × 18 m (de 13 a 31 m do eixo) seguindo a rua, margem de terra, taboas e
// pedras, 4 patos (2 mães com filhotes), 3 garças na beira e a placa de madeira na grama
const GARCAS = [[-0.62, -1], [0.12, 1], [0.8, -1]]; // [s / meia-comprimento, margem (−1 = a do lado da rua)]
function montarLago(el) {
  const L = AM.LAGO, a = L.comp / 2, dc = (L.d0 + L.d1) / 2, b = (L.d1 - L.d0) / 2;
  const o = grupoAm(noLado(el, el.s, dc), 280);
  const borda = (s, folga) => { const k = (s - el.s) / (a + folga); return k * k >= 1 ? 0 : (b + folga) * Math.sqrt(1 - k * k) * (1 + 0.07 * Math.sin(s * 0.37 + folga * 3)); };
  const elipse = (folga, dy, material) => {
    const pos = [];
    for (let s = el.s - a - folga; s < el.s + a + folga - 0.01; s += 2) {
      const s2 = Math.min(s + 2, el.s + a + folga);
      const [p0, p1, p2, p3] = [[s, -1], [s, 1], [s2, -1], [s2, 1]].map(([ss, k]) => noLado(el, ss, dc + k * borda(ss, folga)));
      for (const p of [p0, p2, p1, p1, p2, p3]) pos.push(p.x, p.y + dy, p.z);
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    const uv = []; for (let i = 0; i < pos.length; i += 3) uv.push(pos[i] / 9, pos[i + 2] / 9);
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, material); m.receiveShadow = true; m.renderOrder = -1; o.g.add(m);
  };
  elipse(1.8, 0.02, matMargemLago);
  elipse(0, 0.05, matAguaLago);
  // taboas e pedras na beira (sem sombra)
  const imT = new THREE.InstancedMesh(FM.geoTaboa, matVertice, 10), imP = new THREE.InstancedMesh(FM.geoPedra, mat(0x8d8478, { flatShading: true }), 8);
  for (let k = 0; k < 10; k++) {
    const sr = (sorteio(el.s, k) * 2 - 1) * 0.85, lado = k % 3 ? 1 : -1, s = el.s + sr * a, q = noLado(el, s, dc + lado * (borda(s, 0) + 0.3));
    imT.setMatrixAt(k, _m4Am.compose(_pAm.set(q.x, q.y, q.z), _qAm.setFromEuler(_eAm.set(0, sorteio(k, 4) * 6, 0)), _sAm.set(1, 0.9 + sorteio(k, 2) * 0.4, 1)));
    if (k < 8) {
      const s2 = el.s + (sorteio(k, el.s) * 2 - 1) * a * 0.9, q2 = noLado(el, s2, dc + (k % 2 ? 1 : -1) * (borda(s2, 0) + 0.9)), r = 0.35 + sorteio(k, 7) * 0.4;
      imP.setMatrixAt(k, _m4Am.compose(_pAm.set(q2.x, q2.y + r * 0.25, q2.z), _qAm, _sAm.set(r, r * 0.7, r)));
    }
  }
  for (const im of [imT, imP]) { im.castShadow = false; im.computeBoundingSphere(); o.g.add(im); }
  // patos: fêmeas (as mães) e machos; filhotes atrás das mães
  const maes = AM.PATOS.filter((p) => p.filhotes), machos = AM.PATOS.filter((p) => !p.filhotes);
  const imF = new THREE.InstancedMesh(AMM.geometriaPato(false), AMM.matCores, maes.length);
  const imM = new THREE.InstancedMesh(AMM.geometriaPato(true), AMM.matCores, machos.length);
  const imF2 = new THREE.InstancedMesh(AMM.geometriaPatinho(), AMM.matCores, maes.reduce((t, p) => t + p.filhotes, 0));
  // garças: corpo e as duas asas (as asas só aparecem no voo)
  const imG = new THREE.InstancedMesh(AMM.geometriaGarca(), AMM.matCores, GARCAS.length);
  const imA = new THREE.InstancedMesh(AMM.geometriaAsa(), AMM.matCoresDuplo, GARCAS.length * 2);
  for (const im of [imF, imM, imF2, imG, imA]) { im.frustumCulled = false; im.castShadow = true; o.g.add(im); }
  const garcas = GARCAS.map(([k, m], i) => {
    const s = el.s + k * a * 0.9, d = dc + m * Math.max(0.5, borda(s, 0) - 0.4);
    return { s, d, rumo: m < 0 ? 0.6 + i : 3.4 - i * 0.7, voo: null };
  });
  // placa de madeira na grama, já na beira do lago (antes dela ficam as placas das ruas), de frente para quem vem e
  // um pouco virada para a rua
  const pp = noLado(el, el.s - a + 8, L.dPlaca), placa = new THREE.Group();
  // postes atrás da tábua (no meio dela eles atravessavam o letreiro)
  for (const x of [-1.55, 1.55]) { const p = malha(G.caixa, mat(0x6b4426), x, 1.1, -0.12); p.scale.set(0.16, 2.2, 0.16); placa.add(p); }
  const pa = achatar(placa);
  const texto = el.extra.placa || 'JARDIM BOTÂNICO', tab = tabuaComTexto(3.8, 0.9, texto, { fundo: '#8a5a32', cor: '#f6ead0', tam: texto.length > 18 ? 34 : 52 });
  tab.position.y = 1.85; pa.add(tab); americana.texturas.push(tab.material);
  pa.position.set(pp.x, pp.y, pp.z); pa.rotation.y = -pp.ang - el.lado * 0.3;
  o.g.add(pa);
  return { ...o, el, dc, imF, imM, imF2, imG, imA, maes, machos, garcas, placa: pa, sPlaca: el.s - a + 8, avisou: false, grasnou: false };
}
// as placas da rua e dos pontos turísticos chegam depois do mapa: se uma delas ("Lago do Botânico ← 80 m") cair em
// cima da placa do lago, a do lago vai para depois dela
function afastarPlacaDoLago() {
  const L = americana.lago;
  if (!L) return;
  const perto = placas.filter((p) => p.lado === L.el.lado && Math.abs(p.s - L.sPlaca) < 7);
  if (!perto.length) return;
  const pp = noLado(L.el, Math.max(...perto.map((p) => p.s)) + 8, AM.LAGO.dPlaca);
  L.placa.position.set(pp.x, pp.y, pp.z); L.placa.rotation.y = -pp.ang - L.el.lado * 0.3;
}
function animarLago(L, t, dt) {
  const s = estado, el = L.el;
  const porPato = (im, i, p, atraso, y0) => {
    const q = AM.patoEm(p, t, atraso), w = noLado(el, el.s + q.s, L.dc + q.d);
    const giro = giroNoLado(el, w.ang, Math.cos(q.rumo), Math.sin(q.rumo));
    im.setMatrixAt(i, _m4Am.compose(_pAm.set(w.x, w.y + y0 + Math.sin(t * 2.3 + i + atraso) * 0.015, w.z), _qAm.setFromEuler(_eAm.set(0, giro, 0)), _sAm.set(1, 1, 1)));
  };
  let f = 0;
  L.maes.forEach((p, i) => { porPato(L.imF, i, p, 0, 0.02); for (let k = 1; k <= p.filhotes; k++) porPato(L.imF2, f++, p, 0.9 + k * 0.75, 0.02); });
  L.machos.forEach((p, i) => porPato(L.imM, i, p, 0, 0.02));
  // garças: em pé na beira; com o corredor chegando, levantam voo para longe da rua e para a frente
  L.garcas.forEach((g, i) => {
    if (g.voo == null && s.s > g.s - AM.GARCA.voa && s.s < g.s + 20) g.voo = 0;
    if (g.voo != null && Math.abs(s.s - g.s) > AM.GARCA.volta) g.voo = null; // corredor longe: volta para o lugar
    if (g.voo != null) g.voo += dt;
    const v = AM.vooDaGarca(g.voo ?? 0), voando = g.voo != null && !v.fim;
    const w = noLado(el, g.s + v.s, g.d + v.d), sumiu = g.voo != null && v.fim;
    const giro = g.voo != null ? giroNoLado(el, w.ang, 5, 3.2) : giroNoLado(el, w.ang, Math.cos(g.rumo), Math.sin(g.rumo));
    const esc = sumiu ? 0 : AM.GARCA.escala, y = w.y + (g.voo != null ? v.y : -0.12);
    L.imG.setMatrixAt(i, _m4Corpo.compose(_pAm.set(w.x, y, w.z), _qAm.setFromEuler(_eAm.set(0, giro, g.voo != null ? -0.25 : 0)), _sAm.set(esc, esc, esc)));
    // asas: no ombro (0,02; 1,02; ±0,1), batendo no voo; em pé ficam escondidas
    for (const lado of [-1, 1]) {
      const ea = voando ? 1 : 0;
      _m4Am.compose(_pAm.set(0.02, 1.02, lado * 0.1), _qAm.setFromEuler(_eAm.set(lado * (0.25 + v.asa), 0, 0)), _sAm.set(ea, ea, lado * ea));
      L.imA.setMatrixAt(i * 2 + (lado > 0 ? 1 : 0), _m4Asa.multiplyMatrices(_m4Corpo, _m4Am));
    }
  });
  for (const im of [L.imF, L.imM, L.imF2, L.imG, L.imA]) im.instanceMatrix.needsUpdate = true;
}

// trilho da maria-fumaça a 21 m do eixo, com lastro, dormentes, postes de telégrafo e as passagens de nível
function montarTrilho(el) {
  const T = AM.TREM, o = grupoAm(noLado(el, (el.s0 + el.s1) / 2, T.d), 380);
  const pts = [];
  for (let s = el.s0; s <= el.s1 + 0.01; s += 4) { const q = noLado(el, s, T.d), [fx, fz] = frente(q.ang); pts.push({ ...q, s, ax: fx, az: fz }); }
  // ruas que cruzam o trilho: tábuas entre os trilhos e uma cruz de Santo André de cada lado da rua
  const cruz = [];
  for (const t of encontrarTravessas(pista, osm.vias)) {
    if (!t.lados.includes(el.lado)) continue;
    for (const sc of t.vao ? [t.s - t.vao / 2, t.s + t.vao / 2] : [t.s]) if (sc > el.s0 + 3 && sc < el.s1 - 3) cruz.push(sc);
  }
  const postes = [];
  for (const sc of cruz) for (const [ds, dd] of [[-4.6, -2.6], [4.6, 2.6]]) { const q = noLado(el, sc + ds, T.d + dd); postes.push({ x: q.x, y: q.y, z: q.z, giro: -q.ang + Math.PI / 2, cruz: true }); }
  const fios = [];
  for (let s = el.s0 + 6; s < el.s1; s += 40) {
    if (cruz.some((c) => Math.abs(c - s) < 8)) continue;
    const q = noLado(el, s, T.d + 3.4); postes.push({ x: q.x, y: q.y, z: q.z, giro: -q.ang });
    const [rx, rz] = direita(q.ang); fios.push([[q.x - rx * 0.7, q.y + 7.05, q.z - rz * 0.7], [q.x + rx * 0.7, q.y + 7.05, q.z + rz * 0.7]]);
  }
  const trilhos = AMM.malhaDoTrilho(pts, { bitola: T.bitola, cruzamentos: cruz.map((sc) => ({ i: Math.round((sc - el.s0) / 4) })), postes });
  o.g.add(trilhos);
  // fios do telégrafo com um pouco de barriga
  const lin = [];
  for (let i = 0; i < fios.length - 1; i++) for (const k of [0, 1]) {
    const a = fios[i][k], b = fios[i + 1][k];
    for (let j = 0; j < 6; j++) { const f0 = j / 6, f1 = (j + 1) / 6, v = (f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f - 0.9 * 4 * f * (1 - f), a[2] + (b[2] - a[2]) * f]; lin.push(...v(f0), ...v(f1)); }
  }
  const gl = new THREE.BufferGeometry(); gl.setAttribute('position', new THREE.Float32BufferAttribute(lin, 3));
  const matFio = new THREE.LineBasicMaterial({ color: 0x3a3d40 }); americana.texturas.push(matFio); // (descartado em limparAmericana)
  o.g.add(new THREE.LineSegments(gl, matFio));
  // dormentes de madeira a cada 0,7 m
  const n = Math.floor((el.s1 - el.s0) / 0.7), imD = new THREE.InstancedMesh(G.caixa, mat(0x5a4632), n);
  for (let i = 0; i < n; i++) {
    const q = noLado(el, el.s0 + 0.35 + i * 0.7, T.d);
    imD.setMatrixAt(i, _m4Am.compose(_pAm.set(q.x, q.y + 0.2, q.z), _qAm.setFromEuler(_eAm.set(0, -q.ang, 0)), _sAm.set(2.5, 0.14, 0.24)));
  }
  imD.castShadow = false; imD.receiveShadow = true; imD.computeBoundingSphere(); o.g.add(imD);
  // o trem: locomotiva, tênder e dois vagões (escondidos até o corredor chegar)
  const fab = { locomotiva: AMM.locomotiva, tender: AMM.tender, vagao: AMM.vagaoDeMadeira };
  const carros = T.carros.map(([tipo]) => { const m = fab[tipo](); m.visible = false; o.g.add(m); return { tipo, obj: m }; });
  return { ...o, el, carros, ativo: false, feito: false, sCab: 0, v: 0, apito: 0, tFum: 0 };
}
function posicionarTrem(T) {
  const el = T.el;
  AM.carrosDoTrem(T.sCab).forEach((c, i) => {
    const q = noLado(el, c.s, AM.TREM.d), o = T.carros[i].obj;
    o.position.set(q.x, q.y + 0.41, q.z); o.rotation.y = -q.ang - Math.PI / 2; o.visible = true;
  });
}

// a cada quadro: o que está perto aparece, panos balançam, fumaça, patos, garças e o trem
function passoAmericana(dt, vC) {
  const s = estado;
  for (const x of [americana.fab, americana.lago, americana.trem]) if (x) x.g.visible = Math.hypot(x.c[0] - s.x, x.c[1] - s.z) < x.raioVer;
  const F = americana.fab;
  if (F?.g.visible) {
    F.panos.balancar(s.t, Math.min(1, (s.clima?.vento ?? 2) / 6));
    F.tFum += dt;
    if (poeira && F.tFum > 0.4) { F.tFum = 0; poeira.emitir(F.topo.x, F.topo.y, F.topo.z, 'chamine'); }
    const ds = F.el.s - s.s;
    if (!F.apitou && ds > 0 && ds < AM.FABRICA.apito) { F.apitou = true; som.apitoFabrica(); aviso('🧵 Antiga tecelagem: Americana, a Princesa Tecelã', 'km', 2200); }
    if (ds > AM.FABRICA.apito + 100) F.apitou = false;
  }
  const L = americana.lago;
  if (L?.g.visible) {
    animarLago(L, s.t, dt);
    const ds = L.el.s - s.s;
    if (!L.avisou && ds > 0 && ds < 120) { L.avisou = true; aviso(L.el.extra.placa === 'JARDIM BOTÂNICO' ? '🦆 Lago do Jardim Botânico' : '🦆 Patos e garças no lago', 'km', 1800); }
    if (!L.grasnou && Math.abs(ds) < 25) { L.grasnou = true; som.quack(); }
    if (ds > 220) L.avisou = L.grasnou = false;
  }
  const T = americana.trem;
  if (!T) return;
  if (!T.ativo && !T.feito && AM.disparaTrem(s.s, T.el)) {
    Object.assign(T, { ativo: true, v: AM.velTrem(Math.max(vC, 1)), sCab: AM.cabecaAoSurgir(s.s, T.el), apito: 0 });
  }
  if (T.feito && s.s < T.el.sA - 100) T.feito = false; // recomeçou a prova
  if (!T.ativo) return;
  T.sCab -= T.v * dt;
  posicionarTrem(T);
  const dist = T.sCab - s.s;
  if (T.apito === 0 && dist < AM.TREM.apitoLonge) { T.apito = 1; som.apitoTrem(0.45); aviso('🚂 Olha a maria-fumaça!', 'km', 2000); }
  if (T.apito === 1 && dist < AM.TREM.apitoPerto) { T.apito = 2; som.apitoTrem(1); }
  som.tremVapor(Math.max(0, 1 - Math.abs(dist + 10) / 260), T.v / 14);
  T.tFum += dt;
  if (poeira && T.tFum > 0.07) {
    T.tFum = 0;
    const loco = T.carros[0].obj; loco.updateMatrixWorld(); loco.localToWorld(_vAm.set(3.9, 4.35, 0));
    const [fx, fz] = frente(emEst(T.sCab).ang);
    poeira.emitir(_vAm.x, _vAm.y, _vAm.z, 'vapor', [fx, fz]);
  }
  if (AM.tremAcabou(T.sCab, s.s, T.el)) {
    T.ativo = false; T.feito = true;
    for (const c of T.carros) c.obj.visible = false;
    som.tremVapor(0);
  }
}

// ─── CORRIDA DE CAMPINAS: AS SURPRESAS DO TAQUARAL ────────────────────────────
// Concha Acústica com a banda, Planetário e o relógio de sol, barraca de caldo de cana e água de coco, bandeiras da
// Esplanada das Nações, pelada no campinho, academia da terceira idade, aeromodelos, domingo no gramado (ciclovia,
// sorvete, pipoca, piquenique, balões e pipas), bondinho num trilho paralelo à rua, Lago do Café (garças e a
// tartaruga) e a lagoa com a caravela, o chafariz, pedalinhos de cisne, gansos e capivaras. Onde fica cada uma:
// src/campinas.js; modelos: src/campinasModelos.js. Tudo só com prova.campinas; fica no grupoOSM (sai junto com ele),
// cada conjunto só aparece com o corredor perto e nada disso é obstáculo nem fica sobre a pista ou a calçada.
// docs/percursos/campinas/CONSTRUCAO.md
const _m4Cp = new THREE.Matrix4(), _m4Cp2 = new THREE.Matrix4(), _qCp = new THREE.Quaternion(), _eCp = new THREE.Euler(), _sCp = new THREE.Vector3(), _pCp = new THREE.Vector3(), _cCp = new THREE.Color();
const GEO_CP = { caixa: new THREE.BoxGeometry(1, 1, 1), bola: new THREE.SphereGeometry(1, 8, 6) };
const CABELO_BRANCO = [0xdedede, 0xbfbfbf, 0xa9a9a9, 0x3a2a1e];
const CORES_ROUPA = [0xd8343c, 0x2f6fd0, 0xf2b631, 0x2fa45a, 0xe86fa8, 0x7b4fc2, 0x1fa7a0, 0xf07c2a, 0xf4f4f0];

// onde ficam as surpresas desta distância (antes do mapa: o cenário e as árvores já consultam as faixas)
function prepararCampinas() {
  limparCampinas();
  campinas = { els: [], faixas: [], texturas: [], grupos: [] };
  if (!prova?.campinas) return;
  campinas.els = CP.surpresasDaProva(pista, prova.rotulo);
  campinas.faixas = CP.faixasDasSurpresas(campinas.els);
  // gotas do chafariz: as mesmas partículas da poeira da fazenda (um desenho só)
  if (!poeira) { poeira = criarPoeira(MAX_POR_NIVEL[0]); poeira.pontos.userData.fazenda = true; scene.add(poeira.pontos); }
  poeira.limpar(); poeira.nivel(nivel); poeira.pontos.visible = true;
}
// texturas próprias (letreiros, fios, ciclovia) e o estado; a geometria sai com o grupoOSM (descartarGrupo)
function limparCampinas() {
  for (const m of campinas.texturas || []) { m.map?.dispose(); m.dispose(); }
  campinas.texturas = [];
  for (const o of campinas.grupos || []) o.g.traverse((x) => { if (x.isInstancedMesh) x.dispose(); });
  if (campinas.grupos?.some((o) => o.tipo === 'lagoa')) som.corrego(0);
  if (campinas.grupos?.some((o) => o.tipo === 'aero')) som.aeromodelo(0);
  campinas.grupos = [];
}
// desenha tudo (chamado em construirOSM, depois que o mapa chega)
const MONTAR_CP = {
  concha: () => montarConcha, planetario: () => montarPlanetario, barraca: () => montarBarraca, esplanada: () => montarEsplanada,
  pelada: () => montarPelada, academia: () => montarAcademia, aero: () => montarAero, domingo: () => montarDomingo,
  bonde: () => montarBonde, cafe: () => montarCafe, lagoa: () => montarLagoa
};
function montarCampinas() {
  if (!prova?.campinas) return;
  for (const el of campinas.els) {
    const o = MONTAR_CP[el.tipo]?.()(el);
    if (o) { o.el = el; o.avisou = false; }
  }
}
// giro de uma construção com a frente (−z) para a rua e +x no sentido da prova (do lado +1)
const giroPredio = (ang, lado) => -ang + Math.PI / 2 + (lado < 0 ? Math.PI : 0);
function grupoCp(c, raioVer, tipo, extra = {}) {
  const g = new THREE.Group(); g.userData.campinas = true; grupoOSM.add(g);
  const o = { g, c: [c.x, c.z], raioVer, tipo, ...extra };
  campinas.grupos.push(o);
  return o;
}
// grupo posto em `c` e girado como construção (frente para a rua)
function noGrupoCp(o, c, el, giroExtra = 0) {
  const g = new THREE.Group();
  g.position.set(c.x, c.y, c.z); g.rotation.y = giroPredio(c.ang, el.lado) + giroExtra;
  o.g.add(g);
  return g;
}
function placaCp(alvo, L, texto, opts) {
  const t = tabuaComTexto(L.w, L.h, texto, opts);
  t.position.set(L.x, L.y, L.z); alvo.add(t); campinas.texturas.push(t.material);
  return t;
}
// sem árvore da beira nos `antes` m antes da surpresa, do lado dela (tampavam a vista de quem vem chegando)
const vistaCp = (el, antes, depois = 0) => vistasLivres.push([el.s - antes, el.s + depois, el.lado]);
// geometria (já com cores) posta no mundo, para juntar várias numa malha só
function geoNoMundo(geo, x, y, z, giro = 0, esc = 1) {
  return geo.clone().applyMatrix4(_m4Cp.compose(_pCp.set(x, y, z), _qCp.setFromEuler(_eCp.set(0, giro, 0)), _sCp.set(esc, esc, esc)));
}
function malhaDeGeos(geos) {
  const g = mergeGeometries(geos.map((x) => (x.index ? x.toNonIndexed() : x))); g.computeBoundingSphere();
  const m = new THREE.Mesh(g, AMM.matCores); m.castShadow = true; m.receiveShadow = true;
  return m;
}
function poeInst(im, i, x, y, z, giro, esc = 1, rolo = 0, arfagem = 0) {
  im.setMatrixAt(i, _m4Cp.compose(_pCp.set(x, y, z), _qCp.setFromEuler(_eCp.set(rolo, giro, arfagem, 'YXZ')), _sCp.set(esc, esc, esc)));
}
// espelho d'água (elipse seguindo a rua, com a beira ondulada) e a margem de terra; devolve a meia-largura na beira
function espelhoCp(o, el, sC, comp, d0, d1) {
  const a = comp / 2, dc = (d0 + d1) / 2, b = (d1 - d0) / 2;
  const borda = (s, folga) => { const k = (s - sC) / (a + folga); return k * k >= 1 ? 0 : (b + folga) * Math.sqrt(1 - k * k) * (1 + 0.04 * Math.sin(s * 0.37 + folga * 3)); };
  for (const [folga, dy, material] of [[1.8, 0.02, matMargemLago], [0, 0.05, matAguaLago]]) {
    const pos = [];
    for (let s = sC - a - folga; s < sC + a + folga - 0.01; s += 2) {
      const s2 = Math.min(s + 2, sC + a + folga);
      const [p0, p1, p2, p3] = [[s, -1], [s, 1], [s2, -1], [s2, 1]].map(([ss, k]) => noLado(el, ss, dc + k * borda(ss, folga)));
      for (const p of [p0, p2, p1, p1, p2, p3]) pos.push(p.x, p.y + dy, p.z);
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    const uv = []; for (let i = 0; i < pos.length; i += 3) uv.push(pos[i] / 9, pos[i + 2] / 9);
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, material); m.receiveShadow = true; m.renderOrder = -1; o.g.add(m);
  }
  return (s) => borda(s, 0);
}

// Concha Acústica: palco e concha a 13 m do eixo, um pouco virados para quem vem; a banda toca quando o corredor passa
function montarConcha(el) {
  const C = CP.CONCHA_AC, c = noLado(el, el.s, C.dFrente + C.prof / 2), o = grupoCp(c, 300, 'concha');
  vistaCp(el, 90);
  const m = CPM.conchaAcustica(C), g = noGrupoCp(o, { ...c, y: c.y - 0.03 }, el, el.lado * C.giro);
  g.add(m.malha);
  placaCp(g, m.letreiro, 'CONCHA ACÚSTICA', { fundo: '#f4f2ec', cor: '#2f6b3f', tam: 50 });
  o.musicos = ['trompete', 'trombone', 'tuba', 'caixa'].map((ins, k) => {
    const mu = CPM.musico(ins, k); mu.position.set(-3 + k * 2, m.chao, 0.5 + (k % 2) * 0.9); g.add(mu); return mu;
  });
  o.chao = m.chao; o.tBanda = 0;
  return o;
}
// Planetário a 28 m do eixo e o relógio de sol no jardim da frente, com a sombra do ponteiro desenhada para o sol do
// jogo (a sombra de verdade só existe perto do corredor)
function montarPlanetario(el) {
  const P = CP.PLANETARIO_M, c = noLado(el, el.s, P.dCentro), o = grupoCp(c, 320, 'planetario');
  vistaCp(el, 110, P.relogio.ds);
  const m = CPM.planetario(P), g = noGrupoCp(o, { ...c, y: c.y - 0.05 }, el);
  g.add(m.malha);
  placaCp(g, m.letreiro, 'PLANETÁRIO', { fundo: '#f7f7f5', cor: '#22384a', tam: 60 });
  // o ponteiro aponta para o sul (−z do modelo para +z do mundo: giro π); sombra para longe do sol, no espaço do modelo
  const r = noLado(el, el.s + P.relogio.ds, P.relogio.d), giro = Math.PI;
  const wx = -SOL_OFFSET.x, wz = -SOL_OFFSET.z;
  const sombra = [wx * Math.cos(giro) - wz * Math.sin(giro), wx * Math.sin(giro) + wz * Math.cos(giro)];
  const rel = CPM.relogioDeSol({ sombra, altoSol: SOL_OFFSET.y / Math.hypot(SOL_OFFSET.x, SOL_OFFSET.z) });
  rel.position.set(r.x, r.y, r.z); rel.rotation.y = giro;
  o.g.add(rel);
  return o;
}
// barraca fora da calçada (o balcão a 9,6 m do eixo), virada para a rua
function montarBarraca(el) {
  const B = CP.BARRACA_M, c = noLado(el, el.s, B.d), o = grupoCp(c, 170, 'barraca');
  vistaCp(el, 70);
  const m = CPM.barraca(B), g = noGrupoCp(o, c, el);
  g.add(m.malha);
  placaCp(g, m.letreiro, 'CALDO DE CANA · ÁGUA DE COCO', { fundo: '#f6f4ee', cor: '#2f7a45', tam: 30 });
  return o;
}
// Esplanada das Nações: a fileira de mastros a 13,5 m do eixo, bandeiras genéricas balançando com o vento do clima
function montarEsplanada(el) {
  const E = CP.ESPLANADA_M, c = noLado(el, el.s, E.d), o = grupoCp(c, 280, 'esplanada');
  vistaCp(el, 90);
  const m = CPM.esplanada(E), g = noGrupoCp(o, c, el);
  g.add(m.grupo);
  o.bandeiras = m.bandeiras;
  return o;
}
// pelada: campinho de terra (36 × 20 m) da beira a 13 m do eixo, dois times de cores lisas e a bola indo e voltando
const TIMES_PELADA = [[0xd8343c, 0xf4f4f0], [0x2f6fd0, 0x1d2a4a]];
function montarPelada(el) {
  const P = CP.PELADA, c = noLado(el, el.s, P.d0 + P.larg / 2), o = grupoCp(c, 230, 'pelada');
  vistaCp(el, 90); // as árvores da beira tampavam o campinho de quem vem chegando
  const g = noGrupoCp(o, c, el);
  g.add(CPM.campinho(P));
  // lugar de cada jogador (x ao longo do campo, z na largura; −z é a beira da rua). O primeiro de cada time é o goleiro
  const casas = (lado) => [[lado * (P.comp / 2 - 1.2), 0], [lado * 11, -5], [lado * 12, 5], [lado * 4, -2], [lado * 2, 6]];
  o.times = TIMES_PELADA.map(([camisa, calcao], k) => {
    const im = new THREE.InstancedMesh(CPM.geometriaJogador(camisa, calcao), AMM.matCores, P.porTime);
    im.frustumCulled = false; im.castShadow = true; g.add(im);
    return { im, casas: casas(k ? 1 : -1) };
  });
  o.bola = new THREE.Mesh(GEO_CP.bola, mat(0xf7f7f7)); o.bola.scale.setScalar(0.11); o.bola.castShadow = true; g.add(o.bola);
  o.gritou = false;
  return o;
}
// academia ao ar livre: 5 aparelhos e 4 pessoas da terceira idade se exercitando; os braços (instâncias) mexem no
// exercício e acenam quando o corredor passa
function montarAcademia(el) {
  const A = CP.ACADEMIA_M, c = noLado(el, el.s, A.d0 + 2.2), o = grupoCp(c, 200, 'academia');
  vistaCp(el, 90); // idem: na câmera do jogo a turma só aparece de 40 a 100 m antes, e as árvores ficavam na frente
  const g = noGrupoCp(o, c, el), ap = CPM.aparelhosAcademia(A), pecas = [...ap.pecas];
  o.pessoas = ap.lugares.map(([x, z, giro], k) => {
    const pele = PELES[(k * 2 + 1) % 4], camisa = CORES_ROUPA[(k * 3) % CORES_ROUPA.length];
    pecas.push(...CPM.pessoa([x, 0, z], giro, { camisa, calca: k % 2 ? 0x5b5f66 : 0x24345e, pele, cabelo: CABELO_BRANCO[k], bracos: false, saia: k === 1 }));
    return { x, z, giro, pele };
  });
  g.add(CPM.malhaDePecas(pecas));
  const im = new THREE.InstancedMesh(CPM.geometriaBraco(), AMM.matCores, o.pessoas.length * 2);
  o.pessoas.forEach((p, k) => { for (const j of [0, 1]) im.setColorAt(k * 2 + j, _cCp.set(p.pele)); });
  im.instanceColor.needsUpdate = true; im.frustumCulled = false; im.castShadow = true; g.add(im);
  o.bracos = im;
  return o;
}
// aeromodelos: três aviões em círculos e um oito no céu sobre a grama do lado da pista de aeromodelismo e o piloto
// com o rádio na beira (de costas para a rua, olhando os aviões)
const CORES_AVIAO = [0xd8343c, 0xf2c230, 0x2f6fd0];
function montarAero(el) {
  const A = CP.AERO, c = noLado(el, el.s + CP.vooAero(el), A.dCentro), o = grupoCp(c, 320, 'aero');
  const im = new THREE.InstancedMesh(CPM.geometriaAviao(0xffffff), AMM.matCores, CP.AVIOES.length);
  CP.AVIOES.forEach((_, i) => im.setColorAt(i, _cCp.set(CORES_AVIAO[i % 3])));
  im.instanceColor.needsUpdate = true; im.frustumCulled = false; im.castShadow = false;
  o.g.add(im); o.avioes = im;
  const pp = noLado(el, el.s, A.dPiloto), giro = giroPredio(pp.ang, el.lado) + Math.PI;
  const piloto = CPM.pessoa([pp.x, pp.y, pp.z], giro, { camisa: 0xf4f4f0, calca: 0x3b4a5a, pele: PELES[1], cabelo: 0x4a2f1c });
  // rádio na frente do peito (no espaço da pessoa: z −0,3, à altura da cintura)
  const radio = CPM.girarY([[GEO_CP.caixa, 0x2a2a2a, [0, 1.0, -0.3], [0.32, 0.2, 0.14]], [GEO_CP.caixa, 0x9aa0a6, [0.1, 1.35, -0.3], [0.015, 0.6, 0.015]]], [pp.x, pp.y, pp.z], giro);
  const k2 = noLado(el, el.s - 2.2, A.dPiloto + 0.8);
  const crianca = CPM.pessoa([k2.x, k2.y, k2.z], giro - 0.4, { camisa: 0xf2b631, calca: 0x2f6fd0, pele: PELES[2], cabelo: 0x111111, esc: 0.62, bracos: 'cima' });
  o.g.add(CPM.malhaDePecas([...piloto, ...radio, ...crianca]));
  return o;
}
// domingo no gramado: ciclovia vermelha (d 10–12,6) com ciclistas e patinadores, sorvete e pipoca com fila,
// piquenique em toalhas xadrez, crianças com balões e pipas no céu
function montarDomingo(el) {
  const D = CP.DOMINGO, c = noLado(el, el.s, 16), o = grupoCp(c, 300, 'domingo');
  vistaCp(el, 90);
  // ciclovia: fita vermelha seguindo a rua, com a faixa branca tracejada no meio
  const pos = [], s0 = el.s - D.comp / 2, s1 = el.s + D.comp / 2;
  for (let s = s0; s < s1 - 0.01; s += 2) {
    const s2 = Math.min(s + 2, s1);
    const [p0, p1, p2, p3] = [[s, D.d0], [s, D.d1], [s2, D.d0], [s2, D.d1]].map(([ss, d]) => noLado(el, ss, d));
    for (const p of [p0, p2, p1, p1, p2, p3]) pos.push(p.x, p.y + 0.05, p.z);
  }
  const gf = new THREE.BufferGeometry(); gf.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); gf.computeVertexNormals();
  const matCiclovia = new THREE.MeshStandardMaterial({ color: 0xb4473a, roughness: 0.95, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
  campinas.texturas.push(matCiclovia);
  const fita = new THREE.Mesh(gf, matCiclovia); fita.receiveShadow = true; fita.renderOrder = -1; o.g.add(fita);
  const pecas = [], dm = (D.d0 + D.d1) / 2;
  for (let s = s0 + 2; s < s1 - 2; s += 4) { const q = noLado(el, s, dm); pecas.push([GEO_CP.caixa, 0xf4f4f0, [q.x, q.y + 0.07, q.z], [0.12, 0.02, 1.6], [0, -q.ang, 0]]); }
  const aqui = (ds, d) => noLado(el, el.s + ds, d);
  const pessoaEm = (ds, d, giro, op) => { const q = aqui(ds, d); pecas.push(...CPM.pessoa([q.x, q.y, q.z], giroPredio(q.ang, el.lado) + giro, op)); };
  // carrinhos (frente para a rua), o vendedor atrás e a fila na frente, olhando para o carrinho
  for (const [ds, carrinho, fila] of [[-26, CPM.carrinhoSorvete, 3], [22, CPM.carrinhoPipoca, 2]]) {
    const q = aqui(ds, 14.6), giro = giroPredio(q.ang, el.lado);
    pecas.push(...CPM.girarY(carrinho(), [q.x, q.y, q.z], giro));
    pessoaEm(ds - 0.2, 15.6, 0, { camisa: 0xf4f4f0, calca: 0x24345e, pele: PELES[ds < 0 ? 2 : 1], cabelo: 0x2b1d14 });
    for (let k = 0; k < fila; k++) pessoaEm(ds - 0.6 - k * 0.85, 13.4 - k * 0.05, Math.PI - 0.5, { camisa: CORES_ROUPA[(k * 2 + (ds > 0 ? 3 : 0)) % 9], pele: PELES[(k + 1) % 4], cabelo: 0x4a2f1c, esc: k === 0 && ds < 0 ? 0.62 : k === 1 ? 0.7 : 1 });
  }
  // piquenique: toalhas xadrez com a família sentada; crianças em pé com balões
  const TOALHAS = [[-62, 20, 0xd8343c], [-8, 22, 0x2f6fd0], [48, 19.5, 0x2fa45a]];
  TOALHAS.forEach(([ds, d, cor], i) => {
    const q = aqui(ds, d), giro = giroPredio(q.ang, el.lado) + i * 0.4;
    pecas.push(...CPM.toalhaXadrez([q.x, q.y, q.z], giro, cor, 2.4));
    [[-1.2, 0.2, Math.PI / 2], [1.2, -0.1, -Math.PI / 2], [0, -1.25, Math.PI]].forEach(([dx, dd, gi], k) => {
      const p = aqui(ds + dx, d + dd);
      pecas.push(...CPM.sentado([p.x, p.y, p.z], giroPredio(p.ang, el.lado) + gi, { camisa: CORES_ROUPA[(i * 3 + k) % 9], pele: PELES[(i + k) % 4], cabelo: k === 2 ? 0x111111 : CABELO_BRANCO[3], esc: k === 2 ? 0.7 : 1 }));
    });
    const k = aqui(ds + 2.2, d - 2.6), gk = giroPredio(k.ang, el.lado) - 0.3;
    pecas.push(...CPM.pessoa([k.x, k.y, k.z], gk, { camisa: 0xf2b631, calca: 0x2f6fd0, pele: PELES[i % 4], cabelo: 0x2b1d14, esc: 0.62, bracos: 'cima' }));
    pecas.push(...CPM.balao([k.x, k.y, k.z], gk, [0xe8343c, 0x7b4fc2, 0x1fa7a0][i], 0.62));
  });
  // quem solta pipa: o menino em pé, com o braço erguido segurando a linha
  for (const p of CP.PIPAS) {
    const q = aqui(p.ds, p.d);
    pecas.push(...CPM.pessoa([q.x, q.y, q.z], giroPredio(q.ang, el.lado) + Math.PI, { camisa: CORES_ROUPA[(Math.round(p.ds) + 90) % 9], pele: PELES[1], cabelo: 0x111111, esc: 0.68, bracos: 'cima' }));
  }
  o.g.add(CPM.malhaDePecas(pecas));
  // ciclistas e patinadores (instâncias) na volta da ciclovia
  const bicis = CP.CICLISTAS.filter((x) => x.tipo === 'bici'), patins = CP.CICLISTAS.filter((x) => x.tipo === 'patins');
  o.imBici = new THREE.InstancedMesh(CPM.geometriaCiclista(), AMM.matCores, bicis.length);
  o.imPatins = new THREE.InstancedMesh(CPM.geometriaPatinador(), AMM.matCores, patins.length);
  o.bicis = bicis; o.patins = patins;
  // pipas (tingidas pela cor da instância) e as linhas até a mão dos meninos
  o.imPipa = new THREE.InstancedMesh(CPM.geometriaPipa(), AMM.matCores, CP.PIPAS.length);
  CP.PIPAS.forEach((_, i) => o.imPipa.setColorAt(i, _cCp.set([0xd8343c, 0xf2c230, 0x7b4fc2][i % 3])));
  o.imPipa.instanceColor.needsUpdate = true;
  for (const im of [o.imBici, o.imPatins, o.imPipa]) { im.frustumCulled = false; im.castShadow = true; o.g.add(im); }
  const gl = new THREE.BufferGeometry(); gl.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(CP.PIPAS.length * 6), 3));
  const matLinha = new THREE.LineBasicMaterial({ color: 0xf4f4f4, transparent: true, opacity: 0.7 }); campinas.texturas.push(matLinha);
  o.linhas = new THREE.LineSegments(gl, matLinha); o.linhas.frustumCulled = false; o.g.add(o.linhas);
  o.volta = CP.voltaDaCiclovia();
  return o;
}
// bondinho: trilho a 12 m do eixo com os postes do fio; o bonde espera parado e sai tocando o sino quando o corredor
// passa (anda na mesma direção a metade da velocidade dele, e o corredor o alcança)
function montarBonde(el) {
  const B = CP.BONDE, o = grupoCp(noLado(el, (el.s0 + el.s1) / 2, B.d), 440, 'bonde');
  const pts = [];
  for (let s = el.s0; s <= el.s1 + 0.01; s += 4) pts.push(noLado(el, s, B.d));
  const postes = [];
  for (let s = el.s0 + 8; s < el.s1 - 4; s += 30) {
    const q = noLado(el, s, B.d + B.poste), [rx, rz] = direita(q.ang);
    postes.push({ x: q.x, y: q.y, z: q.z, giro: Math.atan2(rz * el.lado, -rx * el.lado) }); // o braço por cima do trilho
  }
  const f = noLado(el, el.s1, B.d);
  o.g.add(CPM.trilhoDoBonde(pts, { bitola: B.bitola, postes, fim: { x: f.x, y: f.y, z: f.z, giro: -f.ang + Math.PI / 2 }, fio: B.fio }));
  // fio do bonde, com um pouco de barriga entre os postes
  const lin = [], fioEm = (s) => { const q = noLado(el, s, B.d); return [q.x, q.y + 0.41 + B.fio, q.z]; };
  for (let s = el.s0; s < el.s1 - 0.01; s += 5) {
    const s2 = Math.min(s + 5, el.s1), barriga = (x) => { const k = (((x - el.s0 - 8) % 30) + 30) % 30 / 30; return -0.25 * 4 * k * (1 - k); };
    const a = fioEm(s), b = fioEm(s2); a[1] += barriga(s); b[1] += barriga(s2);
    lin.push(...a, ...b);
  }
  const gl = new THREE.BufferGeometry(); gl.setAttribute('position', new THREE.Float32BufferAttribute(lin, 3));
  const matFio = new THREE.LineBasicMaterial({ color: 0x2a2d30 }); campinas.texturas.push(matFio);
  o.g.add(new THREE.LineSegments(gl, matFio));
  // dormentes a cada 0,7 m
  const n = Math.floor((el.s1 - el.s0) / 0.7), imD = new THREE.InstancedMesh(GEO_CP.caixa.clone(), mat(0x5a4632), n);
  for (let i = 0; i < n; i++) {
    const q = noLado(el, el.s0 + 0.35 + i * 0.7, B.d);
    imD.setMatrixAt(i, _m4Cp.compose(_pCp.set(q.x, q.y + 0.2, q.z), _qCp.setFromEuler(_eCp.set(0, -q.ang, 0)), _sCp.set(1.9, 0.14, 0.22)));
  }
  imD.castShadow = false; imD.receiveShadow = true; imD.computeBoundingSphere(); o.g.add(imD);
  o.bonde = CPM.bonde({ comp: B.comp, bitola: B.bitola, fio: B.fio }); o.g.add(o.bonde);
  Object.assign(o, { frente: CP.frenteAoSair(el), ativo: false, feito: false, v: 0, sino: 0 });
  posicionarBonde(o, el);
  return o;
}
function posicionarBonde(o, el) {
  const q = noLado(el, o.frente - CP.BONDE.comp / 2, CP.BONDE.d);
  o.bonde.position.set(q.x, q.y + 0.41, q.z); o.bonde.rotation.y = -q.ang + Math.PI / 2;
}
// Lago do Café: espelho de 48 × 22 m, garças na beira e a tartaruga tomando sol numa pedra
function montarCafe(el) {
  const L = CP.LAGO_CAFE_M, [d0, d1] = CP.cafeD(el), dc = (d0 + d1) / 2, o = grupoCp(noLado(el, el.sC, dc), 200, 'cafe');
  const borda = espelhoCp(o, el, el.sC, L.comp, d0, d1);
  const geos = [], garca = AMM.geometriaGarca(), esc = AM.GARCA.escala;
  for (const [ds, m, rumo] of [[-12, -1, 0.5], [9, 1, 3.4], [16, 1, 2.6]]) {
    const s = el.sC + ds, q = noLado(el, s, dc + m * Math.max(0.5, borda(s) - 0.35));
    geos.push(geoNoMundo(garca, q.x, q.y - 0.12, q.z, giroNoLado(el, q.ang, Math.cos(rumo), Math.sin(rumo)), esc));
  }
  const pecas = [], pq = noLado(el, el.sC + 3, dc - 2);
  pecas.push(...CPM.girarY(CPM.pedraComTartaruga(), [pq.x, pq.y + 0.05, pq.z], giroNoLado(el, pq.ang, -1, -0.6)));
  for (let k = 0; k < 7; k++) {
    const ds = (sorteio(el.sC, k) * 2 - 1) * L.comp * 0.42, s = el.sC + ds, m = k % 3 ? 1 : -1, q = noLado(el, s, dc + m * (borda(s) + 0.2));
    pecas.push(...CPM.taboa([q.x, q.y, q.z], 0.9 + sorteio(k, 3) * 0.4));
  }
  geos.push(AMM.juntar(pecas));
  const m = malhaDeGeos(geos); m.castShadow = false; o.g.add(m);
  return o;
}
// a lagoa trazida para a vista: espelho de 96 × 32 m, a caravela ancorada balançando (velas com o vento do clima),
// o chafariz, pedalinhos de cisne, gansos andando na grama e capivaras na outra ponta
function montarLagoa(el) {
  const L = CP.LAGOA, dc = (L.d0 + L.d1) / 2, o = grupoCp(noLado(el, el.sC, dc), 320, 'lagoa');
  vistaCp(el, 150);
  espelhoCp(o, el, el.sC, L.comp, L.d0, L.d1);
  // caravela: proa para quem vem chegando, um pouco virada para a rua
  const cv = CPM.caravela(L.caravela), qc = noLado(el, el.sC + L.caravela.ds, L.caravela.d);
  cv.grupo.position.set(qc.x, qc.y + 0.05, qc.z); cv.grupo.rotation.y = giroNoLado(el, qc.ang, ...L.caravela.rumo);
  o.g.add(cv.grupo); o.caravela = cv;
  // chafariz: a boia, a coluna d'água (transparente, pulsando) e as gotas (partículas)
  const qf = noLado(el, el.sC + L.chafariz.ds, L.chafariz.d);
  const base = CPM.chafariz();
  const geos = [geoNoMundo(base.geometry, qf.x, qf.y + 0.02, qf.z)];
  // capivaras na grama da outra ponta
  const geoCap = { pe: CPM.geometriaCapivara('pe'), deitada: CPM.geometriaCapivara('deitada') };
  for (const cp of CP.CAPIVARAS) {
    const q = noLado(el, el.sC + cp.ds, cp.d);
    geos.push(geoNoMundo(geoCap[cp.tipo], q.x, q.y, q.z, giroNoLado(el, q.ang, Math.cos(cp.rumo), Math.sin(cp.rumo)), cp.escala));
  }
  o.g.add(malhaDeGeos(geos));
  base.geometry.dispose(); geoCap.pe.dispose(); geoCap.deitada.dispose();
  o.jato = CPM.colunaDagua(); o.jato.position.set(qf.x, qf.y + 0.5, qf.z); o.g.add(o.jato);
  o.chafariz = qf; o.tGota = 0;
  o.imPed = new THREE.InstancedMesh(CPM.geometriaPedalinho(), AMM.matCores, CP.PEDALINHOS.length);
  o.imGanso = new THREE.InstancedMesh(CPM.geometriaGanso(), AMM.matCores, CP.GANSOS.n);
  for (const im of [o.imPed, o.imGanso]) { im.frustumCulled = false; im.castShadow = true; o.g.add(im); }
  o.grasnou = false;
  return o;
}

// ─── a cada quadro ───
function animarConcha(o, s, t, dt) {
  const C = CP.CONCHA_AC, ds = o.el.s - s.s, toca = ds < C.toca && ds > -C.para;
  o.musicos.forEach((mu, k) => {
    mu.position.y = o.chao + (toca ? Math.abs(Math.sin(t * 7.3 + k * 1.3)) * 0.05 : 0);
    mu.rotation.z = toca ? 0.07 * Math.sin(t * 3.65 + k) : 0;
    mu.rotation.x = toca && k < 3 ? -0.08 + 0.06 * Math.sin(t * 7.3 + k) : 0;
  });
  o.tBanda -= dt;
  if (toca && o.tBanda <= 0) { som.banda(Math.max(0.35, 1 - Math.abs(ds) / 90)); o.tBanda = 6.5; }
  if (!toca) o.tBanda = 0;
}
function animarPelada(o, t) {
  const P = CP.PELADA, b = CP.bolaEm(t), bx = b.ds, bz = -P.larg / 2 + b.d;
  o.bola.position.set(bx, b.y, bz); o.bola.rotation.z = -t * 6 * (b.ida ? 1 : -1);
  o.times.forEach(({ im, casas }, time) => {
    casas.forEach(([hx, hz], i) => {
      const goleiro = i === 0, puxa = goleiro ? 0 : 0.42;
      const x = hx + (bx - hx) * puxa + Math.sin(t * 1.3 + i * 2 + time) * 0.6;
      const z = goleiro ? Math.max(-2.2, Math.min(2.2, bz * 0.3)) : hz + (bz - hz) * 0.3 + Math.cos(t * 1.1 + i) * 0.5;
      const giro = Math.atan2(-(bz - z), bx - x);
      poeInst(im, i, x, goleiro ? 0 : Math.abs(Math.sin(t * 8 + i * 1.7)) * 0.07, z, giro);
    });
    im.instanceMatrix.needsUpdate = true;
  });
}
function animarAcademia(o, s, t) {
  const acena = Math.abs(o.el.s - s.s) < CP.ACADEMIA_M.acena;
  o.pessoas.forEach((p, k) => {
    _m4Cp.compose(_pCp.set(p.x, 0, p.z), _qCp.setFromEuler(_eCp.set(0, p.giro, 0)), _sCp.set(1, 1, 1));
    for (const j of [0, 1]) {
      const lado = j ? 1 : -1;
      let rx = 0.55 * Math.sin(t * 2.4 + k + j * Math.PI), rz = lado * 0.12;
      if (acena && (j === 1 || k % 2)) { rx = 0; rz = lado * (2.55 + 0.35 * Math.sin(t * 9 + k)); } // tchau!
      _m4Cp2.compose(_pCp.set(lado * 0.26, 1.36, 0), _qCp.setFromEuler(_eCp.set(rx, 0, rz)), _sCp.set(1, 1, 1));
      o.bracos.setMatrixAt(k * 2 + j, _m4Cp2.premultiply(_m4Cp));
    }
  });
  o.bracos.instanceMatrix.needsUpdate = true;
}
function animarAero(o, s, t) {
  const el = o.el;
  CP.AVIOES.forEach((a, i) => {
    const q = CP.aviaoEm(a, t), w = noLado(el, el.s + CP.vooAero(el) + q.s, CP.AERO.dCentro + q.d);
    poeInst(o.avioes, i, w.x, w.y + q.y, w.z, giroNoLado(el, w.ang, Math.cos(q.rumo), Math.sin(q.rumo)), 1, q.incl * el.lado);
  });
  o.avioes.instanceMatrix.needsUpdate = true;
  const dist = Math.hypot(o.c[0] - s.x, o.c[1] - s.z, 22);
  som.aeromodelo(Math.max(0, 1 - dist / CP.AERO.zumbido), 1 + 0.07 * Math.sin(t * 0.8));
}
function animarDomingo(o, t, vento) {
  const el = o.el;
  const porCiclovia = (im, lista, y0, balanca) => lista.forEach((c, i) => {
    const q = CP.naCiclovia(c.fase + (c.v * t) / o.volta), w = noLado(el, el.s + q.ds, q.d);
    poeInst(im, i, w.x, w.y + 0.06 + y0, w.z, giroNoLado(el, w.ang, Math.cos(q.rumo), Math.sin(q.rumo)), 1, balanca ? 0.12 * Math.sin(t * 3 + i) : 0);
  });
  porCiclovia(o.imBici, o.bicis, 0, false);
  porCiclovia(o.imPatins, o.patins, 0, true);
  const lin = o.linhas.geometry.attributes.position;
  CP.PIPAS.forEach((p, i) => {
    const q = CP.pipaEm(p, t, vento), w = noLado(el, el.s + q.ds, q.d), m = noLado(el, el.s + p.ds, p.d);
    poeInst(o.imPipa, i, w.x, w.y + q.y, w.z, giroPredio(w.ang, el.lado), 1.25, -0.35, q.giro);
    // linha: da mão erguida do menino (≈1,3 m) até a pipa
    lin.setXYZ(i * 2, m.x, m.y + 1.3, m.z); lin.setXYZ(i * 2 + 1, w.x, w.y + q.y - 0.4, w.z);
  });
  lin.needsUpdate = true;
  for (const im of [o.imBici, o.imPatins, o.imPipa]) im.instanceMatrix.needsUpdate = true;
}
function animarBonde(o, s, dt, vC) {
  const el = o.el;
  if ((o.ativo || o.feito) && s.s < el.sA - 100) { Object.assign(o, { frente: CP.frenteAoSair(el), ativo: false, feito: false, sino: 0 }); posicionarBonde(o, el); } // recomeçou a prova
  if (!o.ativo && !o.feito && CP.disparaBonde(s.s, el)) {
    Object.assign(o, { ativo: true, v: CP.velBonde(Math.max(vC, 1)), sino: 1 });
    som.sinoBonde(0.7); aviso(CP.AVISOS.bonde[0], 'km', 2200);
  }
  if (!o.ativo) return;
  o.frente = Math.min(CP.fimDoBonde(el), o.frente + o.v * dt);
  posicionarBonde(o, el);
  if (o.sino === 1 && o.frente - CP.BONDE.comp - s.s < CP.BONDE.sinoPerto) { o.sino = 2; som.sinoBonde(1); }
  if (o.frente >= CP.fimDoBonde(el)) { o.ativo = false; o.feito = true; }
}
function animarLagoa(o, s, t, dt, vento) {
  const el = o.el;
  // caravela balançando na água; velas com o vento
  const b = o.caravela.balanco;
  b.rotation.x = (0.025 + vento * 0.03) * Math.sin(t * 0.9); b.rotation.z = 0.015 * Math.sin(t * 0.63 + 1);
  b.position.y = 0.06 * Math.sin(t * 1.1);
  o.caravela.velas.balancar(t, vento);
  // chafariz: a coluna sobe e desce; as gotas saem do bocal
  const h = 5.2 + 1.3 * Math.sin(t * 1.7) + 0.4 * Math.sin(t * 4.3);
  o.jato.scale.set(1, h, 1);
  const q = o.chafariz, dist = Math.hypot(q.x - s.x, q.z - s.z);
  o.tGota += dt;
  if (poeira && dist < 160 && o.tGota > 0.045) { o.tGota = 0; poeira.emitir(q.x, q.y + 0.4 + h * 0.6, q.z, 'agua'); }
  som.corrego(Math.max(0, 1 - dist / 70) * 0.8);
  CP.PEDALINHOS.forEach((p, i) => {
    const r = CP.pedalinhoEm(p, t), w = noLado(el, el.sC + r.s, r.d);
    poeInst(o.imPed, i, w.x, w.y + 0.03 + 0.03 * Math.sin(t * 2 + i), w.z, giroNoLado(el, w.ang, Math.cos(r.rumo), Math.sin(r.rumo)), 1, 0.03 * Math.sin(t * 1.6 + i));
  });
  for (let k = 0; k < CP.GANSOS.n; k++) {
    const r = CP.gansoEm(t, k), w = noLado(el, el.sC + r.s, r.d);
    poeInst(o.imGanso, k, w.x, w.y, w.z, giroNoLado(el, w.ang, Math.cos(r.rumo), Math.sin(r.rumo)), k === 0 ? 1 : 0.92, 0.05 * Math.sin(t * 5 + k));
  }
  o.imPed.instanceMatrix.needsUpdate = true; o.imGanso.instanceMatrix.needsUpdate = true;
  const dg = el.sC + CP.GANSOS.centro[0] - s.s;
  if (!o.grasnou && Math.abs(dg) < 22) { o.grasnou = true; som.ganso(0.9); }
  if (dg > 200) o.grasnou = false;
}
// o que está perto aparece, cada surpresa se mexe, avisos e sons
function passoCampinas(dt, vC) {
  const s = estado, t = s.t, vento = Math.min(1, (s.clima?.vento ?? 2) / 6);
  for (const o of campinas.grupos) {
    const antes = o.g.visible;
    o.g.visible = Math.hypot(o.c[0] - s.x, o.c[1] - s.z) < o.raioVer;
    if (antes && !o.g.visible) { if (o.tipo === 'aero') som.aeromodelo(0); if (o.tipo === 'lagoa') som.corrego(0); }
    const el = o.el;
    // aviso (o do bonde sai quando ele parte)
    const [texto, antesM] = CP.AVISOS[o.tipo] || [], sAv = el.sC ?? el.s, ds = sAv - s.s;
    if (texto && o.tipo !== 'bonde') {
      if (!o.avisou && ds > 0 && ds < antesM) {
        o.avisou = true; aviso(texto, 'km', 2200);
        if (o.tipo === 'pelada') som.gol(0.9);
      }
      if (ds > antesM + 150) o.avisou = false; // recomeçou a prova
    }
    if (o.tipo === 'bonde') animarBonde(o, s, dt, vC);
    if (!o.g.visible) continue;
    if (o.tipo === 'concha') animarConcha(o, s, t, dt);
    else if (o.tipo === 'esplanada') o.bandeiras.balancar(t, vento);
    else if (o.tipo === 'pelada') animarPelada(o, t);
    else if (o.tipo === 'academia') animarAcademia(o, s, t);
    else if (o.tipo === 'aero') animarAero(o, s, t);
    else if (o.tipo === 'domingo') animarDomingo(o, t, vento);
    else if (o.tipo === 'lagoa') animarLagoa(o, s, t, dt, vento);
  }
}

// ─── RUN FOR GIRLS (PIRACICABA): AS SURPRESAS DO PERCURSO ─────────────────────
// Pescadora do rio, torcida mirim, vôlei, capivaras, skate, peixe no tambor, piracema, mini-engenho, pamonha da chegada,
// rotatória da bandeirada e (só no 15K) cavalete do Salão de Humor e santuário. Onde fica cada uma: src/runforgirls.js;
// modelos: src/rfg/*.js (cada um devolve { grupo, animar(dt, t, ds, tocar), descartar, largura, profundidade, altura },
// com a frente para −z, a rua). Tudo só com prova.runforgirls; fica no grupoOSM, cada conjunto só aparece com o
// corredor perto e nada é obstáculo nem fica sobre a pista ou a calçada. docs/percursos/runforgirls/CONSTRUCAO.md
const CRIAR_RFG = {
  pescadora: () => RFE.criarPescadora(), torcida: () => RFD.criarTorcidaMirim(), volei: () => RFE.criarVolei(),
  capivaras: () => RFE.criarCapivaras(), skate: () => RFE.criarSkatista(), peixe: () => RFC.criarPeixeNoTambor(),
  piracema: () => RFD.criarPiracema(), engenho: () => RFC.criarMiniEngenho(), pamonha: () => RFC.criarPamonha(),
  bandeirada: (el, estagio) => RFD.criarBandeirada({ estagio }), cavalete: (el) => RFD.criarCavaleteHumor({ versao: el.extra?.versao ?? 0 }),
  santuario: () => RFD.criarSantuario()
};
const RAIO_VER_RFG = 160;
// onde ficam as surpresas desta distância (antes do mapa: o cenário e as árvores já consultam as faixas)
function prepararRfg() {
  limparRfg();
  rfg = { els: [], faixas: [], grupos: [] };
  if (!prova?.runforgirls) return;
  rfg.els = RG.surpresasDaProva(pista, prova.rotulo);
  rfg.faixas = RG.faixasDasSurpresas(rfg.els);
}
// os modelos têm texturas e malhas próprias; o grupo sai com o grupoOSM, o resto se descarta aqui
function limparRfg() {
  for (const o of rfg.grupos || []) { try { o.m?.descartar(); } catch { /* já descartado */ } }
  rfg.grupos = [];
}
// desenha tudo (chamado em construirOSM, depois que o mapa chega). As passagens `repete` (a mesma rotatória) não
// criam outro conjunto: o da primeira passagem muda de luz e dá o aviso a cada vez que o corredor passa
function montarRfg() {
  if (!prova?.runforgirls) return;
  for (const el of rfg.els) {
    if (el.extra?.repete || !CRIAR_RFG[el.tipo]) continue;
    const passagens = el.tipo === 'bandeirada' ? rfg.els.filter((e) => e.tipo === 'bandeirada').map((e) => e.s) : [el.s];
    const o = { el, tipo: el.tipo, passagens, g: new THREE.Group(), m: null, estagio: -1, tv: 0, visivel: false, avisadas: new Set() };
    o.g.userData.runforgirls = true; o.g.visible = false;
    const c = noLado(el, el.s, RG.dDaSurpresa(el));
    o.c = [c.x, c.z];
    o.g.position.set(c.x, c.y, c.z); o.g.rotation.y = giroPredio(c.ang, el.lado); o.g.scale.setScalar(RG.ESCALA);
    grupoOSM.add(o.g);
    rfg.grupos.push(o);
    vistasLivres.push([el.s - 70, el.s + RG.OVOS[el.tipo].larg * RG.ESCALA / 2, el.lado]); // sem árvore da beira tampando a vista de quem chega
  }
}
// o modelo só existe enquanto o conjunto está perto (e é refeito quando a luz da bandeirada muda de passagem)
function rfgVisivel(o, estagio) {
  if (o.m && o.estagio === estagio) return;
  if (o.m) { o.g.remove(o.m.grupo); o.m.descartar(); o.m = null; }
  o.m = CRIAR_RFG[o.tipo](o.el, estagio);
  o.estagio = estagio; o.g.add(o.m.grupo);
}
function passoRfg(dt) {
  const s = estado, tocar = (nome) => som.efeito(nome);
  for (const o of rfg.grupos) {
    const perto = Math.hypot(o.c[0] - s.x, o.c[1] - s.z) < RAIO_VER_RFG;
    // passagem mais próxima (a bandeirada tem três) e a luz dela (vermelho, amarelo, verde)
    let k = 0;
    for (let i = 1; i < o.passagens.length; i++) if (Math.abs(s.s - o.passagens[i]) < Math.abs(s.s - o.passagens[k])) k = i;
    const sPass = o.passagens[k], ds = s.s - sPass;
    // aviso (uma vez por passagem; recomeçou a prova: a chave sai quando o corredor está longe)
    const [texto, antesM] = RG.AVISOS[o.tipo] || [];
    if (texto) {
      const dAv = sPass - s.s;
      if (!o.avisadas.has(k) && dAv > 0 && dAv < antesM) { o.avisadas.add(k); aviso(texto, 'km', 2200); }
      if (dAv > antesM + RG.REABILITA_AVISO) o.avisadas.delete(k);
    }
    if (!perto) { if (o.visivel) { o.visivel = false; o.g.visible = false; } continue; }
    if (!o.visivel) { o.visivel = true; o.tv = 0; }
    rfgVisivel(o, Math.min(2, k));
    o.g.visible = true; o.tv += dt;
    o.m.animar?.(dt, o.tv, ds, tocar);
  }
}

// ─── CENÁRIO REAL (OPENSTREETMAP), NO ESTILO CLARO DO MAPBOX STANDARD ─────────

const CORES_AREA = { bairro: 0xd9d3c6, esporte: 0x8fcf6c, grama: 0xa9dc84, parque: 0x9bd577, mata: 0x67ad50, agua: 0x3f9fd6 };
const ORDEM_AREA = { bairro: -2.6, esporte: -2.4, grama: -2.4, parque: -2.4, mata: -2.3, agua: -2.2 };
const matsArea = Object.fromEntries(Object.entries(CORES_AREA).map(([k, cor]) => [k, k === 'agua'
  ? new THREE.MeshStandardMaterial({ color: 0x3f9fd6, roughness: 0.14, metalness: 0.25, envMapIntensity: 1.4, normalMap: texAguaNormal, normalScale: new THREE.Vector2(0.55, 0.55), depthWrite: false })
  : new THREE.MeshStandardMaterial({ color: cor, map: k === 'bairro' ? null : texGramado, roughness: 1, depthWrite: false })]));
for (const k of ['esporte', 'grama', 'parque', 'mata']) manchasDeGrama(matsArea[k], 0.8);
const matMargem = new THREE.MeshStandardMaterial({ color: 0xcdbf98, roughness: 1, depthWrite: false });
const matCaminho = new THREE.MeshStandardMaterial({ color: 0xeee4cf, roughness: 1, depthWrite: false });
const matRio = matsArea.agua;
const CORES_PAREDE = [0xf6f1e9, 0xece5da, 0xf1e4d4, 0xe3e8ee, 0xefe6ef, 0xf3ead0];
const matPredioOSM = new THREE.MeshStandardMaterial({ vertexColors: true, map: texJanelas, roughness: 0.9 });

let osm = null;
let grupoOSM = new THREE.Group();
scene.add(grupoOSM);
let chunksArvores = [];
let pedalinhos = [];

const alturaChao = (x, z) => cidadeNova?.altura(x, z) ?? (mundo ? mundo.altura(x, z) : pista.pertoDe(x, z).y);

function malhaDePoligono(listas, material, dy, ordem) {
  const pos = [], uv = [];
  for (const pts of listas) {
    const contorno = pts.slice();
    if (contorno.length > 3 && contorno[0][0] === contorno.at(-1)[0] && contorno[0][1] === contorno.at(-1)[1]) contorno.pop();
    if (contorno.length < 3) continue;
    const v2 = contorno.map(([x, z]) => new THREE.Vector2(x, z));
    const faces = THREE.ShapeUtils.triangulateShape(v2, []);
    // área grande pega alturas de trechos distantes e vira um plano inclinado no céu: fica quase plana, embaixo
    const ys0 = contorno.map(([x, z]) => alturaChao(x, z) + dy), base = Math.min(...ys0);
    const ys = ys0.map((v) => Math.min(v, base + 1.2));
    for (const f of faces) for (const i of [f[0], f[2], f[1]]) { pos.push(contorno[i][0], ys[i], contorno[i][1]); uv.push(contorno[i][0] / 9, contorno[i][1] / 9); }
  }
  if (!pos.length) return null;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, material);
  m.renderOrder = ordem;
  m.receiveShadow = true;
  return m;
}

function malhaDeLinhas(linhas, largura, material, dy, ordem) {
  const pos = [];
  for (const l of linhas) {
    const ys = l.map(([x, z]) => alturaChao(x, z) + dy);
    for (let i = 0; i < l.length - 1; i++) {
      const [ax, az] = l[i], [bx, bz] = l[i + 1];
      const len = Math.hypot(bx - ax, bz - az) || 1;
      const nx = (-(bz - az) / len) * largura / 2, nz = ((bx - ax) / len) * largura / 2;
      const a1 = [ax + nx, ys[i], az + nz], a2 = [ax - nx, ys[i], az - nz], b1 = [bx + nx, ys[i + 1], bz + nz], b2 = [bx - nx, ys[i + 1], bz - nz];
      pos.push(...a1, ...b1, ...a2, ...a2, ...b1, ...b2);
    }
  }
  if (!pos.length) return null;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, material);
  m.material.side = THREE.DoubleSide;
  m.renderOrder = ordem;
  return m;
}

function alturaPredio(b) {
  if (b.h) return b.h;
  if (b.n) return b.n * 3.2;
  const t = b.t || 'yes';
  if (/apartments|hotel|office/.test(t)) return 15;
  if (/commercial|retail|school|hospital|public|civic|church/.test(t)) return 8;
  if (/industrial|warehouse|hangar/.test(t)) return 9;
  if (/roof|shed|garage|kiosk/.test(t)) return 3.5;
  return 5.5;
}

// prédios reais levantados a partir do contorno; paredes com janelas, telhado liso
function malhaDePredios(predios) {
  const pos = [], cor = [], uv = [];
  const c = new THREE.Color(), cTelhado = new THREE.Color();
  for (const b of predios) {
    const pts = b.pts.slice();
    if (pts.length > 3 && pts[0][0] === pts.at(-1)[0] && pts[0][1] === pts.at(-1)[1]) pts.pop();
    if (pts.length < 3) continue;
    let cx = 0, cz = 0;
    for (const [x, z] of pts) { cx += x; cz += z; }
    cx /= pts.length; cz /= pts.length;
    const perto = pista.pertoDe(cx, cz);
    if (perto.dist < 12 || pts.some(([x, z]) => pista.pertoDe(x, z).dist < 9)) continue; // nada em cima da rua
    // Mundo Real: o prédio assenta no ponto mais baixo do chão debaixo dele (perto da rua o chão é o da rua)
    const yb = mundo ? Math.min(...pts.map(([x, z]) => mundo.altura(x, z))) : perto.y;
    const H = alturaPredio(b), y0 = yb - 0.6, y1 = yb + H;
    c.setHex(CORES_PAREDE[Math.abs(Math.round(cx * 7 + cz * 13)) % CORES_PAREDE.length]);
    cTelhado.setHex(H < 7 ? (prova?.meiaSP ? 0xa8745c : 0xc9744e) : 0xb9b4ac);
    let area2 = 0;
    for (let i = 0; i < pts.length; i++) { const [x0, z0] = pts[i], [x1, z1] = pts[(i + 1) % pts.length]; area2 += x0 * z1 - x1 * z0; }
    const sentido = area2 > 0 ? 1 : -1;
    let u = 0;
    for (let i = 0; i < pts.length; i++) {
      let [ax, az] = pts[i], [bx, bz] = pts[(i + 1) % pts.length];
      if (sentido < 0) [ax, az, bx, bz] = [bx, bz, ax, az];
      const len = Math.hypot(bx - ax, bz - az);
      const u0 = u / 12, u1 = (u + len) / 12, v0 = 0, v1 = H / 24;
      u += len;
      const q = [[ax, y0, az, u0, v0], [bx, y0, bz, u1, v0], [bx, y1, bz, u1, v1], [ax, y1, az, u0, v1]];
      for (const k of [0, 2, 1, 0, 3, 2]) { pos.push(q[k][0], q[k][1], q[k][2]); uv.push(q[k][3], q[k][4]); cor.push(c.r, c.g, c.b); }
    }
    const faces = THREE.ShapeUtils.triangulateShape(pts.map(([x, z]) => new THREE.Vector2(x, z)), []);
    for (const f of faces) for (const i of [f[0], f[2], f[1]]) { pos.push(pts[i][0], y1, pts[i][1]); uv.push(0.01, 0.01); cor.push(cTelhado.r, cTelhado.g, cTelhado.b); }
  }
  if (!pos.length) return null;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, matPredioOSM);
  m.castShadow = true; m.receiveShadow = true;
  m.material.side = THREE.DoubleSide;
  return m;
}

// cidade nova: fachadas desenhadas por vão e andar, em quarteirões (src/cidade/fachadas.js). Sem ela, a malha de sempre
function prediosDaProva(predios) {
  if (!cidadeNova && (prova?.ribeirao || prova?.meiaSP) && mundo) try { return prediosDeDia(predios); } catch (e) { console.warn('fachadas de dia (ficam os prédios de sempre):', e); return malhaDePredios(predios); }
  if (!cidadeNova) return malhaDePredios(predios);
  try { return prediosDaCidadeNova(predios); } catch (e) { console.warn('fachadas (ficam os prédios de sempre):', e); return malhaDePredios(predios.filter((b) => b.pts.length > 2 && !cidadeNova.cobrePredio(b.pts))); }
}
// de dia (Ribeirão Preto: só os altos; Meia de São Paulo: todos): os prédios do mapa ganham sacada, vidro, cor e caixa-d'água
let casasSP = [], sombraSP = null; // Meia de São Paulo: quem deita sombra comprida no chão (src/sombraLonga.js)
let quadrasSP = []; // Meia de São Paulo: quarteirões de fachada; na qualidade média e baixa, os muito longe não são desenhados
let matFachadasDia = null, nivelFachadasDia = -1, texCalcadoSP = null;
function prediosDeDia(predios) {
  const altos = [], baixos = [], dist = ([x, z]) => pista.pertoDe(x, z).dist;
  for (const b of predios) {
    if (meiaSP?.cobrePredio(b.pts)) continue;
    const h = alturaPredio(b); if (h < (prova?.meiaSP ? 3 : ALTO_DE_DIA) || b.pts.length < 4 || b.t === 'roof') { baixos.push(b); continue; }
    const pts = b.pts, d = pts.map(dist), n = pts.length, c = pista.pertoDe(pts.reduce((t, q) => t + q[0], 0) / n, pts.reduce((t, q) => t + q[1], 0) / n); if (c.dist < 12 || d.some((v) => v < 9)) continue; // nada em cima da rua
    const y = pts.map(([x, z]) => mundo.altura(x, z)), fundo = Math.min(...y), menor = Math.min(...d);
    altos.push({ aneis: [pts, ...(b.furos || [])], fundo, rua: Math.min(y[d.indexOf(menor)], fundo + 6), h, t: b.t, s: c.s, dist: Math.min(c.dist, menor), ...(prova?.meiaSP && { bairro: bairroDaMeiaSP(c.s) }) });
  }
  casasSP = prova?.meiaSP ? [...altos.map((b) => ({ pts: b.aneis[0], h: b.h })), ...baixos.map((b) => ({ pts: b.pts, h: alturaPredio(b) }))] : [];
  const g = new THREE.Group(), resto = malhaDePredios(baixos); g.name = 'fachadas-de-dia'; if (resto) g.add(resto);
  if (!altos.length) return g;
  if (prova?.meiaSP) { // no meio da cidade o recuo entre a calçada e o prédio é cimento, não grama (parque, praça e gramado do mapa continuam verdes)
    const verdes = osm.areas.filter((a) => ['parque', 'mata', 'grama', 'agua', 'esporte'].includes(a.tipo)).map((a) => a.pts), c = mapaCalcado([...altos.filter((b) => b.dist < 260).map((b) => b.aneis[0]), ...(meiaSP?.calcados() || [])], meiaSP ? verdes.filter((p) => meiaSP.verde(p)) : verdes, 2.5, 8);
    texCalcadoSP?.dispose(); texCalcadoSP = new THREE.DataTexture(c.dados, c.W, c.H, THREE.RedFormat); texCalcadoSP.magFilter = texCalcadoSP.minFilter = THREE.LinearFilter; texCalcadoSP.unpackAlignment = 1; texCalcadoSP.needsUpdate = true; mundo.calcar(texCalcadoSP, c.info, null, meiaSP ? { grama: [1.62, 1.06, 0.95], piso: [1.3, 1.12, 0.92], uniforms: meiaSP.pisoFino(c, verdes.filter((p) => meiaSP.verde(p)), osm.areas.filter((a) => a.tipo === 'agua').map((a) => a.pts)) } : null);
  }
  const chaveDia = nivel + (prova?.meiaSP ? 10 : 0); if (nivelFachadasDia !== chaveDia) { matFachadasDia?.userData.descartar(); matFachadasDia = materialDasFachadas(nivel, 0, !!prova?.meiaSP); nivelFachadasDia = chaveDia; }
  const r = montarFachadas(altos, { bairro: 'avenida', dia: true, cores: prova?.meiaSP ? 'sp' : null, chao: (x, z) => urbano?.alturaPisoMalha(x, z) ?? mundo.altura(x, z), pertoDe: (x, z) => { const p = pista.pertoDe(x, z), e = pista.em(p.s); return { dist: p.dist, x: e.x, z: e.z }; } });
  for (const geo of r.geometrias) { const m = new THREE.Mesh(geo, matFachadasDia); m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; m.userData.quadra = !!prova?.meiaSP; g.add(m); }
  quadrasSP = prova?.meiaSP ? g.children.filter((m) => m.userData.quadra) : []; quadrasSP.forEach((m) => m.geometry.computeBoundingSphere());
  g.userData.conta = r.conta; return g;
}
// Meia de São Paulo: Centro antigo (Sé, República, Campos Elíseos), avenidas com torres e os bairros de casas
const bairroDaMeiaSP = (s) => (s > 6750 && s < 9900 || s > 14900 && s < 16700 ? 'centroDia' : s > 9900 && s < 14900 ? 'avenida' : 'bairro');
const ALTO_DE_DIA = 12; // m: daqui para cima (4 andares) é prédio alto
function prediosDaCidadeNova(predios) {
  const lista = [];
  for (const b of predios) {
    if (/demolished|^no$|^roof$|^grandstand$/.test(b.t || '') || b.pts.length < 4 || cidadeNova.cobrePredio(b.pts)) continue;
    const n = b.pts.length, cx = b.pts.reduce((t, q) => t + q[0], 0) / n, cz = b.pts.reduce((t, q) => t + q[1], 0) / n, perto = pista.pertoDe(cx, cz);
    if (perto.dist < 12) continue; const d = b.pts.map(([x, z]) => pista.pertoDe(x, z).dist); if (d.some((v) => v < 9) || b.pts.some((q, i) => { const r = b.pts[(i + 1) % n], k = Math.ceil(Math.hypot(r[0] - q[0], r[1] - q[1]) / 6); for (let j = 0; j < k; j++) if (cidadeNova.naPonta(q[0] + (r[0] - q[0]) * j / k, q[1] + (r[1] - q[1]) * j / k, 9)) return true; return false; })) continue; // nada em cima da rua, nem depois da chegada (a mesma regra da malha antiga)
    lista.push({ pts: b.pts, h: alturaPredio(b), t: b.t, s: perto.s, d, dist: Math.min(perto.dist, ...d) });
  }
  return congelar(cidadeNova.erguer(lista, osm.areas.filter((a) => ['parque', 'mata', 'grama', 'agua', 'esporte'].includes(a.tipo)).map((a) => a.pts), !!prova?.noite));
}

// árvores espalhadas nas áreas verdes: instanciadas em blocos de 120 m que somem de longe
function plantarArvores() {
  const DENS = { mata: 1 / 90, parque: 1 / 200, grama: 1 / 700 };
  const pontos = [];
  let semente = 1;
  const rnd = () => { semente = (semente * 16807) % 2147483647; return semente / 2147483647; };
  // parque que avança sobre o rio (o mapa às vezes desenha o parque por cima da água): nada de árvore na água
  const aguas = osm.areas.filter((a) => a.tipo === 'agua');
  const naAgua = (x, z) => aguas.some(({ caixa: [x0, z0, x1, z1], pts }) => x >= x0 && x <= x1 && z >= z0 && z <= z1 && pontoNoPoligono(x, z, pts));
  for (const a of osm.areas) {
    const dens = DENS[a.tipo];
    if (!dens) continue;
    const [x0, z0, x1, z1] = a.caixa;
    const n = Math.min(1500, Math.round(a.area * dens));
    for (let i = 0, plantadas = 0; i < n * 3 && plantadas < n && pontos.length < 4000; i++) {
      const x = x0 + rnd() * (x1 - x0), z = z0 + rnd() * (z1 - z0);
      if (!pontoNoPoligono(x, z, a.pts)) continue;
      const perto = pista.pertoDe(x, z, 200);
      if (perto.dist < 13 || perto.dist > 170) continue;
      if (areasSemArvore.some(([ax, az, r]) => (x - ax) ** 2 + (z - az) ** 2 < r * r)) continue;
      if (prova?.americana && AM.ocupado(pista, americana.faixas, x, z, 3)) continue; // fábrica, lago e trilho
      if (prova?.campinas && CP.ocupado(pista, campinas.faixas, x, z, 3)) continue; // surpresas de Campinas
      if (prova?.runforgirls && RG.ocupado(pista, rfg.faixas, x, z, 3)) continue; // surpresas da Run for Girls
      if (perto.dist < 45 && vistasLivres.length) { const q = pista.em(perto.s), [rx, rz] = direita(q.ang); if (naVistaLivre(perto.s, Math.sign((x - q.x) * rx + (z - q.z) * rz))) continue; }
      const aqui = areaEm(osm, x, z);
      if ((aqui && (aqui.tipo === 'agua' || aqui.tipo === 'esporte')) || naAgua(x, z)) continue;
      pontos.push([x, perto.y, z]);
      plantadas++;
    }
  }
  for (const [x, z] of osm.arvores) {
    const perto = pista.pertoDe(x, z);
    if (perto.dist > 12 && !naAgua(x, z) && !areasSemArvore.some(([ax, az, r]) => (x - ax) ** 2 + (z - az) ** 2 < r * r)
      && !(prova?.americana && AM.ocupado(pista, americana.faixas, x, z, 3))
      && !(prova?.campinas && CP.ocupado(pista, campinas.faixas, x, z, 3))
      && !(prova?.runforgirls && RG.ocupado(pista, rfg.faixas, x, z, 3))) pontos.push([x, perto.y, z]);
  }
  // fazenda: matas de eucalipto e mangueiras no pasto; no resto, as árvores de sempre
  const variantes = [0, 1, 2].map((k) => {
    const g = achatar(prova?.terra ? (k === 0 ? mangueira(true) : eucalipto()) : arvore(1)).children[0].geometry;
    return g;
  });
  const blocos = new Map();
  pontos.forEach((p, i) => {
    const k = `${Math.floor(p[0] / 120)},${Math.floor(p[2] / 120)},${i % 3}`;
    if (!blocos.has(k)) blocos.set(k, []);
    blocos.get(k).push(p);
  });
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(), v = new THREE.Vector3();
  for (const [k, lista] of blocos) {
    const variante = Number(k.split(',')[2]);
    const im = new THREE.InstancedMesh(variantes[variante], matArvore, lista.length);
    let cx = 0, cz = 0;
    lista.forEach(([x, y, z], i) => {
      const esc = 0.8 + rnd() * 0.6;
      m4.compose(v.set(x, y, z), q.setFromEuler(e.set(0, rnd() * 6.28, 0)), sc.set(esc, esc * (0.9 + rnd() * 0.3), esc));
      im.setMatrixAt(i, m4);
      cx += x; cz += z;
    });
    im.castShadow = true;
    im.computeBoundingSphere();
    im.userData.centro = [cx / lista.length, cz / lista.length];
    grupoOSM.add(im);
    chunksArvores.push(im);
  }
  return pontos.length;
}

function colocarPedalinhos() {
  if (prova?.piracicaba) return; // os do lago do Parque da Rua do Porto estão em src/piracicaba.js
  const lagos = osm.areas.filter((a) => a.tipo === 'agua' && a.area > 2500);
  for (const lago of lagos) {
    const [x0, z0, x1, z1] = lago.caixa;
    const n = Math.min(4, Math.max(1, Math.round(lago.area / 6000)));
    for (let i = 0, tent = 0; i < n && tent < 60; tent++) {
      const x = x0 + Math.random() * (x1 - x0), z = z0 + Math.random() * (z1 - z0);
      if (!pontoNoPoligono(x, z, lago.pts) || pista.pertoDe(x, z).dist < 15) continue;
      const b = prop('pedalinho');
      if (!b) return;
      b.position.set(x, alturaChao(x, z) - 0.05, z);
      b.rotation.y = Math.random() * 6.28;
      b.userData.base = b.position.y; b.userData.fase = Math.random() * 6;
      grupoOSM.add(b); pedalinhos.push(b);
      i++;
    }
  }
}

function construirOSM() {
  limparAmericana(); // texturas e estado das surpresas de Americana (a geometria sai com o grupo)
  limparCampinas(); // idem, Campinas
  limparRfg(); // idem, Run for Girls
  interlagos?.descartar(); interlagos = null;
  horizonte?.descartar(); horizonte = null;
  if (matFachadasDia && !prova?.meiaSP && !prova?.ribeirao) { matFachadasDia.userData.descartar(); matFachadasDia = null; nivelFachadasDia = -1; texCalcadoSP?.dispose(); texCalcadoSP = null; } // saiu da prova: devolve a memória
  descartarGrupo(grupoOSM);
  scene.remove(grupoOSM);
  grupoOSM = new THREE.Group();
  chunksArvores = []; pedalinhos = [];
  scene.add(grupoOSM);
  if (prova?.interlagos && Number.isFinite(pista.total)) { // arquibancadas, prédio dos boxes com a pit lane e a passarela
    const plano = IE.planoDeInterlagos(pista);
    // todas as arquibancadas: as três cobertas da reta, o Setor A (concreto) e as provisórias de metal (S do Senna, Reta Oposta, Junção)
    plano.ocupadas = plano.arquibancadas.map((a) => ({ s0: a.s0 - 4, s1: a.s1 + 4, lado: a.lado, dMin: 0, dMax: a.d1 + 8 }));
    plano.ocupadas.push({ s0: IE.TRECHOS.boxes[0] - 30, s1: IE.TRECHOS.boxes[1] + 4, lado: -1, dMin: 0, dMax: 50 }); // boxes, pit lane e torre
    const T = IE.TRECHOS; // muro e alambrado das retas: nada do cenário genérico nasce em cima deles
    plano.ocupadas.push({ s0: T.retaInicio, s1: T.retaFim, lado: 1, dMin: 7, dMax: 11 }, { s0: T.retaInicio, s1: T.boxes[0], lado: -1, dMin: 7, dMax: 11 },
      { s0: T.retaOposta[0], s1: T.retaOposta[1], lado: 1, dMin: 10, dMax: 14 }, { s0: T.retaOposta[0], s1: T.retaOposta[1], lado: -1, dMin: 10, dMax: 14 });
    interlagos = montarInterlagos(pista, plano, { altura: (s) => emEst(s).y, soArquibancadas: true, retas: true, grid: true }); interlagos.plano = plano;
    bandeiras.montar(plano.postos.map((p) => ({ ...p, d: Math.sign(p.d) * Math.min(Math.abs(p.d), 12.5) })), 0, emEst, direita, (x, z) => (mundo ? mundo.altura(x, z) : null)); // (o posto do mapa a 37 m da pista ficava dentro do morro)
    karts.montar();
    grupoOSM.add(interlagos.grupo);
    // horizonte de São Paulo ao longe (só com o Mundo Real: sem ele a câmera não enxerga tão longe)
    if (mundo) { horizonte = criarHorizonte(); grupoOSM.add(horizonte.malha); }
    // caixas d'água em taça do mapa, em volta do autódromo (src/interlagosArvores.js)
    for (const [la, lo] of IA.CAIXAS_DAGUA) {
      const { x, z } = pista.paraLocal(la, lo), c = IA.caixaDagua(THREE);
      c.position.set(x, (mundo ? mundo.altura(x, z) : emEst(pista.pertoDe(x, z).s).y) - 0.3, z); grupoOSM.add(c);
    }
  }
  aguasCenario = []; trechosAgua = [];
  // telões ao vivo, helicóptero de TV e fiscais: só em Interlagos (antes do "sem mapa": sem o arquivo do mapa eles faltavam, ou sobravam da prova anterior)
  if (prova?.interlagos) { teloes.montar(); helicoptero.montar(); } else { teloes.limpar(); helicoptero.limpar(); bandeiras.limpar(); karts.limpar(); }
  if (prova?.ribeirao && Number.isFinite(pista.total)) aviaozinho.montar(); else aviaozinho.limpar();
  if (!osm) return;
  const porTipo = {};
  if (!mundo) for (const a of osm.areas) (porTipo[a.tipo] ||= []).push(a.pts); // relevo real: chão, água e mata vêm dos dados
  for (const [tipo, listas] of Object.entries(porTipo)) {
    const m = malhaDePoligono(listas, matsArea[tipo], tipo === 'agua' ? -0.05 : -0.08, ORDEM_AREA[tipo]);
    if (m) grupoOSM.add(m);
  }
  // margem de terra clara em volta dos lagos
  const margens = mundo ? [] : osm.areas.filter((a) => a.tipo === 'agua').map((a) => [...a.pts, a.pts[0]]);
  const margem = malhaDeLinhas(margens, 1.8, matMargem, -0.055, -2.25);
  if (margem) grupoOSM.add(margem);
  const rios = mundo ? null : malhaDeLinhas(osm.rios, 5, matRio, -0.06, -2.1);
  if (rios) grupoOSM.add(rios);
  const trilhas = mundo ? null : malhaDeLinhas(osm.caminhos, 2.2, matCaminho, -0.03, -0.9);
  if (trilhas) grupoOSM.add(trilhas);
  // igrejas, escolas e comércios do mapa ganham fachada própria no lugar do prédio genérico
  const fechado = prova?.parque || prova?.autodromo || prova?.terra; // no parque, no autódromo e na fazenda não há prédio nem fachada
  const locais = fechado ? [] : colocarLocais();
  // Corrida de Americana: o prédio do mapa que cai em cima da fábrica, do lago ou do trilho não é desenhado
  const predios = fechado ? null : prediosDaProva(osm.predios.filter((b) => !locais.some((l) => pontoNoPoligono(l.x, l.z, b.pts))
    && !(urbano && urbano.cobrePredio(b.pts.reduce((t, q) => t + q[0], 0) / b.pts.length, b.pts.reduce((t, q) => t + q[1], 0) / b.pts.length)) // já desenhado pela camada urbana
    && !predioNoPosto(lugaresPosto, b.pts)
    && !(prova?.piracicaba && b.pts.some(([x, z]) => pira.ocupaPonto(x, z, 8))) // galpões do Engenho: src/engenho.js
    && !(prova?.americana && americana.faixas.some((f) => AM.predioNaFaixa(pista, f, b.pts)))
    && !(prova?.campinas && campinas.faixas.some((f) => CP.predioNaFaixa(pista, f, b.pts)))
    && !(prova?.runforgirls && rfg.faixas.some((f) => RG.predioNaFaixa(pista, f, b.pts)))));
  montarPostos();
  colocarMarcos();
  marcosDaFazenda(); // ponte no córrego e asfalto da rodovia (só na prova na terra)
  montarAmericana(); // fábrica de tecidos, lago com patos e garças e o trilho da maria-fumaça (só em Americana)
  montarCampinas(); // caravela, bondinho, planetário, concha e as outras surpresas (só em Campinas)
  montarRfg(); // pescadora, torcida mirim, vôlei, capivaras, skate, peixe no tambor... (só na Run for Girls)
  // a torre do mirante fica na beira do caminho: nenhuma árvore nasce em cima dela
  const mir = prova?.parque && PROVAS.find((p) => p.slug === PROVA_SLUG)?.mirante;
  if (mir) { const { x, z } = posMirante(mir); areasSemArvore.push([x, z, 14]); }
  if (prova?.parque) pistasForaDoPercurso(); // antes das árvores: nenhuma nasce em cima da pista
  if (predios) grupoOSM.add(predios);
  barcoViking = prova?.vikings ? montarBarcoViking() : null; // antes das árvores: abre a vista do barco
  if (!mundo) plantarArvores(); // relevo real: a mata vem dos dados
  cidadeNova?.plantar(achatar(arvore(1)).children[0].geometry, matArvore);
  if (meiaSP && !meiaSP.arvores) { plantandoSP = true; try { meiaSP.montar((x, z, f) => !semArvoreNaCidade(x, z, f)); } catch (e) { console.warn('marcos e árvores da Meia de SP:', e); } plantandoSP = false; }
  if (meiaSP) { sombraSP?.descartar(); sombraSP = criarSombraLonga({ predios: casasSP, arvores: meiaSP.copas, sol: LUZ.dirSP, nivel }); matFaixaSP.map ||= tintaGasta(); visual.add(meiaSP.faixas((x, z) => urbano?.alturaPisoMalha(x, z) ?? null, matFaixaSP)); }
  colocarPedalinhos();
  // com o mapa real, a faixa de grama da beira fica estreita para os parques e lagos aparecerem
  for (const gr of visual.userData.grama || []) visual.remove(gr);
  const amostras = visual.userData.amostras;
  if (amostras && !mundo) for (const [a, b, , opts] of faixasComuns(true).filter((f) => f[2] === 'grama')) {
    const gr = fita(amostras, a, b, matGrama, opts);
    gr.renderOrder = -1;
    visual.add(gr);
  }
  construirAvenidas();
  aguasCenario = osm.areas.filter((a) => a.tipo === 'agua'); trechosAgua = [];
  if (prova?.parque) marcosDoParque();
  for (const it of cenario) posicionarCenario(it, it.s);
  mundo?.refazer(); // áreas sem árvore novas (ponte, marcos): o chão e a mata são remontados
}

// pista principal do parque que sai do percurso (no Mirim, a volta da represa segue reto no km 4 enquanto a prova
// contorna o laguinho): o pedaço fora do percurso é desenhado igual ao caminho da prova, com a mesma largura, a mesma
// pintura e o meio-fio verde, e começa de dentro da rua da prova para emendar. Só cenário: o corredor não entra nele.
// Fica por cima da grama e do meio-fio da prova e por baixo do asfalto da prova (polygonOffset entre os dois).
// caminhos do parque que não são da prova: asfalto liso, sem as faixas (a pintura deles batia na do percurso na boca)
const texTrilhaLisa = textura(512, 512, (g, w, h) => {
  g.fillStyle = '#55595f'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 6; i++) manchaAsfalto(g, w, h);
  for (let i = 0; i < 5000; i++) { const c = 60 + Math.random() * 50; g.fillStyle = `rgba(${c},${c},${c + 6},0.35)`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
});
const matPistaParque = new THREE.MeshStandardMaterial({ map: texTrilhaLisa, roughness: 0.95, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -3.5 });
// canto arredondado na boca do caminho (por cima do meio-fio e da beira da prova) e o meio-fio curvo dele
const matCantoParque = new THREE.MeshStandardMaterial({ map: texTrilhaLisa, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4.1 });
const matFioCantoParque = matMeioFio.clone(); matFioCantoParque.polygonOffsetUnits = -4.3;
const matMeioFioParque = matMeioFio.clone(); matMeioFioParque.polygonOffsetUnits = -3.6;
// canto da boca de um caminho que encosta na prova. Anda pela beira do caminho (lado sg, a `e` m do meio) a partir da
// ponta que está na prova (sentido 1 = do começo, -1 = do fim) até a beira sair da prova: ali é a quina C entre a beira
// da prova e a do caminho. O canto é um arco tangente às duas beiras (raio até 4 m; em bifurcação fechada, menor, para
// a curva não passar de ~12 m).
// cones fechando o caminho que sai da prova (3 m depois da beira) e um staff atrás deles apontando para onde a prova segue
let bocasParque = [];
function bocaFechada(trecho, sentido) {
  const n = trecho.length;
  for (let k = 0; k < Math.min(n, 200); k++) {
    const i = sentido > 0 ? k : n - 1 - k, [x, z] = trecho[i], q = pista.pertoDe(x, z, 60);
    if ((q?.dist ?? 99) < R.MEIA_RUA + 3) continue;
    const [px, pz] = trecho[Math.max(0, i - 2)], [nx, nz] = trecho[Math.min(n - 1, i + 2)], L = Math.hypot(nx - px, nz - pz) || 1;
    const ux = ((nx - px) / L) * sentido, uz = ((nz - pz) / L) * sentido, rx = -uz, rz = ux; // u: saindo da prova
    const cones = [];
    for (let j = -3.4; j <= 3.45; j += 1.36) { const cx = x + rx * j, cz = z + rz * j; if ((pista.pertoDe(cx, cz, 30)?.dist ?? 99) > R.MEIA_RUA + 0.6) cones.push([cx, q.y, cz]); }
    if (cones.length < 3) return null;
    return { x, z, y: q.y, ux, uz, cones, staff: { x: x + ux * 1.6 + rx * 1.2, y: q.y, z: z + uz * 1.6 + rz * 1.2, ang: anguloDe(-ux, -uz), lado: 1 }, sCalc: -1e9 };
  }
  return null;
}
// bocas por perto do corredor; o braço do staff aponta para o lado em que a prova segue nesta passagem
function bocasPerto() {
  const e = estado, out = [];
  for (const b of bocasParque) {
    if (Math.hypot(b.x - e.x, b.z - e.z) > 110) continue;
    if (Math.abs(e.s - b.sCalc) > 20) {
      let melhor = 1e9, sm = e.s;
      for (let s = e.s - 30; s <= e.s + 160; s += 4) { const q = emEst(s), d = Math.hypot(q.x - b.x, q.z - b.z); if (d < melhor) { melhor = d; sm = s; } }
      const [tx, tz] = frente(emEst(sm).ang), [rx, rz] = direita(b.staff.ang);
      b.staff.lado = rx * tx + rz * tz > 0 ? 1 : -1; b.sCalc = e.s;
    }
    out.push(b); if (out.length >= 3) break;
  }
  return out;
}
function cantoDaBoca(trecho, sentido, sg, e) {
  const n = trecho.length, idx = (k) => (sentido > 0 ? k : n - 1 - k);
  const beira = (k) => {
    const i = idx(k), [x, z] = trecho[i], [px, pz] = trecho[Math.max(0, i - 2)], [nx, nz] = trecho[Math.min(n - 1, i + 2)];
    const dx = nx - px, dz = nz - pz, L = Math.hypot(dx, dz) || 1, rx = -dz / L, rz = dx / L;
    return { x: x + rx * sg * e, z: z + rz * sg * e, nx: rx * sg, nz: rz * sg, ux: (dx / L) * sentido, uz: (dz / L) * sentido };
  };
  let ant = null;
  for (let k = 0; k < Math.min(n, 160); k++) {
    const b = beira(k), p = pista.pertoDe(b.x, b.z, 60), d = p?.dist ?? 99;
    if (d > e) {
      if (!ant || k > 140) return null;
      const f = (e - ant.d) / (d - ant.d || 1), cx = ant.x + (b.x - ant.x) * f, cz = ant.z + (b.z - ant.z) * f;
      const q = pista.pertoDe(cx, cz, 60), [tx, tz] = frente(emEst(q.s).ang);
      let u1x = tx, u1z = tz; if (u1x * b.nx + u1z * b.nz < 0) { u1x = -tx; u1z = -tz; } // a beira da prova, para o lado da grama
      const phi = Math.acos(Math.max(-1, Math.min(1, u1x * b.ux + u1z * b.uz)));
      if (phi < 0.2 || phi > 2.75) return null; // quase paralelo ou quase reto: sem canto
      const tg = Math.tan(phi / 2), r = Math.min(4, 12 * tg), t = r / tg;
      return { cx, cz, y: q.y + 0.07, u1x, u1z, u2x: b.ux, u2z: b.uz, r, t };
    }
    ant = { x: b.x, z: b.z, d };
  }
  return null;
}
function desenharCantos(cantos, largFio) {
  if (!cantos.length) return;
  const pos = [], uv = [], idx = [], pf = [], idf = [];
  for (const c of cantos) {
    const t1x = c.cx + c.u1x * c.t, t1z = c.cz + c.u1z * c.t, t2x = c.cx + c.u2x * c.t, t2z = c.cz + c.u2z * c.t;
    // centro do arco: na bissetriz, a r de cada beira
    let bx = c.u1x + c.u2x, bz = c.u1z + c.u2z; const bl = Math.hypot(bx, bz) || 1; bx /= bl; bz /= bl;
    const h = Math.hypot(t1x - c.cx, t1z - c.cz), dO = Math.sqrt(h * h + c.r * c.r), ox = c.cx + bx * dO, oz = c.cz + bz * dO;
    const a1 = Math.atan2(t1z - oz, t1x - ox); let a2 = Math.atan2(t2z - oz, t2x - ox), da = a2 - a1;
    while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
    const N = Math.max(4, Math.ceil(Math.abs(da) * c.r / 0.5)), base = pos.length / 3;
    pos.push(c.cx, c.y, c.cz); uv.push(c.cx / 8, c.cz / 8);
    const bf = pf.length / 3;
    for (let k = 0; k <= N; k++) {
      const a = a1 + (da * k) / N, cs = Math.cos(a), sn = Math.sin(a);
      const x = ox + cs * c.r, z = oz + sn * c.r;
      pos.push(x, c.y, z); uv.push(x / 8, z / 8);
      if (k > 0) idx.push(base, base + k, base + k + 1);
      pf.push(x, c.y, z, ox + cs * (c.r - largFio), c.y, oz + sn * (c.r - largFio)); // meio-fio para o lado da grama
      if (k > 0) { const a = bf + (k - 1) * 2; idf.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
  }
  const malha = (p, u, ix, mat) => {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    if (u) g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2));
    // todo triângulo virado para cima (o arco pode girar para um lado ou para o outro)
    for (let t = 0; t < ix.length; t += 3) {
      const [a, b, c] = [ix[t] * 3, ix[t + 1] * 3, ix[t + 2] * 3];
      if ((p[b + 2] - p[a + 2]) * (p[c] - p[a]) - (p[b] - p[a]) * (p[c + 2] - p[a + 2]) < 0) { const k = ix[t + 1]; ix[t + 1] = ix[t + 2]; ix[t + 2] = k; }
    }
    g.setIndex(ix); g.computeVertexNormals();
    const nm = g.attributes.normal; for (let v = 0; v < nm.count; v++) nm.setXYZ(v, 0, 1, 0); // chão plano: normal para cima
    const m = new THREE.Mesh(g, mat); m.receiveShadow = true; grupoOSM.add(m);
  };
  malha(pos, uv, idx, matCantoParque); malha(pf, null, idf, matFioCantoParque);
}
function pistasForaDoPercurso() {
  const M = R.MEIA_RUA, [b0, b1] = BORDA_AZUL, PASSO = 0.25;
  // 7 cm acima do chão (por cima da beira de grama, que é 6 cm mais alta que a rua); o pedaço que cai em cima da rua da
  // prova não é desenhado (a boca cobre a borda da prova e esconde o meio-fio verde dela ali; o resto fica no asfalto cinza)
  const dentro = [], altura = (x, z) => { const p = pista.pertoDe(x, z, 60); dentro.push(!!p && p.dist < b0 - 0.3); return (p?.y ?? 0) + 0.07; };
  const COLS = Array.from({ length: 33 }, (_, k) => ((k - 16) / 16) * M); // a cada 25 cm: a boca recortada fica sem degraus
  const pos = { rua: [], fio: [] }, uv = [], idx = { rua: [], fio: [] };
  const distProva = (x, z) => pista.pertoDe(x, z, 60)?.dist ?? 99;
  const cantos = []; bocasParque = [];
  for (const linha of osm.pistas || []) {
    // pontos a cada 25 cm ao longo da linha do mapa
    const pts = [];
    for (let i = 0; i < linha.length - 1; i++) {
      const [ax, az] = linha[i], [bx, bz] = linha[i + 1], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / PASSO));
      for (let k = 0; k < n; k++) pts.push([ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n]);
    }
    pts.push(linha[linha.length - 1]);
    // trechos que se afastam de verdade da prova (mais de 12 m do eixo; a linha do mapa que corre ao lado da prova, a
    // poucos metros por causa do GPS, não vira uma segunda rua). Nas pontas, o trecho continua até entrar na rua da prova.
    const dist = pts.map(([x, z]) => distProva(x, z)), ehFora = dist.map((d) => d > 12);
    for (let i = 0; i < pts.length; i++) {
      if (!ehFora[i]) continue;
      let j = i; while (j + 1 < pts.length && ehFora[j + 1]) j++;
      let ini = i, fim = j;
      while (ini > 0 && dist[ini] > M * 0.5 && i - ini < 30 / PASSO) ini--;
      while (fim < pts.length - 1 && dist[fim] > M * 0.5 && fim - j < 30 / PASSO) fim++;
      const curto = (j - i) * PASSO < 4;
      i = j;
      if (curto) continue; // ponta solta de poucos metros: deixa como está
      // o caminho do mapa que termina a poucos metros da prova sem encostar nela (imprecisão do mapa) ganha uma ligação
      // em curva até o meio da prova: sem isso a ponta ficava reta e solta do lado da pista
      const trecho = pts.slice(ini, fim + 1), dT = dist.slice(ini, fim + 1);
      const ligacao = (P0, P4) => {
        const q = pista.pertoDe(P0[0], P0[1], 60);
        if (!q || q.dist <= M * 0.5 || q.dist > 16) return [];
        const Q = emEst(q.s), ux0 = P0[0] - P4[0], uz0 = P0[1] - P4[1], L = Math.hypot(ux0, uz0) || 1, ux = ux0 / L, uz = uz0 / L;
        const ir = Math.max(0, (Q.x - P0[0]) * ux + (Q.z - P0[1]) * uz) * 0.6, c1x = P0[0] + ux * ir, c1z = P0[1] + uz * ir;
        const n = Math.max(2, Math.ceil(q.dist / PASSO)), out = [];
        for (let k = 1; k <= n; k++) { const t = k / n, a = (1 - t) * (1 - t), b = 2 * t * (1 - t), c = t * t; out.push([a * P0[0] + b * c1x + c * Q.x, a * P0[1] + b * c1z + c * Q.z]); }
        return out;
      };
      if (trecho.length > 5) {
        const antes = ligacao(trecho[0], trecho[4]).reverse(), depois = ligacao(trecho[trecho.length - 1], trecho[trecho.length - 5]);
        trecho.unshift(...antes); dT.unshift(...antes.map(([x, z]) => distProva(x, z)));
        trecho.push(...depois); dT.push(...depois.map(([x, z]) => distProva(x, z)));
      }
      const faixa = (cols, tipo, comUv) => {
        const base = pos[tipo].length / 3, nc = cols.length;
        dentro.length = 0;
        let v = 0;
        for (let k = 0; k < trecho.length; k++) {
          const [x, z] = trecho[k], [px, pz] = trecho[Math.max(0, k - 2)], [nx, nz] = trecho[Math.min(trecho.length - 1, k + 2)];
          const dx = nx - px, dz = nz - pz, L = Math.hypot(dx, dz) || 1, rx = -dz / L, rz = dx / L;
          if (k > 0) v += Math.hypot(x - trecho[k - 1][0], z - trecho[k - 1][1]);
          for (const d of cols) {
            const vx = x + rx * d, vz = z + rz * d;
            pos[tipo].push(vx, altura(vx, vz), vz);
            if (comUv) uv.push((d + M) / (2 * M), v / 8);
          }
          if (k > 0) for (let c = 0; c < nc - 1; c++) {
            const a = base + (k - 1) * nc + c, b = a + nc, la = (k - 1) * nc + c, lb = la + nc; // virado para cima
            if (dentro[la] && dentro[la + 1] && dentro[lb] && dentro[lb + 1]) continue; // em cima da rua da prova
            idx[tipo].push(a, a + 1, b, a + 1, b + 1, b);
          }
        }
      };
      faixa(COLS, 'rua', true);
      faixa([b0, b1], 'fio', false); faixa([-b1, -b0], 'fio', false);
      // boca do caminho na prova: um canto arredondado em cada lado (no lugar da ponta de grama e do meio-fio reto)
      for (const [ponta, sentido] of [[0, 1], [dT.length - 1, -1]]) {
        if (dT[ponta] > M * 0.5) continue;
        for (const sg of [-1, 1]) { const c = cantoDaBoca(trecho, sentido, sg, b0); if (c) cantos.push(c); }
        const b = bocaFechada(trecho, sentido); if (b) bocasParque.push(b);
      }
      for (let k = 0; k < trecho.length; k += 12) if (dT[k] > M + 2) areasSemArvore.push([trecho[k][0], trecho[k][1], M + 1]);
    }
  }
  desenharCantos(cantos, b1 - b0);
  for (const [tipo, mat] of [['rua', matPistaParque], ['fio', matMeioFioParque]]) {
    if (!idx[tipo].length) continue;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos[tipo], 3));
    if (tipo === 'rua') {
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      geo.setAttribute('color', new THREE.Float32BufferAttribute(new Array(pos.rua.length).fill(1), 3));
    }
    geo.setIndex(idx[tipo]);
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, mat); m.receiveShadow = true;
    grupoOSM.add(m);
  }
}

// torre do mirante: no mapa fica a ~55 m do caminho; o jogo a puxa para a beira, a 12 m do meio do caminho (a base,
// com 3,8 m de raio, fica fora do limite da pista de 7,6 m: nada de torre no meio do caminho), do mesmo lado e fora da água
function posMirante(ll) {
  let { x, z } = pista.paraLocal(...ll);
  const BEIRA = 12, perto = pista.pertoDe(x, z, 400), q = pista.em(perto.s);
  const dx = x - q.x, dz = z - q.z, n = Math.hypot(dx, dz) || 1, ux = dx / n, uz = dz / n;
  const naAgua = (px, pz) => osm?.areas.some((a) => a.tipo === 'agua' && px >= a.caixa[0] && px <= a.caixa[2] && pz >= a.caixa[1] && pz <= a.caixa[3] && pontoNoPoligono(px, pz, a.pts));
  const livre = (px, pz) => (pista.pertoDe(px, pz, 60)?.dist ?? 99) >= BEIRA - 0.3 && !naAgua(px, pz);
  if (n > BEIRA) for (let d = BEIRA; d < n; d += 1) { const px = q.x + ux * d, pz = q.z + uz * d; if (livre(px, pz)) { x = px; z = pz; break; } }
  return { x, z };
}

// prova no parque: a barragem de captação (o caminho passa por cima dela) e a torre do mirante, nas posições do mapa
// do parque. Só enfeite, sem colisão; o muro fica fora do limite da pista (7,6 m)
// ─── VIKINGS RUN: BARCO VIKING NO LAGO DO AUTÓDROMO ─────────────────────────
// drakkar com escudos, vela listrada e uma torcida viking a bordo; quando o corredor passa, eles puxam o grito
// "HUH!" (palmas e batidas cada vez mais rápidas, som sintetizado em src/som.js). Só enfeite: nada muda na pista
let barcoViking = null, matLagoViking = null;
function montarBarcoViking() {
  const lago = osm?.areas.filter((a) => a.tipo === 'agua').map((a) => {
    let cx = 0, cz = 0; for (const [x, z] of a.pts) { cx += x; cz += z; }
    cx /= a.pts.length; cz /= a.pts.length;
    return { a, cx, cz, dist: pista.pertoDe(cx, cz, 400)?.dist ?? 1e9 };
  }).sort((p, q) => p.dist - q.dist)[0];
  if (!lago || lago.dist > 150) return null;
  // dentro do lago (com 8 m de água em volta), no ponto que fica de frente para quem corre (a tela em pé mostra pouco
  // dos lados) pelo maior trecho do percurso, entre 25 e 110 m de distância
  const dentro = (x, z) => pontoNoPoligono(x, z, lago.a.pts);
  const [x0, z0, x1, z1] = lago.a.caixa;
  const visto = [];
  for (let sv = 0; sv < pista.total; sv += 5) { const p = pista.em(sv); visto.push([p.x, p.z, ...frente(p.ang)]); }
  let x = lago.cx, z = lago.cz, melhor = -1;
  for (let px = x0; px <= x1; px += 3) for (let pz = z0; pz <= z1; pz += 3) {
    if (![[0, 0], [8, 0], [-8, 0], [0, 8], [0, -8], [6, 6], [-6, 6], [6, -6], [-6, -6]].every(([a, b]) => dentro(px + a, pz + b))) continue;
    let nota = 0;
    for (const [vx, vz, fx, fz] of visto) {
      const dx = px - vx, dz = pz - vz, dd = Math.hypot(dx, dz);
      if (dd > 25 && dd < 110 && (dx * fx + dz * fz) / dd > 0.97) nota++;
    }
    if (nota > melhor) { melhor = nota; x = px; z = pz; }
  }
  const q = pista.em(pista.pertoDe(x, z, 400).s);
  const ux = (q.x - x) / (Math.hypot(q.x - x, q.z - z) || 1), uz = (q.z - z) / (Math.hypot(q.x - x, q.z - z) || 1);
  // relevo real: cava o lago (a água 1,4 m abaixo da pista de onde se vê o barco) e põe a água; no mapa plano ele já é desenhado com as outras áreas
  let agua = 0;
  if (mundo) {
    agua = q.y - 1.4; mundo.nivelar(lagoNoRelevo({ pts: lago.a.pts, pista, nivel: agua }).plano);
    const forma = new THREE.ShapeGeometry(new THREE.Shape(lago.a.pts.map(([px, pz]) => new THREE.Vector2(px, -pz)))).rotateX(-Math.PI / 2), uv = forma.attributes.uv, P = forma.attributes.position;
    for (let i = 0; i < P.count; i++) uv.setXY(i, P.getX(i) / 9, P.getZ(i) / 9);
    if (!matLagoViking) { matLagoViking = Object.assign(matsArea.agua.clone(), { depthWrite: true, roughness: 1, metalness: 0, envMapIntensity: 0.4, normalScale: new THREE.Vector2(0.5, 0.5) }); matLagoViking.color.set(0x2f7d9c); } // (fosca: com o brilho da água do mapa plano, vista de longe contra o sol parecia gelo)
    for (let ax = x0; ax <= x1; ax += 7) for (let az = z0; az <= z1; az += 7) if (dentro(ax, az)) areasSemArvore.push([ax, az, 7]); // nenhuma árvore dentro da água
    const espelho = new THREE.Mesh(forma, matLagoViking); espelho.position.y = agua; espelho.name = 'lago-viking'; espelho.receiveShadow = true; grupoOSM.add(espelho);
  }
  const g = new THREE.Group();
  const madeira = mat(0x7a4a26), escura = mat(0x4e2e17), pele = [mat(0xf1c9a5), mat(0xd9a67e), mat(0xb7825a)];
  const casco = malha(G.esfera, madeira, 0, 0.35, 0); casco.scale.set(4.6, 1.0, 1.3); g.add(casco);
  const borda = malha(G.caixa, escura, 0, 0.95, 0); borda.scale.set(8.4, 0.12, 2.5); g.add(borda);
  // proa com cabeça de dragão e popa enrolada
  const pescoco = malha(G.capsula, madeira, 4.6, 1.9, 0); pescoco.scale.set(0.28, 1.1, 0.28); pescoco.rotation.z = -0.35; g.add(pescoco);
  const cabeca = malha(G.caixa, madeira, 5.05, 2.95, 0); cabeca.scale.set(0.9, 0.42, 0.4); g.add(cabeca);
  for (const l of [-1, 1]) { const olho = malha(G.esfera, mat(0xffd54a), 5.25, 3.05, l * 0.21); olho.scale.setScalar(0.07); g.add(olho); }
  const chifreD = malha(G.cone, escura, 4.75, 3.35, 0); chifreD.scale.set(0.12, 0.45, 0.12); chifreD.rotation.z = 0.6; g.add(chifreD);
  const popa = malha(G.capsula, madeira, -4.6, 1.8, 0); popa.scale.set(0.26, 1.0, 0.26); popa.rotation.z = 0.4; g.add(popa);
  const ponta = malha(G.esfera, madeira, -4.95, 2.75, 0); ponta.scale.set(0.38, 0.38, 0.3); g.add(ponta);
  // mastro e vela listrada (vermelho e branco)
  const mastro = malha(G.cilindro, escura, 0.4, 3.6, 0); mastro.scale.set(0.12, 5.4, 0.12); g.add(mastro);
  const cv = document.createElement('canvas'); cv.width = 64; cv.height = 64;
  const cg = cv.getContext('2d'); for (let i = 0; i < 6; i++) { cg.fillStyle = i % 2 ? '#f4efe4' : '#c62828'; cg.fillRect(i * (64 / 6), 0, 64 / 6 + 1, 64); }
  const texVela = new THREE.CanvasTexture(cv); texVela.colorSpace = THREE.SRGBColorSpace;
  const vela = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 3.4), new THREE.MeshStandardMaterial({ map: texVela, side: THREE.DoubleSide, roughness: 0.9 }));
  vela.position.set(0.55, 4.4, 0.15); g.add(vela); // de frente para a pista (dá para ver as listras)
  const verga = malha(G.cilindro, escura, 0.55, 6.15, 0); verga.scale.set(0.09, 4.6, 0.09); verga.rotation.z = Math.PI / 2; g.add(verga);
  // escudos redondos nas duas laterais
  const cores = [0xc62828, 0xf2c230, 0x1e5bb8, 0xf4efe4];
  for (const l of [-1, 1]) for (let i = 0; i < 7; i++) {
    const e = new THREE.Mesh(VIK.disco, mat(cores[i % 4])); e.scale.setScalar(1.7); e.position.set(-3 + i, 0.95, l * 1.3); e.rotation.y = l > 0 ? 0 : Math.PI; g.add(e);
    const b = new THREE.Mesh(VIK.bossa, VIK.metal); b.scale.setScalar(1.7); b.position.set(-3 + i, 0.95, l * 1.33); b.rotation.y = l > 0 ? 0 : Math.PI; g.add(b);
  }
  const fixo = achatar(g);
  // vikings a bordo (bonecos simples: túnica, barba ruiva, capacete de chifre); os braços sobem a cada "HUH!"
  const tripulacao = [];
  for (let i = 0; i < 5; i++) {
    const v = new THREE.Group(), tunica = mat([0x6d4c41, 0x2e7d32, 0x1565c0, 0x8e2424, 0x5d4037][i]);
    const corpo = malha(G.capsula, tunica, 0, 1.0, 0); corpo.scale.set(0.5, 0.5, 0.42); v.add(corpo);
    const cab = malha(G.esfera, pele[i % 3], 0, 1.68, 0); cab.scale.setScalar(0.22); v.add(cab);
    const barba = malha(G.esfera, mat(i % 2 ? 0xd2691e : 0xc9a24a), 0, 1.55, 0.13); barba.scale.set(0.2, 0.2, 0.12); v.add(barba);
    const cap = trajeViking().capacete; cap.visible = true; cap.scale.setScalar(1.75); cap.position.y = 1.72; v.add(cap);
    const bracos = [];
    for (const l of [-1, 1]) {
      const ombro = new THREE.Group(); ombro.position.set(l * 0.36, 1.38, 0); v.add(ombro);
      const b = malha(G.capsula, pele[i % 3], 0, -0.32, 0); b.scale.set(0.11, 0.32, 0.11); ombro.add(b);
      bracos.push({ ombro, l });
    }
    v.position.set(-2.6 + i * 1.25, 0.55, 0);
    g.add(v); tripulacao.push({ v, bracos, fase: Math.random() });
  }
  const barco = new THREE.Group(); barco.name = 'barco-viking'; barco.add(fixo, ...tripulacao.map((t) => t.v));
  barco.position.set(x, agua - 0.25, z); barco.scale.setScalar(1.4); // maior que o real: aparece de longe
  // de lado para a pista (os escudos e a tripulação de frente para quem passa)
  barco.rotation.y = -Math.atan2(uz, ux) + Math.PI / 2;
  for (const t of tripulacao) t.v.rotation.y = -Math.PI / 2; // olhando para a pista
  grupoOSM.add(barco);
  // sem árvore no barco nem entre ele e a pista
  for (let d = 0; d <= 1; d += 0.1) areasSemArvore.push([x + (q.x - x) * d, z + (q.z - z) * d, d === 0 ? 14 : 11]);
  return { barco, agua, tripulacao, x, z, batidas: null, inicio: 0, proximo: 0 };
}
function animarBarcoViking() {
  const b = barcoViking;
  if (!b) return;
  const agora = performance.now() / 1000, s = estado;
  b.barco.position.y = b.agua - 0.25 + Math.sin(agora * 0.9) * 0.06; b.barco.rotation.z = Math.sin(agora * 0.7) * 0.02; // balanço na água
  // o corredor chegando perto do lago: começa o grito (de novo só depois de 1 min: o percurso passa várias vezes ali)
  // (com o barco à frente, dentro da vista)
  const dx = b.x - s.x, dz = b.z - s.z, dd = Math.hypot(dx, dz), [fx, fz] = frente(s.ang), aFrente = (dx * fx + dz * fz) / (dd || 1);
  // (e continua de frente 20 m adiante: na curva dos 2,44 km ele passava de relance, o grito tocava sem barco na tela e não repetia nos 2,78 km, onde ele aparece)
  const deFrente = () => { const q = pista.em(Math.min(pista.total, s.s + 20)), [ax, az] = frente(q.ang), ex = b.x - q.x, ez = b.z - q.z; return (ex * ax + ez * az) / (Math.hypot(ex, ez) || 1) > 0.94; };
  if (s.modo === 'jogando' && agora > b.proximo && dd < 100 && aFrente > 0.96 && deFrente()) {
    b.batidas = som.huh(); b.inicio = agora + 0.05; b.proximo = agora + 60; b.vistas = 0;
    aviso('⚔️ Os vikings do lago puxaram o grito!', 'km', 2400);
  }
  let erguer = 0;
  if (b.batidas) {
    const t = agora - b.inicio;
    if (t > b.batidas[b.batidas.length - 1] + 1.5) b.batidas = null;
    else {
      // braços sobem antes de cada batida e batem palma em cima da cabeça
      const prox = b.batidas.find((bt) => bt + 0.08 > t);
      erguer = prox == null ? 0 : Math.max(0, 1 - (prox - t) / 0.45);
      const k = b.batidas.filter((bt) => bt <= t).length;
      if (k > (b.vistas || 0)) { b.vistas = k; mostrarHuh(); }
    }
  }
  for (const tr of b.tripulacao) for (const { ombro, l } of tr.bracos) {
    const sobe = b.batidas ? 0.6 + erguer * 2.3 : 0.25 + 0.1 * Math.sin(agora * 2 + tr.fase * 6);
    ombro.rotation.x = 0; ombro.rotation.z = l * sobe;
  }
}
// "HUH!" grande na tela a cada batida
function mostrarHuh() {
  const el = $('#huh');
  if (!el) return;
  el.hidden = false; el.classList.remove('bate'); void el.offsetWidth; el.classList.add('bate');
  clearTimeout(mostrarHuh.t); mostrarHuh.t = setTimeout(() => { el.hidden = true; }, 700);
}

// cada passagem do percurso a até 25 m de um ponto do parque (ponte, barragem): [{ s, d }] no ponto mais perto
function passagensPor(px, pz) {
  const passagens = [];
  for (let s = 0; s < pista.total; s += 2) {
    const q = pista.em(s), d = Math.hypot(q.x - px, q.z - pz);
    if (d > 25) continue;
    const ult = passagens[passagens.length - 1];
    if (ult && s - ult.s < 150) { if (d < ult.d) Object.assign(ult, { s, d }); } else passagens.push({ s, d });
  }
  return passagens;
}
// vãos da ponte do parque ([s0, s1] do percurso): com o relevo real, o chão ali não é nivelado (a represa passa embaixo)
// e a beira do caminho não é desenhada (ficaria boiando do lado de fora do guarda-corpo)
function vaosDoParque() {
  const cfg = prova?.parque && PROVAS.find((p) => p.slug === PROVA_SLUG);
  if (!cfg?.ponte || !Number.isFinite(pista?.total)) return [];
  const { x, z } = pista.paraLocal(...cfg.ponte);
  return passagensPor(x, z).map(({ s }) => [s - 40, s + 40]);
}
function marcosDoParque() {
  const cfg = PROVAS.find((p) => p.slug === PROVA_SLUG) || {};
  const concreto = mat(0xbdbcb4), face = mat(0xa3a39a), espuma = mat(0xeef6fb), aguaM = mat(0x3f9fd6);
  // tudo junto numa malha só por objeto (achatar): leve no celular
  const juntar = (g) => { const m = achatar(g); m.position.copy(g.position); m.rotation.copy(g.rotation); grupoOSM.add(m); };
  const barragem = new THREE.Group();
  const caixa = (g, m, x, y, z, sx, sy, sz, rz = 0) => { const o = malha(G.caixa, m, x, y, z); o.scale.set(sx, sy, sz); o.rotation.z = rz; g.add(o); return o; };
  // ponte de madeira (22 no mapa do parque, ponta leste da represa): estreita, só a largura do caminho, com
  // guarda-corpo de madeira e água dos dois lados (enfeite: a regra da pista não muda)
  if (cfg.ponte) {
    const { x: px, z: pz } = pista.paraLocal(...cfg.ponte), ponte = new THREE.Group();
    const madeira = mat(0x8a5a32), tabua = mat(0x9c6a3c), escura = mat(0x6b4426), agua = mat(0x3f9fd6);
    const passagens = passagensPor(px, pz), piso = new THREE.Group(); // tábuas e água: desenhadas por cima do caminho (ver abaixo)
    for (const { s } of passagens) {
      trechosAgua.push([s - 42, s + 42]);
      for (let ds = -40; ds <= 40; ds += 2) {
        const q = pista.em(s + ds), g = new THREE.Group(); g.position.set(q.x, q.y, q.z); g.rotation.y = -q.ang;
        const gp = new THREE.Group(); gp.position.copy(g.position); gp.rotation.copy(g.rotation);
        caixa(gp, tabua, 0, 0.05, -0.5, 7.4, 0.1, 0.95); caixa(gp, madeira, 0, 0.05, 0.5, 7.4, 0.1, 0.95); // tábuas (ponte estreita)
        // água dos dois lados (cobre a grama da beira); com o relevo real a represa de verdade passa por baixo
        if (!mundo) for (const k of [-1, 1]) caixa(gp, agua, k * 15.9, 0.0, 0, 24, 0.06, 2.6);
        piso.add(gp);
        for (const k of [-1, 1]) {
          caixa(g, escura, k * 3.75, 1.0, 0, 0.18, 0.18, 2.6);        // corrimão
          caixa(g, escura, k * 3.75, 0.5, 0, 0.12, 0.12, 2.6);        // travessa do meio
          caixa(g, madeira, k * 3.75, 0.55, 1, 0.2, 1.1, 0.2);        // montante
          if (mundo) caixa(g, madeira, k * 3.3, -2.6, 0, 0.35, 5.2, 0.35); // pilar até o fundo da represa de verdade
          else caixa(g, madeira, k * 3.3, -1.2, 0, 0.35, 2.4, 0.35);      // pilar dentro d'água
        }
        ponte.add(g);
      }
    }
    juntar(ponte);
    // o caminho do parque é puxado para a frente (polygonOffset) para ganhar da grama; de longe, olhando rasante,
    // isso passava os 10 cm das tábuas e o asfalto aparecia por cima da ponte. As tábuas e a água ganham um puxão maior
    const mp = achatar(piso);
    mp.traverse((o) => { if (o.isMesh) { o.material = matVerticePiso; o.castShadow = false; o.receiveShadow = true; } });
    grupoOSM.add(mp);
  }
  if (cfg.barragem) {
    const { x: bx, z: bz } = pista.paraLocal(...cfg.barragem);
    // centro da represa (a maior área de água): o lado de cima da barragem é o lado dela
    let lago = null, maior = 0;
    for (const a of osm.areas) if (a.tipo === 'agua' && a.pts.length > maior) { maior = a.pts.length; lago = a.pts; }
    const cx = lago ? lago.reduce((t, p) => t + p[0], 0) / lago.length : bx + 100, cz = lago ? lago.reduce((t, p) => t + p[1], 0) / lago.length : bz;
    // cada passagem do percurso pela barragem
    const passagens = passagensPor(bx, bz);
    for (const { s } of passagens) {
      trechosAgua.push([s - 26, s + 26]);
      // muro e face da barragem em pedaços de 4 m que seguem o caminho (na curva antes dela o muro não cruza a pista)
      const q0 = pista.em(s), [r0x, r0z] = direita(q0.ang), lado = (cx - q0.x) * r0x + (cz - q0.z) * r0z > 0 ? -1 : 1; // lado de baixo
      const H = 7, W = 9, ang = Math.atan2(H, W), comp = Math.hypot(H, W), L = 24;
      for (let ds = -L; ds <= L; ds += 2) {
        const q = pista.em(s + ds), Z = 5, g = new THREE.Group(); // pedaços de 2 m com 5 m de comprimento: sem fresta na curva
        g.position.set(q.x, q.y, q.z); g.rotation.y = -q.ang;
        for (const k of [-1, 1]) { caixa(g, concreto, k * 7.95, 0.5, 0, 0.35, 1.0, Z); caixa(g, concreto, k * 7.95, 0.55, 2, 0.5, 1.1, 0.5); }
        // crista de concreto (por cima da grama da beira) e a face descendo até o rio
        caixa(g, concreto, lado * 10.6, 0.03, 0, 5.2, 0.1, Z);
        caixa(g, face, lado * (13.2 + W / 2), -H / 2, 0, comp, 0.6, Z, lado * ang);
        if (Math.abs(ds) <= 8) caixa(g, espuma, lado * (13.2 + W / 2), -H / 2 + 0.35, 0, comp, 0.2, Z, lado * ang); // vertedouro
        // rio embaixo e represa encostada no muro: com o relevo real a água vem dos dados (WorldCover)
        if (!mundo) { const rio = malha(G.caixa, aguaM, lado * 35, -H - 0.1, 0); rio.scale.set(26, 0.1, Z); g.add(rio); }
        if (Math.abs(ds) <= 8) { const o = malha(G.caixa, espuma, lado * 24, -H, 0); o.scale.set(5, 0.12, Z); g.add(o); }
        // do outro lado, a represa encostada no muro, na altura do caminho
        if (!mundo) { const represa = malha(G.caixa, aguaM, -lado * 26, 0.02, 0); represa.scale.set(36, 0.06, Z); g.add(represa); }
        barragem.add(g);
      }
    }
    juntar(barragem);
  }
  // quiosques de madeira sobre a água, com telhado laranja de oito águas (decks de pesca do mapa do parque)
  const naAguaMapa = (x, z) => osm.areas.some((a) => a.tipo === 'agua' && x >= a.caixa[0] && x <= a.caixa[2] && z >= a.caixa[1] && z <= a.caixa[3] && pontoNoPoligono(x, z, a.pts));
  for (const [la, lo] of cfg.quiosques || []) {
    let { x, z } = pista.paraLocal(la, lo); const x0 = x, z0 = z;
    // sobre a água: afasta do caminho até entrar no lago desenhado (o contorno do mapa é simplificado) e mais 5 m
    const perto = pista.pertoDe(x, z, 200), q = pista.em(perto.s), dx = x - q.x, dz = z - q.z, n = Math.hypot(dx, dz) || 1;
    const ux = dx / n, uz = dz / n, fundo = (x, z) => naAguaMapa(x, z) && naAguaMapa(x + ux * 10, z + uz * 10) && (pista.pertoDe(x, z, 200)?.dist ?? 99) > 22; // além da grama da beira
    for (let k = 0; k < 80 && !fundo(x, z); k++) { x += ux; z += uz; }
    if (fundo(x, z)) { x += ux * 14; z += uz * 14; } else { x = x0; z = z0; }
    const y = perto?.y ?? 0;
    const g = new THREE.Group(); g.position.set(x, y, z);
    const madeira = mat(0x8a5a32), laranja = mat(0xe0712f);
    const piso = malha(G.cilindro, madeira, 0, -0.2, 0); piso.scale.set(3.2, 0.25, 3.2); g.add(piso);
    for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2, p = malha(G.cilindro, madeira, Math.cos(a) * 2.8, 1.1, Math.sin(a) * 2.8); p.scale.set(0.09, 2.4, 0.09); g.add(p);
      const e = malha(G.cilindro, madeira, Math.cos(a) * 2.8, -1.3, Math.sin(a) * 2.8); e.scale.set(0.12, 2, 0.12); g.add(e); }
    const grade = malha(G.cilindro, madeira, 0, 0.55, 0); grade.scale.set(3.0, 0.08, 3.0); g.add(grade);
    // passarela de madeira até a margem
    const lx = x0 - x, lz = z0 - z, comp = Math.hypot(lx, lz);
    if (comp > 3.5) {
      const pas = new THREE.Group(); pas.rotation.y = Math.atan2(lx, lz); g.add(pas);
      caixa(pas, madeira, 0, -0.2, (comp + 3) / 2, 1.8, 0.15, comp - 3);
      for (const k of [-1, 1]) caixa(pas, madeira, k * 0.9, 0.5, (comp + 3) / 2, 0.08, 0.08, comp - 3);
    }
    const teto = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 8), laranja); teto.position.y = 2.9; teto.scale.set(3.9, 1.6, 3.9); g.add(teto);
    juntar(g);
  }
  if (cfg.mirante) {
    // torre do mirante: estrutura de madeira aberta, oito lados, cinco pisos com guarda-corpo e um telhado no alto
    const { x, z } = posMirante(cfg.mirante);
    const y = pista.pertoDe(x, z, 200)?.y ?? 0;
    const g = new THREE.Group(); g.position.set(x, y, z);
    const madeira = mat(0xc9922e), escura = mat(0x7a4a22), telhado = mat(0x4a3424);
    const R0 = 3.2, ANDAR = 3.6, N = 5, oito = new THREE.CylinderGeometry(1, 1, 1, 8);
    for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2 + Math.PI / 8, p = malha(G.cilindro, madeira, Math.cos(a) * R0, (N * ANDAR + 1) / 2, Math.sin(a) * R0); p.scale.set(0.16, N * ANDAR + 1, 0.16); g.add(p); }
    for (let i = 1; i <= N; i++) {
      const piso = new THREE.Mesh(oito, escura); piso.position.y = i * ANDAR; piso.scale.set(R0 + 0.5, 0.25, R0 + 0.5); g.add(piso);
      const grade = new THREE.Mesh(oito, madeira); grade.position.y = i * ANDAR + 1.0; grade.scale.set(R0 + 0.55, 0.12, R0 + 0.55); g.add(grade);
      // diagonais (mãos-francesas) entre os pisos
      for (let k = 0; k < 4; k++) { const a = (k / 4) * Math.PI * 2, d = malha(G.caixa, madeira, Math.cos(a) * R0, i * ANDAR - ANDAR / 2, Math.sin(a) * R0); d.scale.set(0.12, ANDAR * 1.1, 0.12); d.rotation.set(0, -a, 0.6); g.add(d); }
    }
    const teto = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 8), telhado); teto.position.y = N * ANDAR + 2.2; teto.scale.set(R0 + 1.4, 1.8, R0 + 1.4); teto.rotation.y = Math.PI / 8; g.add(teto);
    juntar(g);
  }
}

// ─── AVENIDAS DE PISTA DUPLA: 3 FAIXAS, CANTEIRO DE GRAMA COM GUIAS E POSTES, A OUTRA PISTA AO LADO ──
const matRuaFaixas = new THREE.MeshStandardMaterial({ map: texAsfaltoFaixas(true), roughness: 0.95, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -6 });
const matRuaOutra = new THREE.MeshStandardMaterial({ map: texAsfaltoFaixas(false), roughness: 0.95, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -5 });
const CANTEIRO = 0xd8ecc8, CANTEIRO_NOITE = 0x9a8a88; // à noite, na cidade nova: tira o verde-limão que a luz do poste acende (a cor multiplica a textura)
const matCanteiro = manchasDeGrama(new THREE.MeshStandardMaterial({ map: texGrama, color: CANTEIRO, roughness: 1, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -3 }));
const matGuia = new THREE.MeshStandardMaterial({ color: 0xc9c6bd, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -7 });
const matCalcadaLisa = new THREE.MeshStandardMaterial({ color: 0xcfcac0, roughness: 1, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -3 });
// cidade nova: a avenida de 3 faixas usa o asfalto realista da rua comum (com o tracejado a cada terço); eram dois asfaltos diferentes e cada
// esquina tinha uma emenda reta, clara de um lado e escura do outro. Nas outras provas volta o de sempre
let texFaixasReais = null; const texFaixasDeSempre = [matRuaFaixas.map, matRuaOutra.map];
function asfaltoDasFaixas(real) {
  if (gfx2() || (matRuaFaixas.map === texFaixasDeSempre[0]) === !real) return;
  if (real && !texFaixasReais) {
    const base = TX.asfalto(nivel >= 2 ? 512 : 1024, false, true);
    texFaixasReais = { n: base.normal, t: [true, false].map((azul) => { const c = document.createElement('canvas'), w = c.width = base.cor.image.width, h = c.height = base.cor.image.height, g = c.getContext('2d'), px = (x) => ((x + 4) / 8) * w, k = w / 512; g.drawImage(base.cor.image, 0, 0);
      if (!azul) { g.fillStyle = 'rgba(255,255,255,0.75)'; for (const x of [-3.8, 3.8]) g.fillRect(px(x) - 4 * k, 0, 8 * k, h); }
      g.fillStyle = 'rgba(255,255,255,0.85)'; for (const x of [-1.33, 1.33]) for (let y = 0; y < h; y += 256 * k) g.fillRect(px(x) - 5 * k, y + 30 * k, 10 * k, 140 * k);
      const t = base.cor.clone(); t.image = c; t.needsUpdate = true; return t; }) };
  }
  [matRuaFaixas, matRuaOutra].forEach((m, i) => { m.map = real ? texFaixasReais.t[i] : texFaixasDeSempre[i]; m.normalMap = real ? texFaixasReais.n : null; m.normalScale.set(0.6, 0.6); m.needsUpdate = true; });
}
function construirAvenidas() {
  asfaltoDasFaixas(!!cidadeNova);
  if (visual.userData.avenidas) visual.remove(visual.userData.avenidas);
  matCanteiro.color.set(cidadeNova && prova?.noite ? CANTEIRO_NOITE : prova?.meiaSP ? 0x9c7a66 : CANTEIRO);
  if (prova?.ruasOSM) return; // ruas do mapa (teste): as duas pistas da avenida já vêm do OpenStreetMap
  const grupo = new THREE.Group();
  visual.userData.avenidas = grupo;
  visual.add(grupo);
  const amostras = visual.userData.amostras || [];
  const MATS = { ruaFaixas: matRuaFaixas, ruaOutra: matRuaOutra, guia: matGuia, canteiro: matCanteiro, calcadaLisa: matCalcadaLisa };
  // a geometria das faixas (e os limites que não deixam invadir outro trecho do percurso) vem de src/faixas.js
  const ocupado = new Map();
  for (const t of duplasDesenhadas) for (const sub of amostrasAvenida(t, amostras)) {
    const { lista, okMeio } = faixasAvenida(t, sub, pista, ocupado);
    for (const [f0, f1, tipo, opts] of lista) {
      if (tipo === 'ruaFaixas') { // mesma fresta da borda azul da rua comum
        const [b0, b1] = BORDA_AZUL, M = R.MEIA_RUA, o = { ...opts, uDe: [-M, M] };
        for (const [d0, d1] of [[-b0, b0], [b1, M], [-M, -b1]]) grupo.add(fita(sub, d0, d1, matRuaFaixas, o));
        continue;
      }
      grupo.add(fita(sub, f0, f1, MATS[tipo], opts));
    }
    const L = t.lado, M = R.MEIA_RUA, OUTRA = 4.2;
    // postes de luz no meio do canteiro, a cada ~40 m
    const modelo = PROPS.poste?.modelo;
    for (let s = Math.max(t.s0, sub[0].s) + 15; s < Math.min(t.s1, sub[sub.length - 1].s) - 10; s += 40) {
      const p = emEst(s), du = duplaEm([t], s);
      if (!du || du.dist - OUTRA - M < 2.5) continue;
      let meio = L * (M + 0.3 + (du.dist - OUTRA - 0.3)) / 2;
      // cidade nova: fora de onde se pode correr (a calçada vai até 7,6 m); sem lugar para isso no canteiro, fica sem poste
      if (cidadeNova && Math.abs(meio) < R.LIMITE_CALCADA + 0.9) { meio = L * (R.LIMITE_CALCADA + 0.9); if (Math.abs(meio) > du.dist - OUTRA - 0.9) continue; }
      // canteiro encolhido (outro trecho do percurso ao lado): sem poste
      { const a0 = sub.reduce((m, a) => (Math.abs(a.s - s) < Math.abs(m.s - s) ? a : m), sub[0]); if (!okMeio.get(a0) || (a0.lat && Math.abs(meio) > (L > 0 ? a0.lat.limD : a0.lat.limE) - 0.5)) continue; }
      const [rx, rz] = direita(p.ang);
      const poste = modelo ? modelo.clone() : (() => { const g = new THREE.Group(); const h = malha(G.cilindro, mat(0x9aa3ad), 0, 4, 0); h.scale.set(0.12, 8, 0.12); g.add(h); return g; })();
      poste.position.set(p.x + rx * meio, p.y + 0.12, p.z + rz * meio);
      poste.rotation.y = -p.ang + Math.PI / 2;
      grupo.add(poste);
    }
  }
  if (cidadeNova) { emendarAvenidas(grupo, amostras); congelar(repetirPecas(grupo, 120)); } // 380 postes: um desenho por quadrado de 120 m
}

// cidade nova: entre dois pedaços da mesma avenida (até 45 m) e do último até depois da chegada voltava o asfalto de rua comum, em
// corte reto; aqui as 3 faixas continuam. E o remendo das quinas usa o mesmo asfalto de 3 faixas
function emendarAvenidas(grupo, amostras) {
  const [b0, b1] = BORDA_AZUL, M = R.MEIA_RUA, partes = [[-b0, b0], [b1, M], [-M, -b1]], T = [...duplasDesenhadas].sort((a, b) => a.s0 - b.s0), vaos = [];
  T.forEach((t, i) => { const p = T[i + 1]; if (p && p.s0 - t.s1 > 0 && p.s0 - t.s1 <= 45) vaos.push([t.s1, p.s0]); });
  if (T.length && T[0].s0 < 60) vaos.push([-60, T[0].s0]);
  if (T.length && pista.total - T[T.length - 1].s1 < 60) vaos.push([T[T.length - 1].s1, pista.total + 80]);
  for (const [a, b] of vaos) { const sub = amostras.filter((q) => q.s >= a - 5 && q.s <= b + 5); if (sub.length > 1) for (const [d0, d1] of partes) grupo.add(fita(sub, d0, d1, matRuaFaixas, { vCada: 8, inclinacao: true, dy: 0.03, uDe: [-M, M] })); }
  const bur = (visual.userData.buracos || []).filter(({ s }) => T.some((t) => s >= t.s0 && s <= t.s1) || vaos.some(([a, b]) => s >= a && s <= b));
  if (bur.length) grupo.add(remendosEmLeque(bur, matRuaFaixas, 0.02));
}

// ─── FACHADAS (IGREJA, ESCOLA, COMÉRCIO, POSTO) E MARCOS DA CIDADE ────────────
// a frente de cada peça olha para +z; quem posiciona gira para a frente ficar virada para o percurso

function bloco(g, cor, x, y, z, sx, sy, sz, extra) {
  const m = malha(G.caixa, mat(cor, extra), x, y, z); m.scale.set(sx, sy, sz); g.add(m); return m;
}
const VIDRO = 0x7fb6d6;
const PAREDES = [0xf7efe1, 0xf2dfc4, 0xe9f0f2, 0xf6e3e8, 0xfff2c8, 0xdfeedd];
const TOLDOS = [[0xd83a3a, 0xffffff], [0x2a7de1, 0xffffff], [0x1f9d55, 0xfff6d5], [0xf29b1b, 0xffffff]];

function fachadaIgreja() {
  const g = new THREE.Group();
  const branco = 0xf4efe6;
  bloco(g, branco, 0, 3.6, -3, 9, 7.2, 14);
  for (const lado of [-1, 1]) {
    const t = bloco(g, 0xb5523b, lado * 2.35, 8.5, -3, 5.6, 0.3, 14.8); t.rotation.z = -lado * 0.62;
  }
  // torre na frente com cúpula e cruz
  bloco(g, branco, 0, 7, 4.6, 3.4, 14, 3.4);
  bloco(g, 0x6e8fb8, 0, 11.6, 6.32, 1.2, 1.8, 0.1);
  const cupula = malha(new THREE.ConeGeometry(2.3, 3.6, 4), mat(0xb5523b), 0, 15.8, 4.6); cupula.rotation.y = Math.PI / 4; g.add(cupula);
  bloco(g, 0xd9c27a, 0, 18.6, 4.6, 0.22, 2.2, 0.22);
  bloco(g, 0xd9c27a, 0, 18.9, 4.6, 1.2, 0.22, 0.22);
  // porta e janelas compridas
  bloco(g, 0x6b3f22, 0, 1.6, 6.32, 1.6, 3.2, 0.1);
  for (const z of [-8, -4.5, -1]) for (const lado of [-1, 1]) bloco(g, VIDRO, lado * 4.52, 4, z, 0.1, 2.6, 1);
  bloco(g, 0xd8d2c4, 0, 0.15, 7.6, 6, 0.3, 3);
  return g;
}

function fachadaEscola() {
  const g = new THREE.Group();
  const larg = 22, alt = 7.4;
  bloco(g, 0xf6d55c, 0, alt / 2, -3, larg, alt, 9);
  bloco(g, 0x2f6fc0, 0, 0.9, 1.53, larg + 0.02, 1.8, 0.08);
  bloco(g, 0xffffff, 0, alt + 0.2, -3, larg + 0.6, 0.4, 9.6);
  for (const y of [2.9, 5.6]) for (let x = -larg / 2 + 2; x <= larg / 2 - 2; x += 3) bloco(g, VIDRO, x, y, 1.55, 1.9, 1.3, 0.1);
  // entrada com marquise e muro baixo com grade
  bloco(g, 0x2f6fc0, 0, 3.2, 2.6, 5, 0.3, 2.4);
  bloco(g, 0x6b3f22, 0, 1.2, 1.56, 2.2, 2.4, 0.1);
  for (const lado of [-1, 1]) {
    bloco(g, 0xe8e1d0, lado * (larg / 4 + 2), 0.6, 7, larg / 2 - 4, 1.2, 0.3);
    for (let x = 3; x < larg / 2 + 1; x += 0.6) bloco(g, 0x2b2f36, lado * x, 1.6, 7, 0.06, 0.9, 0.06);
  }
  // mastro com bandeira
  bloco(g, 0xd0d4da, larg / 2 - 1, 4, 5.5, 0.12, 8, 0.12);
  bloco(g, 0x1f9d55, larg / 2 - 0.3, 7.3, 5.5, 1.4, 0.9, 0.05);
  return g;
}

function fachadaComercio() {
  const g = new THREE.Group();
  const larg = aleat(8, 12), alt = aleat(4.2, 5.4), [c1, c2] = escolher(TOLDOS);
  bloco(g, escolher(PAREDES), 0, alt / 2, -4, larg, alt, 8);
  bloco(g, 0x4a4f57, 0, 1.4, 0.03, larg - 1.2, 2.8, 0.06);
  bloco(g, VIDRO, 0, 1.45, 0.07, larg - 1.6, 2.5, 0.05, { roughness: 0.15, metalness: 0.3 });
  // faixa do letreiro (sem nome) e toldo listrado
  bloco(g, c1, 0, alt - 0.6, 0.06, larg - 0.4, 0.9, 0.12);
  const n = Math.round(larg / 0.8);
  for (let i = 0; i < n; i++) {
    const t = bloco(g, i % 2 ? c2 : c1, -larg / 2 + (i + 0.5) * (larg / n), 3.1, 0.75, larg / n + 0.01, 0.08, 1.6);
    t.rotation.x = 0.35;
  }
  bloco(g, 0xd8d2c4, 0, 0.1, 2.2, larg + 1, 0.2, 3);
  return g;
}

function fachadaPosto() {
  const g = new THREE.Group();
  bloco(g, 0xffffff, 0, 5.4, 4, 14, 0.9, 9);
  bloco(g, 0xd83a3a, 0, 5.2, 8.52, 14.02, 0.45, 0.05);
  for (const x of [-4.5, 4.5]) for (const z of [1.5, 6.5]) bloco(g, 0xe6e6e6, x, 2.5, z, 0.45, 5, 0.45);
  for (const x of [-2.2, 2.2]) {
    bloco(g, 0x2b2f36, x, 0.85, 4, 0.9, 1.7, 0.5);
    bloco(g, 0xd83a3a, x, 1.4, 4.26, 0.7, 0.5, 0.05);
    bloco(g, 0xb0b5bb, x, 0.08, 4, 2.2, 0.16, 5);
  }
  bloco(g, escolher(PAREDES), 0, 2, -4.5, 10, 4, 6);
  bloco(g, VIDRO, 0, 1.5, -1.47, 7, 2.2, 0.06);
  return g;
}

const FACHADAS = { igreja: fachadaIgreja, escola: fachadaEscola, comercio: fachadaComercio, posto: fachadaPosto };
// modelo do Higgsfield quando carregou; senão a fachada feita em blocos
function fachada(tipo, i) {
  const nome = tipo === 'comercio' ? (i % 2 ? 'padaria' : 'mercado') : tipo;
  const m = prop(nome);
  return m || achatar(FACHADAS[tipo]());
}

// gira o objeto para a frente (+z) olhar para o ponto do percurso mais próximo
function virarParaPercurso(obj, x, z) {
  const perto = pista.pertoDe(x, z, 300);
  const p = pista.em(perto.s);
  obj.rotation.y = Math.atan2(p.x - x, p.z - z);
  return perto;
}

// posto de gasolina do mapa: a base dele chega na grade da torcida (Maratona de Piracicaba 21K, km 16,88: cinco pessoas com o pé enterrado nela)
let basesDePosto = [];
const naBaseDePosto = (x, z, folga = 0.6) => basesDePosto.some((b) => { const dx = x - b.x, dz = z - b.z, c = Math.cos(b.giro), n = Math.sin(b.giro), lx = dx * c - dz * n, lz = dx * n + dz * c; return lx > b.min.x - folga && lx < b.max.x + folga && lz > b.min.z - folga && lz < b.max.z + folga; });
function colocarLocais() {
  basesDePosto = [];
  const usados = [], grupo = cidadeNova ? new THREE.Group() : grupoOSM;
  for (const [i, l] of (osm.locais || []).entries()) {
    const perto = pista.pertoDe(l.x, l.z, 200);
    if (perto.dist > 130 || perto.dist < 16) continue;
    if (prova?.piracicaba && pira.ocupaPonto(l.x, l.z, 8)) continue;
    if (prova?.meiaSP && l.tipo !== 'posto') continue; // escola, igreja e comércio: fica o prédio de verdade do mapa
    if (lugaresPosto.length && l.tipo === 'posto') { usados.push(l); continue; } // o prédio do mapa sai e entra o posto no lote livre (montarPostos)
    if (noPosto(lugaresPosto, l.x, l.z, 9)) continue;
    if (cidadeNova?.ocupa(l.x, l.z) || cidadeNova?.naPonta(l.x, l.z, 24)) continue; // o prédio da cidade nova está no lugar
    if (areaEm(osm, l.x, l.z)?.tipo === 'agua') continue;
    if (prova?.americana && AM.ocupado(pista, americana.faixas, l.x, l.z, 8)) continue; // fábrica, lago e trilho no lugar
    if (prova?.campinas && CP.ocupado(pista, campinas.faixas, l.x, l.z, 8)) continue; // surpresas de Campinas no lugar
    if (prova?.runforgirls && RG.ocupado(pista, rfg.faixas, l.x, l.z, 8)) continue; // surpresas da Run for Girls no lugar
    const g = fachada(l.tipo, i), caixa = l.tipo === 'posto' ? new THREE.Box3().setFromObject(g) : null;
    g.position.set(l.x, perto.y - 0.05, l.z);
    virarParaPercurso(g, l.x, l.z);
    if (caixa) basesDePosto.push({ x: l.x, z: l.z, giro: g.rotation.y, min: caixa.min, max: caixa.max });
    g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    grupo.add(g);
    usados.push(l);
  }
  if (cidadeNova) { grupoOSM.add(repetirPecas(grupo, 200)); congelar(grupo); }
  return usados;
}

// postos de combustível da prova (src/postos.js), de frente para a rua, com a entrada de concreto até a calçada
const matEntradaPosto = new THREE.MeshStandardMaterial({ color: 0xa9a69e, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
// o que a reconstrução urbana evita (`base`) mais o lote dos postos
const foraDosPostos = (base) => (lugaresPosto.length ? (x, z, f = 0) => !!base?.(x, z, f) || noPosto(lugaresPosto, x, z, f) : base);
// de noite o posto fica aceso: a própria pintura brilha um pouco (sem luz nova na cena)
const postosAcesos = new Map();
function acenderPosto(g) {
  g.traverse((o) => {
    if (!o.isMesh || !o.material?.map) return;
    if (!postosAcesos.has(o.material)) { const m = o.material.clone(); m.emissive.set(0xffffff); m.emissiveMap = m.map; m.emissiveIntensity = 0.55; postosAcesos.set(o.material, m); }
    o.material = postosAcesos.get(o.material);
  });
}
function montarPostos() {
  if (!lugaresPosto.length) return;
  const noite = !!PROVAS.find((p) => p.slug === PROVA_SLUG)?.noite;
  const chao = (x, z) => urbano?.alturaPisoMalha(x, z) ?? mundo?.altura(x, z) ?? pista.em(pista.pertoDe(x, z, 200)?.s ?? 0).y - 0.05, pos = [], idx = [];
  for (const l of lugaresPosto) {
    const g = prop(l.modelo) || fachadaPosto(); g.position.set(l.x, baseDoPosto(l, chao), l.z); g.rotation.y = l.giro; if (noite) acenderPosto(g); congelar(g); grupoOSM.add(g);
    const e = entradaDoPosto(l, chao); if (!e) continue;
    const n = pos.length / 3; pos.push(...e.pos); idx.push(...e.idx.map((i) => i + n));
  }
  if (!idx.length) return;
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, matEntradaPosto); m.receiveShadow = true; m.name = 'entradas-dos-postos'; grupoOSM.add(m);
}

// letreiro "EU ♥ INDAIATUBA": letras em blocos coloridos com a letra na frente e em cima
// Centro Cultural Hermenegildo Pinto, o "Piano": paredão branco com faixas pretas (teclas), telhado ondulado
// e o bloco preto da ponta com o nome. A frente (+z) olha para o percurso.
function centroPiano() {
  // com o modelo 3D carregado, usa ele; senão, a versão montada no código
  const modelo = prop('piano');
  if (modelo) {
    const tam = PROPS.piano.tamanho;
    modelo.userData = { prof: tam.z, raio: tam.x / 2 + 8, vista: tam.x / 2 + 6 };
    return modelo;
  }
  const g = new THREE.Group();
  const L = 46, H = 8, PROF = 16, ONDA = 1.4;
  const topo = (x) => H + ONDA * Math.sin(((x + L / 2) / L) * Math.PI * 3.5);
  const forma = new THREE.Shape();
  forma.moveTo(-L / 2, 0); forma.lineTo(L / 2, 0);
  for (let i = 40; i >= 0; i--) { const x = -L / 2 + (i / 40) * L; forma.lineTo(x, topo(x)); }
  forma.closePath();
  // fachada com as teclas: pretas em grupos de 2 e 3, como no teclado, mais estreitas que as brancas
  const c = document.createElement('canvas'); c.width = 1024; c.height = 256;
  const k = c.getContext('2d');
  k.fillStyle = '#f4f4f2'; k.fillRect(0, 0, 1024, 256);
  const teclas = 23, lw = 1024 / teclas;
  k.fillStyle = '#1c1c1e';
  for (let i = 0; i < teclas; i++) { const n = i % 7; if (n === 2 || n === 6) continue; k.fillRect((i + 0.68) * lw, 0, lw * 0.5, 210); }
  k.fillStyle = '#2a2a2c'; k.fillRect(0, 214, 1024, 42); // muro escuro embaixo
  k.fillStyle = 'rgba(120,130,140,0.55)';
  for (let x = 30; x < 1024; x += 64) k.fillRect(x, 150, 34, 34); // janelinhas
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const geoFrente = new THREE.ShapeGeometry(forma);
  const uv = geoFrente.attributes.uv, pos = geoFrente.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) + L / 2) / L, pos.getY(i) / (H + ONDA));
  const frente = new THREE.Mesh(geoFrente, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 }));
  frente.position.z = PROF / 2 + 0.02; g.add(frente);
  const corpo = new THREE.Mesh(new THREE.ExtrudeGeometry(forma, { depth: PROF, bevelEnabled: false }), new THREE.MeshStandardMaterial({ color: 0xeeeeec, roughness: 0.9 }));
  corpo.position.z = -PROF / 2; g.add(corpo);
  // bloco preto da ponta, com o nome
  const cn = document.createElement('canvas'); cn.width = 512; cn.height = 256;
  const t = cn.getContext('2d');
  t.fillStyle = '#18181a'; t.fillRect(0, 0, 512, 256);
  t.fillStyle = '#ffffff'; t.textAlign = 'center'; t.font = 'bold 44px sans-serif';
  t.fillText('CENTRO CULTURAL', 256, 110); t.font = 'bold 40px sans-serif'; t.fillText('"PIANO"', 256, 165);
  const texNome = new THREE.CanvasTexture(cn); texNome.colorSpace = THREE.SRGBColorSpace;
  const preto = new THREE.MeshStandardMaterial({ color: 0x18181a, roughness: 0.8 });
  const bloco = new THREE.Mesh(new THREE.BoxGeometry(9, H + 2.2, PROF + 1), [preto, preto, preto, preto, new THREE.MeshStandardMaterial({ map: texNome, roughness: 0.8 }), preto]);
  bloco.position.set(-L / 2 - 4.5, (H + 2.2) / 2, 0); g.add(bloco);
  g.userData.prof = PROF; g.userData.raio = L / 2 + 8; g.userData.vista = L / 2 + 6;
  g.traverse((o) => { if (o.isMesh) o.receiveShadow = true; });
  return g;
}

function letreiro() {
  const g = new THREE.Group();
  const texto = ['E', 'U', '♥', 'I', 'N', 'D', 'A', 'I', 'A', 'T', 'U', 'B', 'A'];
  const cores = ['#e63946', '#f4a261', '#ff2d55', '#2a9d8f', '#1d6fd8', '#8e44ad', '#f1c40f', '#e67e22', '#27ae60', '#e63946', '#1d6fd8', '#f39c12', '#16a085'];
  const L = 1.5, H = 2.1, P = 0.7;
  let x = -((texto.length - 1) * (L + 0.12)) / 2;
  texto.forEach((ch, i) => {
    const cor = ch === '♥' ? '#ffffff' : cores[i];
    const tex = textura(128, 180, (c, w, h) => {
      c.fillStyle = cor; c.fillRect(0, 0, w, h);
      c.fillStyle = ch === '♥' ? '#ff2d55' : '#ffffff';
      c.font = `800 ${ch === '♥' ? 150 : 160}px "Baloo 2", system-ui, sans-serif`;
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(ch, w / 2, h / 2 + 12);
    });
    const lateral = new THREE.MeshStandardMaterial({ color: new THREE.Color(cor).multiplyScalar(0.8), roughness: 0.5 });
    const frente = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5 });
    const m = new THREE.Mesh(G.caixa, [lateral, lateral, lateral, lateral, frente, frente]);
    const alto = ch === '♥' ? H * 1.15 : H;
    m.scale.set(L, alto, P); m.position.set(x, 0.5 + alto / 2, 0); m.castShadow = true;
    g.add(m);
    x += L + 0.12;
  });
  bloco(g, 0xd8d2c4, 0, 0.25, 0, texto.length * (L + 0.12) + 1.2, 0.5, 2.2);
  return g;
}

// Escultura da Árvore (nome do mapa): torre de treliça que se abre numa copa hexagonal, com luzes de Natal
function arvoreEspacial() {
  const g = new THREE.Group();
  const aco = mat(0xd9dde2, { metalness: 0.6, roughness: 0.35 });
  const tubo = (a, b, r = 0.07, m = aco) => {
    const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b), len = va.distanceTo(vb);
    const t = malha(G.cilindro, m); t.scale.set(r, len, r);
    t.position.copy(va).add(vb).multiplyScalar(0.5);
    t.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.sub(va).normalize());
    g.add(t);
  };
  const luzes = [];
  const N = 12, R0 = 1.7, H0 = 0.6, H1 = 9.5, R2 = 6.5, H2 = 13.2;
  const ponto = (r, y, i) => [Math.cos((i / N) * Math.PI * 2) * r, y, Math.sin((i / N) * Math.PI * 2) * r];
  // base redonda
  const base = malha(G.cilindro, mat(0xcfcac0), 0, 0.3, 0); base.scale.set(3.2, 0.6, 3.2); g.add(base);
  for (let i = 0; i < N; i++) {
    // montantes da torre e hastes que se abrem até a copa
    tubo(ponto(R0, H0, i), ponto(R0, H1, i));
    tubo(ponto(R0, H1, i), ponto(R2, H2, i));
    tubo(ponto(R0 * 0.3, H1 - 0.5, i), ponto(R2, H2, i), 0.05);
    for (let k = 0; k <= 10; k++) luzes.push(ponto(R0 + 0.08, H0 + ((H1 - H0) * k) / 10, i));
    for (let k = 1; k <= 8; k++) luzes.push(ponto(R0 + ((R2 - R0) * k) / 8, H1 + ((H2 - H1) * k) / 8, i));
  }
  // anéis da torre e aro hexagonal da copa
  for (const y of [H0, 3.4, 6.4, H1]) for (let i = 0; i < N; i++) tubo(ponto(R0, y, i), ponto(R0, y, i + 1), 0.05);
  for (let i = 0; i < 6; i++) {
    const a = ponto(R2, H2, i * 2), b = ponto(R2, H2, i * 2 + 2);
    tubo(a, b, 0.09);
    for (let k = 0; k < 10; k++) luzes.push(a.map((v, j) => v + ((b[j] - v) * k) / 10));
  }
  // guirlanda em espiral na torre
  const verde = mat(0x1f6b3a, { roughness: 0.9 });
  let ant = null;
  for (let k = 0; k <= 72; k++) {
    const a = (k / 72) * Math.PI * 2 * 3, y = H0 + 0.8 + (k / 72) * (H1 - H0 - 1.2);
    const p = [Math.cos(a) * (R0 + 0.25), y, Math.sin(a) * (R0 + 0.25)];
    if (ant) tubo(ant, p, 0.22, verde);
    ant = p;
  }
  // bolas vermelhas e douradas penduradas na copa
  for (let i = 0; i < N; i++) {
    const p = ponto(R2 * 0.75, H1 + (H2 - H1) * 0.6 - 0.6, i + 0.5);
    const b = malha(G.esfera, mat(i % 2 ? 0xc0392b : 0xd4a72c, { metalness: 0.4, roughness: 0.3 }), ...p); b.scale.setScalar(0.32); g.add(b);
  }
  const corpo = achatar(g);
  // luzinhas quentes: uma malha instanciada que brilha sem depender da luz da cena
  const lamp = new THREE.InstancedMesh(new THREE.SphereGeometry(0.09, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffd27a }), luzes.length);
  const m4 = new THREE.Matrix4();
  luzes.forEach((p, i) => lamp.setMatrixAt(i, m4.makeTranslation(...p)));
  corpo.add(lamp);
  return corpo;
}

// Barco da Raia de Remo: navio-monumento de tábuas marrons, proa pontuda, escotilhas, duas cabines,
// guarda-corpo e dois mastros (montado a partir de foto do Street View). Comprido em x, lateral virada para z.
function barcoRaia() {
  const g = new THREE.Group();
  const C = 26, A = 4.2, Lg = 6.5; // comprimento, altura do casco, largura
  const tabuas = textura(256, 256, (c, w, h) => {
    c.fillStyle = '#8a5a3b'; c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 16) { c.fillStyle = y % 32 ? '#7d5034' : '#93613f'; c.fillRect(0, y, w, 15); c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(0, y + 15, w, 1); }
  }, [C / 4, A / 1.2]);
  // casco: perfil lateral com fundo reto atrás e proa subindo em ponta
  const perfil = new THREE.Shape();
  perfil.moveTo(-C / 2, 0.3); perfil.lineTo(C * 0.18, 0.3); perfil.lineTo(C / 2, A); perfil.lineTo(-C / 2, A); perfil.closePath();
  const casco = new THREE.Mesh(new THREE.ExtrudeGeometry(perfil, { depth: Lg, bevelEnabled: false }), new THREE.MeshStandardMaterial({ map: tabuas, roughness: 0.85 }));
  casco.position.z = -Lg / 2; g.add(casco);
  // proa afinando: cunha na frente para não ficar "caixote"
  const madeira = mat(0x7d5034), branco = mat(0xf2f2f2), vidro = mat(0x2e3a44);
  // base de concreto
  const base = malha(G.caixa, mat(0xb9b4aa), -1, 0.15, 0); base.scale.set(C * 0.75, 0.3, Lg + 0.6); g.add(base);
  // convés
  const conves = malha(G.caixa, mat(0x6e4a32), 0, A + 0.05, 0); conves.scale.set(C, 0.1, Lg); g.add(conves);
  // escotilhas dos dois lados do casco
  for (const lado of [-1, 1]) for (let i = 0; i < 8; i++) {
    const x = -C / 2 + 4 + i * 2.4;
    const aro = malha(G.cilindro, branco, x, A * 0.6, lado * (Lg / 2 + 0.02)); aro.scale.set(0.42, 0.06, 0.42); aro.rotation.x = Math.PI / 2; g.add(aro);
    const vid = malha(G.cilindro, vidro, x, A * 0.6, lado * (Lg / 2 + 0.05)); vid.scale.set(0.3, 0.04, 0.3); vid.rotation.x = Math.PI / 2; g.add(vid);
  }
  // duas cabines com escotilhas e grade em cima
  for (const [cx, cl, ch] of [[-C * 0.05, 6, 2.2], [-C * 0.36, 4.5, 1.8]]) {
    const cab = malha(G.caixa, madeira, cx, A + ch / 2, 0); cab.scale.set(cl, ch, Lg * 0.7); g.add(cab);
    for (const lado of [-1, 1]) for (let i = 0; i < 2; i++) {
      const aro = malha(G.cilindro, branco, cx - cl / 4 + i * cl / 2, A + ch * 0.55, lado * (Lg * 0.35 + 0.02)); aro.scale.set(0.38, 0.06, 0.38); aro.rotation.x = Math.PI / 2; g.add(aro);
    }
    for (const lado of [-1, 1]) { const r = malha(G.caixa, branco, cx, A + ch + 0.55, lado * Lg * 0.33); r.scale.set(cl, 0.06, 0.06); g.add(r); }
    for (let i = 0; i <= 4; i++) for (const lado of [-1, 1]) { const p = malha(G.caixa, branco, cx - cl / 2 + (i * cl) / 4, A + ch + 0.28, lado * Lg * 0.33); p.scale.set(0.06, 0.55, 0.06); g.add(p); }
  }
  // guarda-corpo em volta do convés
  for (const lado of [-1, 1]) {
    const r = malha(G.caixa, branco, 0, A + 1.05, lado * (Lg / 2 - 0.05)); r.scale.set(C * 0.98, 0.07, 0.07); g.add(r);
    const r2 = malha(G.caixa, branco, 0, A + 0.6, lado * (Lg / 2 - 0.05)); r2.scale.set(C * 0.98, 0.05, 0.05); g.add(r2);
    for (let x = -C / 2 + 0.3; x <= C / 2 - 0.3; x += 1.6) { const p = malha(G.caixa, branco, x, A + 0.55, lado * (Lg / 2 - 0.05)); p.scale.set(0.07, 1.0, 0.07); g.add(p); }
  }
  // mastros
  for (const [mx, mh] of [[C * 0.08, 13], [-C * 0.28, 11]]) { const m = malha(G.cilindro, mat(0xcfd3d6), mx, A + mh / 2, 0); m.scale.set(0.12, mh, 0.12); g.add(m); }
  // plaquinha clara na lateral (como na foto)
  for (const lado of [-1, 1]) { const pl = malha(G.caixa, mat(0xd9c7b8), C * 0.1, A * 0.72, lado * (Lg / 2 + 0.03)); pl.scale.set(1.6, 1.0, 0.04); g.add(pl); }
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}

function colocarMarcos() {
  areasSemArvore = []; vistasLivres = [];
  const marcos = [
    [/escultura da árvore/i, () => arvoreEspacial(), null, 13],
    [/letreiro/i, () => letreiro(), null, 13],
    [/barco da raia/i, () => barcoRaia(), 'proaContraOCorredor', 15], // marcos ficam colados na rua para o corredor ver (não é a distância real)
    [/centro cultural hermenegildo/i, () => centroPiano(), null, 22]
  ];
  for (const [nome, criar, giro, distRua] of marcos) {
    const p = osm.pontos.find((q) => nome.test(q.nome));
    if (!p) continue;
    const perto = pista.pertoDe(p.x, p.z, 400);
    if (perto.dist > 250) continue;
    const obj = criar();
    if (!obj) continue;
    // marco colado na rua da prova vai um pouco para trás, para não ficar em cima da calçada
    let { x, z } = p;
    if (distRua) {
      const q = pista.em(perto.s), dx = x - q.x, dz = z - q.z, d = Math.hypot(dx, dz) || 1;
      // do lado da outra pista de uma avenida dupla, o marco vai para além dela
      const [rx, rz] = direita(q.ang), lado = Math.sign(dx * rx + dz * rz) || 1, du = duplaEm(duplas, perto.s);
      const dist = du && du.lado === lado ? Math.max(distRua, du.dist + 7 + (obj.userData.prof || 6) / 2) : distRua;
      x = q.x + (dx / d) * dist; z = q.z + (dz / d) * dist;
    } else if (perto.dist < 14) {
      const q = pista.em(perto.s), dx = x - q.x, dz = z - q.z, d = Math.hypot(dx, dz) || 1;
      const lado = d > 0.5 ? 1 : 1;
      x = q.x + (dx / d) * 14 * lado; z = q.z + (dz / d) * 14 * lado;
    }
    obj.position.set(x, pista.pertoDe(x, z).y - 0.05, z);
    areasSemArvore.push([x, z, obj.userData.raio || (distRua ? 16 : 6)]); // nenhuma árvore nasce dentro do marco
    if (obj.userData.vista) {
      // prédio comprido: nada de árvore na beira desse lado desde uns 70 m antes até o fim dele
      const q = pista.em(perto.s), [rx, rz] = direita(q.ang), lado = Math.sign((x - q.x) * rx + (z - q.z) * rz) || 1;
      vistasLivres.push([perto.s - obj.userData.vista - 70, perto.s + obj.userData.vista, lado]);
    }
    const pertoFinal = virarParaPercurso(obj, x, z);
    if (giro === 'proaContraOCorredor') {
      // como no monumento real: a proa (+x do barco) aponta para quem vem correndo, isto é, contra o sentido da prova
      const ang = pista.em(pertoFinal.s).ang;
      obj.rotation.y = Math.atan2(-Math.cos(ang), -Math.sin(ang));
    }
    obj.traverse((o) => { if (o.isMesh) o.castShadow = true; });
    grupoOSM.add(obj);
  }
}

const cacheOSM = new Map();
async function carregarOSM(distancia, pistaAlvo) {
  let osmDados;
  if (osmWorker && pistaAlvo.refLatLng) {
    // worker: JSON fetch + prepararOSM rodam fora da main thread (já pode estar pronto)
    const [lat0, lng0] = pistaAlvo.refLatLng;
    osmDados = await osmWorkerProcessar(osmDa(distancia.rotulo), lat0, lng0);
  } else {
    // fallback para navegadores sem suporte a module workers
    const arq = osmDa(distancia.rotulo);
    if (!cacheOSM.has(arq)) {
      cacheOSM.set(arq, fetch(`/osm/${arq}.json`).then((r) => (r.ok ? r.json() : null)).catch(() => null));
    }
    const dados = await cacheOSM.get(arq);
    osmDados = dados ? prepararOSM(dados, pistaAlvo.paraLocal) : null;
  }
  if (pista !== pistaAlvo) return;
  baterista.limpar();
  if (!osmDados) return carregarTravessas(distancia, pistaAlvo);
  osm = osmDados;
  // viaduto: o trecho que passa por cima de outro trecho do percurso sobe (rampas suaves); o resto fica no chão
  // percurso ajustado (modo de teste): sem o viaduto falso de duas voltas sobrepostas (ver viadutosDoPercurso)
  // Meia de São Paulo: as alturas do Minhocão e dos viadutos vêm prontas (a prova sobe, faz o retorno e volta por cima)
  const tabela = prova?.meiaSP ? TABULEIROS_SP[distancia.rotulo] : null;
  const viadutos = tabela ? pistaAlvo.elevarPorTabela(tabela) : viadutosDoPercurso(osm, pistaAlvo, { mesmaPassagem: !!distancia.ajustado });
  // elevado sobre rua (Etapa 5; só nas provas com `elevados`, hoje a Meia de Indaiatuba): a prova sobe na ponte do mapa
  // que passa por cima de uma rua, 6 m sobre ela, e o corredor sente a subida e a descida
  if (prova?.elevados && !distancia.ajustado) {
    // a rampa acaba antes da primeira rua que chega na prova (do mapa ou da camada urbana): ali a prova está no chão
    const cruz = encontrarTravessas(pistaAlvo, osm.vias).map((t) => t.s);
    viadutos.push(...elevadosSobreRuas(osm, pistaAlvo, cruz).map((t) => ({ ...t, altura: 6, rampaMax: 150, margem: 12,
      limites: [...cruz, ...ruasQueChegam(pistaAlvo, t.s0 - 200, t.s1 + 200)] })));
  }
  if (viadutos.length) {
    if (!tabela) pistaAlvo.elevar(viadutos, { altura: 7 });
    construirVisual();
    for (const e of entidades) colocar(e);
  }
  // capivara baterista no alto do primeiro elevado sobre rua (Meia de Indaiatuba)
  const elevado = viadutos.find((v) => v.sobreRua);
  if (elevado) baterista.posicionar(pistaAlvo, emEst, elevado.s0 - 150, elevado.s1 + 150);
  zonas = zonasDoPercurso(osm, pistaAlvo);
  // Ribeirão: a outra pista da avenida é a própria volta da prova. Run for Girls: a malha de ruas já desenha as duas pistas e o canteiro; por cima
  // delas o asfalto liso de 3 faixas trocava no meio da rua (km 0,3 e 1,0) e o canteiro saía verde-limão
  duplas = prova?.ribeirao ? [] : pistasDuplas(osm, pistaAlvo);
  duplasDesenhadas = prova?.maosSeparadas ? [] : duplas; // (`duplas` continua valendo para não pôr torcida, árvore e poste na outra pista)
  construirOSM();
  // sem rua transversal em cima do viaduto nem onde o percurso passa por baixo dele
  const sob = viadutos.flatMap((v) => v.sob);
  const cruzamentos = encontrarTravessas(pistaAlvo, osm.vias).map((t) => ({ ...t, carro: false }))
    .filter((t) => !(tabela && porBaixo(pistaAlvo, t.s)) && pistaAlvo.elevacao(t.s) < 0.3 && !PT.naPonte(pontes, t.s, 15) && !sob.some((v) => Math.abs(v - t.s) < 25));
  definirTravessas(prova?.terra ? travessasDaFazenda() : prova?.parque || prova?.autodromo ? [] : cruzamentos); // no parque e no autódromo não há rua cruzando nem carro; na fazenda, só os carreadores do trator
  const lista = placasDoPercurso(osm, pistaAlvo, cruzamentos);
  definirPlacas(prova?.meiaSP ? placasDaMeiaSP(lista, (s) => !porBaixo(pistaAlvo, s) && pistaAlvo.elevacao(s) < 0.3) : prova?.ribeirao ? umaPlacaPorNome(lista) : prova?.campinas ? CP.semPlacaDaSurpresa(lista) : prova?.runforgirls ? RG.semPlacaDaSurpresa(lista) : cidadeNova ? semNadaNaFrente(cidadeNova.placas(lista)) : prova?.interlagos ? lista.filter((p) => p.tipo === 'ponto' && /kart|aut[oó]dromo/i.test(p.nome)).map((p) => ({ ...p, semPlaca: true })) : lista, semaforosDoPercurso()); // Interlagos: sem placa de rua nem de praça do bairro (o aviso do Kartódromo continua). Campinas: sem a placa do ponto que virou surpresa
  if (prova?.americana) afastarPlacaDoLago(); // Corrida de Americana: a placa do lago não fica atrás da do ponto turístico
}

function atualizarOSM(dt, t) {
  const lim = [300, 220, 160][nivel];
  for (const c of chunksArvores) c.visible = Math.hypot(c.userData.centro[0] - estado.x, c.userData.centro[1] - estado.z) < lim;
  texAguaNormal.offset.set(t * 0.012, t * 0.007);
  for (const b of pedalinhos) { b.position.y = b.userData.base + Math.sin(t * 1.6 + b.userData.fase) * 0.05; b.rotation.y += dt * 0.05; }
}

// ─── PLACAS DE RUA, PONTOS DE REFERÊNCIA E SEMÁFOROS ──────────────────────────
// só existem perto do corredor: cada placa tem a própria textura com o nome, criada e descartada sob demanda

let placas = [], semaforos = [];
const grupoPlacas = new THREE.Group();
scene.add(grupoPlacas);
// cada nome aparece numa placa só (a avenida de Ribeirão repetia a cada 700 m, na ida e na volta)
const umaPlacaPorNome = (lista) => { const vistos = new Set(POR_CIMA); return lista.filter((p) => !vistos.has(p.nome) && vistos.add(p.nome)); }; // (sem placa da avenida que passa por cima, no viaduto)
const ICONE_PONTO = { parque: '🌳', lago: '🦆', monumento: '🗿', cultura: '🏛️', compras: '🛍️', pier: '🚣' };

// divide o nome em até 2 linhas equilibradas
function linhasDoNome(txt, max = 20) {
  if (txt.length <= max) return [txt];
  const p = txt.split(' ');
  let melhor = null;
  for (let i = 1; i < p.length; i++) {
    const a = p.slice(0, i).join(' '), b = p.slice(i).join(' ');
    const pior = Math.max(a.length, b.length);
    if (!melhor || pior < melhor.pior) melhor = { pior, l: [a, b] };
  }
  return melhor.l;
}

function texPlaca(linhas, fundo, rodape) {
  // 1024 px de largura e filtro anisotrópico no máximo: dá para ler de longe e de lado
  const t = textura(1024, 512, (g, w, h) => {
    g.fillStyle = fundo; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#fff'; g.lineWidth = 16;
    g.beginPath(); g.roundRect(26, 26, w - 52, h - 52, 34); g.stroke();
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const area = rodape ? h - 190 : h - 110, y0 = 55;
    let tam = linhas.length > 1 ? 160 : 200;
    const fonte = () => `800 ${tam}px "Baloo 2", "Arial Black", system-ui, sans-serif`;
    g.font = fonte();
    while (tam > 60 && Math.max(...linhas.map((l) => g.measureText(l).width)) > w - 120) { tam -= 6; g.font = fonte(); }
    const passo = Math.min(tam * 1.0, area / linhas.length);
    linhas.forEach((l, i) => g.fillText(l, w / 2, y0 + area / 2 + (i - (linhas.length - 1) / 2) * passo + 8));
    if (rodape) { g.font = `700 84px "Baloo 2", "Arial Black", system-ui, sans-serif`; g.fillText(rodape, w / 2, h - 112); }
  });
  return t;
}

// cartão marrom no pé da tela (como a placa do parque): não se confunde com os avisos do meio
let pontoTimer;
function mostrarPonto(p) {
  const el = $('#ponto');
  el.querySelector('.ico').textContent = ICONE_PONTO[p.categoria] || '📍';
  el.querySelector('b').textContent = p.nome;
  el.hidden = false;
  el.classList.remove('entra'); void el.offsetWidth; el.classList.add('entra');
  clearTimeout(pontoTimer);
  pontoTimer = setTimeout(() => { el.hidden = true; }, 4000);
}

function criarPlaca(p) {
  const g = new THREE.Group();
  const rua = p.tipo === 'rua';
  const linhas = rua ? linhasDoNome(abreviarRua(p.nome)) : linhasDoNome(`${ICONE_PONTO[p.categoria] || '📍'} ${p.nome}`, 22);
  const rodape = rua ? null : `${p.lado > 0 ? '➜' : '⬅'} ${Math.max(10, Math.round(p.dist / 10) * 10)} m`;
  const tex = texPlaca(linhas, rua ? '#1552b0' : '#7a4a22', rodape);
  const matTexto = new THREE.MeshBasicMaterial({ map: tex });
  let W, H, yc, meia;
  const modelo = rua && prop('placa');
  if (modelo) {
    // placa azul feita no Higgsfield: a chapa ocupa o alto do poste, de frente para o eixo x
    g.add(modelo);
    const tam = PROPS.placa.tamanho;
    W = tam.z * 0.9; H = tam.y * 0.38; yc = tam.y * 0.785; meia = tam.x / 2 + 0.015;
  } else {
    // placa de parque: dois mourões de madeira e chapa marrom (ou azul, se o modelo não carregou)
    W = rua ? 2.6 : 3.4; H = rua ? 1.3 : 1.8; yc = rua ? 3.0 : 2.0; meia = 0.06;
    const madeira = mat(rua ? 0x8d949c : 0x6b4423);
    for (const z of rua ? [0] : [-W / 2 + 0.2, W / 2 - 0.2]) {
      const poste = malha(G.caixa, madeira, 0, yc / 2, z); poste.scale.set(0.12, yc + H / 2, 0.12); g.add(poste);
    }
    const chapa = malha(G.caixa, mat(rua ? 0x1552b0 : 0x7a4a22), 0, yc, 0); chapa.scale.set(0.1, H + 0.12, W + 0.12); g.add(chapa);
  }
  for (const lado of [-1, 1]) {
    const t = new THREE.Mesh(new THREE.PlaneGeometry(W, H), matTexto);
    t.position.set(lado * meia, yc, 0); t.rotation.y = lado * Math.PI / 2;
    g.add(t);
  }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return g;
}

// semáforo de coluna e braço com anteparo e palas (src/objetos.js): 2 desenhos, geometria compartilhada
function criarSemaforo() { return OBJ.semaforo(); }

// cidade nova: placa de rua que caía atrás do pórtico, da bandeira dele ou da placa de hidratação vai 44 m para trás
function semNadaNaFrente(lista) {
  const arcos = [pista.total, ...Array.from({ length: Math.floor((pista.total - 150) / 1000) }, (_, i) => (i + 1) * 1000)], agua = postosDaProva(prova.rotulo);
  const tapada = (p) => arcos.some((s) => p.s > s - 14 && p.s < s + 30) || agua.some((q) => q.lado === p.lado && p.s > q.s - 6 && p.s < q.s + 30);
  return lista.map((p) => (p.tipo === 'rua' && p.s > 80 && tapada(p) ? { ...p, s: p.s - 44 } : p));
}
// o braço do semáforo tampava o pórtico de quilômetro ou o da chegada para quem vem chegando
const naFrenteDoPortico = (s) => (s > pista.total - 60) || s < 30 || (s % 1000 > 945 || s % 1000 < 12);
// metro da prova debaixo de um viaduto (ribeirao.js): a rua de cima não cruza a pista
const porBaixo = (p, s) => { if (!ribeirao) return false; const q = p.em(s); return ribeirao.ocupa(q.x, q.z, 5); };
function semaforosDoPercurso() {
  const lista = [];
  for (const [x, z] of osm.semaforos || []) {
    const perto = pista.pertoDe(x, z, 60);
    if (perto.dist > 25 || lista.some((o) => Math.abs(o.s - perto.s) < 30)) continue;
    if (cidadeNova && naFrenteDoPortico(perto.s)) continue;
    if (prova?.meiaSP && (perto.s > 2350 && perto.s < 6700 || pista.elevacao(perto.s) > 0.3 || porBaixo(pista, perto.s))) continue; // a 23 de Maio é via expressa; no elevado também não há semáforo
    lista.push({ s: perto.s, lado: 1 });
  }
  return lista;
}

function definirPlacas(lista, listaSemaforos = []) {
  limparPlacas();
  placas = lista;
  semaforos = listaSemaforos;
}

function limparPlacas() {
  for (const p of [...placas, ...semaforos]) if (p.obj) soltarPlaca(p);
  placas = []; semaforos = [];
}

function soltarPlaca(p) {
  grupoPlacas.remove(p.obj);
  // a chapa com o nome: textura, material e o plano são só desta placa (o plano ficava na placa de vídeo)
  p.obj.traverse((o) => { if (o.isMesh && o.material.map && o.material.isMeshBasicMaterial) { o.material.map.dispose(); o.material.dispose(); o.geometry.dispose(); } });
  p.obj = null;
}

function posicionarNaBeira(obj, s, lado, d) {
  const p = emEst(s);
  const [rx, rz] = direita(p.ang);
  obj.position.set(p.x + rx * lado * d, p.y, p.z + rz * lado * d);
  return p;
}

// cidade nova: na esquina em que a prova vira, a coluna do semáforo caía dentro da pista (Ipiranga com São João, Praça da República): recua
// até 24 m, para antes da curva; sem lugar, não aparece
function lugarDoSemaforo(s, lado) {
  for (let k = 0; k <= 24; k++) { const p = emEst(s - k), [rx, rz] = direita(p.ang), d = lado * (R.MEIA_RUA + 0.6); if (pista.pertoDe(p.x + rx * d, p.z + rz * d, 20).dist > R.MEIA_RUA + 0.4) return Math.max(1, s - k); }
  return 0;
}
// inspetor (poste-na-pista): coluna de cada semáforo e pernas de cada pórtico de quilômetro, no lugar em que são desenhados
function postesDaProva() {
  const l = [], poe = (tipo, s, d) => { const p = emEst(s), [rx, rz] = direita(p.ang); l.push({ tipo, s, x: p.x + rx * d, z: p.z + rz * d }); };
  for (const m of semaforos) { const s = cidadeNova && m.fora === undefined ? lugarDoSemaforo(m.s, m.lado) : m.fora ? 0 : m.s; if (s) poe('semaforo', s, m.lado * (R.MEIA_RUA + 0.6)); }
  for (let km = 1000; km < pista.total; km += 1000) for (const d of [-4.4, 4.4]) poe('portico', cidadeNova ? lugarDoPortico(km) : km, d);
  return l;
}
function atualizarPlacas(sCorredor) {
  for (const p of placas) {
    const perto = p.s > sCorredor - 30 && p.s < sCorredor + 260;
    if (perto && !p.obj && !p.semPlaca) {
      p.obj = criarPlaca(p);
      const e = posicionarNaBeira(p.obj, p.s, p.lado, R.LIMITE_CALCADA + 1.1);
      // de frente para quem vem correndo, um pouco virada para o meio da rua
      p.obj.rotation.y = -e.ang + Math.PI / 2 - p.lado * 0.35;
      // nas esquinas fechadas a placa cairia em cima de outro trecho da rua
      p.obj.visible = pista.pertoDe(p.obj.position.x, p.obj.position.z, 20).dist > R.LIMITE_CALCADA && !noAlto(p.s);
      grupoPlacas.add(p.obj);
    } else if (!perto && p.obj) soltarPlaca(p);
    if (p.tipo === 'ponto' && !p.avisado && sCorredor > (p.sPonto ?? p.s) - 5 && sCorredor < (p.sPonto ?? p.s) + 40) {
      p.avisado = true;
      mostrarPonto(p);
    }
  }
  for (const m of semaforos) {
    const perto = m.s > sCorredor - 30 && m.s < sCorredor + 260;
    if (cidadeNova && perto && m.fora === undefined) m.fora = !(m.s = lugarDoSemaforo(m.s, m.lado));
    if (perto && !m.obj && !m.fora) {
      m.obj = criarSemaforo();
      const e = posicionarNaBeira(m.obj, m.s, m.lado, R.MEIA_RUA + 0.6);
      m.obj.rotation.y = -e.ang;
      grupoPlacas.add(m.obj);
    } else if (!perto && m.obj) { grupoPlacas.remove(m.obj); m.obj = null; }
  }
}

// ─── ESTADO ───────────────────────────────────────────────────────────────────

const corredor = criarCorredor();
const estado = {
  modo: 'inicio', t: 0, tempoReal: 0, x: 0, z: 0, ang: 0, camAng: 0, s: 0, sMax: 0, d: 0, v: 0,
  y: 0, vy: 0, agachado: 0, geis: 0, gelAtivo: 0, giroPend: 0, parado: 0, voltar: false, fase: 0,
  agua: 100, pontos: 0, penal: 0, proximoSpawn: 70, proximoPosto: 1000, proximoKm: 1000,
  proximaTravessa: 140, tremor: 0, contagem: 0, kmAvisado: 0
};
let ultimaEscolha = { tipo: 'treino' };
let dadosProva = null;

function limparEntidades() {
  for (const e of entidades) {
    if (e.imCone != null) imCone?.setMatrixAt(e.imCone, M4_ESCALA0);
    else if (e.obj) scene.remove(e.obj);
    e.descartar?.(); // fazenda: geometria e textura que são só deste objeto
  }
  if (imCone && imConeIdx > 0) {
    imConeIdx = 0;
    imCone.instanceMatrix.needsUpdate = true;
  }
  entidades = [];
  postos = [];
}

// pontos de hidratação marcados no KML/GPX da prova (H1, H2…); sem marcação, a cada 2 km. O posto vale em toda
// passagem do percurso por ele (voltas repetidas, ida e volta na mesma rua: Indaiatuba 21K de 12/2026 passa duas
// vezes no H4 e no H7). Marcação a mais de POSTO_LONGE_M do percurso fica de fora: é de um traçado antigo (o mesmo
// 21K ficou com H5 e H6 no caminho de antes, a 1,4–1,9 km); sem o filtro ela cairia no ponto mais perto da rua
const POSTO_LONGE_M = 60;
function postosDaProva(rotulo) {
  const marcados = (dadosProva?.marcadores?.[rotulo] || [])
    .filter((m) => /^H\d+/i.test(m.orig || '') || /hidrat/i.test(m.name || ''))
    .flatMap((m, i) => {
      // só as passagens pela mesma rua do marcador (a outra pista da avenida ou uma rua vizinha ficam de fora)
      const qs = pista.passagensPerto(m.la, m.lo, POSTO_LONGE_M), perto = Math.min(...qs.map((q) => Math.abs(q.d)));
      return qs.filter((q) => Math.abs(q.d) <= perto + 10).map((q) => ({ s: q.s, lado: Math.abs(q.d) > 2 ? Math.sign(q.d) : (i % 2 ? -1 : 1) }));
    })
    .filter((m) => m.s > 60 && m.s < pista.total - 60)
    .sort((a, b) => a.s - b.s);
  if (marcados.length) return marcados;
  const lista = [];
  for (let s = R.POSTO_PADRAO_M, i = 0; s < pista.total - 300; s += R.POSTO_PADRAO_M, i++) lista.push({ s, lado: i % 2 ? -1 : 1 });
  return lista;
}

// montagem da corrida em etapas (o mesmo código, na mesma ordem): entre uma etapa e outra a tela de carregamento
// pode se atualizar; cada pausa diz o que vem a seguir. prepararPercurso roda tudo de uma vez, como sempre
let osmPronto = null; // ruas do mapa (chegam depois, de forma assíncrona)
// Ribeirão 10K (`voltas`): a que metro da pista o corredor passa de novo pela largada
function metrosDaVolta({ rotulo, percurso }) {
  const cfg = PROVAS.find((p) => p.slug === PROVA_SLUG); if (!cfg?.ribeirao || !cfg.voltas?.[rotulo]) return 0;
  const p = pista.passagensPerto(percurso[0][0], percurso[0][1], 20); return p.length > 1 ? p[1].s - p[0].s : 0;
}
// torcida, asfalto e calçada de foto: só na prova e na distância marcadas em PROVAS e com os arquivos já baixados
const mundoVivoDe = (rotulo) => { const m = fichaDa(rotulo)?.mundoVivo; return m?.em.includes(rotulo) && CF.chaoPronto() ? m : null; };
function* passosDoPercurso(escolha) {
  ultimaEscolha = escolha;
  barcoViking = null; // volta a ser montado com o mapa (só na Vikings Run)
  limparEntidades();
  limparPlacas();
  // a torcida é da pista que está saindo: com ela montada, o cenário antigo era reposicionado na pista nova (em definirTravessas) e, voltando
  // de Ribeirão ou Piracicaba para o início, quebrava no meio: a tela ficava presa no resultado
  torcidaNova?.descartar(); torcidaNova = null;
  if (escolha.tipo === 'prova') {
    pista = new PistaReal(escolha.distancia.percurso, { exagero: PROVAS.find((p) => p.slug === PROVA_SLUG)?.relevo ?? 1.6,
      janela: escolha.distancia.ajustado ? JANELA_AJUSTADO : escolha.distancia.separadas ? JANELA_SEPARADAS : null }); // percurso ajustado (teste): projeção com janela curta
    uVoltaF1.value = IE.comprimentoDaVolta(pista.total); // zonas de freada da pista de Interlagos repetem a cada volta
    const ruas = escolha.distancia.ruas;
    const curvaAutomatica = !!PROVAS.find((p) => p.slug === PROVA_SLUG)?.curvaAutomaticaEm?.includes(escolha.distancia.rotulo); // só nas distâncias que têm retorno em U
    prova = { nome: dadosProva.nome, rotulo: escolha.distancia.rotulo, total: pista.total, ajustado: !!escolha.distancia.ajustado,
      parque: !!PROVAS.find((p) => p.slug === PROVA_SLUG)?.parque,
      autodromo: !!PROVAS.find((p) => p.slug === PROVA_SLUG)?.autodromo,
      vikings: !!PROVAS.find((p) => p.slug === PROVA_SLUG)?.vikings,
      noite: !!PROVAS.find((p) => p.slug === PROVA_SLUG)?.noite,
      ribeirao: !!PROVAS.find((p) => p.slug === PROVA_SLUG)?.ribeirao,
      meiaSP: !!PROVAS.find((p) => p.slug === PROVA_SLUG)?.meiaSP,
      mundoVivo: mundoVivoDe(escolha.distancia.rotulo), // torcida, asfalto e calçada novos (já baixados em largar)
      voltaM: metrosDaVolta(escolha.distancia), // m da pista em que a segunda volta começa (0 = prova de uma volta)
      interlagos: !!PROVAS.find((p) => p.slug === PROVA_SLUG)?.interlagos,
      terra: !!PROVAS.find((p) => p.slug === PROVA_SLUG)?.terra,
      retornoGuiado: !!PROVAS.find((p) => p.slug === PROVA_SLUG)?.retornoGuiado || curvaAutomatica,
      americana: !!PROVAS.find((p) => p.slug === PROVA_SLUG)?.americana,
      campinas: !!PROVAS.find((p) => p.slug === PROVA_SLUG)?.campinas,
      runforgirls: !!PROVAS.find((p) => p.slug === PROVA_SLUG)?.runforgirls,
      piracicaba: !!PROVAS.find((p) => p.slug === PROVA_SLUG)?.piracicaba, // pontos da cidade ao lado da prova (src/piracicaba.js)
      curvasSeguras: !!PROVAS.find((p) => p.slug === PROVA_SLUG)?.curvasSeguras || curvaAutomatica,
      calcadaCede: !!PROVAS.find((p) => p.slug === PROVA_SLUG)?.calcadaCede, // a calçada não passa por cima do asfalto de outra passagem
      maosSeparadas: !!PROVAS.find((p) => p.slug === PROVA_SLUG)?.maosSeparadas, // ida e volta em mãos separadas (separar-ida-volta.mjs)
      separadas: !!escolha.distancia.separadas, // até quatro passagens pela mesma avenida, cada uma na sua mão (21K, 30K e 42K de Piracicaba)
      elevados: !!PROVAS.find((p) => p.slug === PROVA_SLUG)?.elevados,
      cruzamentosLimpos: !!PROVAS.find((p) => p.slug === PROVA_SLUG)?.cruzamentosLimpos,
      // desenho das ruas do mapa (teste): só se o arquivo foi feito para esta mesma pista
      ruasOSM: ruas && Math.abs(ruas.pistaTotal - pista.total) < 0.5 ? ruas : null };
    montarMundo(escolha);
  } else {
    pista = new PistaReta();
    prova = null;
    montarMundo(null);
  }
  yield 'Desenhando a pista…';
  definirFaixas(prova ? prova.nome : 'CORRIDA DE RUA');
  osm = null; zonas = null; duplas = []; duplasDesenhadas = [];
  construirVisual();
  yield 'Colocando as ruas em volta…';
  construirOSM();
  definirTravessas([]);
  yield 'Montando o cenário…';
  construirCenario();
  yield 'Colocando pórticos e postos de água…';
  osmPronto = null;
  if (prova) {
    // percurso em circuito (chegada no mesmo lugar da largada): um pórtico só, "LARGADA · CHEGADA"
    const ini = emEst(6), fim = emEst(pista.total), mesmoLugar = Math.hypot(ini.x - fim.x, ini.z - fim.z) < 40 && !chegadaAoLado(prova);
    // fazenda: arco de eucalipto com tábua no lugar do pórtico azul e estacas de madeira nos km (nada sobre a pista)
    const arco = prova.terra ? arcoRustico : portico;
    // (Interlagos: o pórtico aparece em toda passagem pela linha, não só na largada e na chegada)
    const passagens = [pista.total]; if (prova.interlagos) { const V = IE.comprimentoDaVolta(pista.total); for (let s = V; s < pista.total - 60; s += V) passagens.push(s); }
    if (prova.voltaM) passagens.push(prova.voltaM + 6); // Ribeirão 10K: o pórtico também na virada da volta
    const kmDuplo = new Set(), duplo = !mesmoLugar && !!porticoDuplo(4, ['LARGADA', '#1fae5b', '#ffffff'], ['CHEGADA', '#e63946', '#ffffff']);
    if (autodromo) for (let km = 1; km * 2000 < pista.total; km++) { const v = (autodromo.parDe(km * 1000)?.sVolta ?? 1) / 1000, k2 = Math.round(v); if (Math.abs(v - k2) < 0.008 && k2 > km && porticoDuplo(km * 1000, [`${km} KM`, '#ffd21f', '#0b1d3a'], [`${k2} KM`, '#ffd21f', '#0b1d3a'])) kmDuplo.add(km).add(k2); }
    if (duplo); else if (mesmoLugar) arco(6, 'LARGADA · CHEGADA', { cor: '#1fae5b', corTexto: '#ffffff' }).sAlt = passagens;
    else arco(6, 'LARGADA', { cor: '#1fae5b', corTexto: '#ffffff' });
    for (let km = 1; km * 1000 < pista.total - 150; km++) if (!kmDuplo.has(km)) (prova.terra ? estacaKm : portico)(km * 1000, `${km} KM`);
    if (!mesmoLugar && !duplo) arco(pista.total, 'CHEGADA', { cor: '#e63946', corTexto: '#ffffff' });
    const tapete = tapeteChip(6); if (!mesmoLugar) tapeteChip(pista.total); else if (tapete) tapete.sAlt = passagens;
    for (let km = 1; km * 1000 < pista.total - 300; km += 2) { // (mãos separadas: à esquerda é a pista da volta)
      const q = prova.separadas ? lugarNaBeira(km * 1000 + 18, 1, [[0, R.LIMITE_CALCADA - 0.4]], 5) : { s: km * 1000 + 18, lado: !prova.maosSeparadas && Math.random() < 0.5 ? -1 : 1 };
      if (q) fotografo(q.s, q.lado);
    }
    // mãos separadas (Run for Girls): 50% da prova é a ponta da meia-volta do 5K; a ambulância fica 60 m antes, à direita
    if (prova.maosSeparadas) ambulancia(pista.total * 0.5 - 60, 1);
    else { const sa = pista.total * 0.5, du = duplaEm(duplas, sa); ambulancia(sa, du ? -du.lado : (Math.random() < 0.5 ? -1 : 1)); }
    for (const p of postosDaProva(prova.rotulo)) { const q = prova.separadas && lugarNaBeira(p.s, p.lado, PECAS_DO_POSTO) || p; postoHidratacao(q.s, q.lado); }
    prepararFazenda(); // prova na terra: elementos da fazenda (depois dos postos, que tiram os que caem perto deles)
    prepararAmericana(); // Corrida de Americana: onde ficam as três surpresas (desenhadas com o mapa, em construirOSM)
    prepararCampinas(); // Corrida de Campinas: onde ficam as surpresas (desenhadas com o mapa, em construirOSM)
    prepararRfg(); // Run for Girls: idem
    desenharMapaBase();
    osmPronto = carregarOSM(escolha.distancia, pista);
  }
  if (!prova) { prepararFazenda(); prepararAmericana(); prepararCampinas(); prepararRfg(); } // limpa a da prova anterior
  $('#mapa').hidden = !prova;
}
// mãos separadas: a chegada fica na pista ao lado da largada (10,5 m). O pórtico único ficava só em cima da largada, e quem chegava passava ao lado dele
const chegadaAoLado = (cfg) => { if (!cfg?.maosSeparadas || !Number.isFinite(pista?.total)) return false; const a = pista.em(0), b = pista.em(pista.total); return Math.hypot(a.x - b.x, a.z - b.z) > 6; };
// relevo real (src/mundoReal.js): só na prova que tem `mundo` em PROVAS e com os dados já baixados (prepararDadosMundo).
// O chão, a mata, o capim e os açudes vêm dos dados; a estrada e a jogabilidade continuam as do jogo. A altura do desenho
// do percurso passa a ser a do leito da estrada no relevo (a inclinação da corrida continua vindo do GPS)
function montarMundo(escolha, semCidade = false) {
  let naCidade = false;
  vistasRio = []; pontes = escolha ? PT.pontesDaProva(pista, fichaDa(escolha.distancia.rotulo)?.pontesDoRio) : [];
  autodromo?.descartar(); autodromo = null; mundo?.descartar(); mundo = null; urbano?.descartar(); urbano = null; cidadeNova?.descartar(); cidadeNova = null; meiaSP?.descartar(); meiaSP = null; sombraSP?.descartar(); sombraSP = null; segredos.limpar(); pira.limpar(); ribeirao?.descartar(); ribeirao = null; lugaresPosto = []; definirTabuleirosDeFora(null);
  const base = escolha && fichaDa(escolha.distancia.rotulo)?.mundo, dados = base && dadosProntos(base);
  if (dados) {
    try {
      const cfg = fichaDa(escolha.distancia.rotulo);
      // surpresas de Americana (fábrica, lago, trilho) e de Campinas (concha, planetário, bonde, lagoa...): as faixas de
      // prepararAmericana / prepararCampinas, calculadas já aqui; nada da reconstrução (casa, casinha do satélite, árvore
      // da mata) em cima delas
      const faixasAm = cfg?.americana ? AM.faixasDasSurpresas(AM.surpresasDaProva(pista, escolha.distancia.rotulo))
        : cfg?.campinas ? CP.faixasDasSurpresas(CP.surpresasDaProva(pista, escolha.distancia.rotulo))
        : cfg?.runforgirls ? RG.faixasDasSurpresas(RG.surpresasDaProva(pista, escolha.distancia.rotulo)) : null;
      const naSurpresa = (x, z, folga = 0) => !!faixasAm?.length && AM.ocupado(pista, faixasAm, x, z, folga + 3);
      definirGfx2(PROVA_SLUG); // ?gfx=2 na Meia de Indaiatuba: prova de conceito gráfica
      const cid = !semCidade && usaCidadeNova(cfg) && cidadePronta(cfg.cidade3d);
      lugaresPosto = lugaresDosPostos(pista, POSTOS[PROVA_SLUG]);
      if (cfg?.piracicaba) pira.definir(); // antes do mundo: casa, árvore e torcida deixam o lugar livre
      mundo = criarMundo({ soNasQuinas: !!cid || !!cfg?.rioNoPercurso, semPredios: !!cid || !!cfg?.chaoLimpo, noite: !!cid && !!cfg.noite, gfx2: gfx2(), scene, dados, pista, percurso: escolha.distancia.percurso, rotulo: escolha.distancia.rotulo, nivel, semArvore: () => areasSemArvore,
        cidade: !cfg?.terra, bloqueado: cfg?.terra ? semArvoreNaTerra : faixasAm ? (x, z, f) => semArvoreNaCidade(x, z, f) || naSurpresa(x, z, f) : cfg?.interlagos ? (x, z, f) => semArvoreNaCidade(x, z, f) || arvoreNaRuaDaMalha(x, z, 1) : semArvoreNaCidade, semCasa: (x, z) => !!urbano?.cobre(x, z) || !!cidadeNova?.ocupa(x, z) || noPosto(lugaresPosto, x, z, 5) || (!!cfg?.piracicaba && pira.ocupaPonto(x, z, 6)),
        lagos: URBANO && cfg?.urbano ? urbanoPronto(cfg.urbano)?.aguas : null, vaos: [...vaosDoParque(), ...vaosDoRio()], leitoDoPercurso: !!cfg?.leitoDoPercurso, corDaAgua: cfg?.corDaAgua, beiraDagua: !!cfg?.beiraDagua, rioEmDesnivel: !!cfg?.rioEmDesnivel, rioNoPercurso: !!cfg?.rioNoPercurso, curvasFechadas: !!cfg?.curvasFechadas,
        matas: cfg?.interlagos ? (x, z) => arvoreDeInterlagos(x, z) : null,
        circuito: !!cfg?.interlagos, encostasSuaves: !!cfg?.interlagos || !!cfg?.encostasSuaves, passadasNivel: cfg?.passadasNivel || 1, buscaLarga: !!cfg?.buscaLarga,
        retasLisas: cfg?.interlagos ? { volta: IE.comprimentoDaVolta(pista.total), trechos: [[IE.TRECHOS.retaInicio, 540]] } : null });
      // (viaduto/elevado: o desenho sobe por cima do leito do relevo real)
      if (cfg?.vistaDoRio) vistasRio = PT.vistasDoRio(pista, (x, z) => mundo.aguaEm(x, z) > mundo.altura(x, z) + 0.2);
      pista.yChao = pista.vale ? mundo.alturasPista.map((v, i) => v - pista.vale[i]) : mundo.alturasPista; pista.y = pista.elev ? pista.yChao.map((v, i) => v + pista.elev[i]) : pista.yChao;
      let urb = URBANO && cfg?.urbano && urbanoPronto(cfg.urbano, cfg.malhaDe?.[escolha.distancia.rotulo] || escolha.distancia.rotulo);
      if ((cfg?.ribeirao || cfg?.viadutosPorCima) && urb) { ribeirao = prepararRibeirao({ dados: urb, mundo, pista }); if (cfg.ribeirao) segredos.definir(); } // canal no canteiro e viadutos por cima da prova
      if (cid) { naCidade = true; cidadeNova = criarCidade({ scene, renderer, mundo, pista, dados: cid, nivel }); if (urb) urb = cidadeNova.semAArea(urb); }
      if (cfg?.meiaSP && meiaSPPronta()) meiaSP = criarMeiaSP({ scene, pista, mundo, nivel, maos: MAOS_SP }), meiaSP.nivelarPraca(); // antes das ruas; montada junto com o mapa (construirOSM): as árvores desviam dos prédios
      // fimProva: linha final (não em circuito, onde a chegada cai na largada); a malha unificada não é cortada depois dela
      const ini = pista.em(0), fim = Number.isFinite(pista.total) ? pista.em(pista.total) : ini, circuito = Math.hypot(ini.x - fim.x, ini.z - fim.z) < 40 && !(cfg?.leitoDoPercurso && chegadaAoLado(cfg));
      if (urb) urbano = criarConstrucoesUrbanas({ chaoFoto: prova.mundoVivo ? CF : null, beiraClara: !!cfg?.maosSeparadas || !!cfg?.meiaSP, gfx2: gfx2(), scene, mundo, dados: urb, nivel, rustico: !!cfg?.terra, autodromo: !!cfg?.interlagos, livreDasRuas: cfg?.interlagos ? IE.livreDasEstruturas(pista) : null, evitar: foraDosPostos(naCidade ? (x, z, f = 0) => cidadeNova.naPonta(x, z, 9 + f) : faixasAm ? naSurpresa : ribeirao ? (x, z, f = 0) => ribeirao.ocupa(x, z, f) : cfg?.piracicaba ? (x, z, f = 0) => pira.ocupaPonto(x, z, f + 3) : cfg?.interlagos ? dentroDeInterlagos : null), corredor: Array.from(pista.x, (x, i) => [x, pista.z[i]]), fimProva: circuito ? null : pista.total });
      cidadeNova?.montar();
      if (ribeirao) { ribeirao.montar({ scene, nivel, livreDasRuas: (x, z, f) => !arvoreNaRuaDaMalha(x, z, f), piso: (x, z) => urbano?.alturaPisoMalha(x, z) ?? null }); definirTabuleirosDeFora(ribeirao.tabuleiros()); if (cfg.ribeirao) segredos.montar(); }
      if (cfg?.piracicaba) pira.montar();
      if (cfg?.vikings && cfg.mundoVivo) autodromo = criarAutodromo({ scene, mundo, pista, pistas: dados.D.pistas, nivel, matAsfalto: matPistaTrackday });
    } catch (e) {
      if (naCidade) { // só a cidade falhou: remonta sem ela e o Mundo Real continua
        console.warn('cidade nova (fica o cenário original):', e); try { cidadeNova?.descartar(); } catch { /* montada pela metade */ } cidadeNova = null; return montarMundo(escolha, true);
      }
      console.warn('mundo real:', e); autodromo?.descartar(); autodromo = null; segredos.limpar(); pira.limpar(); ribeirao?.descartar(); ribeirao = null; lugaresPosto = []; definirTabuleirosDeFora(null); cidadeNova?.descartar(); cidadeNova = null; urbano?.descartar(); urbano = null; mundo?.descartar?.(); mundo = null;
    }
  }
  if (!mundo && escolha && pista?.paraLocal) lugaresPosto = lugaresDosPostos(pista, POSTOS[PROVA_SLUG]); // sem o Mundo Real (Sorocaba, ou sem rede): mesmo lote, no chão plano
  ruaReal(!!mundo && !PROVAS.find((p) => p.slug === PROVA_SLUG)?.terra);
  chaoDeFoto(!!mundo && !!escolha && !!prova?.mundoVivo);
  ajustarVista(estado.clima);
}
// reconstrução urbana ligada e com os dados desta prova já baixados (as ruas transversais vêm dela)
function urbanoNaProva() {
  const cfg = URBANO && fichaDa(prova?.rotulo);
  return !!(cfg?.urbano && urbanoPronto(cfg.urbano));
}
// Mundo Real na terra (Rústica): nenhuma árvore nem capim no lote da reconstrução urbana nem no asfalto da malha unificada
// (a mata do satélite chega até a rodovia ao lado da largada e da chegada: havia árvore no meio do asfalto, 6K 6,1 km).
// O tronco e mais `folga` metros em cruz
const arvoreNaRuaDaMalha = (x, z, folga = 0) => !!urbano?.comMalha && (pontes.length > 0 && PT.sobPonteVizinha(urbano.pontesDaMalha(), x, z, folga + 3)
  || [[0, 0], [folga, 0], [-folga, 0], [0, folga], [0, -folga]].some(([dx, dz]) => urbano.noLeitoDaMalha(x + dx, z + dz)));
function semArvoreNaTerra(x, z, folga = 0) {
  if (!urbano) return false;
  return urbano.ocupa(x, z, folga) || arvoreNaRuaDaMalha(x, z, folga);
}
// Mundo Real na cidade: nenhuma árvore dentro de prédio do mapa nem na boca das ruas que cruzam a prova
let idxPredios = null;
let mapaArvInterlagos = null;
function arvoreDeInterlagos(x, z, folga = 0) {
  if (mapaArvInterlagos?.pista !== pista) mapaArvInterlagos = { pista, tem: IA.mapaDeArvores((la, lo) => pista.paraLocal(la, lo)) };
  // encosta íngreme (mais de 30%) também vira mata: a foto do satélite esticada nela parecia um paredão verde liso (2,4 km)
  const encosta = () => { if (!mundo) return false; const h = (dx, dz) => mundo.altura(x + dx, z + dz); return Math.hypot(h(4, 0) - h(-4, 0), h(0, 4) - h(0, -4)) / 8 > 0.3; };
  if (!mapaArvInterlagos.tem(x, z) && !encosta()) return false;
  const p = pista.pertoDe(x, z, 40);
  if (p.dist < 20 + folga) return false;
  if (interlagos?.plano) {
    const e = pista.em(p.s), lado = Math.sign((x - e.x) * Math.cos(e.ang) + (z - e.z) * Math.sin(e.ang)) || 1;
    if (IE.ocupado(interlagos.plano, IE.mod(p.s, interlagos.plano.volta), lado * (p.dist + folga))) return false;
  }
  return true;
}
// ruas do mapa numa grade de 25 m: (x, z) está a menos de r do eixo de alguma? (na cidade nova a mata do satélite nascia no asfalto)
let idxRuas = null;
function noAsfaltoDoMapa(x, z, r) {
  if (idxRuas?.osm !== osm) {
    const g = new Map(); for (const rua of osm.ruas) for (let i = 1; i < rua.pts.length; i++) { const [ax, az] = rua.pts[i - 1], [bx, bz] = rua.pts[i];
      for (let a = Math.floor((Math.min(ax, bx) - 8) / 25); a <= Math.floor((Math.max(ax, bx) + 8) / 25); a++) for (let c = Math.floor((Math.min(az, bz) - 8) / 25); c <= Math.floor((Math.max(az, bz) + 8) / 25); c++) { const k = a * 100003 + c; if (!g.has(k)) g.set(k, []); g.get(k).push([ax, az, bx - ax, bz - az]); } }
    idxRuas = { osm, g };
  }
  return (idxRuas.g.get(Math.floor(x / 25) * 100003 + Math.floor(z / 25)) || []).some(([ax, az, dx, dz]) => { const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - ax - dx * t, z - az - dz * t) < r; });
}
function semArvoreNaCidade(x, z, folga = 0) {
  if (cidadeNova?.ocupa(x, z)) return true; // as árvores da área nova são as dela
  if (meiaSP && !plantandoSP && meiaSP.semMata(x, z)) return true; // perto da prova as árvores são as da referência
  if (ribeirao?.ocupa(x, z, folga)) return true; // nem dentro do canal nem debaixo do viaduto
  if (noPosto(lugaresPosto, x, z, 1 + folga)) return true; // nem no lote dos postos
  if (prova?.piracicaba && pira.ocupaPonto(x, z, Math.min(2, folga))) return true; // nem no Engenho nem na frente dos outros pontos de Piracicaba
  if (ribeirao && segredos.ocupaPonto(x, z, Math.min(1, folga))) return true; // nem na frente dos segredos de Ribeirão
  // Interlagos: no autódromo só nas matas, fileiras e árvores do mapa (src/interlagosArvores.js), a 20 m ou mais da pista e
  // fora das arquibancadas e prédios; o resto do autódromo fica sem árvore (pedido do dono)
  if (PROVAS.find((q) => q.slug === PROVA_SLUG)?.interlagos && pista?.pertoDe(x, z, 170)) return !arvoreDeInterlagos(x, z, folga);
  if (noPosto(lugaresPosto, x, z, 1 + folga)) return true; // nem no lote dos postos
  if (urbano?.ocupa(x, z, folga)) return true; // lote da reconstrução urbana: nada de árvore em cima (as casinhas saem pela área toda, em semCasa)
  if (arvoreNaRuaDaMalha(x, z, folga)) return true; // nem no asfalto da malha unificada (Meia 6K, 4,42 km: árvores no meio da rua)
  if (!osm) return false;
  if (cidadeNova && noAsfaltoDoMapa(x, z, 6 + folga)) return true;
  if (idxPredios?.osm !== osm) {
    const g = new Map();
    for (const b of osm.predios) {
      let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
      for (const [px, pz] of b.pts) { x0 = Math.min(x0, px); z0 = Math.min(z0, pz); x1 = Math.max(x1, px); z1 = Math.max(z1, pz); }
      const it = { b, x0: x0 - 2, z0: z0 - 2, x1: x1 + 2, z1: z1 + 2 };
      for (let a = Math.floor(it.x0 / 25); a <= Math.floor(it.x1 / 25); a++) for (let c = Math.floor(it.z0 / 25); c <= Math.floor(it.z1 / 25); c++) {
        const k = a * 100003 + c; if (!g.has(k)) g.set(k, []); g.get(k).push(it);
      }
    }
    idxPredios = { osm, g };
  }
  for (const it of idxPredios.g.get(Math.floor(x / 25) * 100003 + Math.floor(z / 25)) || []) {
    if (x < it.x0 - folga || x > it.x1 + folga || z < it.z0 - folga || z > it.z1 + folga) continue;
    const r = 2 + folga; // dentro ou a menos de 2 m (+ folga) da parede: o ponto e quatro vizinhos
    if ([[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].some(([dx, dz]) => pontoNoPoligono(x + dx, z + dz, it.b.pts))) return true;
  }
  const pp = pista.pertoDe(x, z, 45);
  return !!pp && pp.dist < 42 && travessas.some((t) => Math.abs(t.s - pp.s) < 6 + (t.vao || 0) / 2);
}
// com o relevo real a vista vai longe (neblina de 220 m a 2,4 km); nas outras provas fica a de sempre (80–230 m)
function ajustarVista(clima) {
  const far = mundo ? 5000 : 700;
  if (camera.far !== far) { camera.far = far; camera.updateProjectionMatrix(); }
  if (mundo) { const chuva = !!clima?.chuva; scene.fog.near = chuva ? 90 : 220; scene.fog.far = chuva ? 700 : 2400; if (gfx2()) scene.fog.near = -scene.fog.near; } // ?gfx=2: near < 0 liga a perspectiva aérea
  luzDoMundo(clima);
}
// relevo real: a mesma luz da prévia /rustica-nova/ (sol de janeiro às 7h20, baixo, a leste-sudeste; luz ambiente de
// céu sem o disco do sol; pouca luz de hemisfério). Com a luz do jogo o capim perto ficava verde-claro e não
// combinava com o verde do satélite atrás. Nas outras provas volta a luz de sempre
// Meia de São Paulo: manhã de sol a nordeste, mais alto (48°) e mais dourado, sombra puxada para o roxo e chão de cidade (asfalto quente, calçada
// creme) no lugar do cinza-azulado. As sombras compridas de prédio e árvore são as de src/sombraLonga.js
LUZ.dirSP = new THREE.Vector3().setFromSphericalCoords(1, THREE.MathUtils.degToRad(42), THREE.MathUtils.degToRad(130));
const TONS_SP = [[() => matRua, [1.02, 1, 1.03]], [() => matRuaFaixas, [1.02, 1, 1.03]], [() => matRuaOutra, [1.02, 1, 1.03]], [() => matRuaOSM, [1.02, 1, 1.03]], [() => matRuaOSMToco, [1.02, 1, 1.03]],
  [() => matCalcada, [1, 0.86, 0.72]], [() => matCalcadaOSM, [1, 0.86, 0.72]], [() => matCalcadaLisa, [1, 0.88, 0.76]]];
function corDeSaoPaulo(ligar) {
  for (const [qual, [r, g, b]] of TONS_SP) { const m = qual(), d = m.userData; if (d.tomSP) m.color.copy(d.tomSP); d.tomSP = null; if (ligar) { d.tomSP = m.color.clone(); m.color.r *= r; m.color.g *= g; m.color.b *= b; } }
}
function luzDeSaoPaulo(fechado) {
  if (!LUZ.envSP) {
    const pm = new THREE.PMREMGenerator(renderer), cena = new THREE.Scene(), esf = new THREE.SphereGeometry(500, 32, 16), cores = [], cc = new THREE.Color(), v = new THREE.Vector3(), zen = new THREE.Color(0x94a0c4), hor = new THREE.Color(0xf0dccb), lado = new THREE.Color(0xffd6a4);
    for (let i = 0; i < esf.attributes.position.count; i++) { v.fromBufferAttribute(esf.attributes.position, i).normalize(); cc.copy(hor).lerp(zen, Math.pow(Math.max(v.y, 0), 0.6)).lerp(lado, Math.max(0, v.dot(LUZ.dirSP)) ** 4 * 0.6); cores.push(cc.r, cc.g, cc.b); }
    esf.setAttribute('color', new THREE.Float32BufferAttribute(cores, 3));
    const mb = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide }), mc = new THREE.MeshBasicMaterial({ color: 0x5a4636 }), chao = new THREE.Mesh(new THREE.CircleGeometry(300, 16).rotateX(-Math.PI / 2), mc); chao.position.y = -2; cena.add(new THREE.Mesh(esf, mb), chao);
    LUZ.envSP = pm.fromScene(cena, 0.04, 0.1, 1000).texture; pm.dispose(); esf.dispose(); chao.geometry.dispose(); mb.dispose(); mc.dispose();
  }
  scene.environment = LUZ.envSP; scene.environmentIntensity = 1.0;
  hemi.color.set(0xf0e2d2); hemi.groundColor.set(0xa8876a); hemi.intensity = 0.7;
  sol.color.set(0xffdfb4); sol.intensity = 3.8 * (1 - 0.6 * fechado); SOL_OFFSET.copy(LUZ.dirSP).multiplyScalar(SOL_PADRAO.length());
  renderer.toneMappingExposure = 1.02; forcaDaSombraLonga(1 - 0.75 * fechado); corDeSaoPaulo(true);
}
function luzDoMundo(clima) {
  const fechado = clima ? Math.max(0, (clima.nuvens - 0.5) / 0.5) : 0;
  if (mundo) {
    if (prova?.meiaSP) { luzDeSaoPaulo(fechado); ceu.material.uniforms.uSol.value.copy(SOL_OFFSET).normalize(); luzDaNoite(); return; }
    corDeSaoPaulo(false);
    if (!LUZ.envMundo) {
      const pm = new THREE.PMREMGenerator(renderer), cena = new THREE.Scene(), dirSol = new THREE.Vector3().setFromSphericalCoords(1, THREE.MathUtils.degToRad(62), THREE.MathUtils.degToRad(112));
      const esf = new THREE.SphereGeometry(500, 32, 16), cores = [], cc = new THREE.Color(), v = new THREE.Vector3();
      const zen = new THREE.Color(0x5d8fd0), hor = new THREE.Color(0xd8e2ea), lado = new THREE.Color(0xf2dcc0);
      for (let i = 0; i < esf.attributes.position.count; i++) {
        v.fromBufferAttribute(esf.attributes.position, i).normalize();
        cc.copy(hor).lerp(zen, Math.pow(Math.max(v.y, 0), 0.6)).lerp(lado, Math.max(0, v.dot(dirSol)) ** 4 * 0.6);
        cores.push(cc.r, cc.g, cc.b);
      }
      esf.setAttribute('color', new THREE.Float32BufferAttribute(cores, 3));
      const mb = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide }), mc = new THREE.MeshBasicMaterial({ color: 0x3a3a1e });
      cena.add(new THREE.Mesh(esf, mb));
      const chaoAmb = new THREE.Mesh(new THREE.CircleGeometry(300, 16).rotateX(-Math.PI / 2), mc); chaoAmb.position.y = -2; cena.add(chaoAmb);
      LUZ.envMundo = pm.fromScene(cena, 0.04, 0.1, 1000).texture; LUZ.dirSol = dirSol;
      pm.dispose(); esf.dispose(); chaoAmb.geometry.dispose(); mb.dispose(); mc.dispose();
    }
    scene.environment = LUZ.envMundo; scene.environmentIntensity = 1.1;
    hemi.color.set(0xbfd4ef); hemi.groundColor.set(0x4a4a2a); hemi.intensity = 0.3;
    sol.color.set(0xffe2c0); sol.intensity = 3.2 * (1 - 0.6 * fechado);
    SOL_OFFSET.copy(LUZ.dirSol).multiplyScalar(SOL_PADRAO.length());
    if (gfx2()) { // ?gfx=2: a luz ambiente sai do próprio céu (cores, nuvens e sol do clima) e o sol perde cor no nublado
      ceu.material.uniforms.uSol.value.copy(SOL_OFFSET).normalize();
      const chave = (clima?.id || 'padrao') + ':' + fechado.toFixed(2);
      if (LUZ.chaveCeu !== chave) { LUZ.envCeu?.dispose(); LUZ.envCeu = ambienteDoCeu(renderer, ceu); LUZ.chaveCeu = chave; }
      scene.environment = LUZ.envCeu; scene.environmentIntensity = 1.35 - 0.2 * fechado;
      hemi.color.set(0xf2f4f6); hemi.groundColor.set(0x5a5c50); hemi.intensity = 0.3;
      renderer.toneMappingExposure = 1.08; // devolve o brilho que o ambiente mais neutro tira // pouco hemisfério: a cor do ambiente vem do céu
      sol.color.set(0xfff0de).lerp(new THREE.Color(0xdde3ea), fechado);
    }
    renderer.toneMappingExposure = 1.0;
  } else {
    corDeSaoPaulo(false);
    scene.environment = LUZ.env; scene.environmentIntensity = 0.3;
    hemi.color.set(0xcfe8ff); hemi.groundColor.set(0x55703f); hemi.intensity = 0.95;
    sol.color.set(0xffe9c4); sol.intensity = 3.25 * (1 - 0.6 * fechado);
    SOL_OFFSET.copy(SOL_PADRAO);
    renderer.toneMappingExposure = 0.97;
  }
  ceu.material.uniforms.uSol.value.copy(SOL_OFFSET).normalize();
  luzDaNoite();
}
// prova à noite (`noite` em PROVAS, Corrida da Virada): céu azul-marinho com o clarão da cidade no horizonte, luar
// frio, janelas dos prédios acesas (parte delas, quente ou fria) e uma luz de poste que acompanha o corredor, para a
// pista continuar legível. Roda no fim de luzDoMundo (depois de aplicarClima) e é desfeita nas outras provas
const texJanelasNoite = textura(128, 256, (g, w, h) => {
  g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
  let k = 11; const rnd = () => (k = (k * 16807) % 2147483647) / 2147483647;
  for (let y = 12; y < h; y += 32) for (let x = 10; x < w; x += 30) {
    const r = rnd(); if (r > 0.42) continue;
    g.fillStyle = r < 0.08 ? '#9fe7ff' : r < 0.3 ? '#ffd58a' : '#fff1cf'; g.globalAlpha = 0.55 + rnd() * 0.45;
    g.fillRect(x, y, 18, 20); g.globalAlpha = 1;
  }
});
const luzPoste = new THREE.PointLight(0xffdcae, 0, 38, 1.3);
luzPoste.position.set(0, 7.5, 0); sol.target.add(luzPoste);
function luzDaNoite() {
  const noite = !!prova?.noite;
  matPredioOSM.emissiveMap = noite ? texJanelasNoite : null;
  matPredioOSM.emissive.set(noite ? 0xffffff : 0x000000); matPredioOSM.emissiveIntensity = noite ? 1.1 : 1;
  matPredioOSM.needsUpdate = true; ceu.material.uniforms.uNoite.value = 0;
  luzPoste.intensity = noite ? 140 : 0; luzPoste.visible = noite; // apagada sai da conta: luz visível pesa em todo material, mesmo com força 0
  if (!noite) return;
  const u = ceu.material.uniforms;
  u.uNoite.value = 1; u.uZenite.value.set(0x020611); u.uMeio.value.set(0x0a1630); u.uHorizonte.value.set(0x2a3557);
  u.uCobertura.value = 0.25; u.uEscuro.value = 0.85;
  scene.fog.color.set(0x161d33); scene.fog.near = 60; scene.fog.far = 240;
  sol.color.set(0x9db4ff); sol.intensity = 0.7; // luar
  hemi.color.set(0x5e6f9c); hemi.groundColor.set(0x1c1a20); hemi.intensity = 0.5;
  scene.environmentIntensity = 0.35;
  renderer.toneMappingExposure = 1.0;
}
function prepararPercurso(escolha) { for (const _ of passosDoPercurso(escolha)) { /* tudo de uma vez */ } }

function reiniciar(jaMontado = false) {
  if (!jaMontado) prepararPercurso(ultimaEscolha);
  const p = emEst(0);
  Object.assign(estado, {
    t: 0, tempoReal: 0, x: p.x, z: p.z, ang: p.ang, camAng: p.ang, s: 0, sMax: 0, d: 0, v: 0, y: 0, vy: 0,
    agachado: 0, geis: 0, geisComprados: 0, gelAtivo: 0, giroPend: 0, parado: 0, voltar: false, fase: 0, agua: 100, pontos: 0,
    energia: 100, energiaAvisada: false, passoIdx: 0, tropecos: 0, coposPegos: 0, paceBase: paceDoPerfil(), eixos: efeitosEixos(), maestria: efeitosMaestria(),
    fatorTenis: 1, fatorAderenciaTenis: 0, fatorSubidaTenis: 1, ritmoAlvo: false, gelMax: R.GEL_MAX, relogio: false, isotonicos: 0, garrafas: 0, saltoAnim: 0, saltandoCarro: false, freio: 0,
    penal: 0, proximoSpawn: 70, proximoPosto: 1000, proximoKm: 1000, proximaTravessa: 140, tremor: 0, pousoT: 0, pousoF: 0, kmAvisado: 0,
    posicaoPior: null, sustoQQ: 0, guardaT: -9
  });
  batedor.s = null; batedor.v = 0; batedor.pulo = 0; batedor.d = FZ.BATEDOR.base;
  fundo.position.z = 0;
  controles.reset();
}

// ─── SOM (BIPES DA LARGADA) ───────────────────────────────────────────────────

let audio = null;
function bip(freq, dur, volume = 0.18) {
  if (!musica.ligada) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === 'suspended') audio.resume();
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = 'square'; o.frequency.value = freq;
    g.gain.setValueAtTime(volume, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + dur);
    o.connect(g).connect(audio.destination);
    o.start(); o.stop(audio.currentTime + dur);
  } catch { /* sem áudio */ }
}

// percurso ajustado (teste): curva forte perto de s (até 40 m antes ou depois)? Carros das travessas não saem ali
function pertoDeCurva(sx) {
  for (let d = -40; d <= 40; d += 8) if (curvaEm(sx + d) > 0.6) return true;
  return false;
}
// curvas fortes (> ~50°) do percurso inteiro, uma vez por pista: meio da curva, giro (+ direita, − esquerda), se é
// retorno e onde ficam os cones e os staffs da organização (só enfeite, sem colisão)
let curvasCache = { p: null, v: [] };
function curvasDaPista() {
  if (curvasCache.p === pista) return curvasCache.v;
  const v = [];
  for (let sc = 30; sc < pista.total - 10; sc += 4) {
    const giro = difAngulo(emEst(sc + 24).ang, emEst(sc - 8).ang);
    if (Math.abs(giro) <= 0.9) continue;
    // o meio da curva: onde a pista mais vira, nos próximos 30 m
    let melhor = sc, mx = -1;
    for (let m = 0; m <= 30; m += 2) { const g = Math.abs(difAngulo(emEst(sc + m + 4).ang, emEst(sc + m - 4).ang)); if (g > mx) { mx = g; melhor = sc + m; } }
    // retorno: o giro somado nos próximos ~60 m chega perto de meia-volta (retorno de avenida são duas viradas de 90°)
    let soma = 0; for (let m = -8; m < 64; m += 4) soma += difAngulo(emEst(sc + m + 4).ang, emEst(sc + m).ang);
    const c = { s: melhor, giro: Math.abs(soma) > Math.abs(giro) ? soma : giro, retorno: Math.abs(soma) > 2.4 };
    sinalizacaoDaCurva(c);
    v.push(c);
    sc = melhor + 36;
  }
  curvasCache = { p: pista, v };
  return v;
}
// onde pôr os cones (fechando o caminho reto, que é o errado) e os dois staffs, longe do percurso em volta da curva.
// Só aparecem quando o corredor chega perto desta curva: a rua fechada pode ser usada por outro trecho da prova
function sinalizacaoDaCurva(c) {
  const P = emEst(c.s), hIn = emEst(c.s - 25).ang, [fx, fz] = frente(hIn), [rx, rz] = direita(hIn);
  const perto = []; for (let s = c.s - 120; s <= c.s + 200; s += 2) { const q = emEst(s); perto.push(q.x, q.z); }
  const longe = (x, z, m) => { for (let i = 0; i < perto.length; i += 2) if (Math.hypot(perto[i] - x, perto[i + 1] - z) < m) return false; return true; };
  const lado = c.giro > 0 ? 1 : -1; // lado da virada (direita do corredor = +1)
  c.cones = []; c.staffs = [];
  if (prova?.interlagos) return; // no autódromo a curva é marcada pelas placas de seta (src/interlagosEstruturasModelos.js), não por cones de rua
  for (let k = 4; k <= 24; k++) {
    const qx = P.x + fx * k, qz = P.z + fz * k;
    if (!longe(qx, qz, 5)) continue;
    for (let j = -6; j <= 6; j += 1.3) { const x = qx + rx * j, z = qz + rz * j; if (longe(x, z, 4.2)) c.cones.push([x, P.y, z]); }
    if (c.cones.length < 3) { c.cones = []; continue; }
    const ax = qx + fx * 1.2, az = qz + fz * 1.2;
    if (longe(ax, az, 4.5)) c.staffs.push({ x: ax, y: P.y, z: az, ang: hIn + Math.PI, lado: -lado });
    break;
  }
  // o segundo, antes da curva, na calçada do lado de fora, apontando para onde virar
  // (esquina logo depois de uma ponte: 22 m antes ainda é o vão, e ele ficava no ar, fora do guarda-corpo; vem para a margem ou não entra)
  let antes = 22; while (antes >= 8 && pontes.length && PT.naPonte(pontes, c.s - antes, 3)) antes -= 2;
  if (antes < 8) return;
  const B = emEst(c.s - antes), [bx, bz] = direita(B.ang), fora = -lado * (R.LIMITE_CALCADA + 0.6);
  const sx = B.x + bx * fora, sz = B.z + bz * fora;
  if (longe(sx, sz, R.LIMITE_CALCADA + 0.2)) c.staffs.push({ x: sx, y: B.y, z: sz, ang: B.ang + Math.PI + lado * 0.5, lado: -lado });
}
// onde começa a próxima curva automática (retorno, > ~100°) até 120 m à frente; null se não houver
let cacheAuto = { k: null, p: null, v: null };
function inicioCurvaAuto(s0) {
  const k = Math.round(s0 / 4);
  if (cacheAuto.k === k && cacheAuto.p === pista) return cacheAuto.v;
  let v = null;
  for (let d = 4; d <= 120; d += 4) if (curvaEm(s0 + d) > limiteAuto()) { v = s0 + d; break; }
  cacheAuto = { k, p: pista, v };
  return v;
}
// próxima curva forte até 150 m à frente (minimapa)
function proximaCurva(s0) {
  const c = curvasDaPista().find((q) => q.s >= s0 - 5);
  return c && c.s - s0 <= 150 ? { ...c, d: c.s - s0 } : null;
}
// staff da organização: colete laranja com faixa refletiva, um braço apontando o sentido e acenando com a bandeirinha
function criarStaff() {
  const v = { ...BN.sortearPessoa(), esc: 1, largura: 1, bermuda: false, calca: 0x26324a };
  const g = new THREE.Group(), pele = mat(v.pele), colete = mat(0xff7a00);
  // corpo de gente (bonecos.js) de colete com faixa refletiva, olhando para −z (o sentido para onde ele aponta)
  const corpo = new THREE.Group(), gente = BN.pessoa(v, false, { colete: 0xff7a00 });
  gente.rotation.y = Math.PI; corpo.add(gente);
  g.add(achatar(corpo));
  const braco = (lado) => {
    const piv = new THREE.Group(); piv.position.set(lado * 0.21, 1.42, 0);
    const b = malha(G.capsula, colete, 0, -0.3, 0); b.scale.set(0.095, 0.5, 0.095); piv.add(b);
    const mao = malha(G.esfera, pele, 0, -0.62, 0); mao.scale.setScalar(0.06); piv.add(mao);
    g.add(piv); return piv;
  };
  g.userData.bracos = { [-1]: braco(-1), [1]: braco(1) };
  const band = malha(G.caixa, mat(0xffd21f), 0, -0.72, -0.16); band.scale.set(0.02, 0.22, 0.32);
  g.userData.bandeira = band;
  g.visible = false; scene.add(g);
  return g;
}
const staffs = [];
// cones das curvas por perto numa instância só, refeita quando muda o grupo de curvas
const CONES_MAX = 60;
let conesCurva = null, conesChave = '';
function desenharStaffs(dt) {
  if (!prova) return;
  // cones e staffs nas curvas fortes de todas as provas (antes só nas de curva guiada) e nas bocas dos caminhos do parque
  const s = estado.s, curvas = curvasDaPista().filter((c) => c.s > s - 25 && c.s < s + 230).slice(0, 2);
  const bocas = prova.parque ? bocasPerto() : [];
  const perto = curvas.flatMap((c) => c.staffs).concat(bocas.map((b) => b.staff));
  while (staffs.length < perto.length) staffs.push(criarStaff());
  const t = relogio.elapsedTime, y0 = prova?.ruasOSM ? ACIMA_RUA : 0;
  if (!conesCurva) {
    conesCurva = new THREE.InstancedMesh(OBJ.GEO_CONE_PEQ, OBJ.matCone, CONES_MAX); conesCurva.frustumCulled = false; conesCurva.castShadow = true;
    for (let k = 0; k < CONES_MAX; k++) conesCurva.setColorAt(k, OBJ.corDoCone(k + 7));
    scene.add(conesCurva);
  }
  const chave = curvas.map((c) => c.s).join(',') + '|' + bocas.map((b) => bocasParque.indexOf(b)).join(',') + '|' + y0 + '|' + pista.total;
  if (chave !== conesChave) {
    conesChave = chave;
    const lista = curvas.flatMap((c) => c.cones).concat(bocas.flatMap((b) => b.cones)).slice(0, CONES_MAX), o = new THREE.Object3D();
    lista.forEach(([x, y, z], k) => { o.position.set(x, y + y0, z); o.rotation.y = k * 0.7; o.updateMatrix(); conesCurva.setMatrixAt(k, o.matrix); });
    conesCurva.count = lista.length; conesCurva.instanceMatrix.needsUpdate = true;
  }
  staffs.forEach((g, i) => {
    const q = perto[i];
    if (!q) { g.visible = false; return; }
    g.visible = true; g.position.set(q.x, q.y + y0, q.z); g.rotation.y = -q.ang;
    // braço do lado da virada estendido, varrendo da frente para o lado ("por aqui"); o outro solto ao lado do corpo
    const aponta = g.userData.bracos[q.lado], solto = g.userData.bracos[-q.lado];
    if (aponta.userData.lado !== q.lado) { aponta.add(g.userData.bandeira); aponta.userData.lado = q.lado; }
    const onda = 0.5 + 0.5 * Math.sin(t * 5 + i);
    aponta.rotation.set(0, q.lado * 0.9 * onda, q.lado * (Math.PI / 2 - 0.1));
    solto.rotation.set(0, 0, -q.lado * 0.2);
  });
}

// ─── HUD, MINIMAPA E TELAS ────────────────────────────────────────────────────

const hud = {
  km: $('#hudKm'), kmTotal: $('#hudKmTotal'), tempo: $('#hudTempo'), pace: $('#hudPace'),
  agua: $('#hudAgua'), aguaTxt: $('#hudAguaTxt'), aguaBox: $('#hudAguaBox'),
  relogio: $('#hudRelogio'), relogioTxt: $('#hudRelogioTxt'),
  energia: $('#hudEnergia'), energiaTxt: $('#hudEnergiaTxt'), energiaBox: $('#hudEnergiaBox'), pontos: $('#hudPontos'),
  inc: $('#hudInc'), incTxt: $('#hudIncTxt'), penal: $('#hudPenalTxt'),
  gel: $('#btnGel'), gelQtd: $('#gelQtd'), gota: $('#btnAgua'), dica: $('#dicaGestos'), contagem: $('#contagem')
};

// ─── MINIMAPA DE NAVEGAÇÃO ─────────────────────────────────────────────────────
// Só a vizinhança do corredor, com a rota real (pista.em): frente da corrida para cima, corredor um pouco abaixo do
// centro, zoom pelo formato dos próximos 320 m (perto nas curvas, longe nas retas), trecho percorrido em amarelo,
// postos de água e chegada quando entram na área. Só visual: não mexe em posição, GPS ou distância.
function desenharMapaBase() { radar.esc = null; }
const radar = { esc: null };
function desenharMinimapa() {
  if (!prova) return;
  const cv = $('#minimapa'), g = cv.getContext('2d'), W = cv.width, C = W / 2, R = C - 6, CY = C + 36;
  const total = pista.total, s = Math.min(Math.max(estado.s, 0), total);
  const p = emEst(s), f = emEst(s + 12), b = emEst(s - 12);
  const dir = Math.atan2(f.x - b.x, f.z - b.z), cs = Math.cos(dir), sn = Math.sin(dir);
  // frente da corrida para cima; a direita do corredor no 3D (vetor (-fz, fx) no plano x,z) fica à direita no mapa
  const loc = (q) => { const dx = q.x - p.x, dz = q.z - p.z; return [dz * sn - dx * cs, -(dx * sn + dz * cs)]; };
  let alcance = 60;
  for (let d = 20; d <= 320 && s + d <= total + 30; d += 20) { const [x, y] = loc(emEst(s + d)); alcance = Math.max(alcance, Math.hypot(x, y)); }
  const alvo = Math.min(Math.max(118 / alcance, 0.18), 0.9); // px por metro
  radar.esc = radar.esc == null ? alvo : radar.esc + (alvo - radar.esc) * 0.06;
  const k = radar.esc;
  const tela = (q) => { const [x, y] = loc(q); return [C + x * k, CY + y * k]; };
  g.clearRect(0, 0, W, W);
  g.save(); g.beginPath(); g.arc(C, C, R, 0, Math.PI * 2); g.clip();
  const fundo = g.createRadialGradient(C, CY, 10, C, C, R); fundo.addColorStop(0, '#16408f'); fundo.addColorStop(1, '#0a1f5e');
  g.fillStyle = fundo; g.fillRect(0, 0, W, W);
  // grade que corre junto (dá noção de movimento e escala)
  g.strokeStyle = 'rgba(255,255,255,0.06)'; g.lineWidth = 2;
  const pg = 40 * k, off = (s * k) % pg;
  for (let y = off - pg * 3; y < W + pg; y += pg) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  for (let x = C % pg; x < W; x += pg) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, W); g.stroke(); }
  const linha = (a, z) => { g.beginPath(); let i = 0; for (let d = a; d <= z; d += 6, i++) { const [x, y] = tela(emEst(d)); i ? g.lineTo(x, y) : g.moveTo(x, y); } };
  g.lineJoin = g.lineCap = 'round';
  linha(Math.max(0, s - 150), s); g.strokeStyle = 'rgba(255,210,31,0.95)'; g.lineWidth = 10; g.stroke();
  const fim = Math.min(total, s + 900);
  if (fim > s) {
    linha(s, fim); g.strokeStyle = 'rgba(79,180,255,0.45)'; g.lineWidth = 22; g.stroke();
    linha(s, fim); g.strokeStyle = '#ffffff'; g.lineWidth = 10; g.stroke();
  }
  for (let d = Math.ceil(s / 100) * 100; d < fim; d += 100) { const [x, y] = tela(emEst(d)); g.beginPath(); g.arc(x, y, 3.2, 0, Math.PI * 2); g.fillStyle = '#1e6bff'; g.fill(); }
  for (const q of postos) if (q.s > s && q.s < fim) { const [x, y] = tela(emEst(q.s)); g.beginPath(); g.arc(x, y, 7, 0, Math.PI * 2); g.fillStyle = '#4fc3ff'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#061440'; g.stroke(); }
  if (total - s < 900) {
    const [x, y] = tela(emEst(total));
    g.fillStyle = '#fff'; g.fillRect(x - 13, y - 13, 26, 26); g.fillStyle = '#061440';
    for (let a = 0; a < 4; a++) for (let c = 0; c < 4; c++) if ((a + c) % 2 === 0) g.fillRect(x - 13 + a * 6.5, y - 13 + c * 6.5, 6.5, 6.5);
    g.strokeStyle = '#061440'; g.lineWidth = 3; g.strokeRect(x - 13, y - 13, 26, 26);
  }
  // curvas guiadas (percurso ajustado e autódromo): marca da próxima curva forte
  const curva = curvasGuiadas() ? proximaCurva(s) : null;
  if (curva && curva.d > 0) {
    const [x, y] = tela(emEst(curva.s));
    g.beginPath(); g.arc(x, y, 15, 0, Math.PI * 2); g.fillStyle = '#ffd21f'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#061440'; g.stroke();
    g.fillStyle = '#061440'; g.font = 'bold 20px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(curva.retorno ? (curva.giro > 0 ? '↷' : '↶') : (curva.giro > 0 ? '↱' : '↰'), x, y + 1);
  }
  g.restore();
  g.save(); g.translate(C, CY);
  g.beginPath(); g.moveTo(0, -16); g.lineTo(12, 12); g.lineTo(0, 6); g.lineTo(-12, 12); g.closePath();
  g.fillStyle = '#ff3b30'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#fff'; g.stroke();
  g.restore();
  g.beginPath(); g.arc(C, C, R, 0, Math.PI * 2); g.lineWidth = 4; g.strokeStyle = 'rgba(255,255,255,0.35)'; g.stroke();
  const falta = Math.max(0, total - s), rot = $('#hudFaltam');
  const txt = falta < 1000 ? `Chegada ${Math.round(falta / 10) * 10} m` : `Faltam ${(falta / 1000).toFixed(1).replace('.', ',')} km`;
  if (rot.textContent !== txt) rot.textContent = txt;
}

let hudTimer = 0;
// cartão do jogador no HUD: foto da conta (ou o personagem), primeiro nome, nível e barra de XP
// engrenagem do HUD: abre e fecha o som e a câmera (fecha sozinha depois de alguns segundos)
{
  const menu = $('#menuConfig'), btn = $('#btnConfig');
  let timer = 0;
  const fechar = () => { menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); };
  btn.addEventListener('pointerdown', (e) => {
    e.stopPropagation(); e.preventDefault();
    menu.hidden = !menu.hidden; btn.setAttribute('aria-expanded', String(!menu.hidden));
    clearTimeout(timer); if (!menu.hidden) timer = setTimeout(fechar, 4000);
  });
  menu.addEventListener('pointerdown', () => { clearTimeout(timer); timer = setTimeout(fechar, 4000); }, true); // mexendo no som ou na câmera: não fecha na mão da pessoa
}

function preencherJogadorHud() {
  const d = usuario ? Conta.dadosDoUsuario(usuario) : null, st = P.situacao(formaAtual().xp);
  // foto escolhida (Google, Strava ou o rosto do personagem); sem foto (ou se não carregar), o boneco desenhado
  const av = $('#hudAvatar'), boneco = '<svg class="pessoa"><use href="#i-pessoa"/></svg>', foto = fotoDoJogador();
  av.innerHTML = boneco;
  if (foto) {
    const img = document.createElement('img');
    img.src = foto; img.alt = ''; img.referrerPolicy = 'no-referrer';
    img.onerror = () => { av.innerHTML = boneco; };
    av.replaceChildren(img);
  }
  $('#hudNome').textContent = d ? d.nome.split(' ')[0] : 'Você';
  $('#hudJogador')?.classList.remove('subiu');
  xpHud.base = formaAtual().xp; xpHud.degrau = st.indice; xpHud.ganho = -1;
  atualizarXpHud(0);
}

// XP no HUD: a barra amarela é o que já tinha, a verde cresce com o que a corrida está rendendo (km corridos);
// os bônus de prova, clima e missões entram no fim
const xpHud = { base: 0, degrau: 0, ganho: -1 };
function atualizarXpHud(metros) {
  const ganho = Math.round((Math.max(0, metros) / 1000) * P.XP_POR_KM);
  if (ganho === xpHud.ganho) return;
  xpHud.ganho = ganho;
  const inicio = P.situacao(xpHud.base), agora = P.situacao(xpHud.base + ganho);
  $('#hudNivel').textContent = agora.rotulo;
  // depois de subir de nível na corrida, o que tinha antes ficou no nível anterior: a barra é toda verde
  $('#hudXp').style.width = agora.indice === inicio.indice ? `${Math.round(inicio.progresso * 100)}%` : '0%';
  $('#hudXpCorrida').style.width = `${Math.round(agora.progresso * 100)}%`;
  $('#hudXpGanho').textContent = `+${ganho} XP`;
  $('#hudXpTxt').textContent = agora.completo ? 'nível máximo' : `${agora.xpNoDegrau} / ${agora.xpDoDegrau} XP`;
  if (agora.indice > xpHud.degrau) { xpHud.degrau = agora.indice; $('#hudJogador').classList.add('subiu'); aviso(`🎉 Subiu para ${agora.rotulo}!`, 'km', 2200); }
}

// +pontos: só quando o ganho é de uma vez (ultrapassagem, água, carro, item); a soma contínua da distância não pisca
const pontosHud = { ultimo: 0, timer: 0 }, penalHud = { n: 0, ate: 0 };
function mostrarGanhoPontos(pontos) {
  const ganho = Math.floor(pontos) - pontosHud.ultimo;
  pontosHud.ultimo = Math.floor(pontos);
  if (ganho < 4 || ganho > 5000) return; // 5000+: recomeço de corrida
  const el = $('#hudPontosGanho');
  el.textContent = `+${ganho}`;
  el.hidden = false;
  el.classList.remove('sobe'); void el.offsetWidth; el.classList.add('sobe');
  clearTimeout(pontosHud.timer);
  pontosHud.timer = setTimeout(() => { el.hidden = true; }, 900);
}

function atualizarHud() {
  {
    const el = $('#hudFantasma'), on = estado.desafioAtivo && (estado.modo === 'jogando' || estado.modo === 'fim');
    el.hidden = !on;
    if (on) $('#hudFantasmaTxt').textContent = FT.textoDiferenca(desafio.nome, FT.diferenca(desafio, estado.s, estado.tempoReal));
  }
  {
    const p = estado.posicao, el = $('#hudPos');
    el.hidden = !p;
    if (p && el.dataset.pos !== String(p.posicao)) { // ganhou posição: pisca verde; perdeu: vermelho
      const antes = +el.dataset.pos || 0;
      $('#hudPosTxt').textContent = `${p.posicao}º`;
      if (antes) { el.classList.remove('subiu', 'caiu'); void el.offsetWidth; el.classList.add(p.posicao < antes ? 'subiu' : 'caiu'); }
      el.dataset.pos = p.posicao;
    }
  }
  // clima: temperatura e de onde vem o vento em relação ao corredor
  const clima = estado.clima;
  const ventoContra = clima && clima.vento >= 3 ? CL.ventoRelativo(clima, estado.ang) : 0;
  // clima num selo pequeno junto do mapa: ícone, temperatura e, com vento contra, uma seta de vento laranja
  $('#hudClima').hidden = !clima;
  if (clima) {
    $('#hudClimaIco').setAttribute('href', `#c-${{ sol: 'sol', nublado: 'nuvem', calor: 'calor', abafado: 'abafado', chuva: 'chuva', vento: 'vento', frio: 'frio' }[clima.id] || 'sol'}`);
    $('#hudClimaTxt').textContent = `${clima.temp}°`;
    $('#hudVentoContra').hidden = !(ventoContra > 0.5);
  }
  const s = estado;
  // até 1 km em metros (670 m), depois em km (1,34 km); o total da prova vem pequeno ao lado
  const feito = prova ? Math.min(s.sMax, pista.total) : s.sMax;
  hud.km.textContent = feito < 1000 ? `${Math.floor(feito)} m` : `${R.formatarKm(feito)} km`;
  hud.kmTotal.textContent = prova ? `/${R.formatarKm(pista.total)} km` : '';
  atualizarXpHud(feito);
  hud.tempo.textContent = R.formatarTempo(s.tempoReal);
  hud.pace.textContent = R.formatarPace(s.v);
  const inc = emEst(s.s).inclinacao;
  // anéis: o traço vai de 0 a 100 (pathLength) e esvazia conforme o consumo
  hud.agua.style.strokeDashoffset = `${100 - Math.max(0, Math.min(100, s.agua))}`;
  hud.aguaTxt.textContent = `${Math.round(s.agua)}%`;
  hud.aguaBox.classList.toggle('baixa', s.agua < 25);
  hud.aguaBox.classList.toggle('medio', s.agua >= 25 && s.agua < 50);
  hud.energia.style.strokeDashoffset = `${100 - Math.max(0, Math.min(100, s.energia))}`;
  hud.energiaTxt.textContent = `${Math.round(s.energia)}%`;
  const baixa = s.eixos?.energiaBaixa ?? R.ENERGIA_BAIXA;
  hud.energiaBox.classList.toggle('baixa', s.energia < baixa);
  hud.energiaBox.classList.toggle('medio', s.energia >= baixa && s.energia < 55);
  // relógio GPS: distância até o próximo posto de água
  const proxPosto = s.relogio && prova ? postos.find((q) => q.s > s.s + 1) : null;
  if (proxPosto) hud.relogioTxt.textContent = `Água em ${Math.round((proxPosto.s - s.s) / 10) * 10} m`;
  // relógio avançado: alerta de pace abaixo do alvo (pace atual pior que alvo em > 10 s/km)
  const paceAtualS = s.v > 0.5 ? Math.round(1000 / s.v) : 0;
  const paceAlvoS = Math.round(s.paceBase);
  const paceAtrasado = s.ritmoAlvo && paceAtualS > 0 && paceAtualS > paceAlvoS + 10;
  if (paceAtrasado && !proxPosto) hud.relogioTxt.textContent = `⌚ Alvo: ${R.formatarPace(1000 / paceAlvoS)}/km`;
  hud.relogio?.classList.toggle('alerta', paceAtrasado && !proxPosto);
  hud.pontos.textContent = Math.floor(s.pontos).toLocaleString('pt-BR');
  mostrarGanhoPontos(s.pontos);
  const pct = Math.round(inc * 100);
  hud.inc.classList.toggle('sobe', pct >= 1);
  hud.inc.classList.toggle('desce', pct <= -1);
  hud.incTxt.textContent = pct >= 1 ? `Subida ${pct}%` : pct <= -1 ? `Descida ${-pct}%` : '';
  // penalidade: alerta vermelho só nos 4 s depois de levar (o aviso grande "Saiu do percurso!" continua)
  hud.penal.textContent = `${s.penal}/${R.PENALIDADES_MAX}`;
  if (s.penal > penalHud.n) penalHud.ate = performance.now() + 4000;
  penalHud.n = s.penal;
  $('#hudPenal').hidden = !(s.penal > 0 && performance.now() < penalHud.ate);
  // um aviso do momento por vez, por prioridade: posto de água perto, subida/descida forte, vento contra,
  // clima nos primeiros segundos, próximo posto, relevo leve. O resto do tempo a tela fica livre.
  const avisos = [
    [hud.relogio, !!proxPosto && proxPosto.s - s.s < 400],
    [hud.inc, Math.abs(pct) >= 3],
    [hud.relogio, !!proxPosto],
    [hud.relogio, paceAtrasado],
    [hud.inc, Math.abs(pct) >= 1]
  ];
  const mostrado = avisos.find(([, on]) => on)?.[0];
  for (const el of [hud.relogio, hud.inc]) el.hidden = el !== mostrado;
  hud.gelQtd.textContent = s.geis;
  $('#btnIso').hidden = !s.isotonicos;
  $('#isoQtd').textContent = s.isotonicos;
  $('#btnGarrafa').hidden = !s.garrafas;
  $('#garrafaQtd').textContent = s.garrafas;
  hud.gel.disabled = !s.geis || s.gelAtivo > 0;
  hud.gel.style.setProperty('--gel', `${(s.gelAtivo / R.GEL_DURACAO) * 360}deg`);
  hud.dica.classList.toggle('some', s.t > 7);
}

// gota de água: aparece perto da mesa; anel vermelho piscando e verde na hora certa
function mesaDaVez() {
  let melhor = null;
  for (const e of entidades) {
    if (!e.mesa || e.tentada) continue;
    const dist = e.s - estado.s;
    if (dist > -R.janelaAgua(estado.paceBase, escalaTempo()) - 1 && dist < 50 && (!melhor || e.s < melhor.s)) melhor = e;
  }
  return melhor;
}

let gotaFeedback = 0;
function atualizarGota(dt) {
  const g = hud.gota;
  if (gotaFeedback > 0) { gotaFeedback -= dt; if (gotaFeedback > 0) return; g.className = 'botao-jogo gota'; }
  const m = estado.modo === 'jogando' ? mesaDaVez() : null;
  if (!m) { g.hidden = true; return; }
  const dist = m.s - estado.s;
  g.hidden = false;
  g.classList.toggle('esq', m.lado < 0);
  g.classList.toggle('dir', m.lado > 0);
  g.classList.toggle('verde', Math.abs(dist) <= R.janelaAgua(estado.paceBase, escalaTempo()));
  g.style.setProperty('--pisca', `${Math.max(0.12, Math.min(0.6, dist / 70))}s`);
}

let avisoTimer;
let semRelevoReal = false; // o Mundo Real não baixou (3 tentativas): a prova sai no cenário antigo e o jogador é avisado
function aviso(txt, classe = '', ms = 1500) {
  const el = $('#aviso');
  el.hidden = true; void el.offsetWidth;
  el.className = classe; el.textContent = txt; el.hidden = false;
  // fora da corrida (telas por cima do jogo) o aviso sobe para o topo
  if (document.querySelector('.tela:not([hidden])')) el.classList.add('sobre-tela');
  else if (estado.modo === 'jogando' || estado.modo === 'contagem') el.classList.add('na-corrida');
  el.style.animationDuration = `${Math.max(1500, ms)}ms`;
  clearTimeout(avisoTimer);
  avisoTimer = setTimeout(() => { el.hidden = true; }, ms);
}

// toque duplo: o segundo caía no que aparecia embaixo do dedo na tela nova (abria a Loja, o mapa, ou andava dois passos)
let telaMudouEm = -1e9;
let ultimoToque = null; // {x, y} do último toque aceito: só o segundo toque no mesmo ponto é barrado (tocar rápido em outro botão vale)
window.addEventListener('click', (e) => {
  if (!e.isTrusted || !e.detail) return; // (teclado e cliques do próprio jogo)
  if (ultimoToque && e.timeStamp - telaMudouEm < 350 && Math.hypot(e.clientX - ultimoToque.x, e.clientY - ultimoToque.y) < 40) { e.preventDefault(); e.stopImmediatePropagation(); } else ultimoToque = { x: e.clientX, y: e.clientY };
}, true);
function mostrar(tela) {
  telaMudouEm = performance.now();
  if (tela !== 'telaLoja' && tela !== 'telaInicio') vitrine?.desligar();
  for (const id of ['telaInicio', 'telaPausa', 'telaFim', 'telaTreino', 'telaLoja', 'telaClima', 'telaRanking']) $('#' + id).hidden = id !== tela;
  $('#hud').hidden = ['telaInicio', 'telaFim', 'telaTreino', 'telaLoja', 'telaClima', 'telaRanking'].includes(tela);
  $('#controles').hidden = tela !== null;
}

// ─── MÚSICA DE FUNDO (as mesmas faixas do simulador de percurso do Portal) ───
const som = criarSom();
const MUSICAS = (() => { const a = ['musica-2', 'musica-3', 'musica-4']; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; })();
const musica = { el: null, saida: null, fator: 1, faixa: 0, ligada: (() => { try { return localStorage.getItem('mapmove-musica') !== '0'; } catch { return true; } })() };
som.ligar(musica.ligada);
function iconeSom() { $('#btnMusica use').setAttribute('href', musica.ligada ? '#i-som' : '#i-mudo'); }
function tocarMusica(tocar) {
  if (!musica.el) {
    const a = new Audio(); a.preload = 'none'; a.setAttribute('playsinline', ''); a.volume = 0.4;
    a.src = `/som/${MUSICAS[0]}.mp3`;
    a.addEventListener('ended', () => { musica.faixa = (musica.faixa + 1) % MUSICAS.length; a.src = `/som/${MUSICAS[musica.faixa]}.mp3`; a.play().catch(() => {}); });
    musica.el = a;
  }
  // pelo mesmo mixer dos efeitos (Web Audio), quando já existe: o volume muda até no iPhone, onde o `volume` do <audio>
  // não faz nada; é o que deixa o degradê com a música do baterista do elevado perfeito
  if (!musica.saida && tocar) {
    try { musica.saida = som.conectarElemento(musica.el); } catch { musica.saida = null; }
    if (musica.saida) { musica.el.volume = 1; musica.saida.gain.setValueAtTime(0.4 * musica.fator, musica.saida.ctx.currentTime); }
  }
  if (tocar && musica.ligada) musica.el.play().catch(() => {}); else musica.el.pause();
}
// volume da música do jogo no degradê com a do baterista do elevado (fator 1 = normal, 0 = some)
function abafarMusica(fator) {
  musica.fator = fator;
  if (musica.saida) musica.saida.gain.setTargetAtTime(0.4 * fator, musica.saida.ctx.currentTime, 0.12);
  else if (musica.el) musica.el.volume = 0.4 * fator; // sem Web Audio (raro)
}
// capivara baterista no alto do elevado da Meia de Indaiatuba (src/baterista.js): só cenário e som
// No meio da rua, como o baterista da prova: é obstáculo (esbarrou, tropeça e é empurrado para o lado mais perto)
const baterista = criarBaterista({ scene, carregar: (u) => gltfLoader.loadAsync(u), preparar: prepararMalhaAtleta, som, musicaDoJogo: abafarMusica,
  obstaculo: (o) => addEntidade({ tipo: 'baterista', motivo: 'Esbarrou na bateria', fixo: true, obj: new THREE.Group(), ...o, empurrar: 0, lado: 1,
    aoBater() { this.lado = Math.sign(estado.d - this.d) || 1; this.empurrar = 0.6; },
    passo(dt) {
      if (!(this.empurrar > 0)) return;
      this.empurrar -= dt;
      const falta = this.d + this.lado * (this.larg / 2 + 0.6) - estado.d, mv = Math.sign(falta) * Math.min(Math.abs(falta), 7 * dt);
      const [rx, rz] = direita(emEst(estado.s).ang);
      estado.x += rx * mv; estado.z += rz * mv;
      if (this.empurrar <= 0) this.atingido = false; // pode esbarrar de novo se voltar para cima dela
    } }) });

function alternarMusica() {
  musica.ligada = !musica.ligada;
  try { localStorage.setItem('mapmove-musica', musica.ligada ? '1' : '0'); } catch { /* sem storage */ }
  iconeSom();
  som.ligar(musica.ligada);
  tocarMusica(musica.ligada && estado.modo !== 'pausa');
}

// efeitos do que está vestido e consumíveis da mochila, aplicados na largada
function aplicarEquipamento() {
  const ef = L.efeitos(perfil);
  const r = L.usarConsumiveis(perfil, { gelMax: R.GEL_MAX + ef.gelMax });
  if (!perfilAntesDoAtalho) { perfil = r.perfil; salvarPerfil(); }
  // geis = total no bolso; geisComprados = quantos deles vieram da mochila (os demais são da pista e somem no fim)
  Object.assign(estado, { fatorTenis: ef.velocidade, fatorAderenciaTenis: ef.aderencia, fatorSubidaTenis: ef.subida, ritmoAlvo: ef.ritmoAlvo, gelMax: R.GEL_MAX + ef.gelMax, relogio: ef.distanciaAgua, geis: r.geis, geisComprados: r.geis, isotonicos: r.isotonicos, garrafas: r.garrafas });
  const extras = [r.geis ? `⚡ ${r.geis} ${r.geis > 1 ? 'géis' : 'gel'} no bolso` : '', r.isotonicos ? `🥤 ${r.isotonicos} ${r.isotonicos > 1 ? 'isotônicos' : 'isotônico'}` : '', r.garrafas ? `🫙 ${r.garrafas} ${r.garrafas > 1 ? 'garrafinhas' : 'garrafinha'} de água` : '', ef.velocidade > 1 ? '👟 placa de carbono +3%' : '', ef.aderencia > 0 ? '👟 tênis de aderência' : '', ef.subida < 1 ? '🏔️ tênis de trilha' : '', ef.ritmoAlvo ? '⌚ pace-alvo ativo' : ''].filter(Boolean);
  if (extras.length) setTimeout(() => aviso(extras.join(' · '), 'km', 2200), 5300);
}

// previsão do tempo antes da largada: sorteia o clima, mostra os efeitos e os cuidados, e o céu já muda atrás
let climaDaLargada = null, escolhaDaLargada = null;
// tela de clima: frase curta de cada condição e os 4 indicadores (valores lidos das mesmas funções que a corrida
// usa; nada aqui muda cálculo). Tons: ruim (vermelho), medio (laranja), bom (verde).
const DESCRICAO_CLIMA = {
  sol: 'Céu aberto e sol suave', calor: 'Sol forte e pouco vento', abafado: 'Calor com ar úmido', nublado: 'Céu encoberto e temperatura amena',
  chuva: 'Pista molhada e vento moderado', vento: 'Rajadas fortes no percurso', frio: 'Ar gelado e céu claro'
};
// a mesma previsão numa prova noturna
const DESCRICAO_NOITE = { sol: 'Céu limpo e noite agradável', calor: 'Noite quente e pouco vento', abafado: 'Noite quente com ar úmido', frio: 'Ar gelado e céu limpo' };
function indicadoresClima(c) {
  const pct = (f) => Math.round(Math.abs(f - 1) * 100);
  const sede = CL.fatorSede(c), energia = CL.fatorEnergiaClima(c);
  const hid = sede >= 1.15 ? ['i-gota', 'Hidratação', `+${pct(sede)}%`, 'acaba mais rápido', sede >= 1.25 ? 'ruim' : 'medio']
    : sede <= 0.95 ? ['i-gota', 'Hidratação', `−${pct(sede)}%`, 'a água dura mais', 'bom']
    : ['i-gota', 'Hidratação', 'Normal', 'quase sem efeito', 'bom'];
  const ene = energia > 1 ? ['i-raio', 'Energia', `+${pct(energia)}%`, 'o calor cansa mais', energia >= 1.3 ? 'ruim' : 'medio'] : ['i-raio', 'Energia', 'Normal', 'sem gasto extra', 'bom'];
  const ven = c.vento >= 3 ? ['i-vento', 'Vento', `${c.vento} m/s`, `até ${Math.round(c.vento * 1.1)}% mais lento`, c.vento >= 6 ? 'ruim' : 'medio'] : ['i-vento', 'Vento', 'Fraco', 'sem efeito no ritmo', 'bom'];
  const pis = c.chuva ? ['i-pista-molhada', 'Pista', 'Molhada', 'curvas e pulo menores', 'ruim'] : ['i-pista', 'Pista', 'Seca', 'aderência normal', 'bom'];
  return [hid, ene, ven, pis];
}
// escolha do parceiro de corrida (prova do parque): uma das raças ou sem cachorro
function desenharParceiros() {
  const ops = [...RACAS_CAO.map((r) => ({ id: r.id, nome: r.nome, img: `/ui/caes/${r.id}.png` })), { id: 'nenhum', nome: 'Sem cão', ic: '🚫' }];
  $('#parceiros').innerHTML = ops.map((o) => `<button class="parceiro${o.id === parceiroCao ? ' ativo' : ''}" data-id="${o.id}" aria-pressed="${o.id === parceiroCao}">`
    + (o.img ? `<img src="${o.img}" alt="" draggable="false">` : `<span class="ic">${o.ic}</span>`) + `<small${o.nome.length > 11 ? ' class="duas"' : ''}>${o.nome}</small></button>`).join('');
}
$('#parceiros').addEventListener('click', (ev) => {
  const b = ev.target.closest('.parceiro'); if (!b) return;
  parceiroCao = b.dataset.id;
  try { localStorage.setItem('mapmove-parceiro', parceiroCao); } catch { /* sem storage */ }
  desenharParceiros();
});

// sem escolha (Recomeçar, Correr de novo): repete a última, para a previsão e a tela de carregamento dizerem a prova certa
let desafioDaLargada = 0; // hora da largada quando a prova e a distância são as do Desafio do Dia (vira o dia no meio da corrida: vale o da largada)
function abrirClima(escolha = ultimaEscolha) {
  escolhaDaLargada = escolha;
  const desafioDia = DD.desafioDeHoje(PROVAS_DO_DESAFIO);
  const eDesafioDia = escolha?.tipo === 'prova' &&
    PROVA_SLUG === desafioDia.prova?.slug &&
    escolha.distancia?.rotulo === desafioDia.distancia;
  desafioDaLargada = eDesafioDia ? Date.now() : 0;
  climaDaLargada = eDesafioDia ? DD.climaDeHoje(CL.CLIMAS) : CL.sortearClima();
  aplicarClima(climaDaLargada);
  const c = climaDaLargada, x = CL.explicarClima(c, perfil.consumiveis || {});
  const ehProva = escolha?.tipo === 'prova' && escolha.distancia;
  $('#climaTitulo').textContent = ehProva ? (PROVAS.find((p) => p.slug === PROVA_SLUG)?.curto || dadosProva?.nome || 'Prova') : 'Treino de reta';
  $('#climaProva').textContent = ehProva ? `Previsão para a largada · ${escolha.distancia.rotulo}` : 'Previsão para o treino';
  $('#climaCeu').innerHTML = CEUS[c.id] || CEUS.sol;
  $('#climaNome').textContent = ehProva && c.id === 'sol' && PROVAS.find((p) => p.slug === PROVA_SLUG)?.noite ? 'Céu limpo' : c.nome;
  const deNoite = !!(ehProva && PROVAS.find((p) => p.slug === PROVA_SLUG)?.noite);
  $('#climaDesc').textContent = (deNoite && DESCRICAO_NOITE[c.id]) || DESCRICAO_CLIMA[c.id] || '';
  $('#climaTemp').textContent = c.temp;
  $('#climaUmid').textContent = `${c.umidade}% umidade`;
  $('#climaVento').textContent = `${c.vento} m/s`;
  $('#climaXp').textContent = x.bonus ? `+${Math.round(x.bonus * 100)}% XP` : 'Bom p/ recorde';
  $('#climaIndicadores').innerHTML = indicadoresClima(c).map(([ico, rot, valor, sub, tom]) =>
    `<div class="clima-ind ${tom}"><span class="ic"><svg><use href="#${ico}"/></svg></span><span class="tx"><span class="lab">${rot}</span><b>${valor}</b><small>${sub}</small></span></div>`).join('');
  $('#climaCuidados').innerHTML = x.cuidados.map((t, i) => `<li><span class="n">${i + 1}</span><span>${t}</span></li>`).join('');
  const noParque = !!(ehProva && PROVAS.find((p) => p.slug === PROVA_SLUG)?.parque);
  $('#climaParceiro').hidden = !noParque;
  if (noParque) desenharParceiros();
  mostrar('telaClima');
}
$('#btnLargar').addEventListener('click', () => largar(escolhaDaLargada, climaDaLargada));

// imagem da tela de carregamento de cada prova (sem imagem: o traçado da prova, como no cartão do menu)
const IMAGEM_CARREGANDO = { 'corrida-upar-2026-11-28': '/ui/carregando-parque-do-mirim.jpg' };
const imagensCarregando = {}; // já baixadas antes da largada, para a tela aparecer com a imagem na hora
function imagemCarregando(slug) {
  const url = IMAGEM_CARREGANDO[slug]; if (!url) return null;
  if (!imagensCarregando[url]) { const im = new Image(); im.src = url; imagensCarregando[url] = im.decode().catch(() => {}); }
  return imagensCarregando[url];
}
imagemCarregando(PROVA_SLUG);
const quadro = () => new Promise((ok) => requestAnimationFrame(() => ok()));
const esperar = (ms) => new Promise((ok) => setTimeout(ok, ms));
let largando = false;
// tela "Preparando a corrida": aparece no toque em LARGAR, mostra o progresso real (modelos 3D que ainda faltam,
// montagem do percurso e preparo dos gráficos) e larga sozinha quando termina; fica pelo menos 5 s (dá tempo de ver a foto)
async function largar(escolha, clima) {
  if (largando || trocarVersao(escolha || ultimaEscolha)) return;
  largando = true;
  const inicio = performance.now();
  const ehProva = escolha?.tipo === 'prova', tela = $('#telaCarregando'), img = ehProva && IMAGEM_CARREGANDO[PROVA_SLUG];
  const info = PROVAS.find((p) => p.slug === PROVA_SLUG);
  $('#carregandoProva').textContent = ehProva ? `${escolha.distancia.rotulo} · ${info?.curto || dadosProva?.nome || 'Prova'}` : 'Treino de reta';
  $('#carregandoNome').textContent = ehProva ? (dadosProva?.nome || info?.curto || '') : 'Treino de reta';
  $('#carregandoCidade').textContent = ehProva ? `${info?.cidade || ''} · percurso e altimetria reais` : 'Reta livre para treinar o ritmo';
  const caixa = $('#carregandoImg'), mapa = $('#carregandoMapa');
  caixa.style.backgroundImage = img ? `url(${img})` : ''; caixa.classList.toggle('com-imagem', !!img);
  mapa.hidden = !!img;
  if (!mapa.hidden) {
    const g = mapa.getContext('2d'), W = mapa.width, H = mapa.height; g.clearRect(0, 0, W, H);
    if (ehProva) { try { g.drawImage($('#provaMapa'), 0, 0, W, H); } catch { /* sem mapa */ } }
    else { // treino de reta: uma reta com largada e chegada, no estilo do traçado das provas
      g.lineCap = 'round'; g.shadowColor = 'rgba(120, 180, 255, 0.9)'; g.shadowBlur = 14; g.strokeStyle = '#fff'; g.lineWidth = 7;
      g.beginPath(); g.moveTo(W / 2, H * 0.85); g.lineTo(W / 2, H * 0.15); g.stroke(); g.shadowBlur = 0;
      g.fillStyle = '#2fc15a'; g.beginPath(); g.arc(W / 2, H * 0.85, 11, 0, Math.PI * 2); g.fill();
      for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) { g.fillStyle = (a + b) % 2 ? '#061440' : '#fff'; g.fillRect(W / 2 - 12 + a * 6, H * 0.15 - 12 + b * 6, 6, 6); }
    }
  }
  // progresso: 70% modelos 3D (cada um que termina conta), 20% montar o percurso, 10% gráficos
  const total = preparando.size;
  const mostrarProgresso = (p, etapa) => { const v = Math.round(Math.max(0, Math.min(1, p)) * 100); $('#carregandoBarra').style.width = v + '%'; $('#carregandoPct').textContent = v + '%'; if (etapa) $('#carregandoEtapa').textContent = etapa; };
  mostrarProgresso(total ? 0 : 0.7, total ? 'Carregando personagens 3D…' : 'Personagens prontos');
  tela.hidden = false;
  try {
    if (img) await Promise.race([imagemCarregando(PROVA_SLUG), esperar(1500)]);
    await quadro(); await quadro(); // a tela aparece antes de qualquer trabalho pesado
    const limite = inicio + 25000; // um arquivo que não chega não prende o jogador: larga com o que já veio (o resto aparece quando chegar)
    while (preparando.size && performance.now() < limite) {
      const lista = [...preparando];
      await Promise.race([...lista.map((p) => p.catch(() => {})), esperar(1000)]);
      mostrarProgresso(total ? 0.7 * (total - preparando.size) / total : 0.7, `Carregando personagens 3D… ${total - preparando.size} de ${total}`);
      await quadro();
    }
    // montagem do percurso em etapas (70% a 87%), com a tela se atualizando entre elas
    if (escolha) ultimaEscolha = escolha;
    const ETAPAS = 4; let n = 0;
    mostrarProgresso(0.7, 'Traçando o percurso…'); await quadro(); await quadro();
    { const base = ultimaEscolha?.tipo === 'prova' && fichaDa(ultimaEscolha.distancia?.rotulo)?.mundo; // relevo real (Rústica)
      if (base) {
        mostrarProgresso(0.7, 'Baixando o relevo e o satélite…');
        await PD.comLimite(prepararDadosMundo(base), 60000).catch((e) => { console.warn('mundo real:', e); semRelevoReal = true; });
        const rot = ultimaEscolha?.distancia?.rotulo || '', cfg = fichaDa(rot), urb = URBANO && cfg?.urbano; if (urb) { mostrarProgresso(0.7, 'Baixando as casas do bairro…'); await PD.comLimite(carregarUrbano(urb, cfg.malhaDe?.[rot] || rot), 45000).catch((e) => console.warn('urbano:', e)); }
        const cid = PROVAS.find((p) => p.slug === PROVA_SLUG); if (usaCidadeNova(cid)) { mostrarProgresso(0.7, 'Baixando os prédios da cidade…'); await PD.comLimite(baixarCidade(cid.cidade3d), 45000).catch((e) => console.warn('cidade nova (fica o cenário original):', e)); }
      } }
    { const cfg = ultimaEscolha?.tipo === 'prova' ? fichaDa(ultimaEscolha.distancia.rotulo)?.mundoVivo : null; // sem rede: fica com a torcida e o chão de sempre
      if (cfg?.em.includes(ultimaEscolha.distancia.rotulo)) { mostrarProgresso(0.7, 'Chamando a torcida…'); await PD.comLimite(Promise.all([CF.carregarChao(cfg.calcada, nivel), TN.carregarTorcida(nivel), PROVAS.find((p) => p.slug === PROVA_SLUG)?.meiaSP && carregarMeiaSP()]), 45000).catch((e) => console.warn('torcida e chão novos (ficam os de sempre):', e)); } }
    for (const proxima of passosDoPercurso(ultimaEscolha)) { n++; mostrarProgresso(0.7 + 0.16 * Math.min(1, n / ETAPAS), proxima); await quadro(); await quadro(); }
    if (osmPronto) { mostrarProgresso(0.87, 'Desenhando as ruas do mapa…'); await quadro(); await PD.comLimite(osmPronto, 45000).catch((e) => console.warn('mapa:', e)); }
    iniciar(escolha, clima, { jaMontado: true });
    estado.modo = 'carregando'; // segura a contagem até a tela sair
    mostrarProgresso(0.93, 'Preparando os gráficos…'); await quadro(); await quadro();
    try { renderer.compile(scene, camera); } catch { /* segue */ }
    mostrarProgresso(1, 'Tudo pronto! Largada em instantes…');
    const falta = 5000 - (performance.now() - inicio); // no mínimo 5 s: dá tempo de ver a foto mesmo em aparelho rápido
    if (falta > 0) await esperar(falta);
    await quadro();
    estado.modo = 'contagem';
  } finally {
    tela.hidden = true;
    largando = false;
  }
}
$('#btnClimaVoltar').addEventListener('click', () => {
  // voltou da previsão no meio da corrida (pausa): o céu volta a ser o da corrida em andamento
  if (estado.modo === 'pausa') { aplicarClima(estado.clima); mostrar('telaPausa'); return; }
  if (estado.modo === 'fim') { largarMeuRecorde(); aplicarClima(estado.clima); mostrar('telaFim'); return; } // veio do Correr de novo: volta ao resultado
  const painel = $('#telaInicio').dataset.painel; // veio da lista de provas: volta para ela, com a mesma prova escolhida
  mostrarInicio();
  if (painel) abrirPainel(painel);
});

function iniciar(escolha, clima, { jaMontado = false } = {}) {
  som.iniciar();
  som.pararLoops();
  som.pausar(false);
  tocarMusica(true);
  baterista.destravar(); // iPhone: a música do baterista só toca depois de liberada dentro de um toque
  if (escolha) ultimaEscolha = escolha;
  reiniciar(jaMontado);
  podio.limpar();
  preencherJogadorHud();
  estado.clima = clima || CL.sortearClima();
  aplicarClima(estado.clima);
  prepararPelotao();
  estado.parceiro = sortearParceiro(); // cachorro que corre com você (prova do parque)
  // carro desgovernado em ~1 a cada 3 provas, entre 30% e 70% do percurso
  festa = null;
  // só nas provas de Sorocaba, e em todas elas: num ponto sorteado, na contramão ou furando uma travessa
  estado.avisouVolta = false;
  estado.festaEm = prova && PROVA_SLUG === PROVA_DO_CARRO ? proximoCarroKm(0, true) : 0;
  // grava o ritmo da prova (posição a cada 10 s de prova) para virar fantasma num desafio
  estado.gravacao = prova && !inicioDaProva() ? { passo: 10, amostras: [0], prox: 10 } : null;
  // ranking: o servidor anota a hora da largada (confere depois se o tempo da prova cabe no tempo real)
  // e cada corrida leva um código próprio, para um reenvio não contar duas vezes
  estado.nuvemCorrida = usuario && !inicioDaProva()
    ? { id: Conta.novoIdCorrida(), sessao: Conta.iniciarCorridaNuvem(prova ? prova.rotulo : 'treino').catch(() => null) }
    : null;
  // desafio fantasma só no mesmo percurso em que foi gravado (os fantasmas são do percurso de sempre)
  estado.desafioAtivo = !!(desafio && prova && desafio.prova === PROVA_SLUG && desafio.rotulo === prova.rotulo);
  if (estado.desafioAtivo) setTimeout(() => aviso(`👻 Desafio: ${desafio.nome} fez ${R.formatarTempo(desafio.tempo)}. Bata o fantasma!`, 'km', 3000), 5200);
  if (!inicioDaProva() && perfilAntesDoAtalho) { perfil = perfilAntesDoAtalho; perfilAntesDoAtalho = null; } // largada normal depois de um atalho: volta a contar
  if (inicioDaProva()) perfilAntesDoAtalho ||= perfil; // daqui até voltar à tela inicial nada é gravado
  aplicarEquipamento();
  atualizarHud();
  estado.modo = 'contagem';
  estado.chegada = CHEGADA.tempo;
  const s0 = inicioDaProva();
  if (s0) { Object.assign(estado, { s: s0, sMax: s0, proximoSpawn: s0 + 70, proximoPosto: Math.ceil(s0 / 1000) * 1000, proximoKm: Math.ceil((s0 + 1) / 1000) * 1000, proximaTravessa: s0 + 140, kmAvisado: Math.floor(s0 / 1000) }); }
  { const p = emEst(s0 - CHEGADA.metros); Object.assign(estado, { x: p.x, z: p.z, ang: p.ang, camAng: p.ang }); }
  estado.contagem = 3.999;
  estado.ultimoNumero = 4;
  mostrar(null);
  atualizarHud();
  aviso(prova ? `${prova.rotulo} · ${prova.nome}` : 'Treino de reta', 'km', 2400);
  const bonus = CL.bonusClima(estado.clima);
  setTimeout(() => aviso(`${CL.resumoClima(estado.clima)}${bonus ? ` · +${Math.round(bonus * 100)}% XP` : ''}`, 'km', 2600), 2500);
  // o relevo real não baixou (3 tentativas): avisa depois do nome da prova e do clima
  if (semRelevoReal) { semRelevoReal = false; setTimeout(() => aviso('Internet fraca: o relevo real não carregou nesta corrida', 'km', 4000), 5300); }
}

// antes da largada: o corredor chega caminhando até a linha, aquece no 3-2-1 e sai correndo no VAI!
const CHEGADA = { tempo: 1.6, metros: 6 };
function passoContagem(dt) {
  const s = estado;
  if (s.chegada > 0) {
    s.chegada = Math.max(0, s.chegada - dt);
    const s0 = inicioDaProva(), p = emEst(s0 - CHEGADA.metros * (s.chegada / CHEGADA.tempo));
    Object.assign(s, { x: p.x, z: p.z, ang: p.ang, s: s0, d: 0 });
    return;
  }
  s.contagem -= dt;
  if (prova?.autodromo) return semaforoDeLargada(s);
  const n = Math.ceil(s.contagem);
  if (n !== s.ultimoNumero) {
    s.ultimoNumero = n;
    if (n > 0) { hud.contagem.textContent = n; hud.contagem.className = ''; bip(520, 0.18); }
    else {
      hud.contagem.textContent = 'VAI!'; hud.contagem.className = 'vai'; som.largada();
      setTimeout(() => { hud.contagem.hidden = true; }, 700);
      s.modo = 'jogando'; controles.consumirToques(); // (toques dados na contagem não viram o corredor na largada)
    }
    hud.contagem.hidden = false;
  }
}

// autódromo: no lugar do 3-2-1, o semáforo de largada (5 luzes vermelhas acendem uma a uma; apagaram, é largada).
// Mesmo tempo da contagem de sempre
function semaforoDeLargada(s) {
  const n = s.contagem > 0 ? Math.min(5, Math.floor((3.999 - s.contagem) / 0.62) + 1) : 0;
  if (n === s.ultimoNumero) return;
  s.ultimoNumero = n;
  const luzes = (k) => `<div class="semaforo">${[0, 1, 2, 3, 4].map((i) => `<span class="${i < k ? 'acesa' : ''}"></span>`).join('')}</div>`;
  hud.contagem.hidden = false;
  if (n > 0) { hud.contagem.innerHTML = luzes(n); hud.contagem.className = 'com-semaforo'; bip(440, 0.16); return; }
  hud.contagem.innerHTML = `${luzes(0)}<b>VAI!</b>`; hud.contagem.className = 'com-semaforo vai'; som.largada();
  setTimeout(() => { hud.contagem.hidden = true; }, 900);
  s.modo = 'jogando'; controles.consumirToques();
}

function pausar() {
  if (estado.modo !== 'jogando' && estado.modo !== 'contagem') return;
  estado.modoAntes = estado.modo; hud.contagem.hidden = true; // na contagem o botão está na tela: continuar volta para o 3-2-1
  estado.modo = 'pausa';
  tocarMusica(false);
  som.pausar(true);
  mostrar('telaPausa');
}

function continuar() {
  if (estado.modo !== 'pausa') return;
  estado.modo = estado.modoAntes || 'jogando'; estado.ultimoNumero = null;
  controles.consumirToques(); // toques na tela Pausado viravam o corredor ao continuar
  tocarMusica(true);
  som.pausar(false);
  mostrar(null);
}

function lerRecorde(chave) { try { return JSON.parse(localStorage.getItem(chave) || 'null'); } catch { return null; } }
function salvarRecorde(chave, v) { try { localStorage.setItem(chave, JSON.stringify(v)); } catch { /* sem storage */ } }

// torcida de fundo: cheia na largada e na chegada, maior na cidade que no parque
function nivelTorcida(sAtual) {
  if (!Number.isFinite(pista.total)) return 0.45;
  if (sAtual < 200 || sAtual > pista.total - 300) return 1;
  const z = zonas ? zonaEm(zonas, sAtual, 1) : 'cidade';
  return (z === 'cidade' ? 0.55 : z === 'parque' ? 0.3 : 0.2) + (prova?.terra ? torcidaDosCavaleiros(sAtual) : 0);
}

let ultimoResultado = null;

// ─── DESAFIO COM FANTASMA ─────────────────────────────────────────────────────
let desafio = null; // { id, nome, prova, rotulo, tempo, passo, amostras }
{
  const id = new URLSearchParams(location.search).get('desafio');
  if (id) {
    Conta.lerFantasma(id).then((f) => {
      history.replaceState(null, '', location.pathname); // só depois de baixar: se a página recarregar antes, o desafio não se perde
      if (!f) { aviso('Desafio não encontrado', 'alerta', 2200); return; }
      desafio = { id, nome: f.nome, prova: f.prova, rotulo: f.rotulo, tempo: f.tempo_s, passo: f.passo_s, amostras: f.amostras };
      abrirDesafioQuandoPronto();
    }).catch(() => aviso('Não deu para abrir o desafio', 'alerta', 2200));
  }
}
function abrirDesafioQuandoPronto() {
  if (!desafio) return;
  if (desafio.prova !== PROVA_SLUG) {
    if (!PROVAS.some((p) => p.slug === desafio.prova)) { aviso('Esse desafio é de uma prova que não está no jogo', 'alerta', 2400); desafio = null; return; }
    PROVA_SLUG = desafio.prova; dadosProva = null; carregarProva(); carregarCapivara(PROVA_SLUG);
  }
  const d = dadosProva?.distancias?.find((x) => x.rotulo === desafio.rotulo);
  if (!d) { setTimeout(abrirDesafioQuandoPronto, 600); return; }
  aviso(`👻 ${desafio.nome} te desafiou no ${desafio.rotulo}: ${R.formatarTempo(desafio.tempo)}`, 'km', 3200);
  abrirClima({ tipo: 'prova', distancia: d });
}
// o fantasma do próprio recorde vale para a corrida pedida no botão: voltando da previsão ou saindo, a próxima larga sem ele (o do amigo fica até ser corrido)
function largarMeuRecorde() { if (desafio?.meu) { desafio = null; estado.desafioAtivo = false; } }
// boneco do fantasma: um corredor do pelotão, translúcido e azulado
let fantasma3d = null;
function desenharFantasma(dt) {
  const s = estado;
  const ativo = s.desafioAtivo && (s.modo === 'jogando' || s.modo === 'contagem');
  if (!ativo) { if (fantasma3d) fantasma3d.holder.visible = false; return; }
  if (!fantasma3d && npcModelos.length) {
    fantasma3d = criarNpc(1);
    fantasma3d.holder.traverse((o) => {
      if (!o.isMesh) return;
      o.material = new THREE.MeshStandardMaterial({ color: 0x9fc4ff, emissive: 0x3a5cff, emissiveIntensity: 0.5, transparent: true, opacity: 0.45, depthWrite: false });
      o.castShadow = false;
    });
  }
  if (!fantasma3d) return;
  const sf = s.modo === 'jogando' ? FT.posicaoFantasma(desafio, s.tempoReal) : 0;
  const e = emEst(sf), [rx, rz] = direita(e.ang);
  fantasma3d.holder.position.set(e.x + rx * 1.4, e.y, e.z + rz * 1.4);
  fantasma3d.holder.rotation.y = -e.ang;
  fantasma3d.holder.visible = true;
  const correndo = s.modo === 'jogando' && sf < (Number.isFinite(pista.total) ? pista.total : Infinity);
  fantasma3d.mixer.update(correndo ? dt * 1.1 : 0);
}
// envio do ritmo da corrida que acabou: um só, mesmo que o recorde e o botão Desafiar peçam juntos. `corridaDoFim` é a do resultado
// na tela: resposta que chega depois de outra corrida não entra na nova
let corridaDoFim = null; // { prova, rotulo, tempo, passo, amostras, id, envio }
function enviarFantasma(c) {
  if (c.id) return Promise.resolve(c.id);
  c.envio ||= PD.comLimite(Conta.salvarFantasma(usuario, c)).then((id) => (c.id = id), (e) => { c.envio = null; throw e; });
  return c.envio;
}
function religarDesafios() {
  for (const [id, texto] of [['#btnDesafiar', null], ['#btnDesafiarRecorde', '🏅 Desafiar meu recorde']]) { const b = $(id); b.disabled = false; if (texto) b.textContent = texto; }
}
$('#btnDesafiar').addEventListener('click', async () => {
  if (!usuario) { aviso('Entre com o Google (tela inicial) para desafiar seus amigos', 'alerta', 2600); return; }
  const c = corridaDoFim; if (!c) return;
  const b = $('#btnDesafiar'); b.disabled = true;
  try {
    const id = c.id || await enviarFantasma(c); if (c !== corridaDoFim) return;
    const texto = `👻 Te desafio no ${c.rotulo} da ${c.nome} no Mapmove Run! Fiz ${R.formatarTempo(c.tempo)}. Corre contra o meu fantasma: ${Conta.linkDesafio(id)}`;
    // o celular só deixa compartilhar logo depois do toque: se o envio demorou, o link já está pronto e basta tocar de novo
    let foi = true;
    if (navigator.share) await navigator.share({ text: texto }).catch((e) => { foi = /AbortError|InvalidStateError/.test(e?.name); });
    else foi = !!window.open(`https://wa.me/?text=${encodeURIComponent(texto)}`, '_blank');
    if (!foi) aviso('Desafio pronto! Toque de novo em Desafiar amigos para enviar.', 'km', 3200);
  } catch (e) { if (c === corridaDoFim) aviso(`Não deu para criar o desafio: ${motivo(e)}`, 'alerta', 2600); }
  if (c === corridaDoFim) b.disabled = false;
});
$('#btnDesafiarRecorde').addEventListener('click', async () => {
  if (!prova) return;
  const rec = RC.lerRecorde(perfil, RC.chave(PROVA_SLUG, prova.rotulo)), fim = ultimoResultado;
  if (!rec?.fantasmaId) return;
  const b = $('#btnDesafiarRecorde');
  b.disabled = true; b.textContent = '🏅 Carregando…';
  // a resposta só vale com o mesmo resultado ainda na tela: atrasada, ela abria a previsão por cima da corrida seguinte
  const naTela = () => fim === ultimoResultado && estado.modo === 'fim' && !$('#telaFim').hidden && $('#cartaoTela').hidden;
  try {
    const f = await PD.comLimite(Conta.lerFantasma(rec.fantasmaId));
    if (!f) throw new Error('fantasma não encontrado');
    if (naTela()) { desafio = { id: rec.fantasmaId, nome: 'Meu recorde', meu: true, prova: f.prova, rotulo: f.rotulo, tempo: f.tempo_s, passo: f.passo_s, amostras: f.amostras }; abrirClima(); }
  } catch (e) { if (naTela()) aviso(`Não deu para carregar o recorde: ${motivo(e)}`, 'alerta', 2600); }
  if (fim === ultimoResultado) { b.disabled = false; b.textContent = '🏅 Desafiar meu recorde'; }
});
// corrida terminada sem internet: fica guardada no aparelho e vai para o ranking depois (src/pendentes.js)
let reenviando = false;
async function reenviarPendentes() {
  if (!usuario || reenviando || navigator.onLine === false) return;
  reenviando = true; const u = usuario; let corridas = 0;
  await PD.reenviar(u.id, async (p) => {
    if (p.tipo === 'corrida') { await PD.comLimite(Conta.registrarCorridaNuvem(u, p.dados), 15000); corridas++; }
    else if (RC.lerRecorde(perfil, p.id)?.tempo_s === p.dados.tempo) { RC.salvarFantasmaNoRecorde(perfil, p.id, await PD.comLimite(Conta.salvarFantasma(u, p.dados), 15000), p.dados.tempo); salvarPerfil(); } // (recorde já batido de novo: descarta)
  }).catch((e) => console.warn('pendentes', e));
  reenviando = false;
  if (corridas && estado.modo === 'inicio') aviso(corridas > 1 ? `🏆 ${corridas} corridas guardadas foram para o ranking` : '🏆 A corrida guardada foi para o ranking', 'km', 3000);
}
window.addEventListener('online', reenviarPendentes);
// ─── ARTE DO RESULTADO (compartilhar) ─────────────────────────────────────────
// A imagem é gerada quando a janela abre, para o "Compartilhar" chamar navigator.share direto no toque (o iPhone só
// aceita compartilhar arquivo dentro do gesto). Sem Web Share de arquivos: salvar a imagem (download) ou tocar e segurar.
const CHAVE_COR_CARTAO = 'mapmove-cartao-cor';
let corCartao = (() => { try { return localStorage.getItem(CHAVE_COR_CARTAO) === 'azul' ? 'azul' : 'amarelo'; } catch { return 'amarelo'; } })();
const CHAVE_MODELO_CARTAO = 'mapmove-cartao-modelo';
let modeloCartao = (() => { try { return modeloValido(localStorage.getItem(CHAVE_MODELO_CARTAO)); } catch { return 'mapa'; } })();

// mapa da cidade em metros da pista, só o que fica perto do percurso (o resto sairia da arte de qualquer jeito)
function mapaDoCartao(m, p) {
  if (!m || !p?.x?.length) return null;
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (let i = 0; i < p.x.length; i++) { x0 = Math.min(x0, p.x[i]); x1 = Math.max(x1, p.x[i]); z0 = Math.min(z0, p.z[i]); z1 = Math.max(z1, p.z[i]); }
  const folga = Math.max(x1 - x0, z1 - z0) * 0.8 + 300;
  const perto = (pts) => pts.some(([x, z]) => x > x0 - folga && x < x1 + folga && z > z0 - folga && z < z1 + folga);
  const areas = (tipos) => m.areas.filter((a) => tipos.includes(a.tipo) && perto(a.pts)).map((a) => a.pts);
  const vias = [];
  for (const v of m.vias || []) {
    const pts = v.pontos.map(([la, lo]) => { const q = p.paraLocal(la, lo); return [q.x, q.z]; });
    if (pts.length > 1 && perto(pts)) vias.push({ tipo: v.tipo, pts });
  }
  return {
    parques: areas(['parque', 'grama', 'mata']), aguas: areas(['agua']),
    rios: (m.rios || []).filter(perto), caminhos: (m.caminhos || []).filter(perto), vias
  };
}

// as fotos de quem correu são tiradas uma vez por resultado: correndo (mapa, chegada) e comemorando (medalha)
function fotoDoCartao(r, comemorando) {
  const chave = comemorando ? 'heroiFesta' : 'heroi';
  if (r.cartao[chave] === undefined) {
    const partes = corredor.atleta?.partes;
    try { r.cartao[chave] = (comemorando && partes?.comemorar ? fotografarComemoracao(partes.comemorar) : null) || fotografarAtleta(partes?.correr); }
    catch (e) { console.warn('foto do atleta', e); r.cartao[chave] = null; }
  }
  return r.cartao[chave];
}

// modelo sem cor própria (medalha) usa uma imagem só, seja qual for a cor escolhida
const chaveDoCartao = (modelo, cor) => (MODELOS[modelo].cores ? `${modelo}-${cor}` : modelo);
function imagemDoCartao(r, modelo, cor) {
  r.imagens ||= {};
  const chave = chaveDoCartao(modelo, cor);
  r.imagens[chave] ||= (async () => {
    if (r.cartao.rota && r.cartao.mapa === undefined) r.cartao.mapa = mapaDoCartao(r.osm, r.pista);
    const heroi = modelo === 'percurso' ? null : fotoDoCartao(r, modelo === 'medalha');
    const blob = await gerarCartao({ ...r.cartao, heroi, modelo, cor });
    return { blob, url: URL.createObjectURL(blob), arquivo: new File([blob], `mapmove-run-${chave}.png`, { type: 'image/png' }) };
  })();
  r.imagens[chave].catch(() => { delete r.imagens[chave]; });
  return r.imagens[chave];
}

function textoDoCartao(r) {
  return `${r.prova}: ${r.tempo} (${r.pace}) no Mapmove Run. Corre também: https://jogo.mapmove.com.br`;
}

let cartaoPronto = null; // imagem mostrada na janela agora
async function mostrarCartao(modelo, cor) {
  const r = ultimoResultado;
  if (!r) return;
  modeloCartao = modelo; corCartao = cor;
  try { localStorage.setItem(CHAVE_COR_CARTAO, cor); localStorage.setItem(CHAVE_MODELO_CARTAO, modelo); } catch { /* sem storage */ }
  document.querySelectorAll('.cartao-cor').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.cor === cor)));
  document.querySelectorAll('.cartao-modelo').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.modelo === modelo)));
  $('#cartaoCores').hidden = !MODELOS[modelo].cores;
  const vez = chaveDoCartao(modelo, cor);
  const img = $('#cartaoImg'), previa = $('#cartaoPrevia');
  cartaoPronto = null;
  $('#btnCartaoCompartilhar').disabled = true; $('#btnCartaoSalvar').disabled = true;
  $('#cartaoGerando').textContent = 'Gerando a arte…'; $('#cartaoGerando').hidden = false; previa.setAttribute('aria-busy', 'true');
  try {
    const pronto = await imagemDoCartao(r, modelo, cor);
    if (ultimoResultado !== r || chaveDoCartao(modeloCartao, corCartao) !== vez || $('#cartaoTela').hidden) return;
    cartaoPronto = pronto;
    img.src = pronto.url; img.hidden = false;
    $('#cartaoGerando').hidden = true; previa.setAttribute('aria-busy', 'false');
    const podeCompartilhar = !!navigator.canShare?.({ files: [pronto.arquivo] });
    $('#btnCartaoCompartilhar').hidden = !podeCompartilhar;
    $('#btnCartaoSalvar').className = podeCompartilhar ? 'cta secundario' : 'cta';
    $('#cartaoDica').hidden = podeCompartilhar;
    $('#btnCartaoCompartilhar').disabled = false; $('#btnCartaoSalvar').disabled = false;
    // a outra cor do mesmo modelo já vai sendo preparada, para a troca ser imediata
    if (MODELOS[modelo].cores) imagemDoCartao(r, modelo, cor === 'amarelo' ? 'azul' : 'amarelo').catch(() => {});
  } catch (e) {
    console.warn('cartão', e);
    if (ultimoResultado === r && chaveDoCartao(modeloCartao, corCartao) === vez) { $('#cartaoGerando').textContent = 'Não deu para gerar a arte agora'; }
  }
}

$('#btnCompartilhar').addEventListener('click', () => {
  if (!ultimoResultado) return;
  $('#cartaoGerando').textContent = 'Gerando a arte…';
  $('#cartaoImg').hidden = true;
  $('#cartaoTela').hidden = false;
  mostrarCartao(modeloCartao, corCartao);
});
document.querySelectorAll('.cartao-cor').forEach((b) => b.addEventListener('click', () => { if (b.dataset.cor !== corCartao || !cartaoPronto) mostrarCartao(modeloCartao, b.dataset.cor); }));
document.querySelectorAll('.cartao-modelo').forEach((b) => b.addEventListener('click', () => { if (b.dataset.modelo !== modeloCartao || !cartaoPronto) mostrarCartao(b.dataset.modelo, corCartao); }));
$('#btnCartaoCompartilhar').addEventListener('click', async () => {
  if (!cartaoPronto || !ultimoResultado) return;
  try { await navigator.share({ files: [cartaoPronto.arquivo], text: textoDoCartao(ultimoResultado) }); }
  catch (e) { if (!/AbortError|InvalidStateError/.test(e?.name)) aviso('Não deu para compartilhar agora. Use "Salvar imagem".', 'alerta', 2400); }
});
$('#btnCartaoSalvar').addEventListener('click', () => {
  if (!cartaoPronto) return;
  const a = document.createElement('a');
  a.href = cartaoPronto.url; a.download = cartaoPronto.arquivo.name;
  document.body.appendChild(a); a.click(); a.remove();
  $('#cartaoDica').hidden = false;
});
const fecharCartao = () => { $('#cartaoTela').hidden = true; };
$('#btnCartaoFechar').addEventListener('click', fecharCartao);
$('#cartaoTela').addEventListener('click', (e) => { if (e.target === e.currentTarget) fecharCartao(); });

// subida acumulada até onde a pessoa correu (a prova inteira usa a conta da própria pista)
function subidaAte(p, ate) {
  if (!(ate < p.total)) return p.subidaM;
  let sub = 0;
  for (let i = 1; i < p.e.length && p.s[i] <= ate; i++) if (p.e[i] > p.e[i - 1]) sub += p.e[i] - p.e[i - 1];
  return sub;
}

function terminar(titulo, concluiu = false) {
  if (perfilAntesDoAtalho) { som.pararLoops(); mostrarInicio(); aviso('Fim do atalho de teste: esta corrida não conta', 'km', 3500); return; }
  if (concluiu) som.chegada(); else som.pararLoops();
  const s = estado;
  s.modo = 'fim';
  s.concluiu = concluiu;
  s.tremor = concluiu ? 0 : IM.TREMOR.parada;
  hud.gota.hidden = true;
  const pontos = Math.floor(s.pontos);
  const dist = prova ? Math.min(s.sMax, pista.total) : s.sMax;
  const paceMedio = dist > 10 ? s.tempoReal / (dist / 1000) : 0;
  const cel = (rot, val) => `<div><small>${rot}</small><b>${val}</b></div>`;
  $('#fimMotivo').textContent = titulo;
  // colocação final (geral e na faixa etária virtual) e frase motivacional
  s.resultado = null;
  if (prova && concluiu && pelotao.length) {
    if (perfil.faixa == null) { perfil = { ...perfil, faixa: Math.floor(Math.random() * PL.FAIXAS) }; salvarPerfil(); }
    s.resultado = PL.resultadoFinal(pelotao, s.s, perfil.faixa);
    s.posicao = { posicao: s.resultado.geral, total: s.resultado.total };
  }
  const mot = $('#fimMotivacao');
  const linhasMot = s.resultado ? PL.mensagemFinal(s.resultado) : [];
  if (s.desafioAtivo) {
    const dif = s.tempoReal - desafio.tempo, seg = Math.round(Math.abs(dif));
    linhasMot.unshift(!concluiu ? `👻 ${desafio.nome} venceu desta vez. Tente de novo!`
      : dif < 0 ? `👻 Você venceu o desafio de ${desafio.nome} por ${R.formatarTempo(seg)}!` : `👻 ${desafio.nome} ainda está ${R.formatarTempo(seg)} na frente. Tente de novo!`);
  }
  mot.hidden = !linhasMot.length;
  mot.innerHTML = linhasMot.map((t) => `<span>${escapar(t)}</span>`).join('');
  if (s.gravacao && concluiu) s.gravacao.amostras.push(pista.total);
  $('#btnDesafiar').hidden = !(prova && concluiu && s.gravacao);
  corridaDoFim = prova && concluiu && s.gravacao ? { prova: PROVA_SLUG, nome: prova.nome, rotulo: prova.rotulo, tempo: s.tempoReal, passo: s.gravacao.passo, amostras: s.gravacao.amostras, id: null, envio: null } : null;
  religarDesafios(); // um pedido da corrida anterior, ainda sem resposta, deixava os botões desligados
  $('#fimPlacar').innerHTML = [
    cel('Distância', `${R.formatarKm(dist)} km`), cel('Tempo', R.formatarTempo(s.tempoReal)),
    cel('Pace médio', paceMedio ? R.formatarPace(1000 / paceMedio) : '--:--'),
    cel('Pontos', pontos.toLocaleString('pt-BR')), cel('Penalidades', `${s.penal}/${R.PENALIDADES_MAX}`),
    cel('Água', `${Math.round(s.agua)}%`),
    ...(s.posicao ? [cel('Colocação', `${s.posicao.posicao}º de ${s.posicao.total}`)] : [])
  ].join('');
  let rec = '', queBrouRecorde = false;
  $('#btnDesafiarRecorde').hidden = true;
  if (prova) {
    // localStorage (compat com versões anteriores)
    const chvLocal = `mapmove-recorde-${PROVA_SLUG}-${prova.rotulo}`; // percurso corrigido (ajustado): o mesmo recorde de sempre
    const antLocal = lerRecorde(chvLocal);
    if (concluiu && (!antLocal || s.tempoReal < antLocal)) salvarRecorde(chvLocal, s.tempoReal);

    {
      const chvRec = RC.chave(PROVA_SLUG, prova.rotulo);
      if (concluiu) {
        const res = RC.registrarResultado(perfil, chvRec, s.tempoReal, paceMedio || null);
        salvarPerfil();
        if (res.melhorou) {
          queBrouRecorde = true;
          const melhora = RC.formatarMelhora(res.diff_s);
          rec = melhora ? `🏅 Novo recorde! ${melhora}` : '🏅 Primeiro recorde neste percurso!';
          const c = corridaDoFim, u = usuario;
          if (c && u) enviarFantasma(c).then((id) => {
            RC.salvarFantasmaNoRecorde(perfil, chvRec, id, c.tempo); salvarPerfil();
            if (c === corridaDoFim) $('#btnDesafiarRecorde').hidden = false;
          }).catch((e) => { if (!PD.recusado(e)) PD.guardar({ id: chvRec, uid: u.id, tipo: 'fantasma', dados: { prova: c.prova, rotulo: c.rotulo, tempo: c.tempo, passo: c.passo, amostras: c.amostras } }); });
        } else {
          const r = RC.lerRecorde(perfil, chvRec);
          const faltou = res.diff_s > 0 ? ` · faltou ${R.formatarTempo(Math.round(res.diff_s))}` : '';
          rec = r ? `Recorde: ${R.formatarTempo(r.tempo_s)}${faltou}` : '';
          $('#btnDesafiarRecorde').hidden = !r?.fantasmaId;
        }
      } else {
        const r = RC.lerRecorde(perfil, chvRec);
        if (r) rec = `Recorde: ${R.formatarTempo(r.tempo_s)}`;
        $('#btnDesafiarRecorde').hidden = !r?.fantasmaId;
      }
    }
  } else {
    const anterior = lerRecorde('mapmove-recorde') || 0;
    if (pontos > anterior) { salvarRecorde('mapmove-recorde', pontos); rec = '🏅 Novo recorde de pontos!'; }
    else rec = `Recorde do treino: ${anterior.toLocaleString('pt-BR')} pontos`;
  }
  $('#fimRecorde').textContent = rec;
  // desafios de domínio
  {
    const ctxDesafio = {
      prova: !!prova, concluiu,
      tropecos: s.tropecos, penal: s.penal, agua: s.agua,
      coposPegos: s.coposPegos, postos: postos.length, dist,
      geis: s.geis, geral: s.resultado?.geral ?? null,
      posicaoPior: s.posicaoPior ?? null,
      desafioAtivo: s.desafioAtivo, tempoReal: s.tempoReal,
      desafioTempo: desafio?.tempo ?? null,
      quebrou_recorde: queBrouRecorde, pontos,
      pelotao, pistaTotal: pista?.total,
    };
    const metIds = DS.verificar(ctxDesafio);
    const novosDesafios = DS.registrar(perfil, metIds);
    if (novosDesafios.length) {
      DS.aplicarRecompensas(perfil, novosDesafios);
      salvarPerfil();
      for (const id of novosDesafios) {
        const d = DS.porId(id);
        if (d) linhasMot.push(`🏆 Desafio concluído: ${d.nome}! +${d.moves} Move$`);
      }
      mot.hidden = false;
      mot.innerHTML = linhasMot.map((t) => `<span>${escapar(t)}</span>`).join('');
    }
  }
  // dados para o cartão de compartilhar
  ultimoResultado = {
    titulo: concluiu ? (prova ? `${prova.rotulo} concluído!` : 'Treino concluído!') : titulo.replace(/[^\p{L}\p{N} !.,º°-]/gu, '').trim(),
    prova: prova ? `${prova.nome} · ${prova.rotulo}` : 'Treino de reta',
    tempo: R.formatarTempo(s.tempoReal), pace: paceMedio ? R.formatarPace(1000 / paceMedio) + '/km' : '--:--',
    distancia: `${R.formatarKm(dist)} km`, pontos: pontos.toLocaleString('pt-BR'),
    colocacao: s.resultado?.geral || null, total: s.resultado?.total || null,
    medalha: s.resultado ? (s.resultado.geral <= 3 ? ['🥇', '🥈', '🥉'][s.resultado.geral - 1] : concluiu ? '🏅' : '') : (concluiu ? '🏅' : ''),
    frase: s.resultado ? PL.mensagemFinal(s.resultado)[0].replace(/^\S+\s/, '') : (concluiu ? 'Mais um treino na conta!' : ''),
    pista: Number.isFinite(pista.total) ? pista : null, sAte: dist, osm
  };
  {
    // dados da arte de compartilhar (cartao.js): só leitura do que a corrida já calculou
    const r = ultimoResultado, cfg = PROVAS.find((p) => p.slug === PROVA_SLUG), real = !!(prova && r.pista);
    const nomeConta = usuario ? Conta.dadosDoUsuario(usuario).nome : '';
    r.cartao = {
      prova: prova ? prova.nome : 'Treino de reta', rotulo: prova ? prova.rotulo : '',
      data: prova ? dataDoSlug(PROVA_SLUG) : '', cidade: prova && cfg ? `${cfg.cidade.toLocaleUpperCase('pt-BR')} · ${cfg.uf || 'SP'}` : '',
      nome: nomeConta && nomeConta !== 'Corredor' ? nomeCurto(nomeConta) : '',
      tempo: R.formatarTempo(s.tempoReal), concluiu, km: kmCartao(dist), pace: paceCartao(paceMedio),
      elev: real && r.pista.e?.length ? subidaAte(r.pista, dist) : null,
      posicao: s.resultado?.geral || null, total: s.resultado?.total || null,
      rota: real ? { x: r.pista.x, z: r.pista.z, s: r.pista.s, e: r.pista.e, sAte: concluiu ? Infinity : dist } : null
    };
    if (!real) r.cartao.mapa = null;
  }
  mostrarEvolucao(dist, concluiu);
  buscaVersao = 0; setTimeout(procurarVersao, 1500);
  // corrida vale para o ranking de pontos (só com conta Google)
  if (usuario && pontos > 0 && dist > 50) {
    const nc = s.nuvemCorrida, u = usuario;
    const dados = { modo: prova ? prova.rotulo : 'treino', prova: prova ? PROVA_SLUG : null, pontos, km: dist / 1000, tempo: s.tempoReal, concluiu, sessao: null, clienteId: nc?.id || null };
    const guarda = () => dados.clienteId && PD.guardar({ id: dados.clienteId, uid: u.id, tipo: 'corrida', dados }); // sem o código próprio não guarda: poderia contar em dobro
    guarda(); // antes de mandar: se o jogo for fechado agora, a corrida não se perde
    PD.comLimite(Promise.resolve(nc?.sessao), 6000).catch(() => null).then((sessao) => {
      dados.sessao = sessao; guarda();
      return PD.comLimite(Conta.registrarCorridaNuvem(u, dados), 15000);
    }).then(() => { PD.tirar(dados.clienteId); reenviarPendentes(); }).catch((e) => {
      console.warn('ranking', e);
      if (PD.recusado(e)) PD.tirar(dados.clienteId); else if (dados.clienteId && estado.modo === 'fim') setTimeout(() => aviso('📡 Sem internet: a corrida está guardada e vai para o ranking quando a conexão voltar', 'alerta', 4200), 1200);
    });
  }
  // Interlagos entre os 3 primeiros: sobe no pódio, com confete, antes da tela de resultado
  const subiu = concluiu && prova?.interlagos && noPodio(s.posicao?.posicao);
  if (subiu) { s.y = podio.mostrar(s.x, emEst(s.s).y, s.z, s.ang, s.posicao.posicao); aviso(`🏆 ${s.posicao.posicao}º lugar! Pódio em Interlagos`, '', PODIO.ms - 500); }
  setTimeout(() => { if (estado.modo === 'fim') { mostrar('telaFim'); $('#telaFim').scrollTop = 0; } }, subiu ? PODIO.ms : concluiu ? 300 : 800);
}

// ─── AÇÕES ────────────────────────────────────────────────────────────────────

function beber() {
  const s = estado;
  const m = mesaDaVez();
  if (!m || m.s - s.s > 50) return;
  const res = R.resultadoAgua(s.s, s.d, m, R.janelaAgua(s.paceBase, escalaTempo()));
  const g = hud.gota;
  if (res === 'longe') return aviso(`Encoste do lado ${m.lado > 0 ? 'direito' : 'esquerdo'}, perto da mesa!`, '', 1100);
  m.tentada = true;
  gotaFeedback = 0.6;
  if (res === 'pegou') {
    s.coposPegos++;
    s.agua = R.hidratar(s.agua);
    s.energia = R.reporEnergia(s.energia, R.ENERGIA_AGUA);
    s.pontos += 20;
    g.className = `botao-jogo gota pegou ${m.lado > 0 ? 'dir' : 'esq'}`;
    aviso(`💧 +${R.AGUA_GOLE} de água`);
  } else {
    g.className = `botao-jogo gota errou ${m.lado > 0 ? 'dir' : 'esq'}`;
    aviso(res === 'cedo' ? 'Cedo demais! ⏳' : 'Tarde demais! 💨', 'alerta', 1000);
  }
}

function usarGel() {
  const s = estado;
  if (!s.geis || s.gelAtivo > 0) return;
  // gasta primeiro o gel pego na pista (ele sumiria no fim); o comprado só sai da mochila quando é usado
  const daPista = s.geis - (s.geisComprados || 0);
  if (daPista <= 0 && s.geisComprados > 0) {
    const r = L.gastarGel(perfil);
    if (r.ok) { perfil = r.perfil; salvarPerfil(); }
    s.geisComprados--;
  }
  s.geis--;
  s.gelAtivo = R.GEL_DURACAO;
  const recarga = Math.round(R.ENERGIA_GEL * (s.eixos?.fatorRecarga || 1)); // Recuperação: o gel rende mais
  s.energia = R.reporEnergia(s.energia, recarga);
  s.energiaAvisada = false;
  aviso(`⚡ Gel! ${R.formatarPace(R.mps(R.paceDoGel(s.paceBase)))}/km por 15 s · 🔋 +${recarga}`);
  atualizarHud();
}

function tomarIsotonico() {
  const s = estado;
  const r = L.tomarIsotonico(perfil);
  if (!r.ok) return;
  perfil = r.perfil; salvarPerfil(); // sai da mochila na hora (o que não tomar continua guardado)
  s.isotonicos = perfil.consumiveis.isotonico || 0;
  s.agua = R.hidratar(s.agua, R.ISOTONICO_AGUA);
  const recarga = Math.round(R.ISOTONICO_ENERGIA * (s.eixos?.fatorRecarga || 1));
  s.energia = R.reporEnergia(s.energia, recarga);
  s.energiaAvisada = false;
  aviso(`🥤 Isotônico! 💧 +${R.ISOTONICO_AGUA}% · 🔋 +${recarga}%`);
  atualizarHud();
}

function tomarGarrafa() {
  const s = estado;
  const r = L.tomarGarrafa(perfil);
  if (!r.ok) return;
  perfil = r.perfil; salvarPerfil();
  s.garrafas = perfil.consumiveis.garrafa || 0;
  s.agua = R.hidratar(s.agua, R.GARRAFA_AGUA);
  aviso(`🫙 Água! 💧 +${R.GARRAFA_AGUA}%`);
  atualizarHud();
}

const CAMERAS = { normal: { tras: 7.6, alto: 4.3, olhar: 9 }, longe: { tras: 12, alto: 7.2, olhar: 15 } };
let modoCamera = lerRecorde('mapmove-camera') === 'longe' ? 'longe' : 'normal';
function trocarCamera() {
  modoCamera = modoCamera === 'normal' ? 'longe' : 'normal';
  salvarRecorde('mapmove-camera', modoCamera);
  aviso(modoCamera === 'longe' ? '🎥 Câmera afastada' : '🎥 Câmera normal', '', 900);
}

let bebeuEm = -1e9;
function acao(tipo) {
  const s = estado;
  if (tipo === 'pausa') return s.modo !== 'pausa' ? pausar() : $('#telaPausa').hidden ? undefined : continuar(); // (tecla P com a previsão ou o carregamento na tela: nada)
  if (tipo === 'camera') return trocarCamera();
  if (s.modo !== 'jogando' || s.parado > 0) return;
  if (tipo === 'pular' && s.y > 0) s.puloPend = R.PULO_ANTECIPADO; // ainda no ar: pula assim que pousar
  else if (tipo === 'pular' && s.y === 0) {
    s.puloPend = 0;
    // carro da travessa logo à frente: salto alto com rolamento
    const carros = entidades.filter((e) => e.tipo === 'carro' && !e.atingido);
    const pulo = CL.fatorPulo(estado.clima || CL.CLIMAS[0]); // na chuva o pulo sai mais curto
    const salto = R.saltoSobreCarro(s.s, s.v * escalaTempo(), carros);
    // a chuva encurta o pulo normal, mas o salto sobre o carro já vem com folga e não perde a medida
    if (salto) { s.vy = Math.max(salto, R.PULO.velocidade * pulo); s.saltoAnim = SALTO_ANIM.duracao; s.saltandoCarro = true; }
    else s.vy = R.PULO.velocidade * pulo;
    s.agachado = 0;
  }
  else if (tipo === 'abaixar') {
    // deslizar para baixo: tira o pé por alguns segundos (mais lento, poupa energia)
    if (!(s.freio > 0)) aviso('🐢 Ritmo mais leve', '', 900);
    s.freio = R.FREIO.duracao;
  }
  else if (tipo === 'agua') beber();
  else if (tipo === 'gel') usarGel();
  else if (tipo === 'iso' || tipo === 'garrafa') { // toque duplo gastava dois da mochila
    if (performance.now() - bebeuEm < 500) return;
    bebeuEm = performance.now(); if (tipo === 'iso') tomarIsotonico(); else tomarGarrafa();
  }
}

const controles = criarControles({ area: palco, onAcao: acao, ativo: () => !$('#controles').hidden }); // (mostrar(null): só na corrida)
for (const [id, tipo] of [['#btnGel', 'gel'], ['#btnIso', 'iso'], ['#btnGarrafa', 'garrafa'], ['#btnAgua', 'agua'], ['#btnCamera', 'camera'], ['#btnPular', 'pular'], ['#btnPular2', 'pular']]) {
  $(id).addEventListener('pointerdown', (e) => { e.stopPropagation(); e.preventDefault(); acao(tipo); });
}

function penalizar() {
  const s = estado;
  s.penal++;
  if (s.penal >= R.PENALIDADES_MAX) return terminar('Desclassificado! 🚩');
  s.parado = 1.4; s.voltar = true; s.v = 0;
  aviso(`⚠️ Saiu do percurso! Penalidade ${s.penal}/${R.PENALIDADES_MAX}`, 'alerta', 1800);
}

// ─── LOOP ─────────────────────────────────────────────────────────────────────

const GIRO_RAD_S = 1.8;
// percurso ajustado (teste): multiplicador da velocidade do jogo (o relógio da prova acompanha, então pace e tempo
// final continuam os mesmos). Testado 1,5x e não ficou bom: voltou a 1 (igual ao jogo padrão)
const RAPIDO_AJUSTADO = 1;
const rapidez = () => (prova?.ajustado ? RAPIDO_AJUSTADO : 1);
const escalaTempo = () => R.ESCALA_TEMPO * rapidez();
const RETORNO_AUTO = 1.75;
// curvas guiadas: curva automática nos retornos e curvas muito fechadas (> ~100°), cones e staffs na curva, marca no
// minimapa e nada de obstáculo em volta. No percurso ajustado (teste) e no autódromo (Vikings Run: o traçado do Portal
// tem meias-voltas de raio < 4 m que não dá para fazer no dedo)
function curvasGuiadas() { return !!(prova?.ajustado || prova?.autodromo || prova?.terra || prova?.retornoGuiado); } // na fazenda os retornos de 140° viram curva automática (ver CONSTRUCAO.md)
// curvasSeguras (Run for Girls): a meia-volta tem ~5 m de raio e há esquinas de 90° coladas nela; o robô com 0,25 s de reação saía
// da pista em qualquer ritmo. A curva automática vale a partir de ~80°, a meia-volta começa por fora (senão não cabe na rua) e o dedo gira no máximo 30% a mais
// (e só solta com a curva quase no fim: com o limite de sempre ela largava o corredor faltando ~50° da meia-volta)
const AUTO_SEGURA = 1.4, SOLTA_SEGURA = 0.5, POR_FORA = 2.4;
const limiteAuto = () => (prova?.curvasSeguras ? AUTO_SEGURA : RETORNO_AUTO);
// lado de fora da meia-volta logo à frente (−1 esquerda, 1 direita); 0 = não há, ou já passou da ponta
function foraDoRetorno(s) { if (!prova?.curvasSeguras) return 0; const c = curvasDaPista().find((k) => k.retorno && k.s > s - 1 && k.s < s + 45); return c ? -Math.sign(c.giro) : 0; }
const RAIO_AUTO = 3; // m: raio máximo da curva automática, em qualquer velocidade
const FREIO_RETORNO_AUTO = 0.85; // na curva automática mantém 85% da velocidade (a curva normal desce até 50%) // rad (~100°): acima disso, no percurso ajustado, a curva é automática
const GIRO_POR_TOQUE = 0.22;
// autódromo (curvas de pista de corrida): quem vem rápido tem que frear antes da curva fechada, como na vida real. O dedo
// leva ~0,25 s para reagir e, a 3:00/km, o corredor anda 33 m por segundo na tela: a curva passava antes da reação e o
// jogador saía da pista. Ritmo máximo na curva pelo tamanho dela (giro em ~24 m à frente) e freada até lá
const CURVA_PISTA = { de: 0.6, ate: 2.6, vRapida: R.mps(180), vLenta: R.mps(330), olhar: 48, freioTela: 30, erro: 0.2 };
function velocidadeNaCurva(sPos) {
  if (!prova?.autodromo) return Infinity;
  const C = CURVA_PISTA, vc = (c) => (c <= C.de ? Infinity : C.vRapida + (C.vLenta - C.vRapida) * Math.min(1, (c - C.de) / (C.ate - C.de)));
  let vmax = Infinity;
  for (let m = 0; m <= C.olhar; m += 4) {
    const v = vc(curvaEm(sPos + m));
    if (v === Infinity) continue;
    const W = v * escalaTempo();
    vmax = Math.min(vmax, Math.sqrt(W * W + 2 * C.freioTela * m) / escalaTempo());
  }
  return vmax;
}

function passo(dt) {
  const s = estado;
  s.t += dt;
  s.tempoReal += dt * escalaTempo();
  const cl = s.clima || CL.CLIMAS[0];
  s.agua = R.desidratar(s.agua, dt * rapidez() * CL.fatorSede(cl)); // calor e umidade secam mais rápido
  // sem água o corredor vai perdendo força (não cai de uma vez); água ou isotônico a tempo e ele volta a correr
  s.semAgua = s.agua <= 0 ? (s.semAgua || 0) + dt : 0;
  if (s.agua < R.AGUA_BAIXA && s.agua > 0 && !s.aguaAvisada) {
    s.aguaAvisada = true;
    const prox = postos.find((p) => p.s > s.s);
    aviso(`💧 Água acabando!${prox ? ` Próximo posto em ${Math.round((prox.s - s.s) / 10) * 10} m` : ''}`, 'alerta', 2200);
  }
  if (s.agua >= R.AGUA_BAIXA) s.aguaAvisada = false;
  if (s.semAgua > 0 && !s.desidratadoAvisado) {
    s.desidratadoAvisado = true;
    aviso(s.isotonicos ? '🥵 Desidratado! Tome o isotônico 🥤 ou pegue água no posto' : '🥵 Desidratado! Você vai perdendo força: pegue água no próximo posto', 'alerta', 2600);
  }
  if (!s.semAgua) s.desidratadoAvisado = false;
  if (s.semAgua > 0 && R.fatorHidratacao(0, s.semAgua) === 0 && s.v < 0.3) return terminar('Desidratou! 💧 Parou antes do próximo posto');

  const p = emEst(s.s);
  if (s.parado > 0) {
    s.parado -= dt;
    if (s.parado <= 0 && s.voltar) {
      // volta para o meio da rua, virado no sentido da prova
      const q = emEst(s.s);
      s.x = q.x; s.z = q.z; s.d = 0; s.ang = q.ang; s.giroPend = 0; s.voltar = false;
    }
    controles.consumirToques();
  } else {
    const giro = controles.giro();
    s.giroPend += controles.consumirToques() * GIRO_POR_TOQUE;
    // na chuva o tênis escorrega: a curva sai mais lenta. No jogo mais rápido (ajustado) vira na mesma proporção: a curva
    // fica do mesmo tamanho no chão
    // curvas guiadas (autódromo e percurso ajustado): o giro acompanha a velocidade, para a curva ter o mesmo raio de um
    // corredor a 6:00/km. Com o giro fixo, quanto mais rápido o jogador, mais aberta a curva: no kartódromo um Elite não
    // cabia nos esses de 13–20 m de raio nem com o dedo no máximo
    const ader = Math.min(1, CL.aderencia(cl) + s.fatorAderenciaTenis) * rapidez()
      * (curvasGuiadas() ? Math.min(prova?.autodromo || prova?.curvasSeguras ? 1.3 : Infinity, Math.max(1, (s.v * escalaTempo()) / (R.mps(R.PACE_REF_GIRO) * escalaTempo()))) : 1);
    // (autódromo: no máximo 30% a mais; dobrando a 3:00/km o dedo ficava nervoso demais e o corredor ziguezagueava até sair
    // da pista. As curvas fechadas pedem freada: velocidadeNaCurva)
    s.ang += giro * GIRO_RAD_S * ader * dt;
    if (s.giroPend) {
      const passoGiro = Math.sign(s.giroPend) * Math.min(Math.abs(s.giroPend), GIRO_RAD_S * 1.2 * ader * dt);
      s.ang += passoGiro; s.giroPend -= passoGiro;
    }
    // sem comando, alinha sozinho só quando já está quase reto (as esquinas são com você)
    if (Math.abs(giro) < 0.1 && Math.abs(s.giroPend) < 0.01) {
      const dif = difAngulo(p.ang, s.ang);
      if (Math.abs(dif) < (prova?.autodromo ? 0.7 : 0.35)) s.ang += dif * Math.min(1, (prova?.autodromo ? 4 : 2.5) * ader * dt);
    }
    // curvas guiadas (percurso ajustado e autódromo): retorno ou curva muito fechada (> ~100°) vira sozinho, seguindo a
    // rua; o jogador ainda desvia para os lados (com comando dele, a curva automática espera)
    if (curvasGuiadas()) {
      const c = curvaEm(s.s), difR = Math.abs(difAngulo(p.ang, s.ang));
      if (c > limiteAuto()) s.retornoAuto = true;
      else if (s.retornoAuto && c < (prova?.curvasSeguras ? SOLTA_SEGURA : 1.2) && difR < 0.2) s.retornoAuto = false;
      if (s.retornoAuto && Math.abs(giro) < 0.1 && Math.abs(s.giroPend) < 0.01) {
        // segue o rumo da pista no ponto em que está (sem mirar à frente: num retorno estreito isso cortaria a ponta),
        // corrigindo devagar só se estiver a mais de 1,5 m do meio
        const d = s.d || 0, fora = foraDoRetorno(s.s), alvoAng = p.ang - Math.atan(0.3 * (d - (fora ? fora * POR_FORA : Math.max(-1.5, Math.min(1.5, d)))));
        // rapidez do giro: no mínimo a de sempre e, correndo rápido, o bastante para a volta caber em ~3 m de raio (no
        // autódromo há meias-voltas de raio < 4 m; com o giro fixo, um sub-elite abria até a beira e levava penalidade)
        const da = difAngulo(alvoAng, s.ang), max = Math.max(GIRO_RAD_S * 2.5 * ader, (s.v * escalaTempo()) / RAIO_AUTO) * dt;
        s.ang += Math.max(-max, Math.min(max, da));
        if (!s.retornoAvisado) { s.retornoAvisado = true; aviso('↩️ Curva automática!', 'km', 1400); }
      }
      if (!s.retornoAuto) s.retornoAvisado = false;
      // contagem antes da curva automática: 3, 2, 1 pelo tempo que falta para chegar nela
      if (!s.retornoAuto) {
        const sa = inicioCurvaAuto(s.s), n = sa == null ? 0 : Math.ceil((sa - s.s) / Math.max(1, s.v * escalaTempo()));
        if (n >= 1 && n <= 3 && n !== s.contaRetorno) { s.contaRetorno = n; aviso(`↩️ Curva automática em ${n}`, 'km', 1100); bip(520, 0.12); }
        if (n > 3 || n < 1) s.contaRetorno = 0;
      }
    }
    s.gelAtivo = Math.max(0, s.gelAtivo - dt);
    s.freio = Math.max(0, (s.freio || 0) - dt);
    s.energia = R.gastarEnergia(s.energia, dt * rapidez(), { inclinacao: p.inclinacao, gel: s.gelAtivo > 0, sede: s.agua < 25, freando: s.freio > 0, calor: CL.fatorEnergiaClima(cl), fator: s.eixos?.fatorGasto || 1, fatorSubida: s.fatorSubidaTenis });
    // Maestria Res: reduz o limiar de energia baixa em até 10 pp (ex.: avisa em 20% em vez de 30%)
    const limiarEnergia = Math.max(5, (s.eixos?.energiaBaixa ?? R.ENERGIA_BAIXA) - (s.maestria?.reducaoLimiar || 0));
    if (s.energia < limiarEnergia && !s.energiaAvisada) {
      s.energiaAvisada = true;
      aviso(s.geis ? '🔋 Energia baixa! Use um gel ⚡' : '🔋 Energia baixa! Pegue um gel ⚡', 'alerta', 1800);
    }
    const alvo = R.velocidadeAlvo({ gel: s.gelAtivo > 0, inclinacao: p.inclinacao, naCalcada: Math.abs(s.d) > R.MEIA_RUA, energia: s.energia, pace: s.paceBase / s.fatorTenis, freando: s.freio > 0, energiaBaixa: limiarEnergia })
      * (s.sustoQQ > 0 ? FZ.QUERO.susto : 1); // fazenda: o susto do quero-quero dá gás
    s.sustoQQ = Math.max(0, (s.sustoQQ || 0) - dt);
    s.v = R.aproximarVelocidade(s.v, alvo * CL.fatorVento(cl, s.ang) * R.fatorHidratacao(s.agua, s.semAgua || 0), dt); // vento; sem água vai perdendo força
    // curva fechada ou retorno à frente (ou ainda virando): tira o pé sozinho, mais rápido do que o soltar normal
    let fCurva = R.fatorCurva(Math.max(curvaEm(s.s), Math.abs(difAngulo(p.ang, s.ang))));
    // curvas guiadas: na curva automática (retorno) quase não freia
    if (curvasGuiadas() && (s.retornoAuto || curvaEm(s.s) > limiteAuto())) fCurva = Math.max(fCurva, FREIO_RETORNO_AUTO);
    if (s.v > alvo * fCurva) s.v = Math.max(alvo * fCurva, s.v - R.CURVA.freio * dt);
    const vCurva = velocidadeNaCurva(s.s);
    if (s.v > vCurva) {
      s.v = Math.max(vCurva, s.v - (CURVA_PISTA.freioTela / escalaTempo()) * dt);
      if (!s.curvaAvisada && !s.retornoAuto) { s.curvaAvisada = true; aviso('↪️ Curva fechada: freando', '', 900); }
    }
    if (fCurva < 0.8 && !s.curvaAvisada && !(curvasGuiadas() && (s.retornoAuto || s.contaRetorno))) { s.curvaAvisada = true; aviso('↪️ Curva fechada: tirando o pé', '', 900); }
    if (fCurva > 0.97) s.curvaAvisada = false;
    const W = s.v * escalaTempo();
    const [fx, fz] = frente(s.ang);
    s.x += fx * W * dt; s.z += fz * W * dt;
    // projeção que não troca de perna na ponta de um retorno (projetarCorrendo em src/pista.js); avancoMax fica de
    // rede de segurança: o s nunca avança mais que o dobro do que o corredor andou no quadro
    const q = pista.projetarCorrendo(s.x, s.z, s.s, W * dt);
    s.s = Math.max(-20, Math.min(q.s, s.s + avancoMax(W * dt))); s.d = q.d;
    if (prova?.terra) guardaCorpo(); // ponte de madeira: não sai pelo guarda-corpo
    if (pontes.length) guardaCorpoDaPonte();
    s.sMax = Math.max(s.sMax, s.s);
    s.pontos += W * dt * 0.05;
    s.fase += dt * W * 0.6;
    // um passo a cada meia volta da passada, só com o pé no chão
    const idx = Math.floor(s.fase / Math.PI);
    if (idx !== s.passoIdx) {
      s.passoIdx = idx;
      if (s.y === 0) som.passo(prova?.terra ? superficie(s.s, s.d) : Math.abs(s.d) > R.MEIA_RUA); // fazenda: terra, madeira, capim ou asfalto
      if (s.y === 0 && levantaPoeira(s.s, s.d)) poeira.emitir(s.x, emEst(s.s).y, s.z, 'corredor', [-fx, -fz]);
    }
    if (Math.abs(s.d) > R.LIMITE_CALCADA) penalizar();
    if (pelotao.length) {
      // calor, vento e curvas também valem para eles: na curva fechada reduzem antes e voltam a acelerar aos poucos
      PL.avancarPelotao(pelotao, dt, s.t, s, Math.random, (c) => {
        const alvoCurva = R.fatorCurva(curvaEm(c.s));
        c.fCurva = c.fCurva ?? 1;
        c.fCurva += (alvoCurva - c.fCurva) * Math.min(1, (alvoCurva < c.fCurva ? 2.5 : 0.8) * dt);
        // subida e descida valem para eles como para você (o mesmo fator do seu ritmo), mudando aos poucos
        c.fSubida = c.fSubida ?? 1;
        c.fSubida += (R.fatorInclinacao(emEst(c.s).inclinacao) - c.fSubida) * Math.min(1, 1.5 * dt);
        // autódromo: eles também freiam antes da curva fechada e, às vezes (20% das curvas), erram: abrem para fora e
        // perdem tempo até retomar
        let fPista = 1;
        if (prova?.autodromo) {
          const vNpc = R.mps(c.pace), vc = velocidadeNaCurva(c.s);
          fPista = Math.min(1, vc / vNpc);
          const naCurva = curvaEm(c.s) > 1.2;
          if (naCurva && !c.naCurva) {
            c.naCurva = true;
            if (Math.random() < CURVA_PISTA.erro) { c.abriu = 1.6; c.alvoD = Math.max(-3.4, Math.min(3.4, c.d + (Math.random() < 0.5 ? -2.5 : 2.5))); }
          } else if (!naCurva && curvaEm(c.s) < 0.5) c.naCurva = false;
          if (c.abriu > 0) { c.abriu -= dt; fPista *= 0.6; }
        }
        c.fPista = c.fPista ?? 1;
        c.fPista += (fPista - c.fPista) * Math.min(1, (fPista < c.fPista ? 4 : 1) * dt);
        return CL.fatorNpc(s.clima, emEst(c.s).ang) * c.fCurva * c.fSubida * c.fPista * PL.fatorTropecoNpc(c); // esbarrou: mais devagar uns segundos
      }, escalaTempo());
      // obstáculos: os baixos eles pulam, os altos contornam (antes passavam por dentro)
      const obstNpc = entidades.filter((e) => !e.item && !e.mesa && !['decor', 'gel', 'moeda', 'mesa'].includes(e.tipo) && e.larg && Math.abs(e.d) < R.MEIA_RUA + 1.5
        && e.s > s.s - 30 && e.s < s.s + 200);
      for (const c of pelotao) if (c.s > s.s - 20 && c.s < s.s + 190) PL.npcObstaculos(c, obstNpc, dt);
      const pos = PL.colocacao(pelotao, s.s);
      if (s.posicao && pos.posicao < s.posicao.posicao && s.s > 60) {
        // sobe de posição: avisa nos marcos (30º, 20º, 10º e no top 5)
        const marco = [30, 20, 10, 5, 3, 2, 1].find((m) => pos.posicao <= m && s.posicao.posicao > m);
        if (marco) aviso(marco === 1 ? '🏆 Você assumiu a liderança!' : marco <= 3 ? `🥇 Zona de pódio: ${pos.posicao}º!` : `📈 Subiu para ${pos.posicao}º`, 'km', 1800);
      }
      s.posicao = pos;
      if (pos.posicao > (s.posicaoPior ?? 1)) s.posicaoPior = pos.posicao;
      if (pos.ultrapassagens) s.pontos += 5 * pos.ultrapassagens;
      // esbarrão: perde um pouco de velocidade, sem penalidade
      for (const c of pelotao) {
        if (s.s < 40 || c.esbarrou || Math.abs(c.s - s.s) > 0.7 || Math.abs(c.d - s.d) > 0.55 || s.y > 0.3) continue; // na largada todo mundo está junto
        if (prova.parque && !npcPool.some((p) => p.npc === c && p.holder.visible)) continue; // no parque: só esbarra em quem aparece
        c.esbarrou = true; s.v *= 0.85; aviso('😬 Esbarrou num corredor', 'alerta', 900);
      }
    }
    if (s.gravacao) while (s.tempoReal >= s.gravacao.prox) { s.gravacao.amostras.push(Math.min(s.s, pista.total)); s.gravacao.prox += s.gravacao.passo; }
    if (s.modo !== 'jogando') return;
    if (prova && s.s >= pista.total) return terminar(`🏁 Chegada! ${prova.rotulo} concluído`, true);
  }

  if (s.vy !== 0 || s.y > 0) {
    s.vy += R.PULO.gravidade * dt;
    s.y = Math.max(0, s.y + s.vy * dt);
    if (s.y === 0) {
      pousar(-s.vy);
      s.vy = 0;
      if (s.saltandoCarro) { s.saltandoCarro = false; s.pontos += 30; aviso('🚗 Pulou o carro! +30'); }
      if (s.puloPend > 0) acao('pular');
    }
  }
  s.puloPend = Math.max(0, (s.puloPend || 0) - dt);
  s.saltoAnim = Math.max(0, (s.saltoAnim || 0) - dt);
  s.agachado = Math.max(0, s.agachado - dt);

  // novos obstáculos à frente; no treino também postos, travessas e km
  const sFrente = s.sMax + 160;
  if (sFrente >= s.proximoSpawn) {
    const nivel = prova ? 0.5 : Math.min(1, s.t / 150);
    const dentro = !prova || (s.proximoSpawn > 60 && s.proximoSpawn < pista.total - 60);
    const longeDeTravessa = !travessas.some((t) => Math.abs(t.s - s.proximoSpawn) < 14 + (t.vao || 0) / 2);
    // modo novo: nada de cone/obstáculo perto das curvas com staff e cones fechando a rua (os dois cones laranja
    // juntos confundiam qual era o caminho); de 70 m antes a 40 m depois da curva, só a sinalização
    const longeDeCurva = !curvasGuiadas() || !curvasDaPista().some((c) => s.proximoSpawn > c.s - 70 - 30 && s.proximoSpawn < c.s + 40);
    let extra = 0;
    // fazenda: nada sorteado a menos de 60 m dos elementos fixos (poça, trator, vaca, bichos, ponte)
    const longeDaFazenda = !prova?.terra || (FZ.livreDeFixos(fazenda.els, s.proximoSpawn) && FZ.livreDeFixos(fazenda.els, s.proximoSpawn + 40));
    // nada sorteado em volta da capivara baterista do elevado (ela já ocupa o meio da rua)
    const longeDoBaterista = baterista.s == null || s.proximoSpawn < baterista.s - 100 || s.proximoSpawn > baterista.s + 40;
    if (dentro && livre(s.proximoSpawn, 40) && longeDeTravessa && longeDeCurva && longeDaFazenda && longeDoBaterista) extra = gerarPadrao(s.proximoSpawn, nivel);
    s.proximoSpawn += extra + aleat(75, 120) - nivel * 15;
  }
  if (!prova) {
    if (sFrente >= s.proximoPosto) { postoHidratacao(s.proximoPosto, (s.proximoPosto / 1000) % 2 ? 1 : -1); s.proximoPosto += 1000; }
    if (sFrente >= s.proximoKm) { portico(s.proximoKm, `${s.proximoKm / 1000} KM`); s.proximoKm += 1000; }
    if (sFrente >= s.proximaTravessa) {
      if (livre(s.proximaTravessa, 25)) {
        const [t] = travessasGenericas(s.proximaTravessa + 61, s.proximaTravessa);
        if (t) { t.carro = false; travessas.push(t); adicionarTravessa(t); for (const it of cenario) if (Math.abs(it.s - t.s) < 15) posicionarCenario(it, it.s); }
      }
      s.proximaTravessa += aleat(170, 330);
    }
    for (const t of travessas) if (t.s < s.s - 60 && t.objs) { for (const o of t.objs) { grupoTravessas.remove(o); if (o.userData.esquina) soltarPecas(o); } t.objs = null; }
    travessas = travessas.filter((t) => t.objs);
  }

  // carros saem das vias principais quando o corredor se aproxima
  for (const t of travessas) {
    if (!t.principal || t.carro || t.s - s.s > 130 || t.s - s.s < 70) continue;
    t.carro = true;
    // na avenida dupla o carro vem numa das duas pistas, nunca no canteiro
    const sCarro = t.vao ? t.s + (Math.random() < 0.5 ? -1 : 1) * t.vao / 2 : t.s;
    // o carro só atravessa onde a rua continua dos dois lados (num T ele cruzava a prova e seguia para o mato ou o lago)
    // e segue o rumo da rua (rua muito inclinada, abaixo de ~55°: sem carro, o desvio ficaria torto)
    const incl = t.incl || 0;
    if (t.lados.length < 2 || Math.abs(incl) > 0.7) continue;
    if (Math.random() < 0.7 && livre(sCarro, 30) && !((prova?.ajustado || prova?.maosSeparadas) && pertoDeCurva(sCarro))) carro(sCarro, escolher(t.lados), incl); // modo novo e mãos separadas: nunca colado numa curva
  }

  // prova em duas voltas (Ribeirão, 10K): avisa na virada, depois do aviso do 5º km
  if (prova?.voltaM && !s.avisouVolta && s.s > prova.voltaM && (s.s > prova.voltaM + 300 || $('#aviso').hidden)) { s.avisouVolta = true; aviso('🔁 2ª volta: agora é a última!', 'km', 2600); }

  // dica ao chegar perto do posto
  for (const posto of postos) {
    if (!posto.avisado && posto.s - s.s < 70 && posto.s > s.s) {
      posto.avisado = true;
      aviso(posto.lado > 0 ? '💧 Água à direita ➡️' : '⬅️ Água à esquerda 💧', 'km', 2200);
    }
  }

  // carro desgovernado: aparece uma vez em algumas provas, no meio do percurso
  if (prova && !prova.parque && !prova.terra && s.festaEm && !festa && s.s > s.festaEm) { // no parque e na fazenda não entra carro
    // metade das vezes tenta a travessa (uma rua principal entre 80 e 300 m à frente); sem travessa, vem na contramão
    const t = (s.festaModo ? s.festaModo === 'travessa' : Math.random() < 0.5) && travessas.find((x) => x.principal && !x.carro && x.s > s.s + 80 && x.s < s.s + 300 && !(prova?.ajustado && pertoDeCurva(x.s)));
    if (t) { t.carro = true; festa = carroDesgovernadoTravessa(t); } else festa = carroDesgovernado(s.s + 230);
    // último km: vem na contramão com a polícia atrás
    if (festa && !festa.travessa && pista.total - s.s < 1300) viaturaAtras(festa);
    s.festaEm = proximoCarroKm(s.s);
  }
  if (festa) {
    const ce = festa.carro, dist = ce.s - s.s;
    // som do carro: cresce enquanto ele se aproxima (a partir de ~220 m), máximo quando passa e cai depois
    const longe = dist >= 0 ? dist / 220 : -dist / 35;
    som.carro(Math.pow(Math.max(0, 1 - longe), 1.6) * 0.95);
    if (festa.policia) { const dp = festa.policia.s - s.s, lp = dp >= 0 ? dp / 260 : -dp / 45; som.sirene(Math.pow(Math.max(0, 1 - lp), 1.3)); }
    if (!festa.avisado && dist < (festa.travessa ? 70 : 150)) { festa.avisado = true; aviso(festa.travessa ? '⚠️ Carro na travessa!' : festa.policia ? '🚨 Perseguição na contramão!' : '⚠️ Carro na contramão!', 'alerta', 1800); }
    // o pelotão sai da frente
    for (const c of pelotao) {
      const ds = ce.s - c.s;
      if (ds > -3 && ds < 26 && Math.abs(c.d - ce.d) < 2.6) { const lado = c.d >= ce.d ? 1 : -1; c.alvoD = Math.max(-3.4, Math.min(3.4, ce.d + lado * 3.2)); c.d += lado * 4 * dt; c.d = Math.max(-3.6, Math.min(3.6, c.d)); }
    }
    if (!festa.passou && dist < -6) {
      festa.passou = true;
      if (!ce.atingido) { s.pontos += 50; aviso('😅 Escapou do carro desgovernado! +50', 'km', 1800); }
      if (festa.policia || Math.random() < 0.25) setTimeout(() => aviso('🚓 Rua interditada é dos corredores. Se beber, não dirija.', 'km', 3200), 2000);
    }
    const fim = festa.policia ? festa.policia.s - s.s : dist;
    if (fim < -24) { festa = null; som.carro(0); som.sirene(0); } // as entidades somem 25 m atrás do corredor
  }
  const c = { s: s.s, d: s.d, y: s.y, altura: s.agachado > 0 ? R.ALTURA_AGACHADO : R.ALTURA_EM_PE };
  const vCorredor = s.v * escalaTempo();
  if (prova?.terra) passoFazenda(dt);
  if (prova?.americana) passoAmericana(dt, vCorredor);
  if (prova?.campinas) passoCampinas(dt, vCorredor);
  if (prova?.runforgirls) passoRfg(dt);
  for (const e of entidades) {
    if (e.vs) e.s += e.vs * dt;
    if (e.passo) e.passo(dt, vCorredor); // fazenda: trator, vaca, quero-quero, galinhas e cavaleiros
    // cachorro e carro esperam na lateral e cruzam quando o corredor chega perto
    if (e.gatilho && !e.vd && e.s - s.s < e.gatilho && e.s > s.s) {
      const tempo = (e.s - s.s) / Math.max(vCorredor, 4);
      const alvo = s.d + aleat(-1.2, 1.2);
      e.vd = (alvo - e.d) / tempo;
      e.rot = ((e.vd > 0) !== !!e.frenteNegX ? 0 : Math.PI) + Math.atan(e.incl || 0); // carro-festa tem a frente para -x
    }
    if (e.vd) { e.d += e.vd * dt; if (e.incl) e.s += e.vd * e.incl * dt; }
    // rodas girando conforme a velocidade do carro (frente para onde ele anda)
    if (e.rodas?.length && e.vd) for (const r of e.rodas) r.rotation.x += (Math.abs(e.vd) * dt) / e.raioRoda;
    if (e.rodasZ?.length && (e.vs || e.vd)) for (const r of e.rodasZ) r.rotation.z += (Math.abs(e.vs || e.vd) * dt) / e.raioRoda;
    if (e.rodasVs?.length && e.vs) for (const r of e.rodasVs) r.rotation.x += (Math.abs(e.vs) * dt) / e.raioRoda;
    if (e.anima) e.anima(s.t);
    colocar(e);
    // pórticos e enfeites fixos só aparecem para quem está naquele trecho: na 2ª volta (ou na volta de um vai e vem)
    // o pórtico de "13 KM" da outra passagem fica no mesmo lugar e confundia
    if (e.fixo) e.obj.visible = [e.s, ...(e.sAlt || [])].some((v) => v > s.s - 200 && v < s.s + 900) && !semBeira(e.s, e.d);
    if (e.tipo === 'decor' || e.pego || e.atingido) continue;
    if (e.tipo === 'lama') { pisarNaLama(c, e); continue; }
    if (e.item) {
      if (R.coleta(c, e)) {
        e.pego = true;
        scene.remove(e.obj);
        s.pontos += e.pontos;
        if (e.tipo === 'gel') {
          if (s.geis < s.gelMax) { s.geis++; aviso(`⚡ Gel guardado (${s.geis})`); } else aviso('⚡ Bolso cheio de gel');
          atualizarHud();
        }
      }
    } else if (s.parado <= 0 && R.colide(c, e)) {
      // tropeça e perde velocidade, mas segue correndo
      e.atingido = true;
      s.v *= e.perda ?? R.PERDA_TROPECO; // galinhas-d'angola: perde menos
      s.tropecos++;
      s.tremor = IM.somarTremor(s.tremor, IM.TREMOR.tropeco);
      IM.vibrar(IM.vibracaoDe(e.tipo)); // só aqui: esbarrar em outro atleta não vibra
      aviso(`💥 ${e.motivo}!`, 'alerta', 1100);
      e.aoBater?.();
    }
  }
  entidades = entidades.filter((e) => {
    if (e.pego || (!e.fixo && e.s < s.s - 25) || Math.abs(e.d) > 30) {
      if (e.imCone != null) { imCone?.setMatrixAt(e.imCone, M4_ESCALA0); imCone && (imCone.instanceMatrix.needsUpdate = true); }
      else if (e.obj) scene.remove(e.obj);
      e.descartar?.();
      return false;
    }
    return true;
  });

  // aviso de km
  const km = Math.floor(s.sMax / 1000);
  if (km > s.kmAvisado) { s.kmAvisado = km; aviso(`${km} KM · ${R.formatarTempo(s.tempoReal)}`, 'km'); }

  atualizarCenario(s.s);
  atualizarOSM(dt, s.t);
  som.atualizar({
    correndo: true,
    progresso: Math.min(1, Math.max(0, s.s / Math.min(1500, 0.3 * (Number.isFinite(pista.total) ? pista.total : 5000)))),
    inclinacao: p.inclinacao, energia: s.energia, velocidade: s.v, torcida: nivelTorcida(s.s)
  });
  atualizarPlacas(s.s);
  if (!prova) { visual.position.z = -Math.floor(s.s / 40) * 40; fundo.position.z = s.z; }

  hudTimer -= dt;
  if (hudTimer <= 0) { atualizarHud(); hudTimer = 0.15; }
}

function desenhar(dt) {
  const s = estado;
  tufos.atualizar(s.s, performance.now() / 1000, ondeTufo);
  const chao = emEst(s.s).y, degrau = cidadeNova?.degrau(s.x, s.z, s.d, chao) || 0;
  corredor.g.position.set(s.x, chao + degrau + s.y, s.z);
  corredor.g.rotation.y = -s.ang;
  corredor.sombra.position.set(s.x, chao + degrau + s.y * (podio.ativo() ? 1 : 0) + 0.08, s.z);
  corredor.sombra.scale.setScalar(1 - Math.min(0.5, s.y / 4));
  const noAr = s.y > 0.05, agachado = s.agachado > 0;
  // desidratado e quase parando: anda (quem tem animação de caminhada)
  const andando = s.semAgua > 0 && s.v < R.mps(R.PACE_BASE) * 0.4 && corredor.atleta?.partes?.caminhar;
  const anim = s.modo === 'jogando' ? (s.saltoAnim > 0 ? 'pular' : s.parado > 0 ? 'parado' : andando ? 'caminhar' : 'correr')
    : s.modo === 'fim' ? (s.concluiu ? 'comemorar' : 'parado')
    : s.modo === 'contagem' && s.chegada > 0 ? 'caminhar'
    : s.modo === 'inicio' || s.modo === 'contagem' ? 'aquecer' : 'parado';
  // a passada acelera com o nível; quem não tem caminhada chega num trote lento
  const ritmo = s.modo === 'jogando' ? (andando ? Math.max(0.35, s.v / (R.mps(R.PACE_BASE) * 0.35)) : 1.25 * rapidez() * (s.v / R.mps(R.PACE_BASE))) : anim === 'caminhar' && !corredor.atleta?.partes?.caminhar ? 0.45 : 1;
  const comModelo = s.modo !== 'pausa' && animarAtleta(corredor, dt, { anim, ritmo, noAr, agachado });
  if (!comModelo) {
    if (s.modo === 'jogando') animarCorredor(corredor, s.fase, { noAr, agachado, parado: s.v < 0.2 });
    else if (s.modo === 'inicio') { s.fase += dt * 6; animarCorredor(corredor, s.fase); }
    else if (s.modo === 'contagem') animarCorredor(corredor, 0, { parado: true });
  }
  desenharCaoJunto(chao, dt); // depois da passada do boneco: a guia sai da cintura na pose deste quadro
  // sombra de verdade na qualidade alta/média; a de contato fica sempre (mais forte na baixa, sem a de verdade)
  corredor.sombra.visible = true;
  corredor.sombra.rotation.y = -s.ang;
  matSombraContato.opacity = sol.castShadow ? 0.3 : 0.45;
  sol.target.position.set(s.x, chao, s.z);
  sol.position.copy(sol.target.position).add(SOL_OFFSET);

  // câmera atrás do corredor, acompanhando as viradas com suavidade
  const cam = CAMERAS[modoCamera];
  s.camAng += difAngulo(s.ang, s.camAng) * Math.min(1, dt * 4);
  const [fx, fz] = frente(s.camAng);
  camera.position.set(s.x - fx * cam.tras, chao + s.y * 0.25 + cam.alto, s.z - fz * cam.tras);
  let giro = 0;
  if (s.tremor > 0) {
    const tr = IM.tremorDaCamera(s.tremor, tTremor += dt || 0), [rx, rz] = direita(s.camAng);
    camera.position.x += rx * tr.lado; camera.position.z += rz * tr.lado; camera.position.y += tr.alto; giro = tr.giro;
    s.tremor = IM.cairTremor(s.tremor, dt);
  }
  if (s.pousoF > 0) { // pouso do pulo: a câmera cede um pouco e volta
    camera.position.y += IM.cedida(s.pousoT, s.pousoF);
    if ((s.pousoT += dt) >= IM.POUSO.dura) s.pousoF = 0;
  }
  // passando por baixo (ou ao lado) do viaduto, a câmera desce para não atravessar o tabuleiro
  ajustarCameraViaduto(camera.position, s.x, chao + s.y + 1.6, s.z);
  const alvo = emEst(s.s + cam.olhar);
  camera.lookAt(s.x + fx * cam.olhar, (alvo.y + chao) / 2 + 1.4, s.z + fz * cam.olhar);
  if (giro) camera.rotateZ(giro);
  // cidade nova: a contagem da largada abre no MASP e volta para o corredor antes do VAI (só a imagem)
  if (cidadeNova && s.modo === 'contagem' && !inicioDaProva()) cidadeNova.marcos.abertura(CHEGADA.tempo - s.chegada + 3.999 - s.contagem, camera);
  // câmera livre só para os testes automáticos (fotos aéreas)
  if (s.camTeste) { camera.position.set(...s.camTeste.pos); camera.lookAt(...s.camTeste.alvo); scene.fog.far = 2000; }
  else if (podio.ativo()) { podio.camera(camera); podio.atualizar(Math.min(dt || 0.016, 0.05), performance.now() / 1000); }
  ceu.position.copy(camera.position);
  interlagos?.atualizar(camera.position, performance.now() / 1000, nivel, scene.fog.far + 30);
  horizonte?.atualizar(camera, scene.fog);
  animarChuva(Math.min(dt || 0.016, 0.05));
  desenharPelotao(Math.min(dt || 0.016, 0.05));
  desenharStaffs(Math.min(dt || 0.016, 0.05));
  desenharFantasma(Math.min(dt || 0.016, 0.05));
  animarBarcoViking();
  if (poeira?.pontos.visible) atualizarPoeira(Math.min(dt || 0.016, 0.05));
  if (poeiraPouso.pontos.visible) atualizarPoeiraPouso(Math.min(dt || 0.016, 0.05));
  if (mundo) mundo.atualizar(s.x, s.z, Math.min(dt || 0.016, 0.05));
  torcidaNova?.atualizar(camera, s, performance.now() / 1000, Math.min(dt || 0.016, 0.05));
  urbano?.atualizar(s.x, s.z);
  cidadeNova?.atualizar(s.x, s.z);
  ribeirao?.atualizar(performance.now() / 1000); meiaSP?.atualizar(s.x, s.z, performance.now() / 1000);
  if (prova?.piracicaba) pira.atualizar(Math.min(dt || 0.016, 0.05));
  if (sombraSP) { if (!sombraSP.vestida) { sombraSP.vestida = true; scene.traverse((o) => { if (o.isMesh && !SEM_SOMBRA_LONGA.test(o.name) && o.material !== matFachadasDia) for (const m of [].concat(o.material)) { receberSombraLonga(m); const c = TOM_URBANO_SP[m.name]; if (c) { const b = m.userData.sp ||= m.color.clone(), k = estado.clima?.chuva && c[0] < 1.1 && c[0] > 0.9 ? 0.78 : 1; m.color.setRGB(b.r * c[0] * k, b.g * c[1] * k, b.b * c[2] * k); } } }); } sombraSP.atualizar(s.x, s.z); }
  if (prova?.ribeirao) { aviaozinho.atualizar(Math.min(dt || 0.016, 0.05)); segredos.atualizar(Math.min(dt || 0.016, 0.05)); }
  if (prova?.meiaSP && nivel > 0) { const longe = nivel > 1 ? 650 : 1200; for (const m of quadrasSP) { const b = m.geometry.boundingSphere; m.visible = Math.hypot(b.center.x - s.x, b.center.z - s.z) - b.radius < longe; } }
  if (esquinaJunta()) for (const o of grupoTravessas.children) if (o.userData.esquina) o.visible = Math.hypot(o.userData.esquina[0] - s.x, o.userData.esquina[1] - s.z) < 320; // cone e fiscal mais longe que isso têm 2 pixels
  if (vidroLeve !== !!(cidadeNova && nivel === 2)) document.body.classList.toggle('vidro-leve', vidroLeve = !vidroLeve); // qualidade baixa: HUD sem desfoque por cima do 3D
  if (prova?.interlagos) { teloes.desenhar(camera); helicoptero.atualizar(Math.min(dt || 0.016, 0.05)); atualizarBandeiras(); karts.atualizar(Math.min(dt || 0.016, 0.05), estado.x, estado.z); } // telões, helicóptero, fiscais e karts
  renderer.render(scene, camera);
}

const TOM_URBANO_SP = { 'urbano-asfalto': [1.02, 1, 1.03], 'urbano-cruzamento': [1.02, 1, 1.03], 'urbano-calcada': [1, 0.88, 0.75], 'urbano-grama': [1.45, 0.98, 1.3], 'urbano-agua': [0.55, 0.57, 0.36] }; // o mesmo tom do chão da prova (TONS_SP)
const SEM_SOMBRA_LONGA = /^(folhas|troncos|theatro|catedral)/; // quem deita a sombra não a recebe (ficaria inteiro no escuro)
let vidroLeve = false;
const relogio = new THREE.Clock();
// a cada 3 s de corrida: abaixo de 40 quadros por segundo desce um nível. Sobe um nível de volta (a qualidade fica
// guardada de uma vez para outra) depois de 4 medidas seguidas acima de 57, só se não desceu nesta sessão (sem
// ficar subindo e descendo)
const medidor = { soma: 0, n: 0, folga: 0, desceu: false };
function medirDesempenho(dtReal) {
  if (estado.modo !== 'jogando') { medidor.soma = medidor.n = 0; return; }
  medidor.soma += dtReal; medidor.n++;
  if (medidor.soma < 3) return;
  const fps = medidor.n / medidor.soma;
  medidor.soma = medidor.n = 0;
  if (fps < 40 && nivel < NIVEIS.length - 1) {
    medidor.desceu = true; medidor.folga = 0;
    aplicarQualidade(nivel + 1); aviso(`Gráficos ajustados (${NIVEIS[nivel].nome}) para o seu celular`, '', 1600);
    return;
  }
  medidor.folga = fps > 57 ? medidor.folga + 1 : 0;
  if (medidor.folga >= 4 && nivel > 0 && !medidor.desceu) { medidor.folga = 0; aplicarQualidade(nivel - 1); }
}

// medidor de quadros por segundo para testes no celular (só com ?fps=1; não muda nada no jogo):
// média do último segundo, pior quadro, qualidade gráfica e triângulos desenhados
const mostradorFps = new URLSearchParams(location.search).get('fps') === '1' ? (() => {
  const el = document.createElement('div');
  el.style.cssText = 'position:fixed;left:6px;bottom:22px;z-index:99;font:12px monospace;color:#fff;background:rgba(0,0,0,.6);padding:3px 6px;border-radius:4px;pointer-events:none';
  document.body.appendChild(el);
  return { el, n: 0, soma: 0, pior: 0, js: 0 };
})() : null;
function atualizarMostradorFps(dtReal) {
  const m = mostradorFps; m.n++; m.soma += dtReal; m.pior = Math.max(m.pior, dtReal);
  if (m.soma < 1) return;
  m.el.textContent = `${(m.n / m.soma).toFixed(0)} fps · pior ${(m.pior * 1000).toFixed(0)} ms · código ${(m.js / m.n).toFixed(0)} ms · ${NIVEIS[nivel].nome} · ${(renderer.info.render.triangles / 1000).toFixed(0)}k tri · ${renderer.info.render.calls} dc${prova?.ruasOSM ? ' · ruas OSM' : ''}${urbano ? ` · urbano ${urbano.info().montagem}+${urbano.info().tempos.inicio ?? 0} ms` : ''}`;
  m.n = 0; m.soma = 0; m.pior = 0; m.js = 0;
}

function loop() {
  requestAnimationFrame(loop); // primeiro: um erro num quadro não pode parar o jogo de vez
  const dtReal = relogio.getDelta(), inicio = mostradorFps ? performance.now() : 0;
  const dt = Math.min(0.05, dtReal);
  medirDesempenho(dtReal);
  if (mostradorFps) atualizarMostradorFps(dtReal);
  if (estado.modo === 'contagem') passoContagem(dt);
  if (estado.modo === 'jogando') passo(dt);
  baterista.quadro(dt, { modo: estado.modo, s: estado.s, velocidadeMundo: (estado.v || 0) * escalaTempo(), musicaLigada: musica.ligada });
  if (estado.modo === 'jogando' || estado.modo === 'contagem') desenharMinimapa(); // gira junto: a cada quadro
  atualizarGota(dt);
  desenhar(dt);
  if (mostradorFps) mostradorFps.js += performance.now() - inicio; // tempo do processador: se for quase o quadro inteiro, o gargalo não é a placa de vídeo
}

// ─── MENU E DADOS DA PROVA ────────────────────────────────────────────────────

// escolha em dois passos: cidade e, embaixo, as provas daquela cidade
let cidadeEscolhida = null;
// selo de dificuldade: três barrinhas, acesas conforme o nível
function seloDificuldade(dif, classe = '') {
  const d = DIFICULDADES[dif];
  if (!d) return '';
  return `<span class="selo-dif dif-${dif} ${classe}" title="Dificuldade: ${d.nome}"><i class="barras">${[1, 2, 3].map((k) => `<b class="${k <= d.n ? 'on' : ''}"></b>`).join('')}</i>${d.nome}</span>`;
}
function mostrarAbasProvas() {
  const box = $('#provasAbas');
  const atual = PROVAS.find((p) => p.slug === PROVA_SLUG);
  $('#provaDif').innerHTML = seloDificuldade(atual.dificuldade);
  cidadeEscolhida ||= atual.cidade;
  const cidades = [...new Set(PROVAS.map((p) => p.cidade))];
  const daCidade = PROVAS.filter((p) => p.cidade === cidadeEscolhida);
  // cidades num seletor segmentado; a fila de provas só aparece quando a cidade tem mais de uma
  box.innerHTML = `<div class="seg-cidades">${cidades.map((c) => `<button data-cidade="${c}" class="${c === cidadeEscolhida ? 'ativa' : ''}"><svg><use href="#i-pino-simples"/></svg>${c}</button>`).join('')}</div>
    ${daCidade.length > 1 ? `<div class="linha-abas">${daCidade.map((p) => `<button data-slug="${p.slug}" class="${p.slug === PROVA_SLUG ? 'ativa' : ''}">${p.curto}<i class="ponto-dif dif-${p.dificuldade}" title="${DIFICULDADES[p.dificuldade]?.nome || ''}"></i></button>`).join('')}</div>` : ''}`;
  for (const b of box.querySelectorAll('button[data-cidade]')) b.addEventListener('click', () => {
    if (b.dataset.cidade === cidadeEscolhida) { recarregarProva(); return; }
    cidadeEscolhida = b.dataset.cidade;
    // ao trocar de cidade, abre a primeira prova dela
    const primeira = PROVAS.find((p) => p.cidade === cidadeEscolhida);
    trocarProva(primeira.slug);
  });
  for (const b of box.querySelectorAll('button[data-slug]')) b.addEventListener('click', () => trocarProva(b.dataset.slug));
}
// a prova escolhida não carregou (sem internet): tenta de novo ao tocar nela, ao abrir a tela de provas e quando a internet volta
function recarregarProva() {
  if (dadosProva || provaCarregando) return;
  $('#provaInfo').textContent = 'Carregando o percurso…'; carregarProva();
}
window.addEventListener('online', recarregarProva);
function trocarProva(slug) {
  {
    if (slug === PROVA_SLUG) { if (dadosProva || provaCarregando) mostrarAbasProvas(); else recarregarProva(); return; }
    PROVA_SLUG = slug; imagemCarregando(slug); carregarCapivara(slug); osmWorkerPrefetch(slug);
    try { localStorage.setItem('mapmove-prova', PROVA_SLUG); } catch { /* sem storage */ }
    dadosProva = null; const nome = PROVAS.find((p) => p.slug === slug)?.curto;
    if (nome) $('#provaNome').textContent = nome; // (falhando a internet, ficava o nome da prova anterior)
    $('#provaInfo').textContent = 'Carregando o percurso…';
    $('#provaDistancias').innerHTML = '';
    limparPreviaProva();
    carregarProva();
  }
}
// a versão trocou no toque em LARGAR: volta para a previsão da mesma prova (ou do treino)
function retomarDepoisDaTroca() {
  let r = null; try { r = JSON.parse(sessionStorage.getItem('mapmove-retomar')); sessionStorage.removeItem('mapmove-retomar'); } catch { /* sem storage */ }
  if (!r || r.slug !== PROVA_SLUG) return;
  const d = r.rotulo && dadosProva.distancias.find((x) => x.rotulo === r.rotulo);
  if (r.rotulo && !d) return;
  $('#popupTreino').hidden = true; if (d) selecionarDistancia(d);
  abrirClima(d ? { tipo: 'prova', distancia: d } : { tipo: 'treino' });
  aviso('Jogo atualizado! Toque em LARGAR', 'km', 2600);
}
// cada pedido tem a sua vez: com a internet lenta, a resposta da prova anterior chegava depois e trocava o percurso da escolhida
let pedidoProva = 0, provaCarregando = false;
async function carregarProva() {
  const slug = PROVA_SLUG, vez = ++pedidoProva; provaCarregando = true;
  mostrarAbasProvas();
  const url = `${SUPABASE_URL}/rest/v1/corridas?slug=eq.${slug}&select=nome,cidade,percurso_3d,corrida_distancias(rotulo,km,subida_m,percurso)`;
  const box = $('#provaDistancias');
  try {
    // prova sem GPS no Portal (ex.: Interlagos): percurso num arquivo do próprio jogo, no mesmo formato do Portal
    const local = PROVAS.find((p) => p.slug === slug)?.local, longas = PROVAS.find((p) => p.slug === slug)?.longas;
    const r = local ? await fetch(local) : await fetch(url, { headers: { apikey: SUPABASE_KEY } });
    const c = local ? await r.json() : (await r.json())[0];
    // rótulos padronizados em maiúsculas (21k → 21K): XP, medalhas e recordes usam esse rótulo
    const brutas = (c?.corrida_distancias || []).filter((d) => Array.isArray(d.percurso) && d.percurso.length > 10 && !/caminhada/i.test(d.rotulo || '')) // caminhada não é corrida
      .sort((a, b) => a.km - b.km).map((d) => ({ ...d, rotulo: d.rotulo.toUpperCase() }));
    // GPS espaçado (ex.: 42K = 2 voltas do 21K com metade dos pontos) é encaixado na distância mais detalhada da
    // mesma prova: voltas caem no mesmo lugar e as curvas não são cortadas (src/refino.js; nada muda no Portal)
    // distância que é N voltas de outra (ver `voltas` em PROVAS): monta a partir da volta certa; o Portal não muda
    for (const [alvo, [base, n]] of Object.entries(PROVAS.find((p) => p.slug === slug)?.voltas || {})) {
      const b = brutas.find((d) => d.rotulo === base); let a = brutas.find((d) => d.rotulo === alvo);
      if (!a && b) brutas.push(a = { ...b, rotulo: alvo, km: b.km * n }); // (distância que o Portal não tem: Ribeirão Preto, 10K)
      if (a && b) Object.assign(a, { percurso: repetirVolta(b.percurso, n), subida_m: b.subida_m != null ? b.subida_m * n : a.subida_m });
    }
    // chegada pelo mesmo caminho da largada (ver `chegadaNaLargada` em PROVAS): encosta o fim no começo
    for (const [alvo, metros] of Object.entries(PROVAS.find((p) => p.slug === slug)?.chegadaNaLargada || {})) {
      const a = brutas.find((d) => d.rotulo === alvo);
      if (a) a.percurso = chegadaNaLargada(a.percurso, metros);
    }
    // distâncias com arquivo próprio: já vêm prontas do gerador, sem o refino (que encaixaria umas nas outras); sem o arquivo, ficam só as outras
    const extras = longas ? await fetch(longas.local).then((q) => (q.ok ? q.json() : null)).then((j) => (j?.corrida_distancias || []).filter((d) => longas.em.includes(d.rotulo))).catch(() => []) : [];
    const refinadas = [...refinarDistancias(brutas), ...extras];
    // modo de teste: troca o percurso pelo ajustado às ruas do OSM onde houver (as brutas do Portal não mudam)
    let dist = usaAjustado(MODO_PERCURSO, slug) ? await aplicarPercursoAjustado(slug, refinadas) : refinadas;
    if (usaAjustado(MODO_PERCURSO, slug) && usaRuasOSM(MODO_RUAS, slug)) dist = await aplicarRuasOSM(slug, dist);
    if (vez !== pedidoProva) return;
    if (!dist.length) throw new Error('sem percurso');
    const marcadores = {};
    for (const [rot, v] of Object.entries(c.percurso_3d?.por || {})) marcadores[rot.toUpperCase()] = v.pontos || [];
    const nome = NOME_NO_JOGO[slug] || c.nome;
    dadosProva = { nome, distancias: dist, marcadores };
    $('#provaNome').textContent = nome;
    $('#jogarProva').textContent = `${nome} · ${PROVAS.find((p) => p.slug === slug)?.cidade}`;
    $('#provaInfo').textContent = `${c.cidade} · percurso e altimetria reais`
      + (dist.some((d) => d.ruas) ? ' · ruas do mapa' : '');
    box.innerHTML = '';
    // distância selecionada: a última usada nesta prova (só neste aparelho) ou a mais longa
    let lembrada = null;
    try { lembrada = localStorage.getItem(`mapmove-dist-${slug}`); } catch { /* sem storage */ }
    const inicial = dist.find((d) => d.rotulo === lembrada) || dist.filter((d) => !longas?.em.includes(d.rotulo)).at(-1) || dist[dist.length - 1];
    for (const d of dist) {
      const b = document.createElement('button');
      b.dataset.rotulo = d.rotulo;
      b.innerHTML = `<span class="km">${d.rotulo}</span><span class="sobe"><svg><use href="#i-montanha"/></svg>${d.subida_m ?? '?'} m</span>`;
      b.addEventListener('click', () => selecionarDistancia(d));
      box.appendChild(b);
    }
    atualizarSelosRecorde();
    selecionarDistancia(inicial);
    buscarMeusTempos();
    retomarDepoisDaTroca();
  } catch {
    if (vez === pedidoProva) $('#provaInfo').textContent = 'Não foi possível carregar o percurso agora. Confira a internet e toque na prova para tentar de novo.';
  } finally { if (vez === pedidoProva) provaCarregando = false; }
}

// selo com o seu melhor tempo em cada distância: o menor entre este aparelho, o perfil e a conta (corridas de outro aparelho)
const temposDaConta = {}; // 'prova/distância' → segundos
function anotarMeuTempo(slug, rotulo, linhas) {
  const meu = linhas?.find((r) => r.eu);
  if (meu) temposDaConta[RC.chave(slug, rotulo)] = meu.tempo_s; else delete temposDaConta[RC.chave(slug, rotulo)];
}
function atualizarSelosRecorde() {
  for (const b of $('#provaDistancias').children) {
    const rotulo = b.dataset.rotulo, chv = RC.chave(PROVA_SLUG, rotulo);
    const tempos = [lerRecorde(`mapmove-recorde-${PROVA_SLUG}-${rotulo}`), RC.lerRecorde(perfil, chv)?.tempo_s, usuario && temposDaConta[chv]]
      .filter((t) => typeof t === 'number' && t > 0); // selo só com recorde de verdade nesta distância
    b.querySelector('.rec')?.remove();
    if (tempos.length) b.insertAdjacentHTML('afterbegin', `<span class="rec"><svg><use href="#i-estrela"/></svg>${R.formatarTempo(Math.min(...tempos))}</span>`);
  }
}
async function buscarMeusTempos() {
  if (!usuario || !dadosProva) return;
  const slug = PROVA_SLUG;
  await Promise.all(dadosProva.distancias.map(async (d) => {
    try { anotarMeuTempo(slug, d.rotulo, await Conta.recordesDaProva(slug, d.rotulo)); } catch { /* sem rede: fica o do aparelho */ }
  }));
  atualizarSelosRecorde();
}

// ─── PRÉVIA DA PROVA: traçado real (GPS) e altimetria da distância escolhida ───
let distSelecionada = null;
function selecionarDistancia(d) {
  distSelecionada = d;
  try { localStorage.setItem(`mapmove-dist-${PROVA_SLUG}`, d.rotulo); } catch { /* sem storage */ }
  for (const b of $('#provaDistancias').children) b.classList.toggle('sel', b.dataset.rotulo === d.rotulo);
  if (osmDa(d.rotulo) !== PROVA_SLUG) osmWorkerPrefetch(osmDa(d.rotulo));
  desenharMapaProva(dadosProva.distancias, d);
  desenharAltiProva(d);
  $('#provaAltiRot').textContent = `Altimetria · ${d.rotulo} · ↗ ${d.subida_m ?? '?'} m`;
  $('#correrTxt').textContent = `CORRER ${d.rotulo}`;
  $('#btnCorrer').hidden = false;
  mostrarRecordesProva(d);
}
// ─── MELHORES TEMPOS DA PROVA: top 5 de todos os tempos da distância escolhida (supabase/migrations/20261210_recordes_prova.sql)
let pedidoRecordes = 0;
async function mostrarRecordesProva(d) {
  const box = $('#provaRecordes'), lista = $('#provaRecordesLista');
  if (!d) { box.hidden = true; return; }
  const pedido = ++pedidoRecordes, slug = PROVA_SLUG;
  $('#provaRecordesRot').textContent = `Melhores tempos · ${d.rotulo}`;
  box.hidden = false;
  lista.innerHTML = '<li class="vazio">Carregando…</li>';
  let linhas;
  try { linhas = await Conta.recordesDaProva(slug, d.rotulo); } catch { linhas = null; }
  if (linhas) { anotarMeuTempo(slug, d.rotulo, linhas); atualizarSelosRecorde(); }
  if (pedido !== pedidoRecordes) return; // trocou de prova ou distância enquanto carregava
  if (!linhas) { lista.innerHTML = '<li class="vazio">Não deu para carregar os melhores tempos agora.</li>'; return; }
  if (!linhas.length) { lista.innerHTML = `<li class="vazio">Ninguém completou os ${d.rotulo} ainda. O primeiro tempo é seu!</li>`; return; }
  lista.replaceChildren(...linhas.map((r) => {
    const li = document.createElement('li');
    if (r.eu) li.classList.add('eu');
    if (r.posicao > 5) li.classList.add('fora');
    const pos = document.createElement('span'); pos.className = `pos pos-${r.posicao}`; pos.textContent = `${r.posicao}º`;
    let foto;
    if (r.foto) { foto = document.createElement('img'); foto.src = r.foto; foto.alt = ''; foto.referrerPolicy = 'no-referrer'; foto.loading = 'lazy'; }
    else { foto = document.createElement('span'); foto.className = 'sem-foto'; foto.textContent = (r.nome || '?').slice(0, 1).toUpperCase(); }
    const nome = document.createElement('span'); nome.className = 'nome';
    nome.textContent = r.eu ? `${r.nome} (você)` : r.nome;
    const quando = document.createElement('small'); quando.textContent = new Date(r.quando).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
    nome.append(quando);
    const tempo = document.createElement('span'); tempo.className = 'pts'; tempo.textContent = R.formatarTempo(r.tempo_s);
    li.append(pos, foto, nome, tempo);
    return li;
  }));
}
function limparPreviaProva() {
  distSelecionada = null;
  for (const id of ['#provaMapa', '#provaAlti']) { const c = $(id); c.getContext('2d').clearRect(0, 0, c.width, c.height); }
  $('#provaAltiRot').textContent = '';
  $('#btnCorrer').hidden = true;
  pedidoRecordes++; $('#provaRecordes').hidden = true;
}
// mapa: projeção simples (lon encolhida pelo cosseno da latitude), todas as distâncias no mesmo enquadramento;
// as outras em traço claro, a escolhida em branco com brilho azul, largada (verde) e chegada (xadrez)
function desenharMapaProva(todas, sel) {
  const cv = $('#provaMapa'), g = cv.getContext('2d'), W = cv.width, H = cv.height, pad = 30, padV = 52; // em cima o selo, embaixo a legenda
  g.clearRect(0, 0, W, H);
  const pts = todas.flatMap((d) => d.percurso);
  const lat0 = pts.reduce((a, p) => a + p[0], 0) / pts.length, k = Math.cos((lat0 * Math.PI) / 180);
  const xs = pts.map((p) => p[1] * k), ys = pts.map((p) => -p[0]);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  const esc = Math.min((W - 2 * pad) / (maxX - minX || 1), (H - 2 * padV) / (maxY - minY || 1));
  const ox = (W - (maxX - minX) * esc) / 2, oy = (H - (maxY - minY) * esc) / 2;
  const pr = (p) => [(p[1] * k - minX) * esc + ox, (-p[0] - minY) * esc + oy];
  const linha = (d) => { g.beginPath(); d.percurso.forEach((p, i) => { const [x, y] = pr(p); i ? g.lineTo(x, y) : g.moveTo(x, y); }); };
  g.lineJoin = g.lineCap = 'round';
  for (const d of todas) if (d !== sel) { linha(d); g.strokeStyle = 'rgba(255,255,255,0.2)'; g.lineWidth = 5; g.stroke(); }
  linha(sel); g.strokeStyle = 'rgba(79,180,255,0.55)'; g.lineWidth = 16; g.filter = 'blur(5px)'; g.stroke(); g.filter = 'none';
  linha(sel); g.strokeStyle = '#fff'; g.lineWidth = 6; g.stroke();
  const [ix, iy] = pr(sel.percurso[0]), [fx, fy] = pr(sel.percurso[sel.percurso.length - 1]);
  const xadrez = (x, y) => {
    g.fillStyle = '#fff'; g.fillRect(x - 15, y - 15, 30, 30);
    g.fillStyle = '#061440'; for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) if ((a + b) % 2 === 0) g.fillRect(x - 15 + a * 7.5, y - 15 + b * 7.5, 7.5, 7.5);
    g.strokeStyle = '#061440'; g.lineWidth = 3; g.strokeRect(x - 15, y - 15, 30, 30);
  };
  // circuito (largada e chegada no mesmo lugar): a bandeira fica ao lado da bolinha
  const junto = Math.hypot(fx - ix, fy - iy) < 30;
  xadrez(junto ? ix + 30 : fx, junto ? iy - 18 : fy);
  g.beginPath(); g.arc(ix, iy, 13, 0, Math.PI * 2); g.fillStyle = '#2fc15a'; g.fill(); g.lineWidth = 5; g.strokeStyle = '#fff'; g.stroke();
}
// altimetria da distância escolhida: área com degradê azul e linha clara
function desenharAltiProva(d) {
  const cv = $('#provaAlti'), g = cv.getContext('2d'), W = cv.width, H = cv.height;
  g.clearRect(0, 0, W, H);
  const alts = d.percurso.map((p) => p[2]).filter(Number.isFinite);
  if (alts.length < 2) return;
  const n = 90, vals = Array.from({ length: n }, (_, i) => alts[Math.floor((i / (n - 1)) * (alts.length - 1))]);
  const mn = Math.min(...vals), mx = Math.max(...vals), amp = Math.max(mx - mn, 8); // trecho plano não vira serrote
  const topo = 30, y = (v) => H - 6 - ((v - mn) / amp) * (H - topo - 6);
  g.beginPath(); g.moveTo(0, H);
  vals.forEach((v, i) => g.lineTo((i / (n - 1)) * W, y(v)));
  g.lineTo(W, H); g.closePath();
  const gr = g.createLinearGradient(0, topo, 0, H); gr.addColorStop(0, 'rgba(79,180,255,0.85)'); gr.addColorStop(1, 'rgba(30,107,255,0.15)');
  g.fillStyle = gr; g.fill();
  g.beginPath(); vals.forEach((v, i) => { const x = (i / (n - 1)) * W; i ? g.lineTo(x, y(v)) : g.moveTo(x, y(v)); });
  g.strokeStyle = '#bfe4ff'; g.lineWidth = 4; g.lineJoin = 'round'; g.stroke();
}
$('#btnCorrer').addEventListener('click', () => { if (distSelecionada) abrirClima({ tipo: 'prova', distancia: distSelecionada }); });
$('#btnProvasVoltar').addEventListener('click', () => abrirPainel(null));

// ─── PERFIL DO CORREDOR (salvo no aparelho; conta e ranking vêm depois) ────────
const CHAVE_PERFIL = 'mapmove-perfil-v1';
let perfil = (() => { try { return P.lerPerfil(localStorage.getItem(CHAVE_PERFIL)); } catch { return P.perfilNovo(); } })();
// o jogo aberto em outra aba (ou no app e no navegador) gravou: fica com o perfil de lá, senão esta aba apagava a corrida da outra
addEventListener('storage', (e) => { if (e.key !== CHAVE_PERFIL || !e.newValue || perfilAntesDoAtalho) return; perfil = personagemValido(P.lerPerfil(e.newValue)); if (estado.modo === 'inicio') { mostrarPerfil(); mostrarTreinoDoDia(); mostrarMissoes(); } });
// personagem que saiu do jogo (Corredor liso e Corredor de Colete, 12/2026) volta para o padrão
const personagemValido = (p) => (p.personagem && !PERSONAGENS[p.personagem] ? { ...p, personagem: 'portal' } : p);
perfil = personagemValido(perfil);
// virada de temporada automática: detecta ao carregar o perfil
let _viradaTemporada = false;
{ const vt = TMP.verificarViradaTemporada(perfil); if (vt.perfil !== perfil) { perfil = vt.perfil; _viradaTemporada = vt.mudou; try { localStorage.setItem(CHAVE_PERFIL, JSON.stringify(perfil)); } catch { /* sem storage */ } } }
function salvarPerfil() {
  if (perfilAntesDoAtalho) return; // atalho de teste: nada é gravado
  try { localStorage.setItem(CHAVE_PERFIL, JSON.stringify(perfil)); } catch { /* sem storage */ }
  agendarNuvem();
  // na tela inicial, saldo e treino do dia sempre atualizados (o botão de comprar depende dos Move$)
  if (typeof estado !== 'undefined' && estado.modo === 'inicio') queueMicrotask(() => { try { mostrarPerfil(); mostrarTreinoDoDia(); mostrarMissoes(); } catch { /* ainda carregando */ } });
}

// ─── CONTA (login Google) E PERFIL NA NUVEM ───────────────────────────────────
let usuario = null, timerNuvem = 0;
let fotoStrava = null; // endereço da foto no Strava (vem da api/strava.js; não fica guardado no aparelho)
function agendarNuvem() {
  if (!usuario) return;
  clearTimeout(timerNuvem);
  $('#contaSync').textContent = '☁️ salvando…';
  timerNuvem = setTimeout(async () => {
    try { await Conta.salvarPerfilNuvem(usuario, perfil); $('#contaSync').textContent = '☁️ salvo'; }
    catch { $('#contaSync').textContent = '⚠️ sem conexão'; }
  }, 1500);
}
// ── Strava: corridas reais viram XP e Move$ ──
let stravaConectado = false, ultimaSyncStrava = 0;
function mostrarStrava(nome) {
  $('#strava').hidden = !usuario;
  $('#btnStrava').hidden = stravaConectado;
  $('#btnStravaSair').hidden = !stravaConectado;
  $('#stravaAcoes').hidden = !stravaConectado;
  if (!stravaConectado) $('#stravaLista').hidden = true;
  $('#stravaInfo').textContent = stravaConectado ? `🟠 Strava${nome ? ` de ${nome.split(' ')[0]}` : ''} conectado · corrida e caminhada viram XP` : 'Corrida e caminhada reais viram XP (10 por km)';
}
const ICONE_ATIV = { Run: '🏃', TrailRun: '⛰️', VirtualRun: '🏃', Walk: '🚶', Hike: '🥾' };
const escHtml = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
async function listarStrava() {
  const ul = $('#stravaLista');
  ul.hidden = false;
  ul.innerHTML = '<li class="vazia">Carregando…</li>';
  try {
    const { atividades } = await Conta.stravaLista();
    if (!atividades?.length) { ul.innerHTML = '<li class="vazia">Nenhuma atividade contada ainda. Vale corrida e caminhada de hoje em diante.</li>'; return; }
    ul.innerHTML = atividades.map((a) => {
      const [ano, mes, dia] = a.dia.split('-');
      const km = Number(a.km), kmv = Number(a.km_valido), xp = Math.round(kmv * Conta.XP_POR_KM_REAL);
      const limite = a.motivo === 'ritmo_de_veiculo' ? ' · não valeu: ritmo acima do possível a pé'
        : kmv < km ? ` · ${kmv.toFixed(1).replace('.', ',')} km valeram (limite do dia)` : '';
      return `<li><span>${ICONE_ATIV[a.tipo] || '🏃'}</span><span class="nome">${escHtml(a.nome || 'Atividade')}<small>${dia}/${mes} · ${km.toFixed(1).replace('.', ',')} km${limite}</small></span><span class="xp">+${xp} XP<br>+${Math.floor(kmv)} M$</span></li>`;
    }).join('');
  } catch (e) { ul.innerHTML = `<li class="vazia">Não deu para carregar: ${escHtml(motivo(e))}</li>`; }
}
async function sincronizarStrava(forcar = false, manual = false) {
  if (!usuario || !stravaConectado) return;
  if (!forcar && Date.now() - ultimaSyncStrava < 120000) return;
  ultimaSyncStrava = Date.now();
  try {
    const r = await Conta.stravaSincronizar();
    if (!$('#stravaLista').hidden) listarStrava();
    if (!r.novas?.length) { if (manual) aviso('🟠 Nenhuma atividade nova no Strava', 'km', 2500); return; }
    const g = Conta.ganhoStrava(r.novas);
    const antes = P.situacao(perfil.xp);
    perfil = P.aplicarStrava(perfil, r.novas, { fatorPerda: fatorPerda() }); // XP, Move$ e a forma: a corrida real conta como dia de corrida
    perfil = EX.registrar(perfil, { tipo: 'strava', atividades: r.novas }).perfil; // Resistência (8 km+) e Forma da semana
    salvarPerfil();
    const depois = P.situacao(perfil.xp);
    const premios = entregarPremios();
    const subiu = depois.indice > antes.indice ? ` · ⬆️ ${depois.rotulo}!` : '';
    aviso(`🟠 Strava: ${r.novas.length} ${r.novas.length > 1 ? 'atividades' : 'atividade'}, ${g.km.toFixed(1).replace('.', ',')} km · +${g.xp} XP +${g.moves} Move$${subiu}`, 'km', 4000);
    if (premios.length) setTimeout(() => aviso(premios[0], 'km', 3000), 4200);
    if (estado.modo === 'inicio') { mostrarPerfil(); mostrarTreinoDoDia(); mostrarMissoes(); }
  } catch (e) { console.warn('strava', e); if (manual) aviso(`Não deu para buscar no Strava: ${motivo(e)}`, 'alerta', 3500); }
}
async function iniciarStrava() {
  if (!usuario) { stravaConectado = false; mostrarStrava(); return; }
  // voltando da autorização do Strava?
  const q = new URLSearchParams(window.location.search);
  if (q.get('state') === Conta.ESTADO_STRAVA) {
    history.replaceState(null, '', window.location.pathname);
    if (q.get('code')) {
      try { const r = await Conta.stravaConectar(q.get('code'), q.get('scope')); aviso('🟠 Strava conectado! Corridas e caminhadas de hoje em diante viram XP.', 'km', 3500); stravaConectado = true; fotoStrava = r.foto || null; mostrarStrava(r.nome); if (fonteDaFoto() === 'strava') salvarPerfil(); fotoMudou(); }
      catch (e) { aviso(`Não deu para conectar o Strava: ${motivo(e)}`, 'alerta', 3500); }
    }
  }
  try { const s = await Conta.stravaStatus(); stravaConectado = !!s.conectado; fotoStrava = s.foto || null; mostrarStrava(s.nome); fotoMudou(); } catch { mostrarStrava(); }
  sincronizarStrava(true);
}

function mostrarConta() {
  const logado = !!usuario;
  if (!logado) { stravaConectado = false; mostrarStrava(); }
  $('#btnGoogle').hidden = logado; $('#contaDica').hidden = logado; $('#logado').hidden = !logado;
  const foto = logado ? fotoDoJogador() : null;
  if (logado) {
    const d = Conta.dadosDoUsuario(usuario);
    $('#contaNome').textContent = d.nome.split(' ')[0];
    if (foto) $('#contaFoto').src = foto; else $('#contaFoto').removeAttribute('src');
  }
  mostrarEscolhaDeFoto();
  // chip da conta no cartão do perfil (atalho para o painel Conta e Strava)
  const d = logado ? Conta.dadosDoUsuario(usuario) : null;
  $('#chipNome').textContent = d ? d.nome.split(' ')[0] : 'Entrar';
  $('#chipFoto').hidden = !foto;
  $('#chipInicial').style.display = foto ? 'none' : ''; // sem foto: o boneco desenhado
  if (foto) $('#chipFoto').src = foto;
}

// ── Foto do perfil: Google ou Strava ──
// O aparelho guarda só a escolha (perfil.fotoFonte). No ranking e nos amigos, o servidor monta o endereço a partir
// dela (supabase/migrations/20261209_foto_escolhida.sql): a do Strava conectado ou, senão, a do Google.
// Uma escolha antiga de 'avatar' (opção que saiu) volta a ser a do Google.
function fonteDaFoto() { return perfil.fotoFonte === 'strava' ? 'strava' : 'google'; }
function fotoDaFonte(fonte) {
  if (!usuario) return null;
  if (fonte === 'strava') return stravaConectado ? fotoStrava : null;
  return Conta.dadosDoUsuario(usuario).foto;
}
// a escolhida; se ela não estiver disponível (Strava desconectado), a do Google
function fotoDoJogador() { return fotoDaFonte(fonteDaFoto()) || fotoDaFonte('google'); }
function mostrarEscolhaDeFoto() {
  const box = $('#fotoEscolha');
  box.hidden = !usuario;
  if (!usuario) return;
  const atual = fonteDaFoto();
  for (const b of box.querySelectorAll('.foto-op')) {
    const f = b.dataset.fonte, url = fotoDaFonte(f), mini = b.querySelector('.foto-mini');
    b.setAttribute('aria-checked', String(f === atual));
    b.disabled = f === 'strava' && !url;
    mini.replaceChildren();
    if (url) { const img = document.createElement('img'); img.src = url; img.alt = ''; img.referrerPolicy = 'no-referrer'; mini.append(img); }
  }
  $('#fotoDica').textContent = !fotoDaFonte('strava') ? (stravaConectado ? 'Sua conta do Strava está sem foto.' : 'Conecte o Strava para usar a foto de lá.') + ' A foto escolhida aparece no ranking e para os amigos.'
    : 'A foto escolhida aparece no jogo, no ranking e para os amigos.';
}
// a foto mudou por fora (Strava conectou ou desconectou): atualiza onde ela aparece
function fotoMudou() {
  if (!usuario) return;
  mostrarConta();
  if (typeof estado !== 'undefined' && estado.modo !== 'jogando') preencherJogadorHud();
}
document.querySelectorAll('#fotoEscolha .foto-op').forEach((b) => b.addEventListener('click', () => {
  const f = b.dataset.fonte;
  if (b.disabled || f === fonteDaFoto()) return;
  perfil = { ...perfil, fotoFonte: f };
  salvarPerfil(); // vai para a nuvem: o ranking passa a mostrar a nova foto
  fotoMudou();
}));
async function entrouNaConta(u) {
  if (!u || usuario?.id === u.id) { usuario = u; mostrarConta(); return; }
  usuario = u; mostrarConta();
  buscarMeusTempos();
  iniciarStrava();
  try {
    const nuvem = await Conta.lerPerfilNuvem(u);
    perfil = personagemValido(Conta.mesclarPerfis(perfil, nuvem));
    salvarPerfil();
    if (estado.modo === 'inicio') { if (inicioLimpo()) mostrarInicio(); else { mostrarPerfil(); mostrarTreinoDoDia(); mostrarMissoes(); } } // com uma lista ou a previsão abertas só atualiza os números: a tela fechava na mão da pessoa
    if (perfil.personagem && corredor.atleta?.id !== perfil.personagem) carregarAtleta(corredor, perfil.personagem).catch(() => {});
  } catch (e) { console.warn('perfil na nuvem', e); $('#contaSync').textContent = '⚠️ sem conexão'; }
  reenviarPendentes();
  conferirPopupTreino(); // depois de mesclar com a nuvem (ou sem conexão): o grátis de hoje já está certo
  aceitarConvitePendente();
  conferirTrofeuSemana();
}

// ─── RANKING DE PONTOS E AMIGOS ──────────────────────────────────────────────
// convite: jogo.mapmove.com.br/?amigo=CODIGO — guarda o código até a pessoa entrar com o Google
{
  const c = new URLSearchParams(location.search).get('amigo');
  if (c) {
    try { localStorage.setItem('mapmove-convite', c.toUpperCase()); } catch { /* sem storage */ }
    history.replaceState(null, '', location.pathname);
    setTimeout(() => { if (!usuario) aceitarConvitePendente(); }, 2500);
  }
}
// convite pendente: mostra quem convidou e a pessoa escolhe aceitar ou não a amizade
async function aceitarConvitePendente() {
  let c = null; try { c = localStorage.getItem('mapmove-convite'); } catch { /* sem storage */ }
  if (!c) return;
  if (!usuario) { mostrarConvite({ semConta: true }); return; }
  const esquecer = () => { try { localStorage.removeItem('mapmove-convite'); } catch { /* sem storage */ } };
  try {
    const q = await Conta.quemConvidou(c);
    if (!q || q.eu_mesmo) { esquecer(); return; }
    if (q.ja_amigos) { esquecer(); aviso(`👥 Você e ${q.nome} já são amigos`, 'km', 2200); return; }
    mostrarConvite({ nome: q.nome, foto: q.foto, codigo: c });
  } catch (e) { console.warn('convite', e); }
}
function mostrarConvite({ semConta, nome, foto, codigo }) {
  const el = $('#convite');
  $('#conviteFoto').hidden = !foto;
  if (foto) $('#conviteFoto').src = foto;
  $('#conviteTexto').textContent = semConta ? 'Você recebeu um convite de amizade! Entre com o Google para aceitar.' : `${nome} te convidou para ser amigo no Mapmove Run.`;
  $('#btnConviteAceitar').hidden = !!semConta;
  $('#btnConviteRecusar').textContent = semConta ? 'Depois' : 'Agora não';
  el.hidden = false;
  $('#btnConviteAceitar').onclick = async () => {
    el.hidden = true;
    try { const n = await Conta.adicionarAmigo(codigo); aviso(`👥 Agora você e ${n} são amigos!`, 'km', 3000); } catch (e) { aviso('Não deu para aceitar agora', 'alerta', 2000); return; }
    try { localStorage.removeItem('mapmove-convite'); } catch { /* sem storage */ }
  };
  $('#btnConviteRecusar').onclick = () => {
    el.hidden = true;
    if (!semConta) try { localStorage.removeItem('mapmove-convite'); } catch { /* sem storage */ }
  };
}
// top 3 da semana passada ganha o Troféu da semana (uma vez por semana)
async function conferirTrofeuSemana() {
  try {
    const r = await Conta.semanaPassada();
    if (!r || r.posicao > 3) return;
    const ja = perfil.trofeusSemana || [];
    if (ja.includes(r.semana)) return;
    perfil = { ...perfil, trofeusSemana: [...ja, r.semana], conquistas: { ...(perfil.conquistas || {}), trofeu: Date.now() } };
    salvarPerfil();
    aviso(`🏆 Você ficou em ${r.posicao}º no ranking da semana passada! Troféu da semana`, 'km', 3800);
  } catch (e) { console.warn('troféu da semana', e); }
}
// quem: 'geral' | 'divisao' | 'amigos'
let filtroRanking = { periodo: 'semana', quem: 'geral', prova: null };
async function abrirRanking() {
  mostrar('telaRanking');
  if (!usuario) {
    $('#rankingDica').textContent = 'Entre com o Google (tela inicial) para aparecer no ranking e adicionar amigos.';
    $('#rankingLista').innerHTML = '';
    $('#amigosBox').hidden = true;
    $('#rankingRival').hidden = true;
    $('#rankingProvas').hidden = true;
    return;
  }
  $('#amigosBox').hidden = false;
  carregarRanking();
  carregarAmigos();
}
const escapar = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function renderizarLinha(r, mostrarDivisao = false) {
  const medalha = (p) => `<i class="num${p <= 3 ? ` p${p}` : ''}">${p}</i>`;
  const divBadge = mostrarDivisao && r.divisao != null ? `<span class="divisao-badge div${r.divisao}">${LG.NOMES_DIVISAO[r.divisao]}</span>` : '';
  return `<li class="${r.eu ? 'eu' : ''}${Number(r.posicao) === 1 && !r.eu ? ' top1' : ''}">` +
    `<span class="pos">${medalha(Number(r.posicao))}</span>` +
    (r.foto ? `<img src="${escapar(r.foto)}" alt="" referrerpolicy="no-referrer">` : `<span class="sem-foto">${escapar((r.nome || '?')[0])}</span>`) +
    `<span class="nome">${r.eu ? 'Você' : escapar(r.nome)}${divBadge}<small>${r.corridas} ${Number(r.corridas) === 1 ? 'corrida' : 'corridas'}</small></span>` +
    `<span class="pts">⭐ ${Number(r.pontos).toLocaleString('pt-BR')}</span></li>`;
}
// falta de internet em português (o navegador diz "Failed to fetch")
const motivo = (e) => (/failed to fetch|networkerror|load failed/i.test(e?.message || '') ? 'sem internet agora' : e?.message || 'tente de novo');
let pedidoRanking = 0;
async function carregarRanking() {
  const { periodo, quem, prova } = filtroRanking, vez = ++pedidoRanking; // (resposta atrasada de outra aba não entra nesta)
  for (const b of document.querySelectorAll('.aba-r[data-periodo]')) b.classList.toggle('ativa', b.dataset.periodo === periodo);
  for (const b of document.querySelectorAll('.aba-r[data-quem]')) b.classList.toggle('ativa', b.dataset.quem === quem);
  const dicaBase = periodo === 'semana' ? 'Soma dos pontos desde segunda. Top 3 ganha o Troféu da semana.' : 'Soma dos pontos dos últimos 30 dias.';
  const divisaoJogador = LG.divisaoPorXp(perfil.xp || 0);
  const nomeDivisao = LG.NOMES_DIVISAO[divisaoJogador];
  $('#rankingProvas').hidden = quem === 'amigos';
  for (const b of document.querySelectorAll('.aba-prova')) b.classList.toggle('ativa', b.dataset.prova === (prova || ''));
  const ul = $('#rankingLista');
  ul.innerHTML = '<li class="vazio">Carregando…</li>';
  $('#rankingRival').hidden = true;
  try {
    if (quem === 'amigos') {
      $('#rankingDica').textContent = dicaBase;
      const lista = await Conta.ranking(periodo, true); if (vez !== pedidoRanking) return;
      if (!lista?.length) { ul.innerHTML = '<li class="vazio">Nenhum amigo correu ainda. Convide alguém!</li>'; return; }
      ul.innerHTML = lista.map((r) => renderizarLinha(r)).join('');
    } else {
      const divFiltro = quem === 'divisao' ? divisaoJogador : null;
      $('#rankingDica').textContent = quem === 'divisao' ? `${dicaBase} Divisão ${nomeDivisao}.` : dicaBase;
      const lista = await Conta.rankingDivisao(periodo, divFiltro, prova || null); if (vez !== pedidoRanking) return;
      if (!lista?.length) { ul.innerHTML = '<li class="vazio">Ninguém pontuou ainda. Seja o primeiro!</li>'; return; }
      ul.innerHTML = lista.map((r) => renderizarLinha(r, quem === 'geral')).join('');
      if (quem === 'divisao') {
        const rival = LG.encontrarRival(lista);
        if (rival) {
          const el = $('#rankingRival');
          el.hidden = false;
          el.innerHTML = `<span class="rival-titulo">🎯 Seu rival</span>` +
            (rival.foto ? `<img src="${escapar(rival.foto)}" alt="" referrerpolicy="no-referrer">` : `<span class="sem-foto">${escapar((rival.nome || '?')[0])}</span>`) +
            `<span class="rival-nome">${escapar(rival.nome)}</span>` +
            `<span class="rival-pts">⭐ ${Number(rival.pontos).toLocaleString('pt-BR')}</span>`;
        }
      }
    }
  } catch (e) { if (vez === pedidoRanking) ul.innerHTML = `<li class="vazio">Não deu para carregar o ranking: ${escapar(motivo(e))}</li>`; }
}
async function carregarAmigos() {
  try { $('#meuCodigo').textContent = await Conta.meuCodigo(); } catch { $('#meuCodigo').textContent = '—'; }
  const ul = $('#amigosLista');
  try {
    const lista = await Conta.meusAmigos();
    ul.innerHTML = lista?.length ? lista.map((a) => `<li><span>👤 ${escapar(a.nome)}</span><b>⭐ ${Number(a.pontos_semana).toLocaleString('pt-BR')} na semana</b></li>`).join('')
      : '<li>Você ainda não tem amigos no jogo. Mande seu convite!</li>';
  } catch { ul.innerHTML = ''; }
}
$('#btnRanking').addEventListener('click', abrirRanking);
$('#btnRankingVoltar').addEventListener('click', mostrarInicio);
for (const b of document.querySelectorAll('.aba-r')) b.addEventListener('click', () => {
  if (b.dataset.periodo) filtroRanking.periodo = b.dataset.periodo;
  else if (b.dataset.quem) filtroRanking.quem = b.dataset.quem;
  carregarRanking();
});
for (const b of document.querySelectorAll('.aba-prova')) b.addEventListener('click', () => {
  filtroRanking.prova = b.dataset.prova || null;
  carregarRanking();
});
$('#btnConvidar').addEventListener('click', async () => {
  const codigo = $('#meuCodigo').textContent;
  if (!codigo || codigo.length !== 6) return;
  const texto = `Corre comigo no Mapmove Run! 🏃 Percursos reais de corrida no celular. Entra pelo meu convite (código ${codigo}): ${Conta.linkConvite(codigo)}`;
  if (navigator.share) { try { await navigator.share({ text: texto }); return; } catch (e) { if (e.name === 'AbortError') return; } } // (cancelou: não abre o WhatsApp)
  window.open(`https://wa.me/?text=${encodeURIComponent(texto)}`, '_blank');
});
$('#btnAddAmigo').addEventListener('click', async () => {
  const c = $('#codigoAmigo').value.trim().toUpperCase();
  if (c.length !== 6) { aviso('O código tem 6 letras/números', 'alerta', 1800); return; }
  try {
    const nome = await Conta.adicionarAmigo(c);
    $('#codigoAmigo').value = '';
    aviso(`👥 Agora você e ${nome} são amigos!`, 'km', 2600);
    carregarAmigos(); if (filtroRanking.quem === 'amigos') carregarRanking();
  } catch (e) { aviso(/não encontrado/.test(e.message) ? 'Código não encontrado' : /seu código/.test(e.message) ? 'Esse é o seu código 😄' : e.message, 'alerta', 2200); }
});
Conta.aoMudarLogin((u) => { if (u) entrouNaConta(u); else { usuario = null; mostrarConta(); } });
Conta.usuarioAtual().then((u) => { entrouNaConta(u); if (!u) conferirPopupTreino(); }); // sem conta: o perfil do aparelho já é o certo
if (Conta.PREVIA) { // prévia da Vercel: aviso fixo de que nada é gravado (em produção este bloco nem entra no build)
  const selo = document.createElement('div');
  selo.textContent = 'PRÉVIA DE TESTE · nada é gravado na conta';
  selo.style.cssText = 'position:fixed;left:50%;bottom:4px;transform:translateX(-50%);z-index:9999;pointer-events:none;font:600 10px/1.4 system-ui,sans-serif;color:#fff;background:#c0392bcc;padding:2px 8px;border-radius:8px';
  document.body.appendChild(selo);
}
$('#btnGoogle').addEventListener('click', () => Conta.entrarComGoogle().catch((e) => aviso(`Não foi possível entrar: ${motivo(e)}`, 'alerta', 3000)));
$('#btnSairConta').addEventListener('click', async () => { await Conta.sair(); usuario = null; mostrarConta(); });
$('#btnStravaBuscar').addEventListener('click', async (ev) => {
  const b = ev.currentTarget; b.disabled = true; b.textContent = '🔄 Buscando…';
  await sincronizarStrava(true, true);
  b.disabled = false; b.textContent = '🔄 Buscar atividades';
});
$('#btnStravaLista').addEventListener('click', () => { if ($('#stravaLista').hidden) listarStrava(); else $('#stravaLista').hidden = true; });
$('#btnStrava').addEventListener('click', () => Conta.irParaStrava().catch((e) => aviso(e.message, 'alerta', 3000)));
$('#btnStravaSair').addEventListener('click', async () => { try { await Conta.stravaDesconectar(); stravaConectado = false; fotoStrava = null; mostrarStrava(); if (fonteDaFoto() === 'strava') salvarPerfil(); fotoMudou(); } catch (e) { aviso(e.message, 'alerta', 2500); } });
// situação de hoje, já com a perda de forma de quem ficou parado
// Recuperação (etapa 4): perde menos forma parado
// Maestria Rec: reduz a perda de forma em até 25% além do que o eixo já reduz
const fatorPerda = () => Math.max(0, EX.efeitos(perfil).fatorPerda - MA.estadoMaestria(perfil).efeitos.reducaoPerda);
const formaAtual = () => P.xpComDestreino(perfil.xp, perfil.ultimaCorrida, Date.now(), fatorPerda());
const efeitosEixos = () => EX.efeitos(perfil, { xp: formaAtual().xp });
// pace do nível com a Forma da semana (até 2% mais rápido para quem está ativo) + Maestria Ritmo (−1 s/km por ★)
function paceDoPerfil() { return MA.paceComMaestria(Math.round(P.situacao(formaAtual().xp).pace * efeitosEixos().fatorPace), perfil); }
// efeitos da Maestria de Res e Rec (aplicados sobre os efeitos de eixo existentes)
const efeitosMaestria = () => MA.estadoMaestria(perfil).efeitos;

function mostrarPerfil() {
  const forma = formaAtual(), st = P.situacao(forma.xp);
  const prest = PR.rotuloPrestigio(perfil.prestigio);
  $('#chipNivel').textContent = prest ? `${prest} ${st.rotulo}` : st.rotulo;
  $('#perfilPace').textContent = R.formatarPace(R.mps(paceDoPerfil()));
  $('#perfilBarra').style.width = `${Math.round(st.progresso * 100)}%`;
  const mae = MA.estadoMaestria(perfil);
  const temMaestria = mae.temMaestria || st.completo;
  $('#perfilXP').textContent = st.completo
    ? (mae.temMaestria ? `Maestria ${MA.rotuloEstrelas(mae.ritmo.estrelas)} Ritmo` : 'Elite — Maestria desbloqueada!')
    : `${st.xpNoDegrau} / ${st.xpDoDegrau} XP`;
  $('#perfilProximo').textContent = st.completo
    ? (mae.ritmo.estrelas < MA.NUM_ESTRELAS ? `próxima ★ Ritmo: ${(MA.LIMIAR[mae.ritmo.estrelas] - mae.ritmo.pontos).toLocaleString('pt-BR')} XP` : '★★★★★ Ritmo máximo!')
    : `próximo nível ${R.formatarPace(R.mps(st.proximoPace))}`;
  $('#perfilMoves').textContent = perfil.moves;
  const aviso = $('#perfilAviso');
  aviso.hidden = !(forma.dias > P.DIAS_SEM_PERDA - 1);
  if (forma.perdido > 0) aviso.textContent = `${forma.dias} dias sem correr: você perdeu ${forma.perdido} XP de forma. Corra para recuperar!`;
  else if (forma.dias >= P.DIAS_SEM_PERDA) aviso.textContent = 'Amanhã você começa a perder a forma. Corra hoje!';
}

function mostrarEvolucao(metros, concluiu) {
  const el = $('#fimEvolucao');
  if (metros < 50) { el.hidden = true; return; }
  const r = P.registrarCorrida(perfil, {
    metros, prova: prova ? prova.rotulo : null, concluiu, penalidades: estado.penal, tropecos: estado.tropecos,
    copos: prova ? postos.length : 0, coposPegos: estado.coposPegos, agua: estado.agua,
    premios: estado.resultado && prova ? PL.premioColocacao(estado.resultado, prova.rotulo) : [],
    clima: estado.clima ? { nome: estado.clima.nome, emoji: estado.clima.emoji, bonus: CL.bonusClima(estado.clima) } : null
  }, Date.now(), { fatorPerda: fatorPerda() });
  perfil = r.perfil;
  salvarPerfil();
  const extras = entregarPremios();
  const bonusPrestigio = Math.floor(r.ganho.moves * PR.efeitosPrestigio(perfil.prestigio || 0).bonusMove);
  if (bonusPrestigio > 0) { perfil = { ...perfil, moves: (perfil.moves || 0) + bonusPrestigio }; salvarPerfil(); extras.push(`✦ Prestígio: +${bonusPrestigio} Move$`); }
  if (prova && concluiu && estado.resultado?.geral <= 3) {
    const m = MD.registrarMedalha(perfil, prova.rotulo, estado.resultado.geral, { temMaestria: MA.estadoMaestria(perfil).temMaestria });
    perfil = m.perfil; salvarPerfil(); vestirAtleta();
    extras.push(...m.linhas);
  }
  if (prova && concluiu) {
    const c = L.conquistasDaProva(perfil, prova.rotulo);
    perfil = c.perfil; salvarPerfil();
    for (const id of c.novas) extras.push(`🏅 Conquista: ${L.item(id).nome}`);
  }
  extras.push(...registrarEixos({ tipo: 'corrida', xp: r.ganho.xp, rotulo: prova?.rotulo, concluiu, metros }));
  { // percurso corrigido (ajustado) conta para as missões como qualquer corrida
    extras.push(...registrarMissao({ tipo: 'corrida', metros, prova: !!prova, concluiu, tropecos: estado.tropecos, penalidades: estado.penal,
      copos: prova ? postos.length : 0, coposPegos: estado.coposPegos, geral: prova && estado.resultado ? estado.resultado.geral : 0 }));
  }
  if (concluiu && prova) {
    const dia = desafioDaLargada ? DD.desafioDeHoje(PROVAS_DO_DESAFIO, desafioDaLargada) : null;
    const doDesafio = dia?.prova?.slug === PROVA_SLUG && dia.distancia === prova.rotulo && !DD.participouHoje(perfil, desafioDaLargada);
    const pt = TMP.ganharPontos(perfil, doDesafio ? 'desafioDia' : 'corrida');
    if (doDesafio) { perfil = pt.perfil = DD.registrarParticipacao(pt.perfil, desafioDaLargada); salvarPerfil(); extras.push('📅 Desafio do Dia cumprido!'); }
    if (pt.ganhos) {
      perfil = pt.perfil;
      const { novos } = TMP.verificarMarcos(perfil);
      if (novos.length) {
        const ap = TMP.aplicarRecompensasMarcos(perfil, novos);
        perfil = ap.perfil;
        for (const l of ap.linhas) extras.push(`🏆 ${l}`);
      } else { perfil = pt.perfil; }
      salvarPerfil();
      extras.push(`📅 +${pt.ganhos} pts temporada`);
    }
  }
  const linhas = r.ganho.itens.map((i) => `<li><span>${i.rotulo}</span><b>+${i.xp} XP</b></li>`);
  for (const t of extras) linhas.push(`<li><span>${t}</span></li>`);
  for (const m of r.ganho.missoes) if (!m.ok) linhas.push(`<li class="falhou"><span>Missão: ${m.nome}</span><b>✗</b></li>`);
  const pace = (st) => `${R.formatarPace(R.mps(st.pace))}/km`;
  const sobe = r.subiuNivel ? `🎉 Novo nível: ${r.depois.rotulo}! Agora você corre a ${pace(r.depois)}`
    : r.subiuDegrau ? `⬆️ Subiu para ${r.depois.rotulo}: ${pace(r.depois)}` : '';
  el.innerHTML = `${sobe ? `<div class="sobe">${sobe}</div>` : ''}<ul>${linhas.join('')}</ul>
    <div class="total"><span>Total</span><span>+${r.ganho.xp} XP · +${r.ganho.moves} Move$</span></div>
    <small>${r.depois.rotulo} · ${r.depois.completo ? 'nível máximo' : `${r.depois.xpNoDegrau}/${r.depois.xpDoDegrau} XP para ${pace({ pace: r.depois.proximoPace })}`}</small>`;
  el.hidden = false;
}

// ─── TREINO DO DIA ─────────────────────────────────────────────────────────────
const fmtPace = (seg) => `${R.formatarPace(R.mps(seg))}/km`;

const txtSeq = (seq) => `🔥 ${seq} ${seq === 1 ? 'dia seguido' : 'dias seguidos'}`;
const txtMeta = (m, treinouHoje) => (m ? `${m.faltam === 1 ? `${treinouHoje ? 'amanhã' : 'hoje'} ganha` : `faltam ${m.faltam} dias para`} +${m.bonus} Move$` : '');
// sem sequência ainda: convida a começar, sem "0 dias seguidos"
const txtSeqMeta = (d) => (d.sequencia ? [txtSeq(d.sequencia), txtMeta(d.meta, d.treinouHoje)].filter(Boolean).join(' · ')
  : d.meta ? `🔥 ${d.meta.dias} dias seguidos dão +${d.meta.bonus} Move$` : '');

function mostrarTreinoDoDia() {
  const forma = formaAtual(), st = P.situacao(forma.xp);
  const d = TR.treinoDoDia(perfil, { xp: forma.xp }), gratis = d.gratis, t = d.treino;
  $('#tileTreinoBadge').hidden = !gratis;
  // cartão em destaque na home: grátis disponível ou feito (com o de amanhã)
  const card = $('#btnTileTreino');
  card.classList.toggle('feito', !gratis);
  if (gratis) {
    $('#tdRotulo').textContent = 'Treino do dia';
    $('#tdNome').textContent = t.nome;
    $('#tdInfo').textContent = `${d.intensidade} · ${fmtPace(d.pace)}${d.sequencia ? ` · ${txtSeq(d.sequencia)}` : ''}`;
    $('#tdLado').textContent = `+${d.xp} XP`;
  } else {
    $('#tdRotulo').textContent = `✓ Treino feito${d.feito ? ` · +${d.feito.xp} XP` : ''}`;
    $('#tdNome').textContent = `Amanhã: ${d.amanha.nome}`;
    $('#tdInfo').textContent = txtSeqMeta(d);
    $('#tdLado').textContent = '';
  }
  card.setAttribute('aria-label', `${$('#tdRotulo').textContent}: ${$('#tdNome').textContent}`);
  // painel: com o grátis feito, a faixa verde no topo e o treino de baixo vira o extra (Move$)
  const feito = $('#treinoFeito');
  feito.hidden = gratis;
  if (!gratis) {
    const nomeFeito = d.feito ? TR.CATALOGO.find((x) => x.id === d.feito.id)?.nome : null;
    feito.textContent = `✓ Treino feito hoje${nomeFeito ? `: ${nomeFeito}` : ''}${d.feito ? ` · +${d.feito.xp} XP` : ''}`;
  }
  $('#treinoTitulo').textContent = gratis ? '🏋️ Treino do dia' : '➕ Treino extra';
  $('#treinoNome').textContent = t.nome;
  const xpT = d.xp;
  $('#treinoInfo').textContent = `${TR.LOCAIS[t.local]} · ${t.detalhe} · ${d.intensidade} a ${fmtPace(d.pace)} · +${xpT} XP · treina ${TREINA[t.tipo]}`;
  // deixa claro o que o treino faz: cada um aproxima o próximo degrau de pace
  const faltaXp = Math.max(0, st.xpDoDegrau - st.xpNoDegrau), nTreinos = Math.max(1, Math.ceil(faltaXp / xpT));
  $('#treinoPace').textContent = st.completo ? '📈 Você está no pace máximo: treinar mantém a forma.'
    : `📈 Cada treino melhora seu pace: ${nTreinos === 1 ? 'mais 1 treino' : `mais ${nTreinos} treinos`} e você passa de ${fmtPace(st.pace)} para ${fmtPace(st.proximoPace)}`;
  $('#btnTreinoDia').hidden = !gratis;
  $('#btnTreinoDia').textContent = 'Fazer treino grátis';
  // comprar fica sempre à vista: com o grátis ainda disponível, é um treino extra
  const comprar = $('#btnComprarTreino'), preco = d.preco, temMoves = perfil.moves >= preco;
  comprar.hidden = false;
  comprar.disabled = !temMoves;
  // com saldo, comprar é a ação principal (amarelo) quando o grátis já foi feito; senão fica como secundário
  comprar.classList.toggle('secundario', gratis || !temMoves);
  comprar.textContent = temMoves
    ? `${gratis ? 'Treino extra' : 'Comprar treino'} · ${preco} Move$`
    : `${gratis ? 'Treino extra' : 'Próximo grátis à meia-noite'} · faltam ${preco - perfil.moves} Move$`;
  const prox = d.meta;
  $('#treinoSeq').textContent = `${txtSeq(d.sequencia)}${prox ? ` · bônus de ${prox.bonus} Move$ com ${prox.dias} dias` : ''}${d.folgasPendentes ? ' · 🛡️ a folga segura a sequência: treine hoje' : ''}`;
  mostrarEixos();
  $('#treinoAmanha').hidden = gratis;
  $('#treinoAmanha').textContent = gratis ? '' : `📅 Amanhã: ${d.amanha.nome}`;
}

// pop-up do treino do dia: uma vez por dia, na primeira abertura, só com o perfil já carregado
let popupTreinoConferido = false;
function conferirPopupTreino() {
  if (popupTreinoConferido) return;
  popupTreinoConferido = true;
  if (estado.modo !== 'inicio' || $('#telaInicio').hidden || $('#telaInicio').dataset.painel || !$('#convite').hidden) return;
  try { if (localStorage.getItem('mapmove-convite')) return; } catch { /* sem storage */ } // o convite de amizade vem primeiro
  if (!TR.popupTreinoPendente(perfil)) return;
  perfil = TR.marcarPopupTreino(perfil);
  salvarPerfil();
  const forma = formaAtual(), d = TR.treinoDoDia(perfil, { xp: forma.xp });
  $('#ptNome').textContent = d.treino.nome;
  $('#ptServe').textContent = d.treino.serve;
  $('#ptDetalhe').textContent = `${TR.LOCAIS[d.treino.local]} · ${d.treino.detalhe}`;
  $('#ptIntensidade').textContent = `${d.intensidade} · treina ${TREINA[d.treino.tipo]}`;
  $('#ptPace').textContent = fmtPace(d.pace);
  $('#ptXp').textContent = `+${d.xp} XP`;
  $('#ptSeq').textContent = txtSeqMeta(d);
  $('#popupTreino').hidden = false;
  $('#btnPopupTreino').focus();
}
function fecharPopupTreino() { $('#popupTreino').hidden = true; }
$('#btnPopupTreino').addEventListener('click', () => { fecharPopupTreino(); fazerTreino(false); });
$('#btnPopupAgoraNao').addEventListener('click', fecharPopupTreino);
$('#popupTreino').addEventListener('click', (e) => { if (e.target === e.currentTarget) fecharPopupTreino(); });

let timerTreino = 0, rafTreino = 0;
function fazerTreino(comprado) {
  // a perda de forma vale antes de treinar
  perfil = { ...perfil, xp: formaAtual().xp };
  const r = TR.executarTreino(perfil, { comprado });
  if (r.erro) { mostrarTreinoDoDia(); return; }
  perfil = r.perfil;
  salvarPerfil();
  const premios = entregarPremios();
  premios.push(...registrarMissao({ tipo: 'treino', comprado: r.comprado }));
  premios.push(...registrarEixos({ tipo: 'treino', tipoTreino: r.treino.tipo, xp: r.xp, sequencia: r.sequencia, comprado: r.comprado }));
  if (r.folgas) premios.unshift(`🛡️ ${r.folgas === 1 ? 'Uma folga segurou' : `${r.folgas} folgas seguraram`} sua sequência`);
  const el = $('#resultadoTreino');
  const reduzido = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  clearTimeout(timerTreino); cancelAnimationFrame(rafTreino);
  el.innerHTML = `<div class="executando"><span>${TR.LOCAIS[r.treino.local]}</span><b>Executando: ${r.treino.nome}…</b>
    <span class="pace-alvo">${fmtPace(r.paceExecutado)}</span><span class="barra"><i></i></span><small class="pular">Toque para pular</small></div>`;
  $('#btnTreinoOk').hidden = true;
  mostrar('telaTreino');
  const concluir = () => { if (!el.querySelector('.executando')) return; clearTimeout(timerTreino); concluirTreino(r, premios, reduzido); };
  el.onclick = concluir; // tocar pula a execução
  if (reduzido) { concluir(); return; }
  requestAnimationFrame(() => requestAnimationFrame(() => { const b = el.querySelector('.barra i'); if (b) b.style.width = '100%'; }));
  timerTreino = setTimeout(concluir, 1300);
}

// conclusão: XP subindo, barra do nível enchendo, a chama da sequência e a comemoração de nível
function concluirTreino(r, premios, reduzido) {
  const el = $('#resultadoTreino'), st = r.depois;
  const sobe = r.subiuNivel ? `🎉 Novo nível: ${st.rotulo}! Agora você corre a ${fmtPace(st.pace)}`
    : r.subiuDegrau ? `⬆️ Subiu para ${st.rotulo}: ${fmtPace(st.pace)}` : '';
  const de = r.subiuDegrau ? 0 : r.antes.progresso, ate = st.progresso;
  el.innerHTML = `
    <span class="local">${TR.LOCAIS[r.treino.local]}${r.comprado ? ' · treino comprado' : ' · treino do dia'}</span>
    <h2>✅ ${r.treino.nome}</h2>
    <span class="detalhe">${r.treino.detalhe}</span>
    ${sobe ? `<div class="comemora${r.subiuNivel ? ' nivel' : ''}">${sobe}</div>` : ''}
    <div class="ganho-xp"><b>+<span id="xpConta">${reduzido ? r.xp : 0}</span></b> XP</div>
    <div class="bloco"><small>Evolução</small>
      <span>${st.rotulo} (${fmtPace(st.pace)})</span>
      <span class="barra xp"><i style="width:${Math.round((reduzido ? ate : de) * 100)}%"></i></span>
      <span>${st.completo ? 'Nível máximo!' : `${st.xpNoDegrau}/${st.xpDoDegrau} XP para ${fmtPace(st.proximoPace)}`}</span>
      ${premios.map((t) => `<span class="sobe">${t}</span>`).join('')}
    </div>
    <div class="bloco"><small>Pace executado</small><span class="grande">${fmtPace(r.paceExecutado)}</span></div>
    <div class="bloco"><small>Para que serve</small><span>${r.treino.serve}</span></div>
    <div class="sequencia-treino"><span class="chama">🔥</span><span>${r.sequencia} ${r.sequencia === 1 ? 'dia seguido' : 'dias seguidos'}${r.bonus ? ` · bônus +${r.bonus} Move$!` : ''}${r.comprado ? ` · −${r.preco} Move$` : ''}</span></div>`;
  el.classList.toggle('animar', !reduzido);
  $('#btnTreinoOk').hidden = false;
  if (reduzido) return;
  const conta = el.querySelector('#xpConta'), barra = el.querySelector('.barra.xp i'), t0 = performance.now(), dur = 900;
  const quadro = (agora) => {
    const k = Math.min(1, (agora - t0) / dur), e = 1 - (1 - k) ** 3;
    conta.textContent = Math.round(r.xp * e);
    barra.style.width = `${Math.round((de + (ate - de) * e) * 100)}%`;
    if (k < 1) rafTreino = requestAnimationFrame(quadro);
  };
  rafTreino = requestAnimationFrame(quadro);
  el.onclick = () => { cancelAnimationFrame(rafTreino); conta.textContent = r.xp; barra.style.width = `${Math.round(ate * 100)}%`; }; // tocar pula a contagem
}

// ─── EVOLUÇÃO EM EIXOS (Ritmo, Resistência, Recuperação, Forma da semana) ───────
const TREINA = { forte: 'Ritmo', longo: 'Resistência', regen: 'Recuperação', leve: 'Resistência e Recuperação' };
function registrarEixos(ev) {
  const r = EX.registrar(perfil, ev);
  if (r.perfil === perfil) return [];
  perfil = r.perfil; salvarPerfil();
  const linhas = [];
  if (r.res) linhas.push(`🫁 Resistência +${r.res}`);
  if (r.rec) linhas.push(`💤 Recuperação +${r.rec}`);
  return linhas;
}
function mostrarEixos() {
  const el = $('#cartaoEixos');
  if (!el) return;
  const lista = EX.descrever(perfil, { xp: formaAtual().xp });
  const mae = MA.estadoMaestria(perfil);
  const maeMap = { ritmo: mae.ritmo, res: mae.res, rec: mae.rec };
  el.innerHTML = `<h3>📊 Sua evolução</h3>${lista.map((e) => {
    const m = maeMap[e.id];
    const stars = m ? `<span class="maestria-stars" title="Maestria ${e.nome}: ${m.estrelas}/5 estrelas">${MA.rotuloEstrelas(m.estrelas)}</span>` : '';
    const maeProg = m && m.estrelas < MA.NUM_ESTRELAS ? `<span class="barra maestria-barra"><i style="width:${Math.round(m.progresso * 100)}%" title="Progresso para próxima estrela"></i></span>` : '';
    return `<div class="eixo eixo-${e.id}"><span class="nome">${e.nome}</span><b>${e.valor}</b>${stars}
    ${e.nivel != null ? `<span class="barra"><i style="width:${Math.round(Math.min(1, e.nivel) * 100)}%"></i></span>` : ''}${maeProg}<small>${e.efeito}</small></div>`;
  }).join('')}`;
  mostrarRecordes();
  mostrarDesafios();
  mostrarTemporada();
  mostrarDesafioDia();
  mostrarPrestigio();
  mostrarVitrine();
}

function mostrarRecordes() {
  const el = $('#cartaoRecordes');
  if (!el) return;
  const lista = RC.todosRecordes(perfil).filter((r) => r.chave !== 'treino');
  if (!lista.length) { el.hidden = true; return; }
  el.hidden = false;
  el.innerHTML = `<h3>🏅 Recordes pessoais</h3>${lista.map((r) => {
    const partes = r.chave.split('/');
    const nomeProva = PROVAS.find((p) => p.slug === partes[0])?.curto || partes[0];
    const rot = partes[1] || '';
    const pace = r.pace_spm ? ` · ${R.formatarPace(1000 / r.pace_spm)}/km` : '';
    const melhora = r.anterior ? RC.formatarMelhora(r.anterior.tempo_s - r.tempo_s) : null;
    const tagMelhora = melhora ? ` <span class="recorde-melhora">${melhora}</span>` : '';
    return `<div class="recorde-linha"><span class="recorde-nome">${nomeProva} ${rot}</span><b>${R.formatarTempo(r.tempo_s)}${pace}</b>${tagMelhora}<small>${r.data || ''} · ${r.corridas} corrida${r.corridas !== 1 ? 's' : ''}</small></div>`;
  }).join('')}`;
}

function mostrarDesafios() {
  const el = $('#cartaoDesafios');
  if (!el) return;
  const feitos = DS.concluidos(perfil);
  if (!feitos.length) { el.hidden = true; return; }
  el.hidden = false;
  const porCat = {};
  for (const id of feitos) {
    const d = DS.porId(id);
    if (!d) continue;
    if (!porCat[d.categoria]) porCat[d.categoria] = [];
    porCat[d.categoria].push(d);
  }
  el.innerHTML = `<h3>🏆 Desafios concluídos</h3>${Object.entries(porCat).map(([cat, lista]) =>
    `<div class="desafio-categoria"><span class="desafio-cat-nome">${DS.CATEGORIAS[cat] || cat}</span>${lista.map((d) =>
      `<div class="desafio-linha"><span class="desafio-nome">${d.nome}</span><small>${d.desc}</small><b>+${d.moves} Move$</b></div>`
    ).join('')}</div>`
  ).join('')}`;
}

function mostrarTemporada() {
  const el = $('#cartaoTemporada');
  if (!el) return;
  const t = TMP.temporadaAtual();
  const prog = TMP.progressoTrilha(perfil);
  const pts = prog.pts;
  const pct = Math.round(prog.pct * 100);
  const feitos = perfil.marcosTemporada || [];
  const marcosHtml = TMP.MARCOS.map((m) => {
    const ok = feitos.includes(m.id);
    const r = m.recompensa;
    const desc = [r.moves ? `+${r.moves} M$` : '', r.bau ? '🎁' : '', r.titulo ? '🏅' : ''].filter(Boolean).join(' ');
    return `<div class="marco${ok ? ' ok' : ''}${!ok && prog.proximo?.id === m.id ? ' proximo' : ''}"><b>${m.pontos}</b><small>${desc}</small></div>`;
  }).join('');
  el.hidden = false;
  const bannerVirada = _viradaTemporada ? `<div class="temporada-virada">🌟 Nova temporada começou! Seus pontos foram zerados e seu troféu foi salvo.</div>` : '';
  el.innerHTML = `${bannerVirada}<h3>🌟 Temporada ${t.numero} <small>semana ${t.semanaLocal}/8</small></h3>
    <div class="temporada-trilha">${marcosHtml}</div>
    <div class="temporada-prog"><span class="barra"><i style="width:${pct}%"></i></span>
    <span>${pts}${prog.proximo ? `/${prog.proximo.pontos} pts` : ' pts — trilha completa!'}</span></div>`;
}

function mostrarDesafioDia() {
  const el = $('#cartaoDesafioDia');
  if (!el) return;
  const desafio = DD.desafioDeHoje(PROVAS_DO_DESAFIO);
  if (!desafio.prova) { el.hidden = true; return; }
  const participou = DD.participouHoje(perfil);
  const rot = DD.rotuloDia();
  const nomeProva = desafio.prova.curto || desafio.prova.rotulo || desafio.prova.slug;
  const clima = DD.climaDeHoje(CL.CLIMAS);
  el.hidden = false;
  el.innerHTML = `<h3>📅 Desafio do Dia <small>${rot}</small></h3>
    <div class="desafio-dia-info${participou ? ' feito' : ''}">
      <span>${participou ? '✓ ' : ''}${nomeProva} · ${desafio.distancia}</span>
      <b>+${DD.PONTOS_DESAFIO} pts</b>
    </div>
    <div class="desafio-dia-clima">${clima.emoji} ${clima.nome} · ${clima.temp} °C</div>
    ${!participou ? `<small>Corra esta prova hoje para ganhar +${DD.PONTOS_DESAFIO} pontos de temporada.</small>` : '<small>Parabéns! Você participou do desafio hoje.</small>'}`;
}

function mostrarPrestigio() {
  const area = $('#prestigioArea');
  if (!area) return;
  const mae = MA.estadoMaestria(perfil);
  const pode = PR.podePrestigiar(mae);
  area.hidden = !pode;
  if (!pode) return;
  const nivel = (perfil.prestigio || 0) + 1;
  $('#btnPrestigio').textContent = `✦ Ativar Prestígio (nível ${nivel})`;
  $('#prestigioConfirmar').hidden = true; $('#btnPrestigio').hidden = false;
}

function mostrarVitrine() {
  const el = $('#cartaoVitrine');
  if (!el) return;
  const mae = MA.estadoMaestria(perfil);
  const forma = formaAtual(), st = P.situacao(forma.xp);
  const prest = PR.rotuloPrestigio(perfil.prestigio);
  const eixos = [
    { nome: 'Ritmo', m: mae.ritmo }, { nome: 'Res', m: mae.res }, { nome: 'Rec', m: mae.rec },
  ].filter((e) => e.m.estrelas > 0);
  const recordes = RC.todosRecordes(perfil).filter((r) => r.chave !== 'treino').slice(0, 3);
  const est = MD.estoque(perfil);
  const medalhasTop = MD.TIPOS.filter((t) => est[t] > 0).map((t) => `${MD.EMOJI[t]} ${est[t]}`).slice(0, 3);
  if (!mae.temMaestria && !prest && !recordes.length && !medalhasTop.length) { el.hidden = true; return; }
  el.hidden = false;
  const recLinha = (r) => { const p = r.chave.split('/'); const n = PROVAS.find((x) => x.slug === p[0])?.curto || p[0]; return `<span>${n} ${p[1] || ''} <b>${R.formatarTempo(r.tempo_s)}</b></span>`; };
  el.innerHTML = `<h3>🏅 Vitrine</h3>
    <div class="vitrine-nivel"><b>${st.rotulo}</b>${prest ? ` <span class="vitrine-prest">${prest}</span>` : ''}
    <span class="barra vitrine-barra"><i style="width:${Math.round(st.progresso * 100)}%"></i></span></div>
    ${eixos.length ? `<div class="vitrine-eixos">${eixos.map((e) => `<span title="Maestria ${e.nome}">${MA.rotuloEstrelas(e.m.estrelas)} ${e.nome}</span>`).join('')}</div>` : ''}
    ${medalhasTop.length ? `<div class="vitrine-medalhas">${medalhasTop.join(' · ')}</div>` : ''}
    ${recordes.length ? `<div class="vitrine-recordes">${recordes.map(recLinha).join('')}</div>` : ''}`;
}

// ─── MISSÕES, BAÚS E FOLGAS ────────────────────────────────────────────────────
// registra um evento nas missões; devolve as linhas para mostrar (missão cumprida, baú liberado)
function registrarMissao(ev) {
  const r = MS.registrar(perfil, ev);
  if (r.perfil === perfil) return [];
  perfil = r.perfil; salvarPerfil();
  const linhas = r.concluidas.map((c) => `🎯 Missão ${c.lista === 'dia' ? 'do dia' : 'da semana'}: ${c.nome} · +${c.moves} Move$`);
  for (const c of r.concluidas.filter((c) => c.lista === 'semana')) {
    const pt = TMP.ganharPontos(perfil, 'missaoSemanal');
    if (pt.ganhos) { perfil = pt.perfil; salvarPerfil(); linhas.push(`📅 +${pt.ganhos} pts temporada`); }
  }
  for (const b of r.baus) linhas.push(`🎁 ${MS.BAU[b].nome} liberado! Abra em Missões`);
  return linhas;
}
function textoProgresso(m) {
  if (m.km) return `${(m.prog / 1000).toFixed(1).replace('.', ',')} / ${m.meta / 1000} km`;
  return m.meta > 1 ? `${m.prog} / ${m.meta}` : (m.feita ? 'feita' : '');
}
function mostrarMissoes() {
  const r = MS.resumo(perfil);
  const selo = $('#missoesSelo');
  selo.hidden = false;
  selo.classList.toggle('bau', r.baus > 0);
  selo.textContent = r.baus ? `🎁 ${r.baus > 1 ? r.baus : 'baú'}` : r.feitasDia === 3 ? '✓' : `${r.feitasDia}/3`;
  const li = (m) => `<li class="${m.feita ? 'feita' : ''}"><span class="nome">${m.feita ? '✓ ' : ''}${m.nome}</span><span class="premio">+${m.moves} M$</span>
    <span class="barra"><i style="width:${Math.round((m.prog / m.meta) * 100)}%"></i></span><small>${textoProgresso(m)}</small></li>`;
  $('#missoesDia').innerHTML = r.diarias.map(li).join('');
  $('#missoesSemana').innerHTML = r.semanais.map(li).join('');
  $('#missoesDiaInfo').textContent = r.feitasDia === 3 ? '· baú do dia conquistado' : `· ${r.feitasDia}/3 · as 3 abrem o baú do dia`;
  $('#missoesSemanaInfo').textContent = r.feitasSemana === 3 ? '· baú da semana conquistado' : `· ${r.feitasSemana}/3 · até domingo`;
  const bau = $('#btnAbrirBau');
  bau.hidden = !r.baus;
  bau.textContent = r.baus > 1 ? `🎁 Abrir baú (${r.baus})` : '🎁 Abrir baú';
  // folgas
  const livre = TR.folgaDaSemanaLivre(perfil), extras = perfil.folgasExtras || 0;
  $('#folgaInfo').textContent = `Um dia sem treino por semana não quebra a sequência. Folga desta semana: ${livre ? 'disponível' : 'usada'} · folgas extras: ${extras}/${TR.FOLGAS_MAX}`;
  const b = $('#btnComprarFolga');
  b.disabled = extras >= TR.FOLGAS_MAX || perfil.moves < TR.PRECO_FOLGA;
  b.textContent = extras >= TR.FOLGAS_MAX ? 'Folgas extras no máximo' : `Comprar folga extra · ${TR.PRECO_FOLGA} Move$`;
}
function abrirBau() {
  const r = MS.abrirBau(perfil);
  if (r.erro) { mostrarMissoes(); return; }
  perfil = r.perfil; salvarPerfil(); vestirAtleta();
  const b = r.bau, nomeCons = { gel: ['gel', 'géis'], isotonico: ['isotônico', 'isotônicos'] }[b.consumivel] || [b.consumivel, b.consumivel];
  $('#bauNome').textContent = b.nome;
  $('#bauItens').innerHTML = [
    `<li><img src="/icones/moeda.webp" alt=""> +${b.moves} Move$${b.extraItem ? ` (${b.extraItem} no lugar de um item que você já tem)` : ''}</li>`,
    `<li>${b.consumivel === 'gel' ? '⚡' : '🥤'} +${b.qtd} ${b.qtd > 1 ? nomeCons[1] : nomeCons[0]} na mochila</li>`,
    ...(b.item ? [`<li class="raro">✨ Item de coleção: ${L.item(b.item).nome} (já no seu vestiário)</li>`] : [])
  ].join('');
  const tela = $('#bauTela');
  tela.classList.remove('aberto');
  tela.hidden = false;
  telaMudouEm = performance.now(); // (toque duplo no botão não cai no Pegar)
  const reduzido = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (reduzido) tela.classList.add('aberto'); else setTimeout(() => tela.classList.add('aberto'), 700); // sacode e abre
  $('#btnBauOk').focus();
  mostrarMissoes();
}
$('#btnMissoes').addEventListener('click', () => { mostrarMissoes(); abrirPainel('missoes'); });
$('#btnAbrirBau').addEventListener('click', abrirBau);
$('#btnBauOk').addEventListener('click', () => { $('#bauTela').hidden = true; });
$('#bauTela').addEventListener('click', (e) => { if (e.target === e.currentTarget && e.currentTarget.classList.contains('aberto')) $('#bauTela').hidden = true; });
$('#btnComprarFolga').addEventListener('click', () => {
  const r = TR.comprarFolga(perfil);
  if (r.erro) { aviso(r.erro, 'alerta', 2200); return; }
  perfil = r.perfil; salvarPerfil(); mostrarMissoes();
  aviso('🛡️ Folga extra guardada: segura um dia sem treino', 'km', 2400);
});

// ─── LOJA, VESTIÁRIO E PRÊMIOS ─────────────────────────────────────────────────
let abaLoja = 'equip';
const moedaImg = '<img src="/icones/moeda.webp" alt="">';

// prêmios dos níveis alcançados; devolve as linhas para mostrar ao jogador
function entregarPremios() {
  const r = L.receberPremios(perfil);
  if (!r.novos.length) return [];
  perfil = r.perfil; salvarPerfil(); vestirAtleta();
  return r.novos.map((n) => `🎁 Prêmio de nível: ${L.item(n.id).nome}${n.reembolso ? ` (seus ${n.reembolso} Move$ voltaram)` : ''}`);
}

function abrirLoja(cat = abaLoja) {
  abaLoja = cat;
  for (const b of document.querySelectorAll('.aba')) b.classList.toggle('ativa', b.dataset.cat === cat);
  $('#lojaSaldo').textContent = perfil.moves;
  if (cat === 'personagem') {
    // por enquanto (fase de testes) todos os personagens são livres
    if (!IDS_PERSONAGENS.includes(idVitrine)) idVitrine = perfil.personagem || 'portal';
    $('#lojaItens').innerHTML = `<div class="vitrine">
      <div class="vitrine-palco" id="vitrinePalco">
        <button class="vitrine-seta esq" data-passo="-1" aria-label="Personagem anterior">‹</button>
        <button class="vitrine-seta dir" data-passo="1" aria-label="Próximo personagem">›</button>
        <span class="vitrine-dica">↔ arraste para girar</span>
      </div>
      <div class="vitrine-pontos" id="vitrinePontos"></div>
      <b class="vitrine-nome" id="vitrineNome"></b>
      <small class="vitrine-desc" id="vitrineDesc"></small>
      <div id="vitrineBotao"></div>
    </div>`;
    mostrar('telaLoja');
    if (abrirVitrine()) { $('#vitrinePalco').prepend(vitrine.canvas); vitrine.ligar(); }
    mostrarNaVitrine();
    return;
  }
  vitrine?.desligar();
  const nivelNome = (n) => L.NOMES_NIVEL[n];
  const mochila = perfil.consumiveis || {};
  $('#lojaItens').innerHTML = (cat === 'conquista' ? painelMedalhas() : '') + L.ITENS.filter((it) => it.cat === cat).map((it) => {
    const est = L.estadoItem(perfil, it.id);
    let botao;
    if (est === 'usando') botao = `<button class="usando" data-acao="equipar" data-id="${it.id}">Usando ✓</button>`;
    else if (est === 'tenho') botao = `<button class="neutro" data-acao="equipar" data-id="${it.id}">Usar</button>`;
    else if (est === 'comprar') botao = `<button data-acao="comprar" data-id="${it.id}">${moedaImg}${it.preco}</button>`;
    else if (est === 'sem-moves') botao = `<button disabled>${moedaImg}${it.preco}</button>`;
    else if (est === 'nivel') botao = `<button class="neutro" disabled>🔒 ${nivelNome(it.nivelMin)}</button>`;
    else if (est === 'premio') botao = `<button class="neutro" disabled>${it.premioMedalhas ? `🏅 ${it.premioMedalhas} medalhas` : `🎁 Prêmio do ${nivelNome(it.premioNivel)}`}</button>`;
    else if (est === 'conquistado') botao = `<button class="usando" disabled>🏅 Conquistada</button>`;
    else botao = `<button class="neutro" disabled>🔒 Ainda não</button>`;
    const tipo = it.cat === 'consumivel' ? Object.keys(it.consumo)[0] : '', tem = mochila[tipo] || 0;
    const nomes = { gel: ['gel', 'géis'], isotonico: ['isotônico', 'isotônicos'], garrafa: ['garrafinha', 'garrafinhas'] }[tipo];
    const tag = tem ? `<span class="tag">Na mochila: ${tem} ${nomes[tem > 1 ? 1 : 0]}</span>` : '';
    return `<div class="item ${est === 'bloqueado' ? 'bloqueado' : ''}"><img src="/icones/${it.icone || it.id}.webp" alt="" loading="lazy"${it.dourado ? ' class="dourado"' : ''}><b>${it.nome}</b><small>${it.desc}</small>${tag}${botao}</div>`;
  }).join('');
  mostrar('telaLoja');
}

// coleção de medalhas de pódio: estoque, por distância, próximo marco e troca por Move$
function painelMedalhas() {
  const e = MD.estoque(perfil), ganhas = perfil.medalhasGanhas || 0, prox = (Math.floor(ganhas / 5) + 1) * 5;
  const porDist = Object.entries(perfil.medalhas || {}).map(([rot, m]) => `${rot}: ${MD.TIPOS.map((t) => `${MD.EMOJI[t]}${m[t] || 0}`).join(' ')}`).join(' · ');
  const proxItem = Object.entries(MD.ITENS_COLECAO).find(([n]) => Number(n) > ganhas);
  return `<div class="medalhas">
    <b>🏅 Medalhas de pódio</b>
    <div class="estoque">${MD.TIPOS.map((t) => `<span>${MD.EMOJI[t]} ${e[t]}</span>`).join('')}</div>
    <small>${porDist || 'Termine uma prova entre os 3 primeiros para ganhar sua primeira medalha.'}</small>
    <small>${ganhas} ganhas · a cada 5: Move$ e kit${proxItem ? ` · com ${proxItem[0]}: ${L.item(proxItem[1]).nome}` : ''} · faltam ${prox - ganhas} para o próximo marco</small>
    <div class="trocas">${MD.TIPOS.slice().reverse().map((t) => `<button data-acao="trocar" data-tipo="${t}" ${e[t] < 5 ? 'disabled' : ''}>5 ${MD.EMOJI[t]} → ${MD.TROCA[t]} M$</button>`).join('')}</div>
  </div>`;
}

// vitrine de personagens: um de cada vez, no centro, com setas dos lados
const IDS_PERSONAGENS = Object.keys(PERSONAGENS);
let idVitrine = null;
function mostrarNaVitrine() {
  const p = PERSONAGENS[idVitrine], i = IDS_PERSONAGENS.indexOf(idVitrine), atual = perfil.personagem || 'portal';
  $('#vitrineNome').textContent = `${p.emoji} ${p.nome}`;
  $('#vitrineDesc').textContent = p.desc;
  $('#vitrinePontos').innerHTML = IDS_PERSONAGENS.map((id, k) => `<i class="${k === i ? 'ativo' : ''}${id === atual ? ' meu' : ''}"></i>`).join('');
  $('#vitrineBotao').innerHTML = idVitrine === atual
    ? `<button class="usando" disabled>Jogando com ${p.ela || /^corredora/.test(idVitrine) ? 'ela' : 'ele'} ✓</button>`
    : `<button data-acao="personagem" data-id="${idVitrine}">Escolher este</button>`;
  if (!vitrine) return;
  vitrine.mostrar(idVitrine);
  // já busca os vizinhos para a troca ser rápida
  for (const d of [-1, 1]) vitrine.preCarregar(IDS_PERSONAGENS[(i + d + IDS_PERSONAGENS.length) % IDS_PERSONAGENS.length]);
}
$('#lojaItens').addEventListener('click', (e) => {
  const seta = e.target.closest('.vitrine-seta');
  if (seta) {
    const n = IDS_PERSONAGENS.length, i = IDS_PERSONAGENS.indexOf(idVitrine);
    idVitrine = IDS_PERSONAGENS[(i + Number(seta.dataset.passo) + n) % n];
    mostrarNaVitrine();
    return;
  }
  const b = e.target.closest('button[data-acao]');
  if (!b) return;
  const id = b.dataset.id;
  if (b.dataset.acao === 'trocar') {
    const r = MD.trocarMedalhas(perfil, b.dataset.tipo);
    if (r.erro) return;
    perfil = r.perfil; salvarPerfil();
    aviso(`💰 Trocou 5 medalhas de ${b.dataset.tipo} por ${MD.TROCA[b.dataset.tipo]} Move$`, 'km', 2200);
    abrirLoja('conquista');
    return;
  }
  if (b.dataset.acao === 'personagem') {
    perfil = { ...perfil, personagem: id }; salvarPerfil();
    carregarAtleta(corredor, id).catch((err) => console.error('personagem', err));
    mostrarNaVitrine();
    return;
  }
  if (b.dataset.acao === 'comprar') {
    const r = L.comprar(perfil, id);
    if (r.erro) return;
    perfil = r.perfil;
  } else perfil = L.equipar(perfil, id);
  salvarPerfil(); vestirAtleta(); abrirLoja();
});
for (const b of document.querySelectorAll('.aba')) b.addEventListener('click', () => abrirLoja(b.dataset.cat));

// ─── ACESSÓRIOS NO CORREDOR 3D ─────────────────────────────────────────────────
// posição em frações da altura do corredor (x direita, y cima, z frente do modelo), giro em graus, tam = maior medida
const ACESSORIOS_3D = {
  bone: [{ osso: 'Head', pos: [0, 0.128, 0.03], rot: [-10, 0, 0], tam: 0.135 }],
  viseira: [{ osso: 'Head', pos: [0, 0.118, 0.04], rot: [-10, 0, 0], tam: 0.125 }],
  // bandana feita no código (faixa justa + nó atrás); tam = profundidade da faixa, largura = proporção lado/frente
  bandana: [{ osso: 'Head', pos: [0, 0.095, 0.015], rot: [-8, 0, 0], tam: 0.13, largura: 0.78 }],
  oculos: [{ osso: 'Head', pos: [0, 0.088, 0.066], rot: [0, -90, 0], tam: 0.088 }],
  get 'oculos-dourado'() { return this.oculos; },
  get 'viseira-dourada'() { return this.viseira; },
  relogio: [{ osso: 'LeftHand', pos: [0, -0.015, 0], rot: [90, 0, 0], tam: 0.05 }],
  get 'relogio-avancado'() { return this.relogio; },
  get 'tenis-aderencia'() { return this['tenis-carbono']; },
  get 'tenis-subida'() { return this['tenis-carbono']; },
  pochete: [{ osso: 'Hips', pos: [0, -0.01, 0.02], rot: [0, -90, 0], tam: 0.21 }],
  'tenis-carbono': [{ osso: 'LeftFoot', pos: [0, 0.03, 0], rot: [-90, 0, 0], tam: 0.155 }, { osso: 'RightFoot', pos: [0, 0.03, 0], rot: [-90, 0, 0], tam: 0.155 }],
  'tenis-dourado': [{ osso: 'LeftFoot', pos: [0, 0.03, 0], rot: [-90, 0, 0], tam: 0.155 }, { osso: 'RightFoot', pos: [0, 0.03, 0], rot: [-90, 0, 0], tam: 0.155 }]
};
const cacheAcessorios = new Map();
const DOURADOS = { 'viseira-dourada': 'viseira', 'oculos-dourado': 'oculos' };
function carregarAcessorio(id) {
  if (!cacheAcessorios.has(id)) {
    cacheAcessorios.set(id, gltfLoader.loadAsync(`/modelos/acessorios/${DOURADOS[id] || OUTRA_COR[id] || id}.glb`).then(async (g) => {
      const m = g.scene;
      if (OUTRA_COR[id]) await pintarItem(m, `/modelos/acessorios/${id}.webp`);
      if (DOURADOS[id]) m.traverse((o) => { if (o.isMesh) o.material = new THREE.MeshStandardMaterial({ color: 0xffc83d, metalness: 0.85, roughness: 0.28, map: o.material.map || null }); });
      m.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(m, true), tam = box.getSize(new THREE.Vector3());
      m.position.sub(box.getCenter(new THREE.Vector3()));
      const unidade = new THREE.Group(); unidade.add(m);
      unidade.scale.setScalar(1 / Math.max(tam.x, tam.y, tam.z, 1e-6));
      m.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } });
      return unidade;
    }).catch(() => null));
  }
  return cacheAcessorios.get(id);
}

// cada personagem tem a cabeça num ponto diferente do osso: desloca o que vai na cabeça
function ajustarNaCabeca(cfg, id, aj) {
  if (!aj || cfg.osso !== 'Head') return cfg;
  const chave = aj[id] ? id : DOURADOS[id];
  if (aj[chave]) return { ...cfg, ...aj[chave] };
  return { ...cfg, pos: [cfg.pos[0] + aj.dx, cfg.pos[1] + aj.dy, cfg.pos[2] + aj.dz], rot: [cfg.rot[0] + aj.rx, cfg.rot[1], cfg.rot[2]], tam: cfg.tam * aj.esc };
}
let versaoVestir = 0;
async function vestirAtleta() {
  const a = corredor.atleta;
  if (!a || !Object.keys(a.partes).length) return;
  const versao = ++versaoVestir;
  const ids = Object.values(perfil.usando || {}).filter((id) => ACESSORIOS_3D[id]);
  const padrao = PERSONAGENS[a.id]?.padrao; // personagens novos: itens feitos sobre o corpo de cada um (src/itensPadrao.js)
  const modelos = await Promise.all(ids.map((id) => (padrao && !ehTenis(id) ? carregarItemPadrao(gltfLoader, id, padrao) : id === 'bandana' ? true : carregarAcessorio(id))));
  if (versao !== versaoVestir) return;
  const v = new THREE.Vector3(), q = new THREE.Quaternion();
  // personagem de arquivo único: as partes dividem o mesmo boneco, veste uma vez só
  const partes = [...new Map(Object.values(a.partes).map((p) => [p.model, p])).values()];
  for (const parte of partes) {
    for (const o of parte.acessorios || []) o.parent?.remove(o);
    parte.acessorios = [];
    // cada acessório fica no sistema de eixos do osso (y ao longo do osso), compensando a escala do osso
    parte.model.updateMatrixWorld(true);
    const escModelo = parte.model.getWorldScale(new THREE.Vector3()).x;
    if (padrao) {
      ids.forEach((id, k) => {
        if (!modelos[k]) return;
        for (const cfg of itensDoCorpo(padrao)[id]) {
          const osso = parte.model.getObjectByName(cfg.osso);
          const preso = osso && prenderItem(parte.model, cfg, modelos[k], parte.h * escModelo / osso.getWorldScale(v).x);
          if (preso) parte.acessorios.push(preso);
        }
      });
      calcar(parte.model, ids.some((id, k) => ehTenis(id) && modelos[k]));
      continue;
    }
    const ajuste = PERSONAGENS[a.id]?.cabeca;
    ids.forEach((id, k) => {
      if (!modelos[k]) return;
      for (const cfg0 of ACESSORIOS_3D[id]) {
        const cfg = ajustarNaCabeca(cfg0, id, ajuste);
        const osso = parte.model.getObjectByName(cfg.osso);
        if (!osso) continue;
        const u = parte.h * escModelo / osso.getWorldScale(v).x; // 1 altura do corredor em unidades do osso
        q.setFromEuler(new THREE.Euler(...cfg.rot.map((g) => (g * Math.PI) / 180)));
        const local = new THREE.Matrix4().compose(new THREE.Vector3(...cfg.pos).multiplyScalar(u), q, new THREE.Vector3(1, 1, 1).multiplyScalar(cfg.tam * u));
        const obj = id === 'bandana' ? criarBandana({ largura: cfg.largura }) : modelos[k].clone();
        const casca = new THREE.Group();
        casca.matrixAutoUpdate = false;
        casca.matrix.copy(local);
        casca.add(obj);
        osso.add(casca);
        parte.acessorios.push(casca);
      }
    });
  }
}

// tela inicial: painéis (provas, treino do dia, conta, ajuda) abrem por cima da home, sem rolar a página
function abrirPainel(nome) {
  telaMudouEm = performance.now();
  const t = $('#telaInicio');
  if (nome) t.dataset.painel = nome; else delete t.dataset.painel;
  t.scrollTop = 0;
  if (nome) vitrine?.desligar(); else mostrarHeroi();
}
// tela inicial: o personagem escolhido aparece em 3D, correndo no lugar (arrastar gira)
function mostrarHeroi() {
  if ($('#telaInicio').hidden) return;
  if (!abrirVitrine()) return;
  if (vitrine.canvas.parentElement !== $('#homePalco')) $('#homePalco').append(vitrine.canvas);
  vitrine.mostrar(PERSONAGENS[perfil.personagem] ? perfil.personagem : 'portal', { anim: 'correr', angulo: 0.75 });
  vitrine.ligar();
}
$('#btnJogar').addEventListener('click', () => { recarregarProva(); atualizarSelosRecorde(); abrirPainel('provas'); });
$('#btnTileTreino').addEventListener('click', () => abrirPainel('treino'));
$('#btnTileConta').addEventListener('click', () => abrirPainel('conta'));
$('#btnContaChip').addEventListener('click', () => abrirPainel('conta'));
$('#btnTileAjuda').addEventListener('click', () => abrirPainel('ajuda'));
$('#btnPainelVoltar').addEventListener('click', () => abrirPainel(null));
$('#btnPersonagem').addEventListener('click', () => abrirLoja('personagem'));

function mostrarInicio() {
  if (perfilAntesDoAtalho) { perfil = perfilAntesDoAtalho; perfilAntesDoAtalho = null; }
  abrirPainel(null);
  largarMeuRecorde();
  estado.clima = null; aplicarClima(null); // tela inicial com o céu de sempre
  pelotao = []; estado.posicao = null;
  sincronizarStrava();
  entregarPremios(); // quem já tinha subido de nível antes da loja existir também ganha
  mostrarPerfil();
  mostrarTreinoDoDia();
  mostrarMissoes();
  estado.modo = 'inicio';
  try { prepararPercurso({ tipo: 'treino' }); } catch (e) { console.error('abertura: cenário do início', e); } // a tela inicial aparece mesmo assim
  const p = emEst(0);
  Object.assign(estado, { x: p.x, z: p.z, ang: p.ang, camAng: p.ang, s: 0, sMax: 0, d: 0, y: 0 });
  const rec = lerRecorde('mapmove-recorde');
  // recorde do treino de reta num selo sobre o atalho (some enquanto não houver recorde)
  $('#recordeTreino').hidden = !rec;
  if (rec) $('#recordeTreino').innerHTML = `<svg><use href="#i-estrela"/></svg>${rec.toLocaleString('pt-BR')}`;
  hud.contagem.hidden = true;
  mostrar('telaInicio');
  mostrarHeroi();
}

$('#btnTreino').addEventListener('click', () => abrirClima({ tipo: 'treino' }));
$('#btnDeNovo').addEventListener('click', () => abrirClima());
$('#btnTrocar').addEventListener('click', () => { mostrarInicio(); abrirPainel('provas'); });
$('#btnSair').addEventListener('click', mostrarInicio);
$('#btnPausa').addEventListener('click', pausar);
iconeSom();
$('#btnMusica').addEventListener('pointerdown', (e) => { e.stopPropagation(); e.preventDefault(); alternarMusica(); });
$('#btnTrocar').addEventListener('click', () => { tocarMusica(false); som.pararLoops(); });
$('#btnSair').addEventListener('click', () => { tocarMusica(false); som.pararLoops(); som.pausar(false); });
$('#btnContinuar').addEventListener('click', continuar);
$('#btnRecomecar').addEventListener('click', () => abrirClima());
$('#btnTreinoDia').addEventListener('click', () => fazerTreino(false));
$('#btnComprarTreino').addEventListener('click', () => fazerTreino(true));
$('#btnTreinoOk').addEventListener('click', () => { cancelAnimationFrame(rafTreino); mostrarInicio(); });
$('#btnLoja').addEventListener('click', () => abrirLoja());
$('#btnLojaVoltar').addEventListener('click', mostrarInicio);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { pausar(); if (musica.el) tocarMusica(false); som.pausar(true); return; } // a música seguia tocando no resultado com o celular noutro aplicativo
  if (estado.modo === 'pausa') return;
  som.pausar(false); if (['carregando', 'contagem', 'jogando', 'fim'].includes(estado.modo)) tocarMusica(true);
});

let inicioLimpo = () => false; // tela inicial sem painel nem janela aberta
// botão voltar do Android: aperta o "voltar" da tela que estiver aberta, a janela de cima primeiro (tela nova entra nesta lista).
// Na corrida pausa, na pausa continua; no carregamento e na contagem não faz nada
{
  const JANELAS = ['#cartaoTela', '#bauTela', '#popupTreino', '#convite'], inicio = $('#telaInicio');
  const BOTOES = ['#btnCartaoFechar', '#btnBauOk', '#btnPopupAgoraNao', '#btnConviteRecusar', '#btnContinuar', '#btnTrocar', '#btnTreinoOk', '#btnLojaVoltar',
    '#btnClimaVoltar', '#btnRankingVoltar', '#btnProvasVoltar', '#btnPainelVoltar', '#btnPausa'];
  const naRaiz = inicioLimpo = () => !inicio.hidden && !inicio.dataset.painel && JANELAS.every((j) => $(j).hidden);
  const acertar = ligarVoltar({ naRaiz, voltar: () => {
    if (largando) return;
    const b = BOTOES.map((b) => $(b)).find((b) => b.getClientRects().length); b?.click();
    if (b?.id === 'btnTrocar') abrirPainel(null); // do resultado o voltar vai para o início; o botão é que abre a lista de provas
  } });
  const olho = new MutationObserver(acertar);
  olho.observe(inicio, { attributeFilter: ['hidden', 'data-painel'] });
  for (const j of JANELAS) olho.observe($(j), { attributeFilter: ['hidden'] });
}

aplicarQualidade(nivel);
// um erro ao montar a tela inicial não pode impedir as provas de carregar nem o jogo de andar
try { mostrarInicio(); } catch (e) { console.error('abertura', e); }
carregarAtleta(corredor, perfil.personagem).catch((e) => console.error('atleta 3D', e));
for (const nome of Object.keys(PROPS)) if (!PROPS[nome].soQuando) carregarProp(nome).catch(() => { /* sem o arquivo, fica o desenho de blocos */ });
carregarProva();
loop();

$('#btnPrestigio')?.addEventListener('click', () => { $('#prestigioConfirmar').hidden = false; $('#btnPrestigio').hidden = true; });
$('#btnPrestigioOk')?.addEventListener('click', () => {
  const mae = MA.estadoMaestria(perfil);
  if (!PR.podePrestigiar(mae)) return;
  const r = PR.ativarPrestigio(perfil);
  perfil = r.perfil; salvarPerfil();
  mostrarPerfil(); mostrarEixos();
  aviso(`✦ Prestígio ${r.nivel} ativado! Você recomeça do Iniciante com tudo preservado.`, 'km', 4000);
});
$('#btnPrestigioCancelar')?.addEventListener('click', () => { $('#prestigioConfirmar').hidden = true; $('#btnPrestigio').hidden = false; });

// ganchos para testes automatizados
// versão nova do jogo. Compara o arquivo principal da página do servidor com o que está rodando (a troca do service worker sozinha
// não serve: ela também acontece com a página já nova, e o jogo recarregava à toa logo depois de abrir). Antes de marcar como pronta,
// guarda a página e os arquivos novos: a recarga funciona até com a internet caindo. Troca só em dois lugares, sempre com o resultado já
// salvo: na tela inicial sem nada aberto e no toque em LARGAR (volta sozinha para a previsão da mesma prova)
const versaoRodando = document.querySelector('script[src*="/assets/main-"]')?.getAttribute('src');
let versaoNova = null, buscaVersao = 0;
async function procurarVersao() {
  if (!versaoRodando || !('serviceWorker' in navigator) || versaoNova || navigator.onLine === false || Date.now() - buscaVersao < 30000) return;
  buscaVersao = Date.now();
  try {
    const r = await fetch('/', { cache: 'no-store' }); if (!r.ok) return;
    const pagina = r.clone(), html = await r.text(), nova = html.match(/\/assets\/main-[\w-]+\.js/)?.[0];
    if (!nova) return;
    if (nova === versaoRodando) { await (await caches.open('paginas')).put('/', pagina); return; } // guarda a página já na primeira visita: sem internet, quem abriu o jogo uma vez só não conseguia abrir de novo
    const codigo = await caches.open('codigo');
    await Promise.all([...new Set(html.match(/\/assets\/[\w.-]+/g))].map(async (u) => { if (!(await caches.match(u))) await codigo.add(u); }));
    await (await caches.open('paginas')).put('/', pagina);
    versaoNova = nova;
    navigator.serviceWorker.getRegistration().then((g) => g?.update()).catch(() => {});
  } catch { buscaVersao = Date.now() - 4.5 * 60000; /* sem internet: tenta de novo em 30 s */ }
}
let trocando = false;
function trocarVersao(escolha) { // true = está recarregando
  if (!versaoNova || desafio || location.search) return false; // desafio de um amigo ou volta do login: espera a próxima
  try { // um pedido de recarga só por versão: repetir cancelava a recarga anterior e o jogo ficava recarregando em laço na internet lenta
    if (!trocando && sessionStorage.getItem('mapmove-trocou') === versaoNova) return false;
    sessionStorage.setItem('mapmove-trocou', versaoNova);
    if (escolha) { sessionStorage.setItem('mapmove-retomar', JSON.stringify({ slug: PROVA_SLUG, rotulo: escolha.distancia?.rotulo || null })); aviso('Atualizando o jogo…', 'km', 15000); }
  } catch { return false; }
  if (!trocando) { trocando = true; setTimeout(() => { trocando = false; }, 15000); location.reload(); }
  return true;
}
setTimeout(procurarVersao, 3000);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { buscaVersao = 0; if (estado.modo !== 'jogando') procurarVersao(); } });
setInterval(() => {
  if (['inicio', 'fim', 'pausa'].includes(estado.modo) && Date.now() - buscaVersao > 5 * 60000) procurarVersao();
  if (versaoNova && estado.modo === 'inicio' && !largando && inicioLimpo()) trocarVersao();
}, 1500);

window.__jogo = { L, aviaozinho, segredos, pira, mundo: () => mundo, urbano: () => urbano, ribeirao: () => ribeirao, curvas: () => curvasDaPista(), vestirAtleta, abrirLoja, ACESSORIOS_3D, corredor, camera, perfil: () => perfil, P, TR, fazerTreino, definirPerfil: (p) => { perfil = p; salvarPerfil(); mostrarInicio(); }, criar: { cone, barreira, cachorro }, osm: () => osm, zonas: () => zonas, chunks: () => chunksArvores.length, qualidade: () => NIVEIS[nivel].nome, aplicarQualidade, atleta: () => corredor.atleta, estado, entidades: () => entidades, postos: () => postos, travessas: () => travessas, placas: () => placas, semaforos: () => semaforos, atualizarPlacas, passo, acao, iniciar, dados: () => dadosProva, pista: () => pista, info: renderer.info, controles };

// voltou para o jogo (ex.: depois de abrir o Strava): busca corridas novas
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible' || estado.modo !== 'inicio') return;
  sincronizarStrava(); mostrarTreinoDoDia(); mostrarMissoes(); mostrarDesafioDia(); // o dia pode ter virado com o jogo aberto
});
prepararInstalarApp(); // botão "Instalar o app" da tela inicial
