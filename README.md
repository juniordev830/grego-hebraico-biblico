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
    A -->|"lê, exporta e restaura progresso"| P
    R -->|"calcula a próxima data"| D
  end
  classDef card fill:#f1f3ff,stroke:#8b80ad,color:#222440;
  class A,C,S,R,D,P card;
  style APP fill:#e4e8fb,stroke:#9b8cba,color:#232642;
```

Código e dados: [`src/App.tsx`](src/App.tsx) · [`src/cards.ts`](src/cards.ts) · [`src/search.ts`](src/search.ts) · [`src/review.ts`](src/review.ts) · [`src/dates.ts`](src/dates.ts) · [`src/storage.ts`](src/storage.ts).

## Arquitetura e fontes

A interface usa React e TypeScript, com Vite para desenvolvimento e build. A lógica do domínio fica em módulos de `src/`, separados da interface, e os testes em `tests/`. O progresso e o histórico usam o armazenamento local do navegador. Ao abrir, o app não grava progresso vazio. Se outra aba gravar depois que esta foi aberta, uma nova revisão nesta aba fica só na sessão, e o app avisa para recarregar. Não há mesclagem automática. Navegadores com Web Locks também serializam as gravações entre abas; sem essa API, as alterações ficam somente na sessão, sem substituir dados anteriores. Exporte o backup antes de recarregar.

As fontes e licenças estão em [docs/FONTES.md](docs/FONTES.md). A licença do código está em [LICENSE](LICENSE). O fluxo em `.github/workflows/ci.yml` executa testes e build em pushes e pull requests.

No modo Exercício, cada cartão aparece uma vez por ciclo do baralho. Ao acabar, inicie outro ciclo para praticar de novo, sem apagar o histórico.

## Código e roteiro de estudo

Que teste comprova que a atualização de uma nota muda a fila de revisão esperada? O [guia de engenharia reversa](docs/ENGENHARIA_REVERSA.md) reúne o mapa dos módulos e uma pergunta técnica baseada no projeto.

Mantido por [João Junior](https://github.com/juniordev830).


## Distribuição local v1.0.0
Escopo: estudo individual de 62 cartões (24 letras gregas, 22 hebraicas, 16 termos),
consulta, flashcards, reconhecimento e revisão espaçada, sem servidor, conta,
sincronização ou garantia de pronúncia acadêmica. Chromium recente em
localhost/HTTPS com Web Locks; outros navegadores não foram homologados.

Exporte **backup JSON** para guardar progresso. Restauração exige confirmação,
valida UTF-8, estrutura, datas, contagens e histórico de até 100 entradas, limite de
1 MB; backup inválido preserva estado. Progresso local usa mesma origem e perfil;
em conflito entre abas ou sem Web Locks, exporte a sessão antes de recarregar.
Se o progresso antigo não puder ser lido (incluindo JSON malformado ou maior
que 1 MB), o app inicia uma sessão vazia **sem apagar o original**. O backup
normal exporta a sessão, não o registro antigo. Use **Exportar progresso
original do navegador** no aviso de armazenamento para obter uma cópia
integral; ela pode não ser diretamente restaurável. Se o navegador bloquear
essa leitura, consulte localmente as ferramentas de desenvolvimento, em
Application/Storage → Local Storage da mesma origem, chave `idiomas-v1`,
copiando o valor para arquivo privado sem editar/apagar a chave ou enviar dados
a sites externos. Corrija/valide uma cópia e restaure em perfil separado.
Arquivos JSON são privados por padrão sob responsabilidade de quem os salva;
não são enviados nem criptografados pelo aplicativo.

```bash
npm ci
npm test
npm run build
npm audit --audit-level=high
npx playwright install chromium
npm run test:e2e
python3 tests/package_test.py
python3 scripts/package.py ../grego-hebraico-1.0.0.zip
```

ZIP inclui lista explícita de fontes, testes, lockfile e avisos; não contém dados
do navegador. O gerador rejeita links simbólicos e arquivo de saída existente.
Extraia em pasta nova e repita instalação, build e testes para validar. Execute
`npm run preview -- --host 127.0.0.1` para uso local. Para reversão, exporte
backup e reconstrua a versão anterior em pasta separada, sem apagar o estado.
Os avisos de distribuição ficam em `dist/licenses/` e `dist/notices/`.
A auditoria verifica as dependências instaladas nas versões do lockfile.
O teste Chromium mede cinco recargas, verifica 320/390/768/1440 px,
busca hebraica, exercício, concorrência e restauração; tempos variam por máquina.
