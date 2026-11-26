import { Injectable } from '@angular/core';
import { Observable, delay, of } from 'rxjs';
import { CscEvent } from '../../models';
import { mockCscEvents } from '../../mocks/csc-event.mock';

export type CscEventSearchField = 'id' | 'code' | 'description';

@Injectable({
  providedIn: 'root',
})
export class CscEventService {
  search(field: CscEventSearchField, value: string): Observable<CscEvent[]> {
    const query = value.trim().toLocaleLowerCase('pt-BR');
    const matches = mockCscEvents.filter((event) =>
      String(event[field]).toLocaleLowerCase('pt-BR').includes(query),
    );

    return of(matches).pipe(delay(300));
  }
}
