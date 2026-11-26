import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { delay, map } from 'rxjs/operators';
import type { Launch, Lot, LotFilter, LotStatus } from '../../models';
import { mockLots } from '../../mocks/lot.mock';

@Injectable({
  providedIn: 'root',
})
export class LotService {
  private lots: Lot[] = mockLots.map((lot) => ({ ...lot }));

  /**
   * Search for lots applying the provided filters.
   *
   * @param filters - The filter criteria to apply
   * @returns Observable containing the filtered list of lots
   */
  search(filters: LotFilter): Observable<Lot[]> {
    return of(filters).pipe(
      delay(300),
      map((criteria) => this.applyFilters(criteria)),
    );
  }

  createLot(launches: Launch[]): Observable<Lot> {
    return of(launches).pipe(
      delay(300),
      map((newLaunches) => {
        const statusDateTime = this.getCurrentDateTime();
        const lot: Lot = {
          id: Math.max(0, ...this.lots.map((item) => item.id)) + 1,
          entryDate: statusDateTime.slice(0, 10),
          amount: newLaunches.reduce((total, launch) => total + launch.amount, 0),
          launchCount: newLaunches.length,
          registrationUser: 'USUARIO ATUAL',
          approvalUser: '-',
          status: 'Aberto',
          statusDateTime,
          launches: newLaunches.map((launch) => ({ ...launch })),
        };

        this.lots = [lot, ...this.lots];
        return lot;
      }),
    );
  }

  saveLaunches(lotId: number, launches: Launch[]): Observable<Lot> {
    return of({ lotId, launches }).pipe(
      delay(300),
      map(({ lotId: id, launches: updatedLaunches }) => {
        const existingLot = this.lots.find((lot) => lot.id === id);
        if (!existingLot) {
          throw new Error(`Lote ${id} não encontrado.`);
        }

        const updatedLot: Lot = {
          ...existingLot,
          launches: updatedLaunches.map((launch) => ({ ...launch })),
          launchCount: updatedLaunches.length,
          amount: updatedLaunches.reduce((total, launch) => total + launch.amount, 0),
        };
        this.lots = this.lots.map((lot) => (lot.id === id ? updatedLot : lot));

        return updatedLot;
      }),
    );
  }

  updateStatus(lotIds: number[], status: LotStatus): Observable<Lot[]> {
    return of({ lotIds: [...lotIds], status }).pipe(
      delay(300),
      map(({ lotIds: ids, status: nextStatus }) => {
        const selectedIds = new Set(ids);
        const statusDateTime = this.getCurrentDateTime();

        this.lots = this.lots.map((lot) =>
          selectedIds.has(lot.id) ? { ...lot, status: nextStatus, statusDateTime } : lot,
        );

        return this.lots.filter((lot) => selectedIds.has(lot.id));
      }),
    );
  }

  deleteLot(lotId: number): Observable<void> {
    return of(lotId).pipe(
      delay(300),
      map((id) => {
        this.lots = this.lots.filter((lot) => lot.id !== id);
      }),
    );
  }

  /**
   * Apply filters to the mock lots data.
   *
   * @param filters - The filter criteria
   * @returns Filtered array of lots
   */
  private applyFilters(filters: LotFilter): Lot[] {
    const responsibleInstitution = filters.responsibleInstitution
      ? this.normalizeSearchText(filters.responsibleInstitution)
      : '';

    return this.lots.filter((lot) => {
      // Filter by responsible institution
      if (
        responsibleInstitution &&
        !this.normalizeSearchText(lot.responsibleInstitution ?? '').includes(responsibleInstitution)
      ) {
        return false;
      }

      // Filter by institution
      if (filters.institution && lot.institution !== filters.institution) {
        return false;
      }

      // Status "Todas" is normalized to an absent filter by the caller.
      if (filters.status && lot.status !== filters.status) {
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
      if (filters.entryDateFrom && lot.entryDate < filters.entryDateFrom) {
        return false;
      }
      if (filters.entryDateTo && lot.entryDate > filters.entryDateTo) {
        return false;
      }

      return true;
    });
  }

  private normalizeSearchText(value: string): string {
    return value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim()
      .toLowerCase();
  }

  private getCurrentDateTime(): string {
    const now = new Date();
    return [
      now.getFullYear(),
      '-',
      String(now.getMonth() + 1).padStart(2, '0'),
      '-',
      String(now.getDate()).padStart(2, '0'),
      ' ',
      String(now.getHours()).padStart(2, '0'),
      ':',
      String(now.getMinutes()).padStart(2, '0'),
      ':',
      String(now.getSeconds()).padStart(2, '0'),
    ].join('');
  }
}
