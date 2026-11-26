import { registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LOCALE_ID } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { of } from 'rxjs';
import { mockCscEvents } from '../../mocks/csc-event.mock';
import { CscEvent } from '../../models';
import { CscEventService } from '../../services';
import { EventSearchDialogComponent } from './event-search-dialog.component';

registerLocaleData(localePt);

describe('EventSearchDialogComponent', () => {
  let fixture: ComponentFixture<EventSearchDialogComponent>;
  let component: EventSearchDialogComponent;
  let dialogRef: { close: ReturnType<typeof vi.fn> };
  let cscEventService: CscEventService;

  beforeEach(async () => {
    dialogRef = { close: vi.fn() };
    await TestBed.configureTestingModule({
      imports: [EventSearchDialogComponent],
      providers: [
        { provide: MatDialogRef, useValue: dialogRef },
        { provide: LOCALE_ID, useValue: 'pt-BR' },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(EventSearchDialogComponent);
    component = fixture.componentInstance;
    cscEventService = TestBed.inject(CscEventService);
    vi.spyOn(cscEventService, 'search').mockReturnValue(of([...mockCscEvents]));
    fixture.detectChanges();
  });

  it('should request events using the selected field and search value', () => {
    component.searchField.set('description');
    component.searchValue.setValue('Centralizacao');

    component.search();

    expect(cscEventService.search).toHaveBeenCalledWith('description', 'Centralizacao');
    expect(component.results()).toEqual(mockCscEvents);
  });

  it('should list, paginate, and return the selected event from the service', () => {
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
    component.search();
    fixture.detectChanges();

    const cells = fixture.nativeElement.querySelectorAll(
      '.event-table-wrapper tbody tr:first-child td',
    ) as NodeListOf<HTMLTableCellElement>;
    expect(cells[4].textContent?.trim()).toBe('31/12/2019');
    expect(cells[5].textContent?.trim()).toBe('-');
  });
});
