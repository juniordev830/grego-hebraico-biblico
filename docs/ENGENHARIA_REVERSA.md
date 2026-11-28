# Engenharia reversa e estudo — Grego e hebraico bíblico

## Objetivo e fluxo

Prática de alfabetos bíblicos e revisão de vocabulário. cards.ts contém as entradas didáticas. review.ts valida o progresso, aplica notas e organiza a fila. App.tsx conduz o exercício e sua gravação.

**Tecnologias identificadas** · TypeScript, React, Vite, Node.js.

**Revisão de referência** · `4cc3339cb05f`.

## Mapa do código

| Caminho | Papel de leitura | Símbolos selecionados |
| --- | --- | --- |
| [src/App.tsx](../src/App.tsx) | Implementação | `App`, `resetPractice`, `record`, `word` |
| [src/cards.ts](../src/cards.ts) | Implementação | `alphabet` |
| [src/dates.ts](../src/dates.ts) | Implementação | `dateKey`, `addDays`, `part` |
| [src/main.tsx](../src/main.tsx) | Ponto de leitura para entrada ou composição | — |
| [src/review.ts](../src/review.ts) | Implementação | `dateString`, `count`, `parseProgress`, `grade`, `queue`, `optionsFor` |
| [src/storage.ts](../src/storage.ts) | Implementação | `useLocalState` |
| [vite.config.ts](../vite.config.ts) | Implementação | — |
| [index.html](../index.html) | Marcação ou estilos da interface | — |
| [src/style.css](../src/style.css) | Marcação ou estilos da interface | — |

## Configuração e referências

Ambiente e dependências: [package.json](../package.json).

## Roteiro de estudo e desenvolvimento

1. Comece pelo fluxo descrito acima e localize seus pontos de entrada no mapa. Acompanhe uma entrada válida até a transformação ou a resposta.
2. Abra um teste relacionado ao fluxo e descreva qual regra ele protege. Compare o tratamento esperado para entradas válidas, inválidas e nos limites.
3. Ao adicionar uma regra, determine qual módulo controla o dado e cubra o caso nesse nível. Em seguida, confira o efeito no comando, na API ou na interface de entrada.

**Pergunta de entrevista**

Que teste comprova que a atualização de uma nota muda a fila de revisão esperada?

## Testes versionados

Arquivos para começar a leitura dos cenários de teste: [tests/progress.test.ts](../tests/progress.test.ts), [tests/review.test.ts](../tests/review.test.ts).

Os comandos e versões de runtime usados no CI ficam em [.github/workflows/ci.yml](../.github/workflows/ci.yml).

[Voltar ao README](../README.md).
