import { registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LOCALE_ID } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { of } from 'rxjs';
import { CheckingAccountService } from '../../services/checking-account/checking-account.service';
import { mockLaunches } from '../../models';
import { mockCheckingAccounts } from '../../mocks/checking-account.mock';
import { mockCscEvents } from '../../mocks/csc-event.mock';
import { LaunchDialogComponent } from './launch-dialog.component';

registerLocaleData(localePt);

describe('LaunchDialogComponent', () => {
  let fixture: ComponentFixture<LaunchDialogComponent>;
  let component: LaunchDialogComponent;
  let checkingAccountService: CheckingAccountService;
  let dialogRef: { close: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    dialogRef = { close: vi.fn() };
    await TestBed.configureTestingModule({
      imports: [LaunchDialogComponent],
      providers: [
        { provide: MAT_DIALOG_DATA, useValue: { initialLaunches: [] } },
        { provide: MatDialogRef, useValue: dialogRef },
        { provide: LOCALE_ID, useValue: 'pt-BR' },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(LaunchDialogComponent);
    component = fixture.componentInstance;
    checkingAccountService = TestBed.inject(CheckingAccountService);
    fixture.detectChanges();
  });

  it('should initialize with a read-only pending status and an invalid form', () => {
    expect(component.form.controls.status.value).toBe('Pendente');
    expect(component.form.controls.status.disabled).toBe(true);
    expect(component.canSubmitLaunch).toBe(false);
    expect(
      (fixture.nativeElement.querySelector('button[type="submit"]') as HTMLButtonElement).disabled,
    ).toBe(true);
  });

  it('should find an account and add a valid launch to the in-memory grid', () => {
    vi.spyOn(checkingAccountService, 'findByNumber').mockReturnValue(
      of({
        id: '1',
        accountNumber: '0001234',
        accountHolder: 'Empresa ABC Ltda',
        branch: '0001',
        institution: 'Banco do Brasil',
      }),
    );
    component.form.controls.checkingAccount.setValue('0001234');
    component.lookupCheckingAccount();
    component.form.controls.amount.setValue(125.5);
    component.form.controls.history.setValue('Lançamento Manual');
    component.form.controls.document.setValue('DOC-100');
    component.form.controls.pa.setValue('PA001');
    component.form.controls.complementaryHistory.setValue('Pagamento mensal');
    component.form.controls.cscDocumentId.setValue('CSC-200');
    component.selectedCscEvent.set(mockCscEvents[0]);
    component.addAttachment(new File(['document'], 'comprovante.pdf', { type: 'application/pdf' }));

    expect(component.resolvedAccount()?.accountHolder).toBe('Empresa ABC Ltda');
    expect(component.canSubmitLaunch).toBe(true);

    component.onAddLaunch();
    fixture.detectChanges();

    expect(component.launches()).toHaveLength(1);
    expect(component.launches()[0]).toMatchObject({
      checkingAccount: '0001234',
      accountHolder: 'Empresa ABC Ltda',
      amount: 125.5,
      history: 'Lançamento Manual',
      document: 'DOC-100',
      status: 'Pending',
      branch: '0001',
      pa: 'PA001',
      cscEvent: mockCscEvents[0],
      complementaryHistory: 'Pagamento mensal',
      cscDocumentId: 'CSC-200',
      attachments: [{ fileName: 'comprovante.pdf' }],
    });
    expect(component.attachments()).toEqual([]);
    expect(fixture.nativeElement.textContent).toContain('Empresa ABC Ltda');
    expect(fixture.nativeElement.textContent.replace(/\u00a0/g, ' ')).toContain('R$ 125,50');
  });

  it('should resolve the selected checking account suggestion', () => {
    const account = mockCheckingAccounts[0];
    component.accountSuggestions.set([account]);

    component.selectAccountSuggestion(account.accountNumber);

    expect(component.form.controls.checkingAccount.value).toBe(account.accountNumber);
    expect(component.resolvedAccount()).toMatchObject({
      accountNumber: account.accountNumber,
      accountHolder: account.accountHolder,
      branch: account.branch,
    });
    expect(component.form.controls.checkingAccount.value).toBe('0001234');
  });

  it('should retain entered values after inclusion when keep-data is enabled', () => {
    vi.spyOn(checkingAccountService, 'findByNumber').mockReturnValue(
      of({
        id: '1',
        accountNumber: '0001234',
        accountHolder: 'Empresa ABC Ltda',
        branch: '0001',
        institution: 'Banco do Brasil',
      }),
    );
    component.keepDataOnScreen.set(true);
    component.form.controls.checkingAccount.setValue('0001234');
    component.lookupCheckingAccount();
    component.form.controls.amount.setValue(125.5);
    component.form.controls.history.setValue('Lançamento Manual');
    component.form.controls.document.setValue('DOC-100');
    component.form.controls.pa.setValue('PA001');
    component.form.controls.complementaryHistory.setValue('Pagamento mensal');

    component.onAddLaunch();

    expect(component.launches()).toHaveLength(1);
    expect(component.form.controls.checkingAccount.value).toBe('0001234');
    expect(component.form.controls.amount.value).toBe(125.5);
    expect(component.form.pristine).toBe(true);

    component.includeAndClose();

    expect(component.launches()).toHaveLength(1);
    expect(dialogRef.close).toHaveBeenCalledWith(component.launches());
  });

  it('should not add a launch with a zero amount', () => {
    vi.spyOn(checkingAccountService, 'findByNumber').mockReturnValue(
      of({
        id: '1',
        accountNumber: '0001234',
        accountHolder: 'Empresa ABC Ltda',
        branch: '0001',
        institution: 'Banco do Brasil',
      }),
    );
    component.form.controls.checkingAccount.setValue('0001234');
    component.lookupCheckingAccount();
    component.form.controls.amount.setValue(0);
    component.form.controls.history.setValue('Lançamento Manual');
    component.form.controls.document.setValue('DOC-100');

    expect(component.canSubmitLaunch).toBe(false);
    component.onAddLaunch();

    expect(component.launches()).toEqual([]);
    expect(component.form.controls.amount.hasError('min')).toBe(true);
  });

  it('should require PA and complementary history', () => {
    component.form.controls.pa.setValue('');
    component.form.controls.complementaryHistory.setValue('');

    expect(component.form.controls.pa.hasError('required')).toBe(true);
    expect(component.form.controls.complementaryHistory.hasError('required')).toBe(true);
    expect(component.canSubmitLaunch).toBe(false);
  });

  it('should not close when the current form has invalid unsaved data', () => {
    component.form.controls.checkingAccount.setValue('0001234');
    component.form.controls.checkingAccount.markAsDirty();

    component.includeAndClose();

    expect(dialogRef.close).not.toHaveBeenCalled();
    expect(component.form.controls.checkingAccount.touched).toBe(true);
  });

  it('should include attachments with their metadata and allow removing the selection', () => {
    const file = new File(['document'], 'comprovante.pdf', { type: 'application/pdf' });
    component.attachmentDescription.setValue('Comprovante da operação');

    component.addAttachment(file);

    expect(component.attachments()).toHaveLength(1);
    expect(component.attachments()[0]).toMatchObject({
      file,
      fileName: 'comprovante.pdf',
      description: 'Comprovante da operação',
      userId: 'USUARIO ATUAL',
    });

    component.selectAttachment(component.attachments()[0]);
    component.deleteSelectedAttachment();

    expect(component.attachments()).toEqual([]);
    expect(component.selectedAttachment()).toBeNull();
  });

  it('should report when the account number cannot be found', () => {
    vi.spyOn(checkingAccountService, 'findByNumber').mockReturnValue(of(null));
    component.form.controls.checkingAccount.setValue('9999999');

    component.lookupCheckingAccount();

    expect(component.resolvedAccount()).toBeNull();
    expect(component.lookupError()).toBe('Conta corrente não encontrada.');
    expect(component.canSubmitLaunch).toBe(false);
  });

  it('should support viewing, editing, duplicating, and deleting selected launches', () => {
    const launch = mockLaunches[0];
    component.launches.set([{ ...launch }]);
    component.selectLaunch(launch);

    component.viewSelectedLaunch();

    expect(component.isViewing()).toBe(true);
    expect(component.form.disabled).toBe(true);

    component.editSelectedLaunch();

    expect(component.isViewing()).toBe(false);
    expect(component.editingLaunchId()).toBe(launch.id);
    expect(component.form.controls.checkingAccount.value).toBe(launch.checkingAccount);

    component.duplicateSelectedLaunch();

    expect(component.editingLaunchId()).toBeNull();
    expect(component.form.controls.document.value).toBe(launch.document);

    component.deleteSelectedLaunch();

    expect(component.launches()).toEqual([]);
    expect(component.selectedLaunch()).toBeNull();
  });

  it('should return the in-memory launch grid when included and closed', () => {
    component.launches.set([{ ...mockLaunches[0] }]);

    component.includeAndClose();

    expect(dialogRef.close).toHaveBeenCalledWith(component.launches());
  });

  it('should close without returning changes when dismissed', () => {
    component.close();

    expect(dialogRef.close).toHaveBeenCalledWith();
  });
});
