import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialogRef } from '@angular/material/dialog';
import { CscEvent } from '../../models';
import { EventSearchDialogComponent } from './event-search-dialog.component';

describe('EventSearchDialogComponent', () => {
  let fixture: ComponentFixture<EventSearchDialogComponent>;
  let component: EventSearchDialogComponent;
  let dialogRef: { close: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    dialogRef = { close: vi.fn() };
    await TestBed.configureTestingModule({
      imports: [EventSearchDialogComponent],
      providers: [{ provide: MatDialogRef, useValue: dialogRef }],
    }).compileComponents();

    fixture = TestBed.createComponent(EventSearchDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should filter mock events using the selected field', () => {
    component.searchField.set('description');
    component.searchValue.setValue('Centralizacao');

    component.search();

    expect(component.results().map((event) => event.id)).toEqual([102, 103]);
  });

  it('should paginate results and return the selected event', () => {
    component.search();
    expect(component.pageCount()).toBe(2);

    component.nextPage();

    expect(component.currentPage()).toBe(1);
    expect(component.visibleEvents()).toHaveLength(1);

    const event: CscEvent = component.visibleEvents()[0];
    component.selectEvent(event);
    component.confirmSelection();

    expect(dialogRef.close).toHaveBeenCalledWith(event);
  });

  it('should display mock event dates in Brazilian format', () => {
    expect(component.formatEventDate('2019-12-31')).toBe('31/12/2019');
    expect(component.formatEventDate()).toBe('-');
  });
});
