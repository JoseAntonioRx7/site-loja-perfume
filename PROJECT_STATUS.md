# Status do projeto — ESSENCE Nº 01

Última atualização: 15/12/2026

## Concluído
- [x] Frasco 3D procedural com vidro espesso refrativo, líquido translúcido, tubo de atomização curvo, colar e atuador metálicos, bocal, tampa lapidada e rótulo mínimo.
- [x] Três variantes de cor (Nº 01, Nº 02 Noir, Nº 03 Ivoire).
- [x] Iluminação de estúdio sem HDR externo: rim, chave lateral, topo, feixe e poço de luz, sombra de contato.
- [x] Timeline GSAP + ScrollTrigger com seis capítulos, câmera com dolly, macro, órbita limitada e quadros-chave próprios para mobile.
- [x] Tampa se ergue no cap. 03, sai de quadro no 04 e volta a fechar no 06.
- [x] Atuador pressionado no cap. 04. A emissão nasce no bocal pressionado (conferido em captura ampliada).
- [x] Partículas GLSL em três camadas (jato, atomização, névoa), determinísticas por scroll, com profundidade de campo e espalhamento frontal.
- [x] Reversibilidade testada: o mesmo ponto do scroll, para frente ou para trás, gera o mesmo quadro (diferença média de 0.13/255).
- [x] Seções Fragrance, Notes, Ingredients, Bottle (visualizador 3D), Discover More e Contact, mais o rodapé.
- [x] Versão estática (sem WebGL, movimento reduzido ou erro) com pôsteres gerados do próprio modelo.
- [x] Qualidade adaptativa (alta/baixa), render só quando visível, descarte de recursos, three.js carregado sob demanda.
- [x] Testes: 1440×900 e 390×844 capturados em todos os capítulos, sem erros no console, sem rolagem horizontal, formulário validado.

## Limitações conhecidas
- O frasco é procedural. Para catálogo fotorrealista, troque pelo GLB oficial do cliente (ver README).
- O vidro em qualidade baixa usa transparência simples, sem refração.
- O desempenho foi medido apenas na máquina de desenvolvimento (cerca de 166 fps em captura headless). Não foi testado em GPUs integradas antigas nem em celulares reais. O modo leve é aplicado automaticamente em celulares e em máquinas com pouca memória ou poucos núcleos; `?quality=low` permite conferir esse modo.
- O formulário não envia sem `formEndpoint`.

## Próximos passos sugeridos
- Receber o GLB e as texturas reais do cliente e substituir o modelo procedural.
- Conectar o formulário (Formspree, backend próprio ou CRM).
- Opcional: sequência de quadros fotorrealista renderizada offline para o hero (ver `ESTUDO-REFERENCIAS.md`).
