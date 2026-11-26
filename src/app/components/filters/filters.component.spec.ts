import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DateAdapter, MAT_DATE_FORMATS, MatDateFormats } from '@angular/material/core';
import { FiltersComponent } from './filters.component';

describe('FiltersComponent', () => {
  let fixture: ComponentFixture<FiltersComponent>;
  let component: FiltersComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FiltersComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(FiltersComponent);
    fixture.componentRef.setInput('filterRows', [
      {
        fields: [
          {
            key: 'amountFrom',
            label: 'Valor De',
            type: 'number',
            min: 0,
            mask: 'currency-brl',
          },
          { key: 'amountTo', label: 'Valor Até', type: 'number', mask: 'currency-brl' },
        ],
      },
    ]);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should reject a range whose start is greater than its end', () => {
    const search = vi.fn();
    component.searchRequested.subscribe(search);
    component.filterForm.controls['amountFrom'].setValue(20);
    component.filterForm.controls['amountTo'].setValue(10);

    component.onSearch();

    expect(component.filterForm.hasError('rangeOrder')).toBe(true);
    expect(search).not.toHaveBeenCalled();
  });

  it('should emit valid filter values when searching', () => {
    const search = vi.fn();
    component.searchRequested.subscribe(search);
    component.filterForm.controls['amountFrom'].setValue(10);
    component.filterForm.controls['amountTo'].setValue(20);

    component.onSearch();

    expect(search).toHaveBeenCalledWith({ amountFrom: 10, amountTo: 20 });
  });

  it('should reject negative numeric filter values', () => {
    component.filterForm.controls['amountFrom'].setValue(-1);

    expect(component.filterForm.controls['amountFrom'].hasError('min')).toBe(true);
    expect(component.filterForm.invalid).toBe(true);
  });

  it('should format and parse dates using the Brazilian day/month/year order', () => {
    const adapter = fixture.debugElement.injector.get<DateAdapter<Date>>(DateAdapter);
    const formats = fixture.debugElement.injector.get<MatDateFormats>(MAT_DATE_FORMATS);

    expect(adapter.format(new Date(2026, 10, 25), formats.display.dateInput)).toBe('25/11/2026');
    expect(adapter.parse('25/11/2026', formats.parse.dateInput)).toEqual(new Date(2026, 10, 25));
    expect(adapter.parse('31/02/2026', formats.parse.dateInput)).toBeNull();
  });

  it('should show BRL formatting while preserving numeric form values', () => {
    const input = fixture.nativeElement.querySelector(
      'input[appBrlCurrencyMask]',
    ) as HTMLInputElement;
    const amountControl = component.filterForm.controls['amountFrom'];
    amountControl.setValue(1234.56);
    fixture.detectChanges();

    expect(input.value).toBe('1.234,56');
    expect(fixture.nativeElement.textContent).toContain('R$');

    input.value = '2345,67';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(input.value).toBe('2.345,67');
    expect(amountControl.value).toBe(2345.67);

    input.dispatchEvent(new Event('blur'));
    expect(input.value).toBe('2.345,67');
  });

  it('should format thousands separators as digits are entered', () => {
    const input = fixture.nativeElement.querySelector(
      'input[appBrlCurrencyMask]',
    ) as HTMLInputElement;
    const amountControl = component.filterForm.controls['amountFrom'];

    input.value = '1234';
    input.setSelectionRange(4, 4);
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(input.value).toBe('1.234');
    expect(amountControl.value).toBe(1234);

    input.value = '1.2345';
    input.setSelectionRange(input.value.length, input.value.length);
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(input.value).toBe('12.345');
    expect(amountControl.value).toBe(12345);

    input.dispatchEvent(new Event('blur'));
    expect(input.value).toBe('12.345,00');
  });
});
