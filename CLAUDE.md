# CLAUDE.md — ESSENCE Nº 01

Guia para agentes que forem continuar este projeto.

## Stack
Vite 8, React 19, TypeScript 7 (strict), three 0.187, @react-three/fiber 9, @react-three/drei 10, GSAP 3 (ScrollTrigger), Lenis. Tudo é CSS próprio, sem framework de UI. A interface é em pt-BR.

## Arquitetura do filme 3D
- `components/film/PerfumeFilm.tsx`: seção alta (`.film`, 880vh) com palco `position: sticky`. O ScrollTrigger (`scrub: true`) controla uma timeline GSAP pausada.
- `animations/timelines/filmTimeline.ts`: a timeline anima um **objeto de estado mutável** (`FilmState`): câmera, alvo, rotação e posição do frasco, luz, `capLift` (0–2), `press` (0–1) e `spray` (0–2). Os quadros-chave estão em `KEYFRAMES` (desktop e mobile). A duração dos capítulos fica em `CHAPTER_DURATIONS`.
- `three/scenes/FilmScene.tsx`: `FilmRig` lê o estado a cada frame com `damp` e aplica tudo à câmera, ao frasco e à luz. Ele roda com prioridade −1, antes do passe de transmissão do vidro.
- `three/models/PerfumeBottle.tsx`: o frasco procedural, com partes nomeadas. O vidro usa MeshTransmissionMaterial com **buffer compartilhado** (um único render extra para corpo e tampa). O rótulo fica escondido nesse passe para não duplicar. A âncora `nozzle-anchor` fica na posição do bocal **pressionado**.
- `three/particles/`: partículas do borrifamento (jato, atomização e névoa), cada uma em **função pura de `uSpray`**. Não há estado acumulado, então o efeito é reversível no scroll. A poeira de ambiente é decorativa e depende do tempo.
- `three/lighting/Stage.tsx`: Lightformers (sem HDR externo), fundo "billboard" voltado para a câmera, chão circular com fade, feixe e poço de luz em shader, `ContactBlob` (sombra de contato barata). Efeitos ficam na `FX_LAYER` (1); as câmeras habilitam essa camada.

## Regras
- A marca é fictícia. Não usar logotipos ou nomes de marcas reais nem baixar modelos 3D comerciais sem licença.
- Preços sempre marcados como ilustrativos. O formulário não finge enviar: sem `formEndpoint`, ele mostra o aviso.
- "Desenvolvido por TIentrega." aparece só no rodapé.
- Motion de UI: 150/200/300 ms; revelações editoriais em 700 ms. Animar apenas transform e opacity.
- Qualquer mudança no frasco exige regerar os pôsteres (`npm run posters` com o dev server ativo).

## Testes manuais
- O painel do navegador do app reporta `prefers-reduced-motion`. Use `?motion=full` para ver o 3D.
- Capturas em resolução real: Playwright com `channel: 'msedge'` (o Edge vem no Windows; não precisa baixar o Chromium).
- Verifique sempre: o borrifamento sai do bocal no cap. 04, a tampa sai de quadro no 04 e volta no 06, e rolar para trás reproduz os mesmos quadros.
