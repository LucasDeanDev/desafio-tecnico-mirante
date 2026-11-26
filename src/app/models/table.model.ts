import { Lot } from './lot.model';

export interface TableColumn {
  key: string;
  label: string;
  type?: 'text' | 'currency' | 'date' | 'datetime' | 'status' | 'custom';
  width?: string;
  sortable?: boolean;
  align?: 'left' | 'center' | 'right';
}

export interface TableRowSelectionEvent {
  selectedRows: Lot[];
  selectedIndices: number[];
}

export interface TableCustomActionEvent {
  action: string;
  row: Lot;
}
