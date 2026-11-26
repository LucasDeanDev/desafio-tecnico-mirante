import { FilterFieldValue, FilterValues, LotFilter, LotStatus } from '../models';

function isLotStatus(value: FilterFieldValue): value is LotStatus {
  return value === 'Aberto' || value === 'Enviado' || value === 'Confirmado';
}

function toOptionalNumber(value: FilterFieldValue, requireInteger = false): number | undefined {
  let parsedValue: number;
  if (typeof value === 'number') {
    parsedValue = value;
  } else if (typeof value === 'string') {
    const normalizedValue = value.trim();
    if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(normalizedValue)) {
      return undefined;
    }
    parsedValue = Number(normalizedValue);
  } else {
    return undefined;
  }

  const isValidInteger = !requireInteger || Number.isSafeInteger(parsedValue);
  return Number.isFinite(parsedValue) && parsedValue >= 0 && isValidInteger
    ? parsedValue
    : undefined;
}

function toIsoDate(value: FilterFieldValue): string | undefined {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    const year = value.getFullYear();
    const month = String(value.getMonth() + 1).padStart(2, '0');
    const day = String(value.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  if (typeof value === 'string') {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
    if (!match) {
      return undefined;
    }

    const [, yearText, monthText, dayText] = match;
    const year = Number(yearText);
    const month = Number(monthText);
    const day = Number(dayText);
    const date = new Date(year, month - 1, day);

    if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
      return undefined;
    }

    return `${yearText}-${monthText}-${dayText}`;
  }

  return undefined;
}

function toOptionalString(value: FilterFieldValue): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

export function toLotFilter(values: FilterValues): LotFilter {
  const filters: LotFilter = {};
  const statusValue = values['status'];
  const responsibleInstitution = toOptionalString(values['responsibleInstitution']);
  const institution = toOptionalString(values['institution']);
  const status = isLotStatus(statusValue) ? statusValue : undefined;
  const lotIdFrom = toOptionalNumber(values['lotIdFrom'], true);
  const lotIdTo = toOptionalNumber(values['lotIdTo'], true);
  const amountFrom = toOptionalNumber(values['amountFrom']);
  const amountTo = toOptionalNumber(values['amountTo']);
  const entryDateFrom = toIsoDate(values['entryDateFrom']);
  const entryDateTo = toIsoDate(values['entryDateTo']);

  if (responsibleInstitution !== undefined) {
    filters.responsibleInstitution = responsibleInstitution;
  }
  if (institution !== undefined) {
    filters.institution = institution;
  }
  if (status !== undefined) {
    filters.status = status;
  }
  if (lotIdFrom !== undefined) {
    filters.lotIdFrom = lotIdFrom;
  }
  if (lotIdTo !== undefined) {
    filters.lotIdTo = lotIdTo;
  }
  if (amountFrom !== undefined) {
    filters.amountFrom = amountFrom;
  }
  if (amountTo !== undefined) {
    filters.amountTo = amountTo;
  }
  if (entryDateFrom !== undefined) {
    filters.entryDateFrom = entryDateFrom;
  }
  if (entryDateTo !== undefined) {
    filters.entryDateTo = entryDateTo;
  }

  return filters;
}
