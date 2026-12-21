# Grego e hebraico bíblico

**Navegação** · [Como executar](#como-executar) · [Exemplo de uso](#exemplo-de-uso) · [Limitações](#limitações) · [Código e estudo](docs/ENGENHARIA_REVERSA.md)

Alfabetos, transliteração, pronúncia aproximada, vocabulário, exercícios, flashcards e revisão espaçada.

## Como executar

Requisitos: Node.js 24 e npm. O projeto roda no navegador, sem servidor de dados.

```bash
npm ci
npm run dev
```

Abra o endereço local informado pelo Vite. Para conferir o projeto:

```bash
npm test
npm run build
```

## Exemplo de uso

Escolha idioma e conteúdo, revele os cartões e registre se lembrou.

Na tabela, combine palavras do nome, da transliteração ou da escrita bíblica
na mesma busca. A ordem dos termos não importa; todos precisam aparecer no
mesmo cartão do baralho selecionado. A busca ignora caixa e acentos.
No hebraico, a forma comum e a forma final também são equivalentes na
busca: `שלומ` encontra `שָׁלוֹם`, sem mudar a grafia exibida.

Em **Últimas revisões**, marque **Mostrar só revisões do baralho selecionado**
para rever até 12 tentativas recentes do idioma e conteúdo escolhidos. A
opção não altera as estatísticas nem o progresso salvo.

Quando não há flashcards disponíveis hoje, o app mostra a próxima data de
revisão do baralho selecionado, se houver. Cartões marcados para repetir hoje
continuam disponíveis em **Rever cartões de hoje**.

## Limitações

Pronúncias são aproximações didáticas. O vocabulário e as referências são uma seleção introdutória.

## Mapa de arquitetura

<!-- mapa-arquitetura: referencia-2026-12-17 -->

O navegador exibe os cartões, calcula a fila de exercícios e guarda o progresso no próprio dispositivo, sem servidor de dados.

```mermaid
flowchart TD
  subgraph APP["Componentes do projeto"]
    A("Interface de estudo<br/>src/App.tsx")
    C("Cartões por idioma<br/>src/cards.ts")
    S("Busca na lista<br/>src/search.ts")
    R("Fila e registro de revisões<br/>src/review.ts")
    D("Datas de revisão<br/>src/dates.ts")
    P("Progresso no navegador<br/>src/storage.ts")
    A -->|"seleciona o baralho"| C
    A -->|"filtra cartões"| S
    A -->|"calcula fila e atualiza notas"| R
    A -->|"lê e registra progresso"| P
    R -->|"calcula a próxima data"| D
  end
  classDef card fill:#f1f3ff,stroke:#8b80ad,color:#222440;
  class A,C,S,R,D,P card;
  style APP fill:#e4e8fb,stroke:#9b8cba,color:#232642;
```

Código e dados: [`src/App.tsx`](src/App.tsx) · [`src/cards.ts`](src/cards.ts) · [`src/search.ts`](src/search.ts) · [`src/review.ts`](src/review.ts) · [`src/dates.ts`](src/dates.ts) · [`src/storage.ts`](src/storage.ts).

## Arquitetura e fontes

A interface usa React e TypeScript, com Vite para desenvolvimento e build. A lógica do domínio fica em módulos de `src/`, separados da interface, e os testes em `tests/`. O progresso e o histórico usam o armazenamento local do navegador. Ao abrir, o app não grava progresso vazio. Se outra aba gravar depois que esta foi aberta, uma nova revisão nesta aba fica só na sessão, e o app avisa para recarregar. Não há mesclagem automática. Navegadores com Web Locks também serializam as gravações entre abas; sem essa API, use uma aba por vez para evitar gravações simultâneas.

As fontes e licenças estão em [docs/FONTES.md](docs/FONTES.md). A licença do código está em [LICENSE](LICENSE). O fluxo em `.github/workflows/ci.yml` executa testes e build em pushes e pull requests.

No modo Exercício, cada cartão aparece uma vez por ciclo do baralho. Ao acabar, inicie outro ciclo para praticar de novo, sem apagar o histórico.

## Código e roteiro de estudo

Que teste comprova que a atualização de uma nota muda a fila de revisão esperada? O [guia de engenharia reversa](docs/ENGENHARIA_REVERSA.md) reúne o mapa dos módulos e uma pergunta técnica baseada no projeto.

Mantido por [João Junior](https://github.com/juniordev830).
