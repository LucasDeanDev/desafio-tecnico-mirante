import { CscEvent } from '../models/csc-event.model';

export const mockCscEvents: readonly CscEvent[] = [
  {
    id: 102,
    code: 300,
    description: 'Centralizacao Titulo CSC Credito',
    startDate: '2019-12-31',
  },
  {
    id: 103,
    code: 301,
    description: 'Centralizacao Titulo CSC Debito',
    startDate: '2020-01-15',
  },
  {
    id: 104,
    code: 302,
    description: 'Regularizacao de Credito',
    startDate: '2020-03-01',
  },
  {
    id: 105,
    code: 303,
    description: 'Regularizacao de Debito',
    startDate: '2020-04-10',
  },
  {
    id: 106,
    code: 304,
    description: 'Ajuste de Lancamento CSC',
    startDate: '2020-05-20',
  },
  {
    id: 107,
    code: 305,
    description: 'Devolucao de Credito',
    startDate: '2020-06-05',
  },
];
