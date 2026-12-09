# Preservar o progresso quando duas abas estão abertas

- Antes de gravar, compare o valor atual no armazenamento com a última
  versão lida ou gravada por esta aba. Não sobrescreva uma versão diferente.
- Em conflito, avise que a revisão desta aba não foi salva; mantenha-a
  somente nesta sessão e ofereça orientação para recarregar. Não mescle
  registros nem altere automaticamente o progresso exibido.
- Em navegadores com Web Locks, serialize o teste e a gravação das abas
  cooperantes. Sem essa API, a comparação ainda detecta mudanças já
  gravadas, mas não torna gravações simultâneas atômicas.
- Ler dados inválidos continua sem regravar o armazenamento.
- Apenas abrir a página não grava progresso vazio. Um efeito substituído
  enquanto espera o lock não grava uma versão intermediária.
