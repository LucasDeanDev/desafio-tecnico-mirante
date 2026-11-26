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
  FormRecord,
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

  filterForm = new FormRecord<FormControl<FilterFieldValue>>({});
  isExpanded = signal(true);

  ngOnInit(): void {
    this.isExpanded.set(this.initialExpanded);
    this.filterForm.setValidators(filterRangeOrderValidator);
    this.filterRows.forEach((row) => {
      row.fields.forEach((field) => {
        if (field.type === 'daterange') {
          this.filterForm.addControl(
            `${field.key}From`,
            new FormControl<FilterFieldValue>(null, this.getFieldValidators(field)),
          );
          this.filterForm.addControl(
            `${field.key}To`,
            new FormControl<FilterFieldValue>(null, this.getFieldValidators(field)),
          );
          return;
        }

        this.filterForm.addControl(
          field.key,
          new FormControl<FilterFieldValue>(null, this.getFieldValidators(field)),
        );
      });
    });

    this.filterForm.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.filterChange.emit(this.filterForm.getRawValue()));
  }

  toggleFilters(): void {
    this.isExpanded.update((value) => !value);
  }

  onSearch(): void {
    if (this.filterForm.invalid) {
      this.filterForm.markAllAsTouched();
      return;
    }

    this.searchRequested.emit(this.filterForm.getRawValue());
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
