export interface CheckingAccount {
  id: string;
  accountNumber: string;
  accountHolder: string;
  branch: string;
  institution: string;
}

export const mockCheckingAccounts: CheckingAccount[] = [
  {
    id: '1',
    accountNumber: '0001234',
    accountHolder: 'Empresa ABC Ltda',
    branch: '0001',
    institution: 'Banco do Brasil',
  },
  {
    id: '2',
    accountNumber: '0005678',
    accountHolder: 'Empresa XYZ Ltda',
    branch: '0001',
    institution: 'Banco do Brasil',
  },
  {
    id: '3',
    accountNumber: '0009012',
    accountHolder: 'Empresa 123 Ltda',
    branch: '0002',
    institution: 'Caixa Econômica',
  },
  {
    id: '4',
    accountNumber: '0001111',
    accountHolder: 'Empresa DEF Ltda',
    branch: '0001',
    institution: 'Banco Itaú',
  },
  {
    id: '5',
    accountNumber: '0002222',
    accountHolder: 'Empresa GHI Ltda',
    branch: '0003',
    institution: 'Banco Bradesco',
  },
  {
    id: '6',
    accountNumber: '0003333',
    accountHolder: 'Empresa JKL Ltda',
    branch: '0001',
    institution: 'Banco do Brasil',
  },
  {
    id: '7',
    accountNumber: '0004444',
    accountHolder: 'Empresa MNO Ltda',
    branch: '0001',
    institution: 'Caixa Econômica',
  },
  {
    id: '8',
    accountNumber: '0005555',
    accountHolder: 'Empresa PQR Ltda',
    branch: '0002',
    institution: 'Banco Itaú',
  },
  {
    id: '9',
    accountNumber: '0006666',
    accountHolder: 'Empresa STU Ltda',
    branch: '0001',
    institution: 'Banco Bradesco',
  },
  {
    id: '10',
    accountNumber: '0007777',
    accountHolder: 'Empresa VWX Ltda',
    branch: '0003',
    institution: 'Banco do Brasil',
  },
];
