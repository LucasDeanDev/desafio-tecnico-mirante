# Desafio Prático Angular — Mirante

Aplicação front-end para a tela de consulta de lotes do módulo contábil
“Outros Créditos/Débitos”. Os dados são simulados em memória; não há back-end.

## Requisitos

- Node.js e npm
- Angular CLI 22.0.9

## Instalação e execução

```bash
npm install
npm start
```

Abra `http://localhost:4200/` no navegador.

## Funcionalidades implementadas

- Filtros reativos por instituição responsável, instituição, situação, faixa de
  ID, valor e data de entrada.
- Validação de faixas e valores não negativos.
- Pesquisa assíncrona usando o serviço mock de lotes.
- Tabela com valores e datas formatados para pt-BR, seleção por linha e seleção
  de todos os lotes, e paginação.
- Ações de confirmar, enviar e excluir; Alterar, Excluir e Visualizar ficam
  habilitadas somente com exatamente um lote selecionado.

## Decisões técnicas

- Componentes standalone e sintaxe de control flow do Angular.
- Reactive Forms para os filtros, com validação nativa e validação customizada
  para conferir as faixas.
- Tipos compartilhados de filtros e tabela organizados em `src/app/models`.
- `LotService` simula a API com Observables e atraso; os dados não persistem
  depois que a aplicação é recarregada.
- O escopo implementado é a tela de consulta de lotes. O modal de inclusão de
  lançamento descrito como Tela 2 não está incluído.

## Testes

```bash
npm test -- --watch=false
```

## Build de produção

```bash
npm run build
```
