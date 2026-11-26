# Desafio Técnico Mirante

Aplicação Angular para consulta de lotes e inclusão de lançamentos, com dados
mockados em memória.

## Requisitos

- Node.js e npm compatíveis com Angular CLI 22.
- Versões verificadas neste projeto: Angular 22.1.5, Angular CLI 22.1.7,
  Node.js 24.15.0 e npm 11.12.1.

## Instalação e execução

Na raiz do projeto:

```bash
npm install
npm start
```

A aplicação fica disponível em `http://localhost:4200/`.

## Telas

### Consulta de lotes

- Pesquisa por instituição responsável, instituição, situação, faixas de ID e
  valor, e intervalo de datas.
- Validação de valores não negativos e da ordem das faixas antes da pesquisa.
- Tabela paginada com seleção de linhas e opção de selecionar todos os lotes da
  lista.
- Ações para confirmar ou enviar os lotes selecionados e excluir um lote quando
  exatamente um estiver selecionado.
- Valores e datas apresentados em formato pt-BR.

### Modal “Incluir Lançamento”

- Formulário reativo para dados da conta corrente e do lançamento, incluindo
  busca/autocomplete de contas, valor monetário, histórico, documento,
  descrição e situação.
- Seção Documento CSC com seleção de PA e pesquisa/seleção de evento.
- Validação dos campos obrigatórios e do valor maior que zero; o lançamento só
  é adicionado quando o formulário está válido e a conta foi resolvida.
- Grade de lançamentos com seleção e ações para visualizar, alterar, excluir e
  duplicar lançamentos.
- Inclusão e gerenciamento de anexos em memória, com visualização local.

Na toolbar da consulta de lotes, os botões “Alterar”, “Visualizar” e
“Visualizar Justificativa” ainda não têm ações conectadas.

## Comportamento ao incluir

- Com exatamente um lote selecionado, o modal abre com os lançamentos desse lote
  e a confirmação atualiza seus lançamentos, quantidade e valor.
- Com nenhum lote selecionado ou com dois ou mais selecionados, o modal abre
  vazio e a confirmação cria um novo lote com situação “Aberto”.
- Os lotes e lançamentos são mantidos apenas em memória. Recarregar a aplicação
  restaura os dados mockados; as alterações não são persistidas.

## Decisões técnicas

- Componentes Angular standalone; Signals e `computed` são usados para estado
  local e valores derivados da interface.
- Reactive Forms para filtros e lançamentos. Um validador customizado verifica
  a ordem das faixas dos filtros.
- A máscara de moeda pt-BR é uma diretiva `ControlValueAccessor`: apresenta
  separadores brasileiros e mantém valores numéricos no formulário.
- Serviços separados simulam operações de API com Observables e dados mockados,
  usando `of` e `delay` quando há latência simulada.
- Consultas de lotes e buscas de contas usam `switchMap` para processar a
  pesquisa mais recente; inscrições de longa duração são encerradas com
  `takeUntilDestroyed`.
- Pipes Angular e locale pt-BR são usados para exibir valores monetários e
  datas.

## Testes, lint e build

```bash
npm test -- --watch=false
npm run lint
npm run build
```

Os testes usam Vitest. O build de produção pode emitir um aviso quando o bundle
inicial ultrapassa o orçamento configurado de 500 kB; o limite de erro atual é
1 MB.

## Fora do escopo e limitações

- Não há back-end, autenticação ou persistência em banco de dados.
- Consultas, alterações e anexos usam dados em memória e mocks locais.
- As ações de alterar/visualizar lotes e visualizar justificativa na toolbar
  ainda não estão implementadas.
