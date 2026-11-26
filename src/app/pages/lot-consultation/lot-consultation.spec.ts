import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { finalize, of, Subject, throwError } from 'rxjs';
import { Launch, Lot, LotFilter, mockLaunches } from '../../models';
import { mockLots } from '../../mocks/lot.mock';
import { LotService } from '../../services/lot/lot.service';
import { LaunchDialogComponent } from '../../components/launch-dialog/launch-dialog.component';
import { LotConsultation } from './lot-consultation';

describe('LotConsultation', () => {
  let component: LotConsultation;
  let fixture: ComponentFixture<LotConsultation>;
  let lotService: LotService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LotConsultation],
    }).compileComponents();

    fixture = TestBed.createComponent(LotConsultation);
    component = fixture.componentInstance;
    lotService = TestBed.inject(LotService);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should perform the initial search and display its results', () => {
    const pendingSearch = new Subject<Lot[]>();
    vi.spyOn(lotService, 'search').mockReturnValue(pendingSearch);
    fixture.detectChanges();
    expect(component.isLoading()).toBe(true);

    pendingSearch.next(mockLots);
    pendingSearch.complete();
    fixture.detectChanges();

    expect(component.isLoading()).toBe(false);
    expect(component.tableData()).toHaveLength(20);
    expect(fixture.nativeElement.textContent).toContain('1001');
  });

  it('should map valid filter values and treat "Todas" as no status filter', () => {
    const search = vi.spyOn(lotService, 'search').mockReturnValue(of(mockLots));
    fixture.detectChanges();

    component.onFilterSearch({
      responsibleInstitution: ' Banco Central ',
      institution: 'Banco do Brasil',
      status: 'Enviado',
      lotIdFrom: '1001',
      lotIdTo: 1004,
      amountFrom: '12.5',
      entryDateFrom: new Date(2026, 0, 9),
      entryDateTo: '2026-01-10',
    });

    expect(search).toHaveBeenLastCalledWith({
      responsibleInstitution: 'Banco Central',
      institution: 'Banco do Brasil',
      status: 'Enviado',
      lotIdFrom: 1001,
      lotIdTo: 1004,
      amountFrom: 12.5,
      entryDateFrom: '2026-01-09',
      entryDateTo: '2026-01-10',
    } satisfies LotFilter);

    component.onFilterSearch({
      status: 'Todas',
      lotIdFrom: -1,
      lotIdTo: 4.5,
      amountFrom: Number.NaN,
      amountTo: '0x20',
      entryDateFrom: '31/12/2026',
      entryDateTo: '2026-01-01Tinvalid',
    });

    expect(search).toHaveBeenLastCalledWith({});
  });

  it('should restore all lots when filters are cleared', () => {
    const search = vi.spyOn(lotService, 'search').mockReturnValue(of(mockLots));
    fixture.detectChanges();
    component.onFilterSearch({ institution: 'Banco do Brasil' });

    component.onFilterReset();

    expect(search).toHaveBeenLastCalledWith({});
    expect(component.tableData()).toEqual(mockLots);
  });

  it('should cancel a pending search and keep loading for the replacement search', () => {
    const firstSearch = new Subject<Lot[]>();
    const secondSearch = new Subject<Lot[]>();
    const firstSearchFinalized = vi.fn();
    const search = vi
      .spyOn(lotService, 'search')
      .mockReturnValueOnce(firstSearch.pipe(finalize(firstSearchFinalized)))
      .mockReturnValueOnce(secondSearch);

    fixture.detectChanges();
    expect(component.isLoading()).toBe(true);

    component.onFilterSearch({ status: 'Aberto' });

    expect(search).toHaveBeenCalledTimes(2);
    expect(firstSearchFinalized).toHaveBeenCalledOnce();
    expect(component.isLoading()).toBe(true);

    secondSearch.next([mockLots[2]]);
    secondSearch.complete();

    expect(component.isLoading()).toBe(false);
    expect(component.tableData()).toEqual([mockLots[2]]);
  });

  it('should report search errors and keep the search stream usable', () => {
    const search = vi
      .spyOn(lotService, 'search')
      .mockReturnValueOnce(throwError(() => new Error('mock failure')))
      .mockReturnValueOnce(of(mockLots));
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);

    fixture.detectChanges();

    expect(component.isLoading()).toBe(false);
    expect(component.searchError()).toContain('Não foi possível pesquisar');

    component.onFilterSearch({});

    expect(search).toHaveBeenCalledTimes(2);
    expect(component.searchError()).toBe('');
    expect(component.tableData()).toEqual(mockLots);
    consoleError.mockRestore();
  });

  it('should hide the table when a search returns no lots', () => {
    vi.spyOn(lotService, 'search').mockReturnValue(of([]));
    fixture.detectChanges();
    component.onFilterSearch({ institution: 'Instituição inexistente' });
    fixture.detectChanges();

    expect(component.tableData()).toHaveLength(0);
    expect(fixture.nativeElement.querySelector('app-table')).toBeNull();
    expect(fixture.nativeElement.textContent).toContain('Nenhum lote encontrado.');
  });

  it('should define the requested filter labels and table columns', () => {
    const filterFields = component.filterRows.flatMap((row) => row.fields);
    const amountLabels = filterFields
      .filter((field) => field.key === 'amountFrom' || field.key === 'amountTo')
      .map((field) => field.label);

    expect(amountLabels).toEqual(['Valor Lote De', 'Valor Lote Até']);
    expect(component.tableColumns.map((column) => column.key)).toEqual([
      'id',
      'entryDate',
      'amount',
      'launchCount',
      'registrationUser',
      'approvalUser',
      'status',
      'statusDateTime',
    ]);
  });

  it('should open the launch dialog from the Include action', () => {
    vi.spyOn(lotService, 'search').mockReturnValue(of(mockLots));
    fixture.detectChanges();

    const includeButton = fixture.nativeElement.querySelector(
      'button[aria-label="Incluir novo lote"]',
    ) as HTMLButtonElement;
    includeButton.click();

    expect(document.body.textContent).toContain('Incluir Lançamento');
    TestBed.inject(MatDialog).closeAll();
  });

  it('should add a newly created lot to the first page of the listing', () => {
    const createdLot: Lot = {
      ...mockLots[0],
      id: 1021,
      amount: mockLaunches[0].amount,
      launchCount: 1,
      launches: [mockLaunches[0]],
    };
    vi.spyOn(lotService, 'search')
      .mockReturnValueOnce(of(mockLots))
      .mockReturnValue(of([createdLot, ...mockLots]));
    const createLot = vi.spyOn(lotService, 'createLot').mockReturnValue(of(createdLot));
    fixture.detectChanges();

    const dialog = fixture.debugElement.injector.get(MatDialog);
    const openDialog = vi.spyOn(dialog, 'open').mockReturnValue({
      afterClosed: () => of([mockLaunches[0]]),
    } as MatDialogRef<LaunchDialogComponent, Launch[]>);
    component.onIncludeLaunch();
    fixture.detectChanges();

    expect(openDialog).toHaveBeenCalledOnce();
    expect(createLot).toHaveBeenCalledWith([mockLaunches[0]]);
    expect(component.tableData()[0]).toEqual(createdLot);
  });

  it('should save selected-lot launches and retain their totals after searching again', () => {
    const updatedLaunches = [...mockLots[0].launches, { ...mockLaunches[0], id: 99, amount: 100 }];
    const updatedLot: Lot = {
      ...mockLots[0],
      launches: updatedLaunches,
      launchCount: updatedLaunches.length,
      amount: updatedLaunches.reduce((total, launch) => total + launch.amount, 0),
    };
    const search = vi
      .spyOn(lotService, 'search')
      .mockReturnValueOnce(of(mockLots))
      .mockReturnValue(of([updatedLot, ...mockLots.slice(1)]));
    const saveLaunches = vi.spyOn(lotService, 'saveLaunches').mockReturnValue(of(updatedLot));
    fixture.detectChanges();

    component.selectedLots.set([mockLots[0]]);
    const dialog = fixture.debugElement.injector.get(MatDialog);
    vi.spyOn(dialog, 'open').mockReturnValue({
      afterClosed: () => of(updatedLaunches),
    } as MatDialogRef<LaunchDialogComponent, Launch[]>);

    component.onIncludeLaunch();

    expect(saveLaunches).toHaveBeenCalledWith(mockLots[0].id, updatedLaunches);
    expect(search).toHaveBeenCalledTimes(2);
    expect(component.tableData()[0]).toMatchObject({
      id: mockLots[0].id,
      launches: updatedLaunches,
      launchCount: updatedLaunches.length,
      amount: updatedLot.amount,
    });
  });

  it('should open the launch dialog empty after saving a selected lot', () => {
    const updatedLaunches = [...mockLots[0].launches, { ...mockLaunches[0], id: 99 }];
    const updatedLot: Lot = {
      ...mockLots[0],
      launches: updatedLaunches,
      launchCount: updatedLaunches.length,
      amount: updatedLaunches.reduce((total, launch) => total + launch.amount, 0),
    };
    vi.spyOn(lotService, 'search')
      .mockReturnValueOnce(of(mockLots))
      .mockReturnValue(of([updatedLot, ...mockLots.slice(1)]));
    vi.spyOn(lotService, 'saveLaunches').mockReturnValue(of(updatedLot));
    fixture.detectChanges();

    const dialog = fixture.debugElement.injector.get(MatDialog);
    const closedWithLaunches = {
      afterClosed: () => of(updatedLaunches),
    } as MatDialogRef<LaunchDialogComponent, Launch[]>;
    const closedWithoutChanges = {
      afterClosed: () => of(undefined),
    } as MatDialogRef<LaunchDialogComponent, Launch[]>;
    const openDialog = vi
      .spyOn(dialog, 'open')
      .mockReturnValueOnce(closedWithLaunches)
      .mockReturnValueOnce(closedWithoutChanges);

    component.selectedLots.set([mockLots[0]]);
    component.onIncludeLaunch();
    expect(component.selectedLots()).toEqual([]);

    component.onIncludeLaunch();

    expect(openDialog).toHaveBeenCalledTimes(2);
    expect(openDialog).toHaveBeenNthCalledWith(
      2,
      LaunchDialogComponent,
      expect.objectContaining({ data: { initialLaunches: [] } }),
    );
  });

  it('should report create-lot errors without changing the table', () => {
    const search = vi.spyOn(lotService, 'search').mockReturnValue(of(mockLots));
    vi.spyOn(lotService, 'createLot').mockReturnValue(
      throwError(() => new Error('mock create failure')),
    );
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    fixture.detectChanges();

    const dialog = fixture.debugElement.injector.get(MatDialog);
    vi.spyOn(dialog, 'open').mockReturnValue({
      afterClosed: () => of([mockLaunches[0]]),
    } as MatDialogRef<LaunchDialogComponent, Launch[]>);

    component.onIncludeLaunch();

    expect(component.operationError()).toBe('Não foi possível incluir o lote. Tente novamente.');
    expect(search).toHaveBeenCalledOnce();
    expect(component.tableData()).toEqual(mockLots);
    consoleError.mockRestore();
  });

  it('should gate single-lot actions by the exact selection count', () => {
    vi.spyOn(lotService, 'search').mockReturnValue(of(mockLots));
    const expectActionStates = (singleLotActionsDisabled: boolean): void => {
      fixture.detectChanges();
      const getButton = (label: string): HTMLButtonElement =>
        fixture.nativeElement.querySelector(`button[aria-label="${label}"]`) as HTMLButtonElement;

      expect(getButton('Confirmar lotes selecionados').disabled).toBe(false);
      expect(getButton('Enviar lotes selecionados').disabled).toBe(false);
      expect(getButton('Excluir lote selecionado').disabled).toBe(singleLotActionsDisabled);
      expect(getButton('Alterar lote selecionado').disabled).toBe(singleLotActionsDisabled);
      expect(getButton('Visualizar lote selecionado').disabled).toBe(singleLotActionsDisabled);
      expect(getButton('Visualizar justificativa').disabled).toBe(false);
      expect(getButton('Incluir novo lote').disabled).toBe(false);
    };

    fixture.detectChanges();
    expectActionStates(true);

    component.selectedLots.set([mockLots[0]]);
    expectActionStates(false);

    component.selectedLots.set([mockLots[0], mockLots[1]]);
    expectActionStates(true);
  });

  it('should prevent another status update while a mutation is pending', () => {
    const pendingUpdate = new Subject<Lot[]>();
    const search = vi.spyOn(lotService, 'search').mockReturnValue(of(mockLots));
    const updateStatus = vi.spyOn(lotService, 'updateStatus').mockReturnValue(pendingUpdate);
    fixture.detectChanges();
    component.selectedLots.set([mockLots[0]]);

    component.onConfirmSelected();

    expect(component.isMutating()).toBe(true);
    expect(component.canUpdateSelectedStatus()).toBe(false);

    component.onSendSelected();

    expect(updateStatus).toHaveBeenCalledOnce();

    pendingUpdate.next([mockLots[0]]);
    pendingUpdate.complete();

    expect(component.isMutating()).toBe(false);
    expect(component.selectedLots()).toEqual([]);
    expect(search).toHaveBeenCalledTimes(2);
  });

  it('should keep current results visible when a mutation fails', () => {
    vi.spyOn(lotService, 'search').mockReturnValue(of(mockLots));
    vi.spyOn(lotService, 'updateStatus').mockReturnValue(
      throwError(() => new Error('mock failure')),
    );
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    fixture.detectChanges();
    component.selectedLots.set([mockLots[0]]);

    component.onConfirmSelected();
    fixture.detectChanges();

    expect(component.operationError()).toContain('Não foi possível atualizar');
    expect(component.searchError()).toBe('');
    expect(component.tableData()).toEqual(mockLots);
    expect(fixture.nativeElement.querySelector('app-table')).not.toBeNull();
    expect(component.selectedLots()).toEqual([mockLots[0]]);
    consoleError.mockRestore();
  });

  it('should confirm selected lots and refresh the table', () => {
    const confirmedLot: Lot = { ...mockLots[2], status: 'Confirmado' };
    const search = vi
      .spyOn(lotService, 'search')
      .mockReturnValueOnce(of(mockLots))
      .mockReturnValueOnce(of([confirmedLot]));
    const updateStatus = vi.spyOn(lotService, 'updateStatus').mockReturnValue(of([confirmedLot]));
    fixture.detectChanges();
    component.selectedLots.set([mockLots[2]]);

    component.onConfirmSelected();

    expect(updateStatus).toHaveBeenCalledWith([mockLots[2].id], 'Confirmado');
    expect(search).toHaveBeenCalledTimes(2);
    expect(component.tableData()).toEqual([confirmedLot]);
    expect(component.selectedLots()).toEqual([]);
  });

  it('should send selected lots and refresh the table', () => {
    const sentLot: Lot = { ...mockLots[2], status: 'Enviado' };
    const search = vi
      .spyOn(lotService, 'search')
      .mockReturnValueOnce(of(mockLots))
      .mockReturnValueOnce(of([sentLot]));
    const updateStatus = vi.spyOn(lotService, 'updateStatus').mockReturnValue(of([sentLot]));
    fixture.detectChanges();
    component.selectedLots.set([mockLots[2]]);

    component.onSendSelected();

    expect(updateStatus).toHaveBeenCalledWith([mockLots[2].id], 'Enviado');
    expect(search).toHaveBeenCalledTimes(2);
    expect(component.tableData()).toEqual([sentLot]);
    expect(component.selectedLots()).toEqual([]);
  });

  it('should delete one selected lot and refresh the table', () => {
    const remainingLots = mockLots.slice(1);
    const search = vi
      .spyOn(lotService, 'search')
      .mockReturnValueOnce(of(mockLots))
      .mockReturnValueOnce(of(remainingLots));
    const deleteLot = vi.spyOn(lotService, 'deleteLot').mockReturnValue(of(undefined));
    fixture.detectChanges();
    component.selectedLots.set([mockLots[0]]);

    component.onDeleteSelected();

    expect(deleteLot).toHaveBeenCalledWith(mockLots[0].id);
    expect(search).toHaveBeenCalledTimes(2);
    expect(component.tableData()).toEqual(remainingLots);
    expect(component.selectedLots()).toEqual([]);
  });

  it('should unsubscribe the active search when destroyed', () => {
    const pendingSearch = new Subject<Lot[]>();
    const searchFinalized = vi.fn();
    vi.spyOn(lotService, 'search').mockReturnValue(pendingSearch.pipe(finalize(searchFinalized)));
    fixture.detectChanges();

    fixture.destroy();

    expect(searchFinalized).toHaveBeenCalledOnce();
  });
});
