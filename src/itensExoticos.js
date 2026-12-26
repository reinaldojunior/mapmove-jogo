// Encaixe dos itens da loja nos seis personagens exóticos (12/2026, docs/personagens/exoticos-2026-12/, gerado por ferramentas/gera-encaixe.py).
// Boné, viseira e bandana da Capivara e da Onça foram feitos sobre a cabeça delas (orelhas para fora); nos outros, são os do Corredor em outra posição.
// Relógio e pochete têm arquivo próprio em cada corpo.
export const EXOTICOS = {
  androide: {
    bone: [{osso: 'Head', pos: [0.0012, 0.0058, -0.0067], rot: [0.43, -0.15, -0.16], tam: 1, esc: [1.059, 1, 1]}],
    viseira: [{osso: 'Head', pos: [0.0012, 0.0058, -0.0067], rot: [0.43, -0.15, -0.16], tam: 1, esc: [1.059, 1, 1]}],
    bandana: [{osso: 'Head', pos: [0.0012, 0.0058, -0.0067], rot: [0.43, -0.15, -0.16], tam: 1, esc: [1.059, 1, 1]}],
    oculos: [{osso: 'Head', pos: [0.0012, 0.0058, -0.0067], rot: [0.43, -0.15, -0.16], tam: 1, esc: [1.049, 1, 1]}],
    pes: [{osso: 'LeftFoot', pos: [-0.0014, 0.0555, 0.0092], rot: [-119.1, 23.4, -38.7], tam: 0.179, esc: [1.136, 0.94, 1]}, {osso: 'RightFoot', pos: [0.0013, 0.0554, 0.0094], rot: [-119.1, -23.4, 38.7], tam: 0.1789, esc: [1.146, 0.94, 1]}]
  },
  et: {
    bone: [{osso: 'Head', pos: [0.0017, -0.0039, -0.0065], rot: [-14.15, 0.66, 1.75], tam: 1, esc: [1.248, 1.082, 1.159]}],
    viseira: [{osso: 'Head', pos: [0.0017, -0.0039, -0.0065], rot: [-14.15, 0.66, 1.75], tam: 1, esc: [1.248, 1.082, 1.159]}],
    bandana: [{osso: 'Head', pos: [0.0017, -0.0039, -0.0065], rot: [-14.15, 0.66, 1.75], tam: 1, esc: [1.248, 1.082, 1.159]}],
    oculos: [{osso: 'Head', pos: [0.005, -0.0253, 0.0067], rot: [-14.05, 0.55, 1.75], tam: 1, esc: [1.348, 1.297, 1.105]}],
    pes: [{osso: 'LeftFoot', pos: [-0.0008, 0.0556, 0.0082], rot: [-120.7, 21.8, -32.6], tam: 0.1795, esc: [1.024, 0.94, 1]}, {osso: 'RightFoot', pos: [0.0013, 0.0557, 0.0079], rot: [-120.4, -22.2, 32.7], tam: 0.1789, esc: [1.036, 0.94, 1]}]
  },
  capivara: {
    oculos: [{osso: 'Head', pos: [-0.0011, 0.0253, 0.0363], rot: [0.94, -0.59, -0.6], tam: 1, esc: [1.895, 1.404, 1.453]}],
    pes: [{osso: 'LeftFoot', pos: [-0.0006, 0.0585, 0.0093], rot: [-114.1, 24.3, -41.1], tam: 0.1954, esc: [1.033, 0.94, 1]}, {osso: 'RightFoot', pos: [0.0009, 0.058, 0.0092], rot: [-114.5, -23.9, 41], tam: 0.196, esc: [1.029, 0.94, 1]}]
  },
  onca: {
    oculos: [{osso: 'Head', pos: [0.0021, -0.004, 0.0436], rot: [-0.23, 0.15, 0.24], tam: 1, esc: [1.845, 1.401, 1.306]}],
    pes: [{osso: 'LeftFoot', pos: [0.0024, 0.0584, 0.0097], rot: [-115.7, 19.2, -32.2], tam: 0.2045, esc: [1.107, 0.94, 1]}, {osso: 'RightFoot', pos: [-0.002, 0.0582, 0.0096], rot: [-115.7, -19.2, 32.2], tam: 0.2044, esc: [1.108, 0.94, 1]}]
  },
  neon: {
    bone: [{osso: 'Head', pos: [-0.0003, 0.0043, 0.0007], rot: [-0.15, 0.2, 0.18], tam: 1, esc: [1.08, 1.032, 1.128]}],
    viseira: [{osso: 'Head', pos: [-0.0003, 0.0043, 0.0007], rot: [-0.15, 0.2, 0.18], tam: 1, esc: [1.08, 1.032, 1.128]}],
    bandana: [{osso: 'Head', pos: [-0.0003, 0.0043, 0.0007], rot: [-0.15, 0.2, 0.18], tam: 1, esc: [1.08, 1.032, 1.128]}],
    oculos: [{osso: 'Head', pos: [-0.0002, 0.0047, 0.0023], rot: [-0.18, 0.2, 0.19], tam: 1, esc: [1, 1, 1]}],
    pes: [{osso: 'LeftFoot', pos: [-0.0034, 0.0551, 0.0073], rot: [-120.7, 23, -31.9], tam: 0.1754, esc: [1.052, 0.94, 1]}, {osso: 'RightFoot', pos: [0.0033, 0.0554, 0.0075], rot: [-120.9, -22.6, 31.8], tam: 0.1742, esc: [1.049, 0.94, 1]}]
  },
  viking: {
    bone: [{osso: 'Head', pos: [0.0008, 0.003, 0.0119], rot: [-0.33, 0.31, 0.29], tam: 1, esc: [1.069, 1.011, 1.04]}],
    viseira: [{osso: 'Head', pos: [0.0008, 0.003, 0.0119], rot: [-0.33, 0.31, 0.29], tam: 1, esc: [1.069, 1.011, 1.04]}],
    bandana: [{osso: 'Head', pos: [0.0008, 0.003, 0.0119], rot: [-0.33, 0.31, 0.29], tam: 1, esc: [1.069, 1.011, 1.04]}],
    oculos: [{osso: 'Head', pos: [0.0008, 0.0039, 0.0121], rot: [-0.34, 0.31, 0.3], tam: 1, esc: [1.04, 1, 1]}],
    pes: [{osso: 'LeftFoot', pos: [0.0006, 0.0584, 0.0077], rot: [-119.9, 20.1, -31.7], tam: 0.1809, esc: [1.085, 0.94, 1]}, {osso: 'RightFoot', pos: [-0.0003, 0.0585, 0.0074], rot: [-120.2, -19.7, 31.6], tam: 0.1811, esc: [1.088, 0.94, 1]}]
  }
};
