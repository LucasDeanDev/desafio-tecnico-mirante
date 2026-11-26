import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { delay } from 'rxjs/operators';
import { CheckingAccount } from '../../models';
import { mockCheckingAccounts } from '../../mocks/checking-account.mock';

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
    const account = mockCheckingAccounts.find((item) => item.accountNumber === accountNumber);

    return of(account ?? null).pipe(delay(300));
  }

  searchByNumberPrefix(query: string): Observable<CheckingAccount[]> {
    const normalizedQuery = query.trim();
    const matches = mockCheckingAccounts.filter((account) =>
      account.accountNumber.startsWith(normalizedQuery),
    );

    return of(matches);
  }
}
