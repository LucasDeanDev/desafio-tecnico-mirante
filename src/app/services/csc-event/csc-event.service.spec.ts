import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { CscEventService } from './csc-event.service';

describe('CscEventService', () => {
  let service: CscEventService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CscEventService);
  });

  it('should filter events by ID, code, and description', async () => {
    const [idMatches, codeMatches, descriptionMatches] = await Promise.all([
      firstValueFrom(service.search('id', '103')),
      firstValueFrom(service.search('code', '304')),
      firstValueFrom(service.search('description', ' Centralizacao ')),
    ]);

    expect(idMatches.map((event) => event.id)).toEqual([103]);
    expect(codeMatches.map((event) => event.id)).toEqual([106]);
    expect(descriptionMatches.map((event) => event.id)).toEqual([102, 103]);
  });
});
