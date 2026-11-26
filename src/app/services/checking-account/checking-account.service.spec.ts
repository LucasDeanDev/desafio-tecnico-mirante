import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { CheckingAccountService } from './checking-account.service';

describe('CheckingAccountService', () => {
  let service: CheckingAccountService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CheckingAccountService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should find a checking account by number', async () => {
    const accountNumber = '0001234';
    const account = await firstValueFrom(service.findByNumber(accountNumber));

    expect(account).toBeTruthy();
    expect(account?.accountNumber).toBe('0001234');
    expect(account?.accountHolder).toBe('Empresa ABC Ltda');
  });

  it('should return null when account is not found', async () => {
    const accountNumber = '9999999';
    const account = await firstValueFrom(service.findByNumber(accountNumber));

    expect(account).toBeNull();
  });

  it('should find account with account number 0005678', async () => {
    const accountNumber = '0005678';
    const account = await firstValueFrom(service.findByNumber(accountNumber));

    expect(account).toBeTruthy();
    expect(account?.accountHolder).toBe('Empresa XYZ Ltda');
    expect(account?.branch).toBe('0001');
  });

  it('should find account with account number 0009012', async () => {
    const accountNumber = '0009012';
    const account = await firstValueFrom(service.findByNumber(accountNumber));

    expect(account).toBeTruthy();
    expect(account?.accountHolder).toBe('Empresa 123 Ltda');
    expect(account?.institution).toBe('Caixa Econômica');
  });

  it('should return null for empty account number', async () => {
    const accountNumber = '';
    const account = await firstValueFrom(service.findByNumber(accountNumber));

    expect(account).toBeNull();
  });

  it('should return null for non-existent account number', async () => {
    const accountNumber = '1234567';
    const account = await firstValueFrom(service.findByNumber(accountNumber));

    expect(account).toBeNull();
  });

  it('should suggest checking accounts by number prefix', async () => {
    const accounts = await firstValueFrom(service.searchByNumberPrefix('0001'));

    expect(accounts.map((account) => account.accountNumber)).toEqual(['0001234', '0001111']);
  });
});
