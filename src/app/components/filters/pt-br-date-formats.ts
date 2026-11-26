import { MatDateFormats } from '@angular/material/core';

export const PT_BR_DATE_FORMATS: MatDateFormats = {
  parse: {
    dateInput: { day: '2-digit', month: '2-digit', year: 'numeric' },
  },
  display: {
    dateInput: { day: '2-digit', month: '2-digit', year: 'numeric' },
    monthYearLabel: { month: 'long', year: 'numeric' },
    dateA11yLabel: {
      weekday: 'long',
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    },
    monthYearA11yLabel: { month: 'long', year: 'numeric' },
  },
};
