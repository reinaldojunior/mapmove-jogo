# Seis personagens exóticos (26/12/2026)

Pedido do dono: "modelos alternativos e exóticos, 6 modelos, não tão extravagantes", com aprovação das imagens antes do 3D. Aprovou os seis ("Sim, faça todos").
Prontos em 3D e ligados no jogo **só na branch de teste**; publicar depende de outro ok dele.

| Personagem | id no jogo | corpo dos itens | arquivo | peso |
|---|---|---|---|---|
| Androide | `androide` | `androide` | `androide.glb` | 356 KB |
| Extraterrestre | `extraterrestre` | `et` | `extraterrestre.glb` | 332 KB |
| Capivara | `capivara` | `capivara` | `capivara-corredora.glb` | 376 KB |
| Onça-pintada | `onca` | `onca` | `onca-corredora.glb` | 407 KB |
| Corredora Neon | `neon` | `neon` | `corredora-neon.glb` | 361 KB |
| Viking | `viking` | `viking` | `viking.glb` | 346 KB |

Frentes aprovadas: `<nome>.jpg`; as três vistas mandadas ao Meshy: `<nome>-vistas.jpg`. Ninguém é personagem de filme ou jogo; sem marcas.
Todos têm 1,75 m, cerca de 14.800 triângulos, as seis animações dos outros personagens, e entram na loja livres, como os quatro que já existem.

Gasto: 9 créditos do Higgsfield (3 das frentes, 6 das laterais e costas) e 210 do Meshy (30 do modelo e 5 do esqueleto por personagem), como aprovado.

## Passo a passo (`ferramentas/`; o que não está aqui está em `ferramentas/` do Corredor, da Corredora Rosa e do Atleta de Elite)

`corpos.json` guarda as medidas de cada um e `tecidos.json` as cores da roupa.

1. Meshy `multi-image-to-3d` com as três vistas, 14.000 triângulos.
2. `proporcao.py nome`: cabeça, ombro e canela na medida (a trança da barba do Viking não pode puxar a gola: caixa só acima de 133,6 cm).
3. `rig.sh nome`: Meshy `rigging`, 1,75 m. O tornozelo veio de 3 a 8 cm à frente do centro da perna em vários, e a coluna do Extraterrestre 9 cm à frente:
   medir com `juntas.mjs` e `tronco.mjs` e corrigir em `corpos.json` (`pernas`, `tronco`).
4. `anima.sh nome`: esqueleto, passada, parado e pé no chão.
5. `pinta.py nome`: tira riscos e restos de cor da roupa; painel lateral com borda reta; linhas acesas da Corredora Neon refeitas contínuas.
6. `fecha.sh nome`: axila, textura, coxa (só no Viking, pele humana de bermuda), tênis e meia separados, ombro e arquivo final (textura 1024).
   - `axila.mjs` é novo: com os braços no alto, um ponto da axila seguia o braço e o vizinho o tronco, e o triângulo entre os dois virava um rasgo escuro
     (aparecia no Extraterrestre). Agora a passagem é suavizada em volta do ombro. O Extraterrestre pediu mais
     (`axila` 0,24 e `voltas` 18 em `corpos.json`). **Conferir sempre com `alto.sh`** (comemoração e polichinelo de perto): parado e
     correndo o defeito não aparece.

## Itens da loja (`encaixe.json`, `src/itensExoticos.js`)

- `itens.sh nome` refaz relógio e pochete sobre o corpo de cada um. Na Capivara e na Onça também boné, viseira e bandana (`cabeca-bicho.py`): esticar os do
  Corredor não servia, as orelhas atravessavam. Os novos seguem a cabeça e deixam as orelhas para fora.
- Nos outros quatro, boné, viseira e bandana são os do Corredor com outro encaixe. Óculos e tênis, nos seis, são os mesmos arquivos com outro encaixe.
- `veste.sh` calcula o encaixe (`acc.json`) e fotografa; `gera-encaixe.py` escreve os dois arquivos do jogo.
- `test/itensPadrao.test.js` confere que todo item da loja aparece nos seis e que o encaixe é o da prancha.

## Trabalhos

- Higgsfield (frente / lateral / costas): Androide 0aa949ad-aff1-4bf5-b1ea-e1b1d8d49281 / 2592d08e-db4e-4ec0-abf1-2a66ec684da8 / 2115e5ee-9287-4463-bdf1-f14e420ef333;
  Extraterrestre 7625639b-5f9d-478c-8239-24361e20d133 / 96e2c7aa-a9d9-476a-8960-9e9fe352cb61 / 14cc74c3-9006-48c1-9616-4bedfde010ae;
  Capivara bb534cdf-617d-41fd-95dd-c864c513c245 / b731a797-bab8-4f2a-9505-09a506581f3e / ed06e42b-6b0a-4f0c-a891-f8d5df3e5a87;
  Onça 18ad60ee-ea23-440e-981d-6e7723a7ea70 / 52013964-fa35-4977-be14-8ac73744822a / fdbdf4ab-d742-4bd2-81db-6e394ac3938b;
  Neon fe0ba904-5dc3-4b86-ac7f-936e05cca753 / 86c29da1-7380-4cb2-aeb8-7a397e494976 / 23bb04a3-d0d1-4fde-82eb-273ceafa15af;
  Viking 6a93d147-e254-4a5d-97a3-160c57bcc858 / 77f5b1ff-8d58-426a-80f4-c33911274f28 / 87620953-83fb-4a85-818e-807cb9f8978f.
- Meshy (modelo / esqueleto): Androide 01a2b1b0-075c-7151-8dce-b9dfb7ebf9f7 / 01a2b1b4-b531-73ce-ae5f-ea4e888de6c1;
  Extraterrestre 01a2b1b0-158c-7396-afda-b74754dfd7d1 / 01a2b1b4-b593-71ee-a3ed-c82a4adb93e1;
  Capivara 01a2b1b0-df1f-7397-962e-9932b3eb33e2 / 01a2b1b4-b649-714e-9771-c8d0777368fb;
  Onça 01a2b1b0-df88-727d-92ee-92b1f73dc669 / 01a2b1b4-b589-724b-8a71-f656ceb152aa;
  Neon 01a2b1b1-cb4c-727c-b203-78997a77113b / 01a2b1b4-b5ae-75f9-8e8c-9f0ee277b568;
  Viking 01a2b1b2-0935-73a1-8acb-27dfefe9f68f / 01a2b1b4-e36e-7163-9312-178031c2b18f.
