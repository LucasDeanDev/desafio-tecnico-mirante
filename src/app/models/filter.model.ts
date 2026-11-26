import { LotStatus } from './lot.model';

export type FilterFieldValue = string | number | Date | null;

export interface FilterField {
  key: string;
  label: string;
  type: 'text' | 'number' | 'select' | 'date' | 'daterange';
  placeholder?: string;
  options?: { label: string; value: string | number }[];
  width?: string;
  min?: number;
  required?: boolean;
  mask?: 'currency-brl';
}

export interface FilterRow {
  fields: FilterField[];
}

export interface FilterValues {
  [key: string]: FilterFieldValue;
}

export interface LotFilter {
  responsibleInstitution?: string;
  institution?: string;
  status?: LotStatus;
  lotIdFrom?: number;
  lotIdTo?: number;
  amountFrom?: number;
  amountTo?: number;
  entryDateFrom?: string;
  entryDateTo?: string;
}

export const lotStatusOptions = [
  { label: 'Aberto', value: 'Aberto' },
  { label: 'Enviado', value: 'Enviado' },
  { label: 'Confirmado', value: 'Confirmado' },
];

export const launchHistoryOptions = [
  { label: 'Lançamento Manual', value: 'Lançamento Manual' },
  { label: 'Lançamento Automático', value: 'Lançamento Automático' },
  { label: 'Ajuste', value: 'Ajuste' },
  { label: 'Estorno', value: 'Estorno' },
];

export const institutionOptions = [
  { label: 'Banco do Brasil', value: 'Banco do Brasil' },
  { label: 'Caixa Econômica', value: 'Caixa Econômica' },
  { label: 'Banco Itaú', value: 'Banco Itaú' },
  { label: 'Banco Bradesco', value: 'Banco Bradesco' },
];

export const paOptions = [
  { label: 'PA 001', value: 'PA001' },
  { label: 'PA 002', value: 'PA002' },
  { label: 'PA 003', value: 'PA003' },
  { label: 'PA 004', value: 'PA004' },
];
