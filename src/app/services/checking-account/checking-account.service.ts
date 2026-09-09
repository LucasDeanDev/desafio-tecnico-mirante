import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { delay } from 'rxjs/operators';
import { CheckingAccount } from '../../models';
import { mockCheckingAccounts } from '../../models/checking-account.model';

@Injectable({
  providedIn: 'root',
})
export class CheckingAccountService {
  /**
   * Find a checking account by its account number.
   *
   * @param accountNumber - The account number to search for
   * @returns Observable containing the found account or null if not found
   */
  findByNumber(accountNumber: string): Observable<CheckingAccount | null> {
    const account = mockCheckingAccounts.find(
      (item) => item.accountNumber === accountNumber
    );

    return of(account ?? null).pipe(delay(300));
  }
}
