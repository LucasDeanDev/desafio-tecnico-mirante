import { Injectable } from '@angular/core';
import { NativeDateAdapter } from '@angular/material/core';

@Injectable()
export class PtBrDateAdapter extends NativeDateAdapter {
  override parse(value: unknown, parseFormat?: unknown): Date | null {
    if (typeof value === 'string') {
      const input = value.trim();
      const match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(input);

      if (match) {
        const [, dayText, monthText, yearText] = match;
        const day = Number(dayText);
        const month = Number(monthText);
        const year = Number(yearText);
        const date = new Date(year, month - 1, day);

        return date.getFullYear() === year &&
          date.getMonth() === month - 1 &&
          date.getDate() === day
          ? date
          : new Date(Number.NaN);
      }

      if (input.includes('/')) {
        return new Date(Number.NaN);
      }
    }

    return super.parse(value, parseFormat);
  }
}
