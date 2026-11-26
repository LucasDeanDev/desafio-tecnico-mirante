import { Directive, ElementRef, HostListener, forwardRef } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Directive({
  selector: 'input[brlCurrencyMask]',
  standalone: true,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => BrlCurrencyMaskDirective),
      multi: true,
    },
  ],
})
export class BrlCurrencyMaskDirective implements ControlValueAccessor {
  private readonly numberFormatter = new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  private readonly element: HTMLInputElement;
  private onChange: (value: number | null) => void = () => {};
  private onTouched: () => void = () => {};

  constructor(elementRef: ElementRef<HTMLInputElement>) {
    this.element = elementRef.nativeElement;
  }

  writeValue(value: unknown): void {
    this.element.value =
      typeof value === 'number' && Number.isFinite(value) ? this.numberFormatter.format(value) : '';
  }

  registerOnChange(fn: (value: number | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.element.disabled = isDisabled;
  }

  @HostListener('input')
  handleInput(): void {
    const rawValue = this.element.value;
    const cursorPosition = this.element.selectionStart ?? rawValue.length;
    const textBeforeCursor = rawValue.slice(0, cursorPosition);
    const digitsBeforeCursor = (textBeforeCursor.match(/\d/g) ?? []).length;
    const decimalBeforeCursor = textBeforeCursor.includes(',');
    const negativeBeforeCursor = textBeforeCursor.includes('-');
    const formattedValue = this.formatInput(rawValue);

    this.element.value = formattedValue.displayValue;
    this.onChange(formattedValue.value);
    this.restoreCursor(
      formattedValue.displayValue,
      digitsBeforeCursor,
      decimalBeforeCursor,
      negativeBeforeCursor,
    );
  }

  @HostListener('blur')
  handleBlur(): void {
    this.onTouched();

    const value = this.parseCurrency(this.element.value);
    if (value === null) {
      this.element.value = '';
      this.onChange(null);
      return;
    }

    this.onChange(value);
    this.element.value = this.numberFormatter.format(value);
  }

  private parseCurrency(value: string): number | null {
    return this.formatInput(value).value;
  }

  private formatInput(value: string): { displayValue: string; value: number | null } {
    const input = value
      .trim()
      .replace(/^R\$\s*/i, '')
      .replace(/\s/g, '');
    const isNegative = input.startsWith('-');
    const unsignedInput = input.replace(/-/g, '');
    const commaIndex = unsignedInput.indexOf(',');
    const dotDecimalMatch =
      commaIndex < 0 &&
      /^\d+\.\d{0,2}$/.test(unsignedInput) &&
      !/^\d{1,3}(?:\.\d{3})+$/.test(unsignedInput);
    const hasDecimal = commaIndex >= 0 || dotDecimalMatch;
    const decimalIndex = commaIndex >= 0 ? commaIndex : unsignedInput.indexOf('.');
    const integerInput = hasDecimal ? unsignedInput.slice(0, decimalIndex) : unsignedInput;
    const decimalInput = hasDecimal ? unsignedInput.slice(decimalIndex + 1) : '';
    const integerDigits = integerInput.replace(/\D/g, '').replace(/^0+(?=\d)/, '');
    const decimalDigits = decimalInput.replace(/\D/g, '').slice(0, 2);
    const displayInteger = integerDigits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    const displayValue = `${isNegative ? '-' : ''}${displayInteger || (hasDecimal ? '0' : '')}${
      hasDecimal ? `,${decimalDigits}` : ''
    }`;

    if (!integerDigits && !decimalDigits) {
      return { displayValue, value: null };
    }

    const numericValue = Number(
      `${isNegative ? '-' : ''}${integerDigits || '0'}${hasDecimal ? `.${decimalDigits}` : ''}`,
    );
    if (!Number.isFinite(numericValue)) {
      return { displayValue, value: null };
    }

    const roundedValue =
      Math.round((numericValue + Math.sign(numericValue) * Number.EPSILON) * 100) / 100;
    return { displayValue, value: roundedValue };
  }

  private restoreCursor(
    value: string,
    digitsBeforeCursor: number,
    decimalBeforeCursor: boolean,
    negativeBeforeCursor: boolean,
  ): void {
    let position = 0;
    let digitsSeen = 0;

    while (position < value.length && digitsSeen < digitsBeforeCursor) {
      if (/\d/.test(value[position])) {
        digitsSeen++;
      }
      position++;
    }

    if (negativeBeforeCursor && value.startsWith('-') && position === 0) {
      position = 1;
    }

    const decimalPosition = value.indexOf(',');
    if (decimalBeforeCursor && decimalPosition >= 0 && position <= decimalPosition) {
      position = decimalPosition + 1;
    }

    this.element.setSelectionRange(position, position);
  }
}
