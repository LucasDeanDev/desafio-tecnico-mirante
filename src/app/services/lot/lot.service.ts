import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { delay } from 'rxjs/operators';
import { Lot, LotFilter } from '../../models';
import { mockLots } from '../../models/lot.model';

@Injectable({
  providedIn: 'root',
})
export class LotService {
  /**
   * Search for lots applying the provided filters.
   *
   * @param filters - The filter criteria to apply
   * @returns Observable containing the filtered list of lots
   */
  search(filters: LotFilter): Observable<Lot[]> {
    const filtered = this.applyFilters(filters);
    return of(filtered).pipe(delay(300));
  }

  /**
   * Apply filters to the mock lots data.
   *
   * @param filters - The filter criteria
   * @returns Filtered array of lots
   */
  private applyFilters(filters: LotFilter): Lot[] {
    return mockLots.filter((lot) => {
      // Filter by responsible institution
      if (
        filters.responsibleInstitution &&
        lot.responsibleInstitution !== filters.responsibleInstitution
      ) {
        return false;
      }

      // Filter by institution
      if (filters.institution && lot.institution !== filters.institution) {
        return false;
      }

      // Filter by status (exclude 'Todas' which means all)
      if (
        filters.status &&
        filters.status !== 'Todas' &&
        lot.status !== filters.status
      ) {
        return false;
      }

      // Filter by lot ID range
      if (filters.lotIdFrom !== undefined && lot.id < filters.lotIdFrom) {
        return false;
      }
      if (filters.lotIdTo !== undefined && lot.id > filters.lotIdTo) {
        return false;
      }

      // Filter by amount range
      if (filters.amountFrom !== undefined && lot.amount < filters.amountFrom) {
        return false;
      }
      if (filters.amountTo !== undefined && lot.amount > filters.amountTo) {
        return false;
      }

      // Filter by entry date range
      if (
        filters.entryDateFrom &&
        lot.entryDate < filters.entryDateFrom
      ) {
        return false;
      }
      if (
        filters.entryDateTo &&
        lot.entryDate > filters.entryDateTo
      ) {
        return false;
      }

      return true;
    });
  }
}
