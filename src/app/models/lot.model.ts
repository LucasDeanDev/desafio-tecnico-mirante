import { Launch } from './launch.model';

export type LotStatus = 'Aberto' | 'Enviado' | 'Confirmado';

export interface Lot {
  id: number;
  entryDate: string;
  amount: number;
  launchCount: number;
  registrationUser: string;
  approvalUser: string;
  status: LotStatus;
  statusDateTime: string;
  launches: Launch[];
  responsibleInstitution?: string;
  institution?: string;
}
