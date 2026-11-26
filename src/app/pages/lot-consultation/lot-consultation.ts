import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { EMPTY, Observable, Subject, finalize } from 'rxjs';
import { catchError, switchMap, tap } from 'rxjs/operators';
import {
  FilterRow,
  FilterValues,
  LaunchDialogData,
  Lot,
  LotFilter,
  LotStatus,
  Launch,
  TableColumn,
  TableRowSelectionEvent,
  institutionOptions,
  lotStatusOptions,
} from '../../models';
import { FiltersComponent } from '../../components/filters/filters.component';
import { LaunchDialogComponent } from '../../components/launch-dialog/launch-dialog.component';
import { LotTableComponent } from '../../components/table/table.component';
import { toLotFilter } from '../../mappers/lot-filter.mapper';
import { LotService } from '../../services/lot/lot.service';

@Component({
  selector: 'app-lot-consultation',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatIconModule,
    MatDialogModule,
    FiltersComponent,
    LotTableComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './lot-consultation.html',
  styleUrl: './lot-consultation.scss',
})
export class LotConsultation implements OnInit {
  private readonly lotService = inject(LotService);
  private readonly dialog = inject(MatDialog);
  private readonly destroyRef = inject(DestroyRef);
  private readonly searchRequests = new Subject<LotFilter>();
  private currentFilters: LotFilter = {};
  private readonly inMemoryLaunches = signal<Launch[]>([]);

  filterRows: FilterRow[] = [
    {
      fields: [
        {
          key: 'responsibleInstitution',
          label: 'Instituição Resp.',
          type: 'text',
          placeholder: 'Digite a instituição responsável',
        },
        {
          key: 'institution',
          label: 'Instituição',
          type: 'select',
          options: institutionOptions,
        },
        {
          key: 'status',
          label: 'Situação Lote',
          type: 'select',
          options: lotStatusOptions,
        },
      ],
    },
    {
      fields: [
        {
          key: 'lotIdFrom',
          label: 'ID Lote De',
          type: 'number',
          placeholder: 'De',
          width: '150px',
          min: 0,
        },
        {
          key: 'lotIdTo',
          label: 'ID Lote Até',
          type: 'number',
          placeholder: 'Até',
          width: '150px',
          min: 0,
        },
        {
          key: 'amountFrom',
          label: 'Valor Lote De',
          type: 'number',
          mask: 'currency-brl',
          placeholder: 'De',
          width: '150px',
          min: 0,
        },
        {
          key: 'amountTo',
          label: 'Valor Lote Até',
          type: 'number',
          mask: 'currency-brl',
          placeholder: 'Até',
          width: '150px',
          min: 0,
        },
      ],
    },
    {
      fields: [
        {
          key: 'entryDate',
          label: 'Data Entrada',
          type: 'daterange',
        },
      ],
    },
  ];

  tableColumns: TableColumn[] = [
    { key: 'id', label: 'ID Lote', type: 'text', width: '80px' },
    { key: 'entryDate', label: 'Data Entrada', type: 'date', width: '120px' },
    {
      key: 'amount',
      label: 'Valor',
      type: 'currency',
      align: 'right',
      width: '120px',
    },
    {
      key: 'launchCount',
      label: 'Quant. Lançamentos',
      type: 'text',
      align: 'center',
      width: '140px',
    },
    {
      key: 'registrationUser',
      label: 'Usuário Registro',
      type: 'text',
      width: '150px',
    },
    {
      key: 'approvalUser',
      label: 'Usuário Aprovação',
      type: 'text',
      width: '150px',
    },
    {
      key: 'status',
      label: 'Situação Lote',
      type: 'status',
      width: '120px',
    },
    {
      key: 'statusDateTime',
      label: 'Data/Hora Situação Lote',
      type: 'datetime',
      width: '180px',
    },
  ];

  tableData = signal<Lot[]>([]);
  selectedLots = signal<Lot[]>([]);
  hasExactlyOneSelectedLot = computed(() => this.selectedLots().length === 1);
  isLoading = signal(false);
  isMutating = signal(false);
  isBusy = computed(() => this.isLoading() || this.isMutating());
  canUpdateSelectedStatus = computed(() => this.selectedLots().length > 0 && !this.isBusy());
  searchError = signal('');
  operationError = signal('');

  ngOnInit(): void {
    this.searchRequests
      .pipe(
        switchMap((filters) => {
          this.selectedLots.set([]);
          this.searchError.set('');
          this.isLoading.set(true);

          return this.lotService.search(filters).pipe(
            catchError((error: unknown) => {
              console.error('Não foi possível pesquisar os lotes.', error);
              this.searchError.set('Não foi possível pesquisar os lotes. Tente novamente.');
              return EMPTY;
            }),
            finalize(() => this.isLoading.set(false)),
          );
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((lots) => this.tableData.set(lots));

    this.searchLots({});
  }

  onFilterSearch(values: FilterValues): void {
    this.searchLots(toLotFilter(values));
  }

  onFilterReset(): void {
    this.searchLots({});
  }

  onIncludeLaunch(): void {
    const selectedLots = this.selectedLots();
    const targetLot = selectedLots.length === 1 ? selectedLots[0] : null;
    const initialLaunches = targetLot?.launches ?? this.inMemoryLaunches();
    const dialogRef = this.dialog.open<LaunchDialogComponent, LaunchDialogData, Launch[]>(
      LaunchDialogComponent,
      {
        width: '1000px',
        maxWidth: '96vw',
        maxHeight: '90vh',
        panelClass: 'launch-dialog-panel',
        data: { initialLaunches },
      },
    );

    dialogRef
      .afterClosed()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((launches) => {
        if (!launches) {
          return;
        }

        this.inMemoryLaunches.set(launches.map((launch) => ({ ...launch })));
        if (targetLot) {
          this.tableData.update((lots) =>
            lots.map((lot) =>
              lot.id === targetLot.id
                ? {
                    ...lot,
                    launches: launches.map((launch) => ({ ...launch })),
                    launchCount: launches.length,
                  }
                : lot,
            ),
          );
          this.selectedLots.set([]);
          return;
        }

        this.isMutating.set(true);
        this.operationError.set('');
        this.lotService
          .createLot(launches)
          .pipe(
            tap(() => {
              this.inMemoryLaunches.set([]);
              this.searchLots(this.currentFilters);
            }),
            catchError((error: unknown) => {
              console.error('Não foi possível incluir o lote.', error);
              this.operationError.set('Não foi possível incluir o lote. Tente novamente.');
              return EMPTY;
            }),
            finalize(() => this.isMutating.set(false)),
            takeUntilDestroyed(this.destroyRef),
          )
          .subscribe();
      });
  }

  onRowSelectionChange(event: TableRowSelectionEvent): void {
    this.selectedLots.set(event.selectedRows);
  }

  private searchLots(filters: LotFilter): void {
    this.currentFilters = filters;
    this.searchRequests.next(filters);
  }

  onConfirmSelected(): void {
    this.updateSelectedStatus('Confirmado');
  }

  onSendSelected(): void {
    this.updateSelectedStatus('Enviado');
  }

  onDeleteSelected(): void {
    if (!this.hasExactlyOneSelectedLot() || this.isBusy()) {
      return;
    }

    const selectedId = this.selectedLots()[0].id;
    this.runLotOperation(
      this.lotService.deleteLot(selectedId),
      'Não foi possível excluir o lote. Tente novamente.',
    );
  }

  private updateSelectedStatus(status: LotStatus): void {
    if (!this.canUpdateSelectedStatus()) {
      return;
    }

    const selectedLots = this.selectedLots();
    const selectedIds = selectedLots.map((lot) => lot.id);
    this.runLotOperation(
      this.lotService.updateStatus(selectedIds, status),
      'Não foi possível atualizar a situação dos lotes. Tente novamente.',
    );
  }

  private runLotOperation<T>(operation: Observable<T>, errorMessage: string): void {
    if (this.isBusy()) {
      return;
    }

    this.operationError.set('');
    this.isMutating.set(true);
    operation
      .pipe(
        catchError((error: unknown) => {
          console.error(errorMessage, error);
          this.operationError.set(errorMessage);
          return EMPTY;
        }),
        tap(() => this.searchLots(this.currentFilters)),
        finalize(() => this.isMutating.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe();
  }
}
