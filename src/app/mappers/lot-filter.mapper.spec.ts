import { FilterValues } from '../models';
import { toLotFilter } from './lot-filter.mapper';

describe('toLotFilter', () => {
  it('should map supported lot statuses and ignore invalid values', () => {
    expect(toLotFilter({ status: 'Aberto' })).toEqual({ status: 'Aberto' });
    expect(toLotFilter({ status: 'Enviado' })).toEqual({ status: 'Enviado' });
    expect(toLotFilter({ status: 'Confirmado' })).toEqual({ status: 'Confirmado' });
    expect(toLotFilter({ status: 'Todas' })).toEqual({});
    expect(toLotFilter({ status: 'Invalido' })).toEqual({});
    expect(toLotFilter({ status: null })).toEqual({});
  });

  it('should map non-negative safe integer ids and decimal amounts', () => {
    expect(
      toLotFilter({
        lotIdFrom: '9007199254740991',
        lotIdTo: 42,
        amountFrom: '12.50',
        amountTo: 0.25,
      }),
    ).toEqual({
      lotIdFrom: Number.MAX_SAFE_INTEGER,
      lotIdTo: 42,
      amountFrom: 12.5,
      amountTo: 0.25,
    });
  });

  it('should ignore empty, malformed, negative, non-finite, and unsafe numeric values', () => {
    const values: FilterValues = {
      lotIdFrom: '',
      lotIdTo: '1.5',
      amountFrom: '  ',
      amountTo: Number.NaN,
    };

    expect(toLotFilter(values)).toEqual({});
    expect(toLotFilter({ lotIdFrom: -1, lotIdTo: '9007199254740992' })).toEqual({});
    expect(toLotFilter({ amountFrom: -0.01, amountTo: '0x20' })).toEqual({});
    expect(toLotFilter({ amountFrom: Number.POSITIVE_INFINITY })).toEqual({});
  });

  it('should convert valid dates to ISO dates and ignore unsupported or invalid dates', () => {
    expect(
      toLotFilter({
        entryDateFrom: new Date(2026, 0, 9),
        entryDateTo: '2026-01-10',
      }),
    ).toEqual({
      entryDateFrom: '2026-01-09',
      entryDateTo: '2026-01-10',
    });

    expect(
      toLotFilter({
        entryDateFrom: '2026-02-30',
        entryDateTo: '09/01/2026',
      }),
    ).toEqual({});
    expect(toLotFilter({ entryDateFrom: new Date(Number.NaN) })).toEqual({});
    expect(toLotFilter({ entryDateTo: '2026-01-10T00:00:00' })).toEqual({});
  });

  it('should map all supported filter fields and normalize text', () => {
    expect(
      toLotFilter({
        responsibleInstitution: ' Banco Central ',
        institution: ' Banco do Brasil ',
        status: 'Enviado',
        lotIdFrom: '1001',
        lotIdTo: 1004,
        amountFrom: '12.5',
        amountTo: 20,
        entryDateFrom: new Date(2026, 0, 9),
        entryDateTo: '2026-01-10',
      }),
    ).toEqual({
      responsibleInstitution: 'Banco Central',
      institution: 'Banco do Brasil',
      status: 'Enviado',
      lotIdFrom: 1001,
      lotIdTo: 1004,
      amountFrom: 12.5,
      amountTo: 20,
      entryDateFrom: '2026-01-09',
      entryDateTo: '2026-01-10',
    });
  });
});
