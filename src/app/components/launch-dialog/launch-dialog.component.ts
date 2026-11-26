import { CommonModule } from '@angular/common';
import { Component, DestroyRef, ViewChild, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  FormControl,
  FormGroup,
  FormGroupDirective,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import {
  EMPTY,
  Subject,
  catchError,
  debounceTime,
  distinctUntilChanged,
  finalize,
  of,
  switchMap,
} from 'rxjs';
import {
  CheckingAccount,
  CscEvent,
  Launch,
  LaunchAttachment,
  LaunchDialogData,
  LaunchStatus,
  LaunchStatusLabel,
  ResolvedCheckingAccount,
  launchHistoryOptions,
  paOptions,
} from '../../models';
import { CheckingAccountService } from '../../services/checking-account/checking-account.service';
import { EventSearchDialogComponent } from '../event-search-dialog/event-search-dialog.component';
import { BrlCurrencyMaskDirective } from '../filters/brl-currency-mask.directive';

@Component({
  selector: 'app-launch-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatAutocompleteModule,
    MatCheckboxModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatSelectModule,
    BrlCurrencyMaskDirective,
  ],
  templateUrl: './launch-dialog.component.html',
  styleUrl: './launch-dialog.component.scss',
})
export class LaunchDialogComponent {
  @ViewChild(FormGroupDirective) private formDirective?: FormGroupDirective;

  private readonly checkingAccountService = inject(CheckingAccountService);
  private readonly dialog = inject(MatDialog);
  private readonly destroyRef = inject(DestroyRef);
  private readonly dialogRef = inject(MatDialogRef<LaunchDialogComponent, Launch[]>);
  private readonly lookupRequests = new Subject<string | null>();
  private readonly data = inject<LaunchDialogData>(MAT_DIALOG_DATA);

  readonly historyOptions = launchHistoryOptions;
  readonly paSelectOptions = paOptions;
  readonly accountSuggestions = signal<CheckingAccount[]>([]);
  private readonly currencyFormatter = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
  readonly launches = signal<Launch[]>(this.data.initialLaunches.map((launch) => ({ ...launch })));
  readonly selectedLaunchId = signal<number | null>(null);
  readonly editingLaunchId = signal<number | null>(null);
  readonly isViewing = signal(false);
  readonly isLookingUpAccount = signal(false);
  readonly lookupError = signal('');
  readonly resolvedAccount = signal<ResolvedCheckingAccount | null>(null);
  readonly selectedCscEvent = signal<CscEvent | null>(null);
  readonly attachments = signal<LaunchAttachment[]>([]);
  readonly selectedAttachmentId = signal<number | null>(null);
  readonly selectedAttachment = computed(
    () =>
      this.attachments().find((attachment) => attachment.id === this.selectedAttachmentId()) ??
      null,
  );
  readonly attachmentPreviewUrl = signal<string | null>(null);
  readonly keepDataOnScreen = signal(false);
  readonly selectedLaunch = computed(
    () => this.launches().find((launch) => launch.id === this.selectedLaunchId()) ?? null,
  );
  readonly attachmentDescription = new FormControl('', { nonNullable: true });

  readonly form = new FormGroup({
    checkingAccount: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    amount: new FormControl<number | null>(null, [Validators.required, Validators.min(0.01)]),
    history: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    reversal: new FormControl(false, { nonNullable: true }),
    document: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    description: new FormControl('', { nonNullable: true }),
    status: new FormControl<LaunchStatusLabel>(
      { value: 'Pendente', disabled: true },
      { nonNullable: true },
    ),
    pa: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    eventId: new FormControl<number | null>(null),
    eventDescription: new FormControl({ value: '', disabled: true }, { nonNullable: true }),
    complementaryHistory: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    cscStatus: new FormControl(
      { value: 'Aguardando Processamento CCO', disabled: true },
      { nonNullable: true },
    ),
    cscDocumentId: new FormControl('', { nonNullable: true }),
  });

  constructor() {
    this.destroyRef.onDestroy(() => this.clearAttachmentPreview());

    this.form.controls.checkingAccount.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.resolvedAccount.set(null);
        this.lookupError.set('');
        this.lookupRequests.next(null);
      });

    this.form.controls.checkingAccount.valueChanges
      .pipe(
        debounceTime(200),
        distinctUntilChanged(),
        switchMap((query) =>
          query.trim().length < 2
            ? of([])
            : this.checkingAccountService.searchByNumberPrefix(query),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((accounts) => this.accountSuggestions.set(accounts));

    this.lookupRequests
      .pipe(
        switchMap((accountNumber) => {
          if (accountNumber === null) {
            this.isLookingUpAccount.set(false);
            return EMPTY;
          }

          this.isLookingUpAccount.set(true);
          this.lookupError.set('');

          return this.checkingAccountService.findByNumber(accountNumber).pipe(
            catchError((error: unknown) => {
              console.error('Não foi possível pesquisar a conta corrente.', error);
              this.lookupError.set('Não foi possível pesquisar a conta. Tente novamente.');
              return of(null);
            }),
            finalize(() => this.isLookingUpAccount.set(false)),
          );
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((account) => {
        if (account) {
          this.resolvedAccount.set({
            accountNumber: account.accountNumber,
            accountHolder: account.accountHolder,
            branch: account.branch,
          });
          this.lookupError.set('');
          return;
        }

        if (!this.lookupError()) {
          this.lookupError.set('Conta corrente não encontrada.');
        }
      });
  }

  get canSubmitLaunch(): boolean {
    const accountNumber = this.form.controls.checkingAccount.value.trim();
    return (
      this.form.valid &&
      !this.isViewing() &&
      !this.isLookingUpAccount() &&
      this.resolvedAccount()?.accountNumber === accountNumber
    );
  }

  get canCommitDialog(): boolean {
    return this.launches().length > 0 || this.canSubmitLaunch;
  }

  lookupCheckingAccount(): void {
    const accountNumber = this.form.controls.checkingAccount.value.trim();
    if (!accountNumber) {
      this.form.controls.checkingAccount.markAsTouched();
      this.lookupError.set('Informe a conta corrente para pesquisar.');
      return;
    }

    this.lookupRequests.next(accountNumber);
  }

  selectAccountSuggestion(accountNumber: string): void {
    if (this.isViewing()) {
      return;
    }

    const account = this.accountSuggestions().find(
      (suggestion) => suggestion.accountNumber === accountNumber,
    );
    if (!account) {
      return;
    }

    this.form.controls.checkingAccount.setValue(account.accountNumber);
    this.resolvedAccount.set({
      accountNumber: account.accountNumber,
      accountHolder: account.accountHolder,
      branch: account.branch,
    });
    this.lookupError.set('');
  }

  onAddLaunch(): void {
    if (!this.canSubmitLaunch) {
      this.form.markAllAsTouched();
      return;
    }

    const account = this.resolvedAccount();
    if (!account) {
      return;
    }

    const formValue = this.form.getRawValue();
    if (formValue.amount === null) {
      this.form.controls.amount.markAsTouched();
      return;
    }

    const editingId = this.editingLaunchId();
    const launch: Launch = {
      id: editingId ?? this.nextLaunchId(),
      checkingAccount: account.accountNumber,
      accountHolder: account.accountHolder,
      amount: formValue.amount,
      history: formValue.history,
      reversal: formValue.reversal,
      document: formValue.document.trim(),
      description: formValue.description.trim(),
      status: this.getLaunchStatus(formValue.status),
      branch: account.branch,
      pa: formValue.pa || undefined,
      cscEvent: this.selectedCscEvent() ?? undefined,
      complementaryHistory: formValue.complementaryHistory.trim(),
      cscDocumentId: formValue.cscDocumentId.trim() || undefined,
      attachments: this.attachments().map((attachment) => ({ ...attachment })),
    };

    if (editingId === null) {
      this.launches.update((current) => [...current, launch]);
    } else {
      this.launches.update((current) =>
        current.map((item) => (item.id === editingId ? launch : item)),
      );
    }

    this.selectedLaunchId.set(launch.id);
    if (this.keepDataOnScreen()) {
      this.editingLaunchId.set(null);
      this.isViewing.set(false);
      this.selectedLaunchId.set(null);
      this.form.markAsPristine();
      return;
    }

    this.resetForm();
  }

  openEventSearch(): void {
    const dialogRef = this.dialog.open(EventSearchDialogComponent, {
      width: '760px',
      maxWidth: '95vw',
      maxHeight: '80vh',
    });

    dialogRef
      .afterClosed()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((event) => {
        if (!event) {
          return;
        }

        this.selectedCscEvent.set(event);
        this.form.patchValue(
          {
            eventId: event.id,
            eventDescription: event.description,
          },
          { emitEvent: false },
        );
      });
  }

  onAttachmentFileSelected(event: Event): void {
    const input = event.currentTarget;
    if (!(input instanceof HTMLInputElement)) {
      return;
    }

    const file = input.files?.item(0);
    if (file) {
      this.addAttachment(file);
    }
    input.value = '';
  }

  addAttachment(file: File): void {
    const attachment: LaunchAttachment = {
      id: this.nextAttachmentId(),
      file,
      fileName: file.name,
      description: this.attachmentDescription.value.trim(),
      includedAt: new Intl.DateTimeFormat('pt-BR', {
        dateStyle: 'short',
        timeStyle: 'short',
      }).format(new Date()),
      userId: 'USUARIO ATUAL',
    };

    this.attachments.update((current) => [...current, attachment]);
    this.selectedAttachmentId.set(attachment.id);
    this.attachmentDescription.reset();
  }

  selectAttachment(attachment: LaunchAttachment): void {
    this.selectedAttachmentId.set(attachment.id);
    this.clearAttachmentPreview();
  }

  viewSelectedAttachment(): void {
    const attachment = this.selectedAttachment();
    if (!attachment) {
      return;
    }

    this.clearAttachmentPreview();
    this.attachmentPreviewUrl.set(URL.createObjectURL(attachment.file));
  }

  deleteSelectedAttachment(): void {
    const attachment = this.selectedAttachment();
    if (!attachment) {
      return;
    }

    this.attachments.update((current) => current.filter((item) => item.id !== attachment.id));
    this.selectedAttachmentId.set(null);
    this.clearAttachmentPreview();
  }

  includeAndClose(): void {
    if (this.form.dirty) {
      if (!this.canSubmitLaunch) {
        this.form.markAllAsTouched();
        return;
      }
      this.onAddLaunch();
    }

    if (this.launches().length > 0) {
      this.dialogRef.close(this.launches());
    }
  }

  selectLaunch(launch: Launch): void {
    if (
      this.selectedLaunchId() !== launch.id &&
      (this.editingLaunchId() !== null || this.isViewing())
    ) {
      this.resetForm();
    }
    this.selectedLaunchId.set(launch.id);
  }

  viewSelectedLaunch(): void {
    const launch = this.selectedLaunch();
    if (launch) {
      this.loadLaunch(launch, true);
    }
  }

  editSelectedLaunch(): void {
    const launch = this.selectedLaunch();
    if (launch) {
      this.loadLaunch(launch, false);
    }
  }

  deleteSelectedLaunch(): void {
    const launch = this.selectedLaunch();
    if (!launch) {
      return;
    }

    this.launches.update((current) => current.filter((item) => item.id !== launch.id));
    this.selectedLaunchId.set(null);
    if (this.editingLaunchId() === launch.id || this.isViewing()) {
      this.resetForm();
    }
  }

  duplicateSelectedLaunch(): void {
    const launch = this.selectedLaunch();
    if (launch) {
      this.loadLaunch(launch, false, false);
    }
  }

  getStatusLabel(status: LaunchStatus): LaunchStatusLabel {
    switch (status) {
      case 'Pending':
        return 'Pendente';
      case 'Confirmed':
        return 'Confirmado';
      case 'Cancelled':
        return 'Cancelado';
    }
  }

  formatAmount(amount: number): string {
    return this.currencyFormatter.format(amount);
  }

  formatEventDate(value?: string): string {
    if (!value) {
      return '-';
    }

    const [year, month, day] = value.split('-').map(Number);
    return new Intl.DateTimeFormat('pt-BR').format(new Date(year, month - 1, day));
  }

  private getLaunchStatus(status: LaunchStatusLabel): LaunchStatus {
    switch (status) {
      case 'Pendente':
        return 'Pending';
      case 'Confirmado':
        return 'Confirmed';
      case 'Cancelado':
        return 'Cancelled';
    }
  }

  close(): void {
    this.dialogRef.close();
  }

  private loadLaunch(launch: Launch, readOnly: boolean, editing = true): void {
    this.form.enable({ emitEvent: false });
    this.form.patchValue(
      {
        checkingAccount: launch.checkingAccount,
        amount: launch.amount,
        history: launch.history,
        reversal: launch.reversal,
        document: launch.document,
        description: launch.description,
        status: this.getStatusLabel(launch.status),
        pa: launch.pa ?? '',
        eventId: launch.cscEvent?.id ?? null,
        eventDescription: launch.cscEvent?.description ?? '',
        complementaryHistory: launch.complementaryHistory ?? '',
        cscStatus: 'Aguardando Processamento CCO',
        cscDocumentId: launch.cscDocumentId ?? '',
      },
      { emitEvent: false },
    );
    this.form.controls.status.disable({ emitEvent: false });
    this.form.controls.eventDescription.disable({ emitEvent: false });
    this.form.controls.cscStatus.disable({ emitEvent: false });
    this.selectedCscEvent.set(launch.cscEvent ?? null);
    this.attachments.set((launch.attachments ?? []).map((attachment) => ({ ...attachment })));
    this.selectedAttachmentId.set(null);
    this.resolvedAccount.set({
      accountNumber: launch.checkingAccount,
      accountHolder: launch.accountHolder,
      branch: launch.branch,
    });
    this.accountSuggestions.set([]);
    this.editingLaunchId.set(editing ? launch.id : null);
    this.isViewing.set(readOnly);

    if (readOnly) {
      this.form.disable({ emitEvent: false });
    }
  }

  private resetForm(): void {
    this.form.enable({ emitEvent: false });
    const initialValue = {
      checkingAccount: '',
      amount: null,
      history: '',
      reversal: false,
      document: '',
      description: '',
      status: 'Pendente' as const,
      pa: '',
      eventId: null,
      eventDescription: '',
      complementaryHistory: '',
      cscStatus: 'Aguardando Processamento CCO',
      cscDocumentId: '',
    };
    if (this.formDirective) {
      this.formDirective.resetForm(initialValue, { emitEvent: false });
    } else {
      this.form.reset(initialValue, { emitEvent: false });
    }
    this.form.controls.status.disable({ emitEvent: false });
    this.form.controls.eventDescription.disable({ emitEvent: false });
    this.form.controls.cscStatus.disable({ emitEvent: false });
    this.resolvedAccount.set(null);
    this.accountSuggestions.set([]);
    this.selectedCscEvent.set(null);
    this.attachments.set([]);
    this.selectedAttachmentId.set(null);
    this.attachmentDescription.reset();
    this.clearAttachmentPreview();
    this.lookupError.set('');
    this.editingLaunchId.set(null);
    this.isViewing.set(false);
  }

  private nextLaunchId(): number {
    return Math.max(0, ...this.launches().map((launch) => launch.id)) + 1;
  }

  private nextAttachmentId(): number {
    return Math.max(0, ...this.attachments().map((attachment) => attachment.id)) + 1;
  }

  private clearAttachmentPreview(): void {
    const url = this.attachmentPreviewUrl();
    if (url) {
      URL.revokeObjectURL(url);
      this.attachmentPreviewUrl.set(null);
    }
  }
}
