// Web Worker — busca e pré-processa o JSON do OpenStreetMap fora da main thread.
// Importa apenas módulos pure-JS (sem DOM / WebGL / Three.js).
import { prepararOSM } from './osm.js';
import { conversorLocal } from './pista.js';

const cacheJson = new Map(); // slug → Promise<object|null>

function buscarJson(slug) {
  if (!cacheJson.has(slug)) {
    cacheJson.set(slug,
      fetch(`/osm/${slug}.json`)
        .then(r => r.ok ? r.json() : null)
        .catch(() => null)
        .then(d => { if (!d) cacheJson.delete(slug); return d; }) // não baixou: tenta de novo na próxima vez
    );
  }
  return cacheJson.get(slug);
}

self.onmessage = async ({ data }) => {
  const { tipo, slug } = data;
  if (tipo === 'prefetch') {
    // inicia o fetch em background; resultado fica em cacheJson para o 'processar' usar
    buscarJson(slug);
  } else if (tipo === 'processar') {
    const { lat0, lng0 } = data;
    const dados = await buscarJson(slug);
    if (!dados) {
      self.postMessage({ tipo: 'osm_pronto', slug, osm: null });
      return;
    }
    // toda a conversão de coordenadas GPS → metros locais roda aqui, fora da main thread
    const osm = prepararOSM(dados, conversorLocal(lat0, lng0));
    self.postMessage({ tipo: 'osm_pronto', slug, osm });
  }
};
