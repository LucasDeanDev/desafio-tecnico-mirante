import { FormControl, FormRecord, ValidationErrors, ValidatorFn } from '@angular/forms';
import { FilterFieldValue } from '../models';

export const filterRangeOrderValidator: ValidatorFn = (control): ValidationErrors | null => {
  const form = control as FormRecord<FormControl<FilterFieldValue>>;
  const rangeErrors: Record<string, true> = {};

  Object.keys(form.controls)
    .filter((key) => key.endsWith('From'))
    .forEach((fromKey) => {
      const baseKey = fromKey.slice(0, -'From'.length);
      const toKey = `${baseKey}To`;
      const fromValue = form.controls[fromKey].value;
      const toControl = form.controls[toKey];

      if (fromValue === null || fromValue === '' || !toControl) {
        return;
      }

      const toValue = toControl.value;
      if (toValue === null || toValue === '') {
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

function getComparableValue(value: FilterFieldValue): number | null {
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
