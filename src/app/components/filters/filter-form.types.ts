import { FormControl } from '@angular/forms';
import { FilterFieldValue } from '../../models';

export interface FilterFormControls {
  responsibleInstitution: FormControl<FilterFieldValue>;
  institution: FormControl<FilterFieldValue>;
  status: FormControl<FilterFieldValue>;
  lotIdFrom: FormControl<FilterFieldValue>;
  lotIdTo: FormControl<FilterFieldValue>;
  amountFrom: FormControl<FilterFieldValue>;
  amountTo: FormControl<FilterFieldValue>;
  entryDateFrom: FormControl<FilterFieldValue>;
  entryDateTo: FormControl<FilterFieldValue>;
}
