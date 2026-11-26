import { registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LOCALE_ID } from '@angular/core';
import { PageEvent } from '@angular/material/paginator';
import { TableRowSelectionEvent } from '../../models';
import { mockLots } from '../../mocks/lot.mock';
import { LotTableComponent } from './table.component';

registerLocaleData(localePt);

describe('LotTableComponent', () => {
  let fixture: ComponentFixture<LotTableComponent>;
  let component: LotTableComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LotTableComponent],
      providers: [{ provide: LOCALE_ID, useValue: 'pt-BR' }],
    }).compileComponents();

    fixture = TestBed.createComponent(LotTableComponent);
    fixture.componentRef.setInput('data', mockLots);
    fixture.componentRef.setInput('columns', [{ key: 'id', label: 'ID Lote' }]);
    fixture.componentRef.setInput('pageSize', 2);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should paginate rows and retain their original selection indexes', () => {
    expect(component.pagedData.map((lot) => lot.id)).toEqual([1001, 1002]);

    const pageEvent: PageEvent = {
      pageIndex: 1,
      pageSize: 2,
      length: mockLots.length,
      previousPageIndex: 0,
    };
    component.onPageChange(pageEvent);

    expect(component.pagedData.map((lot) => lot.id)).toEqual([1003, 1004]);
    expect(component.totalPages).toBe(10);
    component.toggleRowSelection(0);
    expect(component.selectedRows.has(2)).toBe(true);
  });

  it('should render currency, dates, and empty values using Brazilian formats', () => {
    fixture.componentRef.setInput('data', [
      {
        ...mockLots[0],
        amount: 1000,
        entryDate: '2024-01-02',
        statusDateTime: '2024-01-02 03:04:05',
        approvalUser: '   ',
      },
    ]);
    fixture.componentRef.setInput('columns', [
      { key: 'amount', label: 'Valor', type: 'currency' },
      { key: 'entryDate', label: 'Data Entrada', type: 'date' },
      { key: 'statusDateTime', label: 'Data/Hora', type: 'datetime' },
      { key: 'approvalUser', label: 'Usuário Aprovação' },
    ]);
    fixture.detectChanges();

    const cells = Array.from(
      fixture.nativeElement.querySelectorAll('tbody tr:first-child td'),
    ) as HTMLTableCellElement[];
    const text = (cell: HTMLTableCellElement): string =>
      cell.textContent?.trim().replace(/\u00a0/g, ' ') ?? '';

    expect(text(cells[1])).toBe('R$ 1.000,00');
    expect(text(cells[2])).toBe('02/01/2024');
    expect(text(cells[3])).toBe('02/01/2024, 03:04:05');
    expect(text(cells[4])).toBe('-');
  });

  it('should emit individual and select-all row selections', () => {
    const selectionChanges: TableRowSelectionEvent[] = [];
    component.rowSelectionChange.subscribe((event) => selectionChanges.push(event));

    component.toggleRowSelection(0);
    expect(selectionChanges[0].selectedRows).toEqual([mockLots[0]]);
    expect(selectionChanges[0].selectedIndices).toEqual([0]);

    component.toggleAllSelection();
    expect(selectionChanges[1].selectedRows).toEqual(mockLots);
    expect(selectionChanges[1].selectedIndices).toEqual(mockLots.map((_, index) => index));
  });

  it('should render a distinct status badge for each lot status', () => {
    fixture.componentRef.setInput('columns', [
      { key: 'status', label: 'Situação Lote', type: 'status' },
    ]);
    fixture.componentRef.setInput('pageSize', mockLots.length);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.status-badge--aberto')?.textContent.trim()).toBe(
      'Aberto',
    );
    expect(fixture.nativeElement.querySelector('.status-badge--enviado')?.textContent.trim()).toBe(
      'Enviado',
    );
    expect(
      fixture.nativeElement.querySelector('.status-badge--confirmado')?.textContent.trim(),
    ).toBe('Confirmado');
  });
});
