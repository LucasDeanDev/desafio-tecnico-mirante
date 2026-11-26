import {
  Component,
  DestroyRef,
  EventEmitter,
  Input,
  OnInit,
  Output,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { DateAdapter, MAT_DATE_FORMATS, MAT_DATE_LOCALE } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FilterField, FilterFieldValue, FilterRow, FilterValues } from '../../models';
import { filterRangeOrderValidator } from '../../validators/filter-range-order.validator';
import { BrlCurrencyMaskDirective } from './brl-currency-mask.directive';
import { PtBrDateAdapter } from './pt-br-date-adapter';
import { PT_BR_DATE_FORMATS } from './pt-br-date-formats';
import { FilterFormControls } from './filter-form.types';
import { isFilterControlName } from './filter-form.utils';

@Component({
  selector: 'app-filters',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDatepickerModule,
    MatIconModule,
    BrlCurrencyMaskDirective,
  ],
  providers: [
    { provide: DateAdapter, useClass: PtBrDateAdapter },
    { provide: MAT_DATE_FORMATS, useValue: PT_BR_DATE_FORMATS },
    { provide: MAT_DATE_LOCALE, useValue: 'pt-BR' },
  ],
  templateUrl: './filters.component.html',
  styleUrl: './filters.component.scss',
})
export class FiltersComponent implements OnInit {
  @Input() filterRows: FilterRow[] = [];
  @Input() title = 'Filtros';
  @Input() searchButtonLabel = 'Pesquisar';
  @Input() collapsible = true;
  @Input() initialExpanded = true;
  @Input() containerClass = '';
  @Output() searchRequested = new EventEmitter<FilterValues>();
  @Output() filterChange = new EventEmitter<FilterValues>();
  @Output() resetRequested = new EventEmitter<void>();

  private readonly destroyRef = inject(DestroyRef);

  filterForm = new FormGroup<FilterFormControls>(
    {
      responsibleInstitution: new FormControl<FilterFieldValue>(null),
      institution: new FormControl<FilterFieldValue>(null),
      status: new FormControl<FilterFieldValue>(null),
      lotIdFrom: new FormControl<FilterFieldValue>(null),
      lotIdTo: new FormControl<FilterFieldValue>(null),
      amountFrom: new FormControl<FilterFieldValue>(null),
      amountTo: new FormControl<FilterFieldValue>(null),
      entryDateFrom: new FormControl<FilterFieldValue>(null),
      entryDateTo: new FormControl<FilterFieldValue>(null),
    },
    { validators: filterRangeOrderValidator },
  );
  isExpanded = signal(true);

  ngOnInit(): void {
    this.isExpanded.set(this.initialExpanded);
    this.filterRows.forEach((row) => {
      row.fields.forEach((field) => {
        this.getFieldControlNames(field).forEach((controlName) => {
          const control = this.filterForm.get(controlName);
          if (!control) {
            throw new Error(`No form control configured for filter "${controlName}".`);
          }

          control.setValidators(this.getFieldValidators(field));
          control.updateValueAndValidity({ emitEvent: false });
        });
      });
    });

    this.filterForm.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.filterChange.emit(this.getFilterValues()));
  }

  toggleFilters(): void {
    this.isExpanded.update((value) => !value);
  }

  onSearch(): void {
    if (this.filterForm.invalid) {
      this.filterForm.markAllAsTouched();
      return;
    }

    this.searchRequested.emit(this.getFilterValues());
  }

  onReset(): void {
    this.filterForm.reset();
    this.resetRequested.emit();
  }

  getDateRangeKeys(field: FilterField): { from: string; to: string } {
    return {
      from: `${field.key}From`,
      to: `${field.key}To`,
    };
  }

  private getFieldControlNames(field: FilterField): string[] {
    if (field.type === 'daterange') {
      const { from, to } = this.getDateRangeKeys(field);
      return [from, to];
    }

    return [field.key];
  }

  private getFilterValues(): FilterValues {
    const values: FilterValues = {};

    this.filterRows.forEach((row) => {
      row.fields.forEach((field) => {
        this.getFieldControlNames(field).forEach((controlName) => {
          if (!isFilterControlName(controlName)) {
            throw new Error(`No form control configured for filter "${controlName}".`);
          }

          values[controlName] = this.filterForm.controls[controlName].value;
        });
      });
    });

    return values;
  }

  private getFieldValidators(field: FilterField): ValidatorFn[] {
    const validators: ValidatorFn[] = [];

    if (field.required) {
      validators.push(Validators.required);
    }

    if (field.min !== undefined) {
      validators.push(Validators.min(field.min));
    }

    return validators;
  }
}
