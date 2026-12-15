# Design system — ESSENCE Nº 01

Conceito: **"The Essence of Time"**, luxo silencioso. O preto domina, a luz vem de estúdio e o champagne aparece só como acento.

## Paleta (`src/styles/tokens.css`)

| Token | Valor | Uso |
|---|---|---|
| `--black` | `#080908` | fundo principal, palco 3D |
| `--graphite` | `#171817` | superfícies (fragrância, notas, contato, rodapé) |
| `--champagne` | `#C4AA7A` | acentos: números de capítulo, itálicos, foco, estados ativos |
| `--ivory` | `#EAE5DC` | texto principal, botão sólido |
| `--metal` | `#A8A8A2` | texto secundário |
| `--text-dim` | `#8A8A85` | legendas (contraste ≥ 4.5:1 sobre o preto) |

Regra 90/8/2: cerca de 90% preto e grafite, 8% marfim e cinza metálico, 2% champagne.

## Tipografia
- **Cormorant Garamond** (300/400/500 e itálico 400): títulos, nomes, notas, preço. Tracking −0.015 a −0.025em, entrelinha de 0.92 a 1.1.
- **Manrope** (variável): interface, corpo de texto, rótulos.
- Rótulo editorial: `.eyebrow` em caixa alta, com tracking de 0.28em, número champagne e fio fino (`01 —— THE REVEAL`).
- Escala: `--fs-h1` clamp(3.2rem → 8rem), `--fs-h2` clamp(2.4rem → 4.4rem), corpo 1rem / 1.6.

## Componentes
- **Botões**: `.btn--solid` (marfim; fica champagne no hover) e `.btn--line` (fio fino). A seta cresce 4px no hover. Altura mínima de 48px.
- **Chips** (`.chip`): seleção de ângulo; ativo com borda champagne.
- **Campos**: linha inferior, foco champagne, erro `#E0A08A` com mensagem ligada por `aria-describedby`.
- **Trilho de capítulos**: números verticais com barra de progresso champagne. O rótulo aparece no hover ou no foco.
- **Pirâmide olfativa**: três faixas trapezoidais (clip-path) que funcionam como abas acessíveis.
- **Cartões de nicho**: render do frasco, luz ambiente na cor da variante (`--ambient`) e nome em serifa.

## Movimento
- UI: 150, 200 e 300 ms; entrada com `cubic-bezier(.16,1,.3,1)`.
- Revelações de conteúdo: 700 ms, uma única vez (IntersectionObserver).
- Filme 3D: totalmente guiado pelo scroll (scrub). O único movimento independente é a entrada de luz, de 2.8 s, ao carregar.
- Com `prefers-reduced-motion`, tudo vira estático (versão em imagens, sem Lenis).

## Iluminação 3D (linguagem visual)
- Fundo quase preto com brilho quente no alto à esquerda, feixe diagonal de luz e poço de luz champagne no chão.
- Recorte (rim light) com faixas verticais finas, para desenhar as arestas do vidro.
- Faixa superior para o brilho do metal, rebatedor champagne fraco por baixo.
- A névoa do perfume é retroiluminada: brilha mais contra a luz (espalhamento frontal).
