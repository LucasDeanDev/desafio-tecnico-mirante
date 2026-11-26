import { CscEvent } from './csc-event.model';

export type LaunchStatus = 'Pending' | 'Confirmed' | 'Cancelled';
export type LaunchStatusLabel = 'Pendente' | 'Confirmado' | 'Cancelado';

export interface LaunchAttachment {
  id: number;
  file: File;
  fileName: string;
  description: string;
  includedAt: string;
  userId: string;
}

export interface Launch {
  id: number;
  checkingAccount: string;
  accountHolder: string;
  amount: number;
  history: string;
  reversal: boolean;
  document: string;
  description: string;
  status: LaunchStatus;
  branch: string;
  pa?: string;
  cscEvent?: CscEvent;
  complementaryHistory?: string;
  cscDocumentId?: string;
  attachments?: LaunchAttachment[];
}

export interface LaunchDialogData {
  initialLaunches: Launch[];
}

export const mockLaunches: Launch[] = [
  {
    id: 1,
    checkingAccount: '0001234',
    accountHolder: 'Empresa ABC Ltda',
    amount: 1500.5,
    history: 'Lançamento Manual',
    reversal: false,
    document: 'DOC001',
    description: 'Pagamento de fornecedor',
    status: 'Pending',
    branch: '0001',
  },
  {
    id: 2,
    checkingAccount: '0005678',
    accountHolder: 'Empresa XYZ Ltda',
    amount: 2300.75,
    history: 'Lançamento Manual',
    reversal: false,
    document: 'DOC002',
    description: 'Transferência interna',
    status: 'Pending',
    branch: '0001',
  },
  {
    id: 3,
    checkingAccount: '0009012',
    accountHolder: 'Empresa 123 Ltda',
    amount: 850.25,
    history: 'Lançamento Manual',
    reversal: true,
    document: 'DOC003',
    description: 'Estorno de lançamento anterior',
    status: 'Confirmed',
    branch: '0002',
  },
];
