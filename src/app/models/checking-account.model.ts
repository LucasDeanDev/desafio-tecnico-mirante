export interface CheckingAccount {
  id: string;
  accountNumber: string;
  accountHolder: string;
  branch: string;
  institution: string;
}

export type ResolvedCheckingAccount = Pick<
  CheckingAccount,
  'accountNumber' | 'accountHolder' | 'branch'
>;
