import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { LotService } from './lot.service';
import { Launch, LotFilter } from '../../models';
import { mockLaunches } from '../../models';

describe('LotService', () => {
  let service: LotService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(LotService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should return all lots when no filters are applied', async () => {
    const filters: LotFilter = {};
    const lots = await firstValueFrom(service.search(filters));

    expect(lots.length).toBe(20);
  });

  it('should create and return a new open lot with its launches', async () => {
    const launches: Launch[] = [mockLaunches[0], mockLaunches[1]];

    const lot = await firstValueFrom(service.createLot(launches));
    const lots = await firstValueFrom(service.search({}));

    expect(lot).toMatchObject({
      id: 1021,
      amount: 3801.25,
      launchCount: 2,
      registrationUser: 'USUARIO ATUAL',
      approvalUser: '-',
      status: 'Aberto',
      launches,
    });
    expect(lots[0]).toEqual(lot);
    expect(lots).toHaveLength(21);
  });

  it('should save launches and recalculate the selected lot totals', async () => {
    const launches: Launch[] = [mockLaunches[0]];

    const savedLot = await firstValueFrom(service.saveLaunches(1001, launches));
    const [searchedLot] = await firstValueFrom(service.search({ lotIdFrom: 1001, lotIdTo: 1001 }));

    expect(savedLot).toMatchObject({
      id: 1001,
      launches,
      launchCount: 1,
      amount: 1500.5,
    });
    expect(searchedLot).toEqual(savedLot);
  });

  it('should filter lots by status "Aberto"', async () => {
    const filters: LotFilter = { status: 'Aberto' };
    const lots = await firstValueFrom(service.search(filters));

    expect(lots.length).toBe(5);
    expect(lots[0].status).toBe('Aberto');
  });

  it('should filter lots by status "Enviado"', async () => {
    const filters: LotFilter = { status: 'Enviado' };
    const lots = await firstValueFrom(service.search(filters));

    expect(lots.length).toBe(5);
    expect(lots[0].status).toBe('Enviado');
  });

  it('should filter lots by status "Confirmado"', async () => {
    const filters: LotFilter = { status: 'Confirmado' };
    const lots = await firstValueFrom(service.search(filters));

    expect(lots.length).toBe(10);
    expect(lots.every((lot) => lot.status === 'Confirmado')).toBe(true);
  });

  it('should filter lots by lot ID range', async () => {
    const filters: LotFilter = { lotIdFrom: 1001, lotIdTo: 1002 };
    const lots = await firstValueFrom(service.search(filters));

    expect(lots.length).toBe(2);
    expect(lots.every((lot) => lot.id >= 1001 && lot.id <= 1002)).toBe(true);
  });

  it('should filter lots by amount range', async () => {
    const filters: LotFilter = { amountFrom: 4000, amountTo: 6000 };
    const lots = await firstValueFrom(service.search(filters));

    expect(lots.length).toBe(2);
    expect(lots.every((lot) => lot.amount >= 4000 && lot.amount <= 6000)).toBe(true);
  });

  it('should filter lots by entry date range', async () => {
    const filters: LotFilter = {
      entryDateFrom: '2024-01-15',
      entryDateTo: '2024-01-25',
    };
    const lots = await firstValueFrom(service.search(filters));

    expect(lots.length).toBe(3);
    expect(
      lots.every((lot) => lot.entryDate >= '2024-01-15' && lot.entryDate <= '2024-01-25'),
    ).toBe(true);
  });

  it('should filter lots by institution', async () => {
    const filters: LotFilter = { institution: 'Banco do Brasil' };
    const lots = await firstValueFrom(service.search(filters));

    expect(lots.length).toBe(5);
    expect(lots.every((lot) => lot.institution === 'Banco do Brasil')).toBe(true);
  });

  it('should filter lots by responsible institution', async () => {
    const filters: LotFilter = { responsibleInstitution: 'banco' };
    const lots = await firstValueFrom(service.search(filters));

    expect(lots.length).toBe(20);
    expect(lots.every((lot) => lot.responsibleInstitution === 'Banco Central')).toBe(true);
  });

  it('should match responsible institution ignoring case, accents, and edge spaces', async () => {
    const [uppercaseLots, accentedLots] = await Promise.all([
      firstValueFrom(service.search({ responsibleInstitution: '  BANCO CENTRAL  ' })),
      firstValueFrom(service.search({ responsibleInstitution: 'Bánco Céntral' })),
    ]);

    expect(uppercaseLots).toHaveLength(20);
    expect(accentedLots).toHaveLength(20);
  });

  it('should return no lots when the responsible institution does not match', async () => {
    const lots = await firstValueFrom(
      service.search({ responsibleInstitution: 'Instituição inexistente' }),
    );

    expect(lots).toEqual([]);
  });

  it('should combine the responsible institution substring with the status filter', async () => {
    const lots = await firstValueFrom(
      service.search({ responsibleInstitution: 'banco', status: 'Aberto' }),
    );

    expect(lots).toHaveLength(5);
    expect(lots.every((lot) => lot.responsibleInstitution === 'Banco Central')).toBe(true);
    expect(lots.every((lot) => lot.status === 'Aberto')).toBe(true);
  });

  it('should update lot status in the in-memory data', async () => {
    const updatedLots = await firstValueFrom(service.updateStatus([1003], 'Enviado'));
    const sentLots = await firstValueFrom(service.search({ status: 'Enviado' }));

    expect(updatedLots[0].status).toBe('Enviado');
    expect(sentLots.map((lot) => lot.id)).toContain(1003);
  });

  it('should remove a lot from the in-memory data', async () => {
    await firstValueFrom(service.deleteLot(1001));
    const lots = await firstValueFrom(service.search({}));

    expect(lots.map((lot) => lot.id)).not.toContain(1001);
    expect(lots.length).toBe(19);
  });

  it('should apply multiple filters together', async () => {
    const filters: LotFilter = {
      status: 'Confirmado',
      institution: 'Banco do Brasil',
    };
    const lots = await firstValueFrom(service.search(filters));

    expect(lots.length).toBe(1);
    expect(lots[0].status).toBe('Confirmado');
    expect(lots[0].institution).toBe('Banco do Brasil');
  });

  it('should return lots when no lots match the filters', async () => {
    const filters: LotFilter = {
      status: 'Aberto',
      institution: 'Instituição inexistente',
    };
    const lots = await firstValueFrom(service.search(filters));

    expect(lots.length).toBe(0);
  });
});
