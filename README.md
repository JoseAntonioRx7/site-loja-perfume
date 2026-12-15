# ESSENCE Nº 01 — website modelo de perfumaria (3D guiado pelo scroll)

Website modelo para perfumarias de luxo. O frasco é um **objeto 3D em tempo real** (Three.js / React Three Fiber). O scroll do mouse conduz um filme de seis capítulos. O frasco se revela, mostra os detalhes, a tampa se ergue, o atuador é pressionado e **o perfume é borrifado em uma névoa de partículas que nasce no bocal**. No fim, o frasco volta a se fechar.

A marca **ESSENCE** é fictícia e demonstrativa. Produtos, preços e procedências são ilustrativos. O formulário valida os dados, mas não envia nada até que um endpoint seja configurado.

## Rodar

```bash
npm install
npm run dev          # http://localhost:5175
npm run build        # tsc + vite build → dist/
npm run preview      # http://localhost:4175 (build de produção)
```

Parâmetros de URL úteis para testes:

| Parâmetro | Efeito |
|---|---|
| `?motion=full` | ignora "reduzir movimento" do sistema e mostra o filme 3D |
| `?quality=high` / `?quality=low` | força a qualidade da cena (vidro com refração × vidro leve, nº de partículas) |
| `?render=…` | estúdio de captura usado pelo script de pôsteres (ver abaixo) |

## Estrutura da página

1. **Filme de abertura** (seção alta com palco fixo). Capítulos: 01 The Reveal, 02 The Details, 03 The Preparation, 04 The Spray, 05 The Essence e 06 The Signature. Há um trilho lateral para pular entre capítulos.
2. **The Fragrance**: nome, descrição, características, volume e preço ilustrativo.
3. **Olfactory Notes**: pirâmide olfativa em abas (saída, coração e fundo).
4. **Ingredients**: cinco matérias-primas com foto.
5. **The Bottle**: visualizador 3D (arrastar para girar) com quatro ângulos prontos.
6. **Discover More**: três variações da coleção (Nº 01, Nº 02 Noir e Nº 03 Ivoire).
7. **Contact**: formulário honesto, com validação e aviso claro quando não há envio configurado.
8. Rodapé com o aviso de website modelo e "Desenvolvido por TIentrega."

## Personalizar

| O quê | Onde |
|---|---|
| Marca, contato, redes, endpoint do formulário, aviso | `src/config/site.ts` |
| Textos do filme, fragrância, notas, ingredientes, coleção | `src/data/fragrance.ts` |
| Cores do líquido, metal, vidro e rótulo de cada variante | `src/three/models/variants.ts` |
| Proporções do frasco (corpo, colar, atuador, tampa) | `src/three/models/geometry.ts` |
| Câmera, posição e luz de cada capítulo | `KEYFRAMES` em `src/animations/timelines/filmTimeline.ts` |
| Comportamento do borrifamento | `src/three/particles/sprayShaders.ts` e `SprayParticles.tsx` |
| Paleta, tipografia e espaçamentos | `src/styles/tokens.css` |

Depois de mudar o frasco ou as cores, gere de novo as imagens estáticas:

```bash
npm run dev            # em um terminal
npm run posters        # em outro; usa o Microsoft Edge/Chrome instalado
```

O script `scripts/capture-posters.mjs` grava em `public/renders/`:
- os quadros do filme (`film-0X.webp`), usados na versão sem WebGL ou com movimento reduzido;
- os ângulos do frasco, o retrato da fragrância e os cartões da coleção.

Todas essas imagens são geradas a partir do próprio modelo 3D.

## Trocar pelo frasco real (GLB)

O frasco atual é **procedural**: geometria real gerada em código, sem download de modelo comercial. Para usar o frasco de uma marca de verdade:

1. Peça ao cliente o arquivo 3D oficial (`.glb`), com licença de uso.
2. Coloque o arquivo em `public/models/` e carregue-o com `useGLTF` do drei dentro de `PerfumeBottle.tsx`.
3. Mantenha os nomes das partes (`PART_NAMES`: `body`, `liquid`, `cap`, `actuator`, `nozzle`…). Com isso, a timeline continua animando a tampa e o atuador.
4. Ajuste a âncora `nozzle-anchor` para a posição do bocal real. As partículas do borrifamento nascem nela.

## Limites de realismo (honestos)

- Vidro: a refração é real (MeshTransmissionMaterial), mas não há cáusticas nem dispersão física da luz no chão.
- Líquido: é um volume semitransparente; não há simulação de fluido nem menisco.
- Borrifamento: são cerca de 13 mil partículas em GPU, cada uma em função pura do progresso do scroll. Isso garante sincronia e reversibilidade, mas não é uma simulação de fluido. A névoa é aproximada com sprites suaves e espalhamento de luz (Henyey-Greenstein).
- A luz volumétrica e o "poço" de luz no chão são efeitos de shader, não volumetria real.
- Rótulo e tampa lapidada são simplificados. Para fotorrealismo de catálogo, use o GLB oficial com texturas PBR, ou quadros renderizados offline (ver `../ESTUDO-REFERENCIAS.md`).

## Desempenho e acessibilidade

- O código 3D (three.js, cerca de 275 kB gzip) só é baixado quando a cena é montada. A versão estática nunca o carrega.
- A qualidade se adapta sozinha: celulares e máquinas modestas recebem vidro leve, menos partículas e DPR menor.
- O canvas para de renderizar fora da tela, e geometrias, materiais e texturas são descartados ao desmontar.
- Sem WebGL, com "reduzir movimento" ativo ou se a cena falhar, aparece a versão estática com os mesmos capítulos.
- Há link para pular a apresentação, foco visível, navegação por teclado nas abas e mensagens de erro ligadas aos campos.

## Créditos

- Fontes: Cormorant Garamond e Manrope (SIL Open Font License, via Fontsource).
- Fotos dos ingredientes: imagens da pasta de referências fornecida pelo cliente, convertidas para WebP.
- Frasco, pôsteres e partículas: gerados no próprio projeto.

Desenvolvido por TIentrega.
