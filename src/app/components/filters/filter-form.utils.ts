import { FilterFormControls } from './filter-form.types';

const filterControlNames = new Set<string>([
  'responsibleInstitution',
  'institution',
  'status',
  'lotIdFrom',
  'lotIdTo',
  'amountFrom',
  'amountTo',
  'entryDateFrom',
  'entryDateTo',
]);

export function isFilterControlName(value: string): value is keyof FilterFormControls {
  return filterControlNames.has(value);
}
