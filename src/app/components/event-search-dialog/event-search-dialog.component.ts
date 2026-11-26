import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { CscEvent } from '../../models';
import { CscEventSearchField, CscEventService } from '../../services';

@Component({
  selector: 'app-event-search-dialog',
  standalone: true,
  imports: [
    DatePipe,
    ReactiveFormsModule,
    MatButtonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatSelectModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './event-search-dialog.component.html',
  styleUrl: './event-search-dialog.component.scss',
})
export class EventSearchDialogComponent {
  private readonly dialogRef = inject(MatDialogRef<EventSearchDialogComponent, CscEvent>);
  private readonly cscEventService = inject(CscEventService);
  private readonly destroyRef = inject(DestroyRef);

  readonly searchValue = new FormControl('', { nonNullable: true });
  readonly searchField = signal<CscEventSearchField>('id');
  readonly results = signal<CscEvent[]>([]);
  readonly selectedEventId = signal<number | null>(null);
  readonly currentPage = signal(0);
  readonly pageSize = 5;
  readonly pageCount = computed(() =>
    Math.max(1, Math.ceil(this.results().length / this.pageSize)),
  );
  readonly visibleEvents = computed(() => {
    const start = this.currentPage() * this.pageSize;
    return this.results().slice(start, start + this.pageSize);
  });
  readonly selectedEvent = computed(
    () => this.results().find((event) => event.id === this.selectedEventId()) ?? null,
  );

  search(): void {
    const field = this.searchField();

    this.selectedEventId.set(null);
    this.currentPage.set(0);
    this.cscEventService
      .search(field, this.searchValue.value)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((results) => this.results.set(results));
  }

  selectEvent(event: CscEvent): void {
    this.selectedEventId.set(event.id);
  }

  previousPage(): void {
    this.currentPage.update((page) => Math.max(0, page - 1));
  }

  nextPage(): void {
    this.currentPage.update((page) => Math.min(this.pageCount() - 1, page + 1));
  }

  confirmSelection(): void {
    const event = this.selectedEvent();
    if (event) {
      this.dialogRef.close(event);
    }
  }

  close(): void {
    this.dialogRef.close();
  }
}
