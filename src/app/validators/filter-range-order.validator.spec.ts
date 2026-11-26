import { FormControl, FormGroup } from '@angular/forms';
import { FilterFieldValue } from '../models';
import { filterRangeOrderValidator } from './filter-range-order.validator';

describe('filterRangeOrderValidator', () => {
  function createForm(from: FilterFieldValue, to: FilterFieldValue) {
    return new FormGroup({
      amountFrom: new FormControl<FilterFieldValue>(from),
      amountTo: new FormControl<FilterFieldValue>(to),
    });
  }

  function createDateForm(from: FilterFieldValue, to: FilterFieldValue) {
    return new FormGroup({
      entryDateFrom: new FormControl<FilterFieldValue>(from),
      entryDateTo: new FormControl<FilterFieldValue>(to),
    });
  }

  it('should reject a range whose start is greater than its end', () => {
    expect(filterRangeOrderValidator(createForm(20, 10))).toEqual({
      rangeOrder: { amountFrom: true },
    });
  });

  it('should accept equal or ascending bounds', () => {
    expect(filterRangeOrderValidator(createForm(10, 10))).toBeNull();
    expect(filterRangeOrderValidator(createForm(10, 20))).toBeNull();
  });

  it('should ignore missing bounds and values that cannot be compared', () => {
    expect(filterRangeOrderValidator(createForm(20, null))).toBeNull();
    expect(filterRangeOrderValidator(createForm(null, 10))).toBeNull();
    expect(filterRangeOrderValidator(createForm(Number.NaN, 10))).toBeNull();
  });

  it('should compare date values', () => {
    expect(
      filterRangeOrderValidator(createDateForm(new Date(2026, 0, 11), new Date(2026, 0, 10))),
    ).toEqual({ rangeOrder: { entryDateFrom: true } });
  });
});
