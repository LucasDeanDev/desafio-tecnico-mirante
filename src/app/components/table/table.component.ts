import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatPaginatorIntl, MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatIconModule } from '@angular/material/icon';
import { Lot, TableColumn, TableCustomActionEvent, TableRowSelectionEvent } from '../../models';

@Component({
  selector: 'app-table',
  standalone: true,
  imports: [CommonModule, MatTableModule, MatCheckboxModule, MatPaginatorModule, MatIconModule],
  providers: [MatPaginatorIntl],
  templateUrl: './table.component.html',
  styleUrl: './table.component.scss',
})
export class LotTableComponent implements OnInit, OnChanges {
  @Input() data: Lot[] = [];
  @Input() columns: TableColumn[] = [];
  @Input() enableSelection = true;
  @Input() enablePagination = true;
  @Input() pageSize = 10;
  @Input() pageSizeOptions: number[] = [5, 10, 25, 50];
  @Input() tableClass = '';
  @Output() rowSelectionChange = new EventEmitter<TableRowSelectionEvent>();
  @Output() pageChange = new EventEmitter<PageEvent>();
  @Output() customAction = new EventEmitter<TableCustomActionEvent>();

  private readonly paginatorIntl = inject(MatPaginatorIntl);
  displayedColumns: string[] = [];
  selectedRows: Set<number> = new Set();
  allSelected = false;
  totalItems = 0;
  pageIndex = 0;
  pagedData: Lot[] = [];

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.totalItems / this.pageSize));
  }

  ngOnInit(): void {
    this.configurePaginatorLabels();
    this.updateDisplayedColumns();
    this.updatePagedData();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['data'] && !changes['data'].firstChange) {
      this.selectedRows.clear();
      this.allSelected = false;
    }

    this.updateDisplayedColumns();
    this.updatePagedData();
  }

  private updateDisplayedColumns(): void {
    this.displayedColumns = [];

    if (this.enableSelection) {
      this.displayedColumns.push('select');
    }

    this.displayedColumns.push(...this.columns.map((col) => col.key));
  }

  getCellValue(row: Lot, key: string): unknown {
    return row[key as keyof Lot];
  }

  formatCellValue(value: unknown, column: TableColumn): string {
    if (
      value === null ||
      value === undefined ||
      (typeof value === 'string' && value.trim() === '')
    ) {
      return '-';
    }

    switch (column.type) {
      case 'currency':
        return typeof value === 'number' && Number.isFinite(value)
          ? this.formatCurrency(value)
          : '-';
      case 'date':
        return this.formatDate(value);
      case 'datetime':
        return this.formatDateTime(value);
      case 'status':
        return String(value);
      default:
        return String(value);
    }
  }

  private formatCurrency(value: number): string {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  }

  private formatDate(value: unknown): string {
    const date = this.parseDate(value);
    return date ? new Intl.DateTimeFormat('pt-BR').format(date) : '-';
  }

  private formatDateTime(value: unknown): string {
    const date = this.parseDate(value);
    return date
      ? new Intl.DateTimeFormat('pt-BR', {
          dateStyle: 'short',
          timeStyle: 'short',
        }).format(date)
      : '-';
  }

  private parseDate(value: unknown): Date | null {
    if (value instanceof Date) {
      return Number.isNaN(value.getTime()) ? null : value;
    }

    if (typeof value !== 'string') {
      return null;
    }

    const match = /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2})(?::(\d{2}))?)?$/.exec(value);
    if (!match) {
      const parsed = new Date(value);
      return Number.isNaN(parsed.getTime()) ? null : parsed;
    }

    const [, year, month, day, hours = '0', minutes = '0', seconds = '0'] = match;
    return new Date(
      Number(year),
      Number(month) - 1,
      Number(day),
      Number(hours),
      Number(minutes),
      Number(seconds),
    );
  }

  getStatusClass(status: unknown): string {
    const modifier = String(status).toLowerCase().replace(/\s+/g, '-');
    return `status-badge status-badge--${modifier}`;
  }

  toggleRowSelection(index: number): void {
    const dataIndex = this.pageIndex * this.pageSize + index;
    if (this.selectedRows.has(dataIndex)) {
      this.selectedRows.delete(dataIndex);
    } else {
      this.selectedRows.add(dataIndex);
    }

    this.allSelected = this.selectedRows.size === this.data.length;
    this.emitSelectionChange();
  }

  toggleAllSelection(): void {
    if (this.allSelected) {
      this.selectedRows.clear();
      this.allSelected = false;
    } else {
      this.data.forEach((_, index) => {
        this.selectedRows.add(index);
      });
      this.allSelected = true;
    }

    this.emitSelectionChange();
  }

  isRowSelected(index: number): boolean {
    return this.selectedRows.has(this.pageIndex * this.pageSize + index);
  }

  isLotSelected(lot: Lot): boolean {
    return this.selectedRows.has(this.data.indexOf(lot));
  }

  private emitSelectionChange(): void {
    const selectedIndices = Array.from(this.selectedRows);
    const selectedRows = selectedIndices.map((index) => this.data[index]);

    this.rowSelectionChange.emit({
      selectedRows,
      selectedIndices,
    });
  }

  onPageChange(event: PageEvent): void {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.updatePagedData();
    this.pageChange.emit(event);
  }

  triggerCustomAction(action: string, row: Lot): void {
    this.customAction.emit({ action, row });
  }

  private updatePagedData(): void {
    this.totalItems = this.data.length;
    const lastPageIndex = Math.max(0, Math.ceil(this.totalItems / this.pageSize) - 1);
    this.pageIndex = Math.min(this.pageIndex, lastPageIndex);
    const startIndex = this.pageIndex * this.pageSize;
    this.pagedData = this.data.slice(startIndex, startIndex + this.pageSize);
    this.allSelected = this.totalItems > 0 && this.selectedRows.size === this.totalItems;
  }

  private configurePaginatorLabels(): void {
    this.paginatorIntl.itemsPerPageLabel = 'Itens por página:';
    this.paginatorIntl.firstPageLabel = 'Primeira página';
    this.paginatorIntl.previousPageLabel = 'Página anterior';
    this.paginatorIntl.nextPageLabel = 'Próxima página';
    this.paginatorIntl.lastPageLabel = 'Última página';
    this.paginatorIntl.getRangeLabel = (page, pageSize, length) => {
      if (length === 0 || pageSize === 0) {
        return `0 de ${length}`;
      }

      const startIndex = page * pageSize;
      const endIndex = Math.min(startIndex + pageSize, length);
      return `${startIndex + 1}–${endIndex} de ${length}`;
    };
  }
}
