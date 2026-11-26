import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PageEvent } from '@angular/material/paginator';
import { TableRowSelectionEvent } from '../../models';
import { mockLots } from '../../mocks/lot.mock';
import { LotTableComponent } from './table.component';

describe('LotTableComponent', () => {
  let fixture: ComponentFixture<LotTableComponent>;
  let component: LotTableComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LotTableComponent],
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

  it('should show a dash when a cell has no displayable value', () => {
    expect(component.formatCellValue(null, { key: 'approvalUser', label: 'Usuário' })).toBe('-');
    expect(component.formatCellValue('   ', { key: 'approvalUser', label: 'Usuário' })).toBe('-');
    expect(
      component.formatCellValue('invalid date', {
        key: 'entryDate',
        label: 'Data',
        type: 'date',
      }),
    ).toBe('-');
    expect(
      component.formatCellValue(Number.NaN, {
        key: 'amount',
        label: 'Valor',
        type: 'currency',
      }),
    ).toBe('-');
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
