import { ValidationErrors, ValidatorFn } from '@angular/forms';

const filterRanges = [
  ['lotIdFrom', 'lotIdTo'],
  ['amountFrom', 'amountTo'],
  ['entryDateFrom', 'entryDateTo'],
] as const;

export const filterRangeOrderValidator: ValidatorFn = (control): ValidationErrors | null => {
  const rangeErrors: Record<string, true> = {};

  filterRanges.forEach(([fromKey, toKey]) => {
    const fromValue: unknown = control.get(fromKey)?.value;
    const toValue: unknown = control.get(toKey)?.value;

    if (fromValue === null || fromValue === undefined || fromValue === '') {
      return;
    }

    if (toValue === null || toValue === undefined || toValue === '') {
      return;
    }

    const fromComparable = getComparableValue(fromValue);
    const toComparable = getComparableValue(toValue);
    if (fromComparable !== null && toComparable !== null && fromComparable > toComparable) {
      rangeErrors[fromKey] = true;
    }
  });

  return Object.keys(rangeErrors).length > 0 ? { rangeOrder: rangeErrors } : null;
};

function getComparableValue(value: unknown): number | null {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : null;
  }

  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value.getTime();
  }

  if (typeof value === 'string') {
    const parsedDate = Date.parse(value);
    return Number.isNaN(parsedDate) ? null : parsedDate;
  }

  return null;
}
