export interface LotFilter {
  responsibleInstitution?: string;
  institution?: string;
  status?: 'Todas' | 'Aberto' | 'Enviado' | 'Confirmado';
  lotIdFrom?: number;
  lotIdTo?: number;
  amountFrom?: number;
  amountTo?: number;
  entryDateFrom?: string;
  entryDateTo?: string;
}

export const lotStatusOptions = [
  { label: 'Todas', value: 'Todas' },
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
