import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ScreenService, SeatService } from '../../core/api';
import { errorMessage } from '../../core/http-error';
import { CreateSeatRequest, Screen, Seat } from '../../core/models';

interface SeatRow { name: string; seats: Seat[]; }

@Component({
  selector: 'app-admin-seats',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    @if (screen) {
      <a [routerLink]="['/admin/theatres', screen.theatreId, 'screens']" class="muted small">&larr; Back to screens</a>
    }
    <div class="spacer"></div>
    <h2>Seats @if (screen) { <span class="muted">– {{ screen.screenName }}</span> } <span class="muted small">({{ seats.length }} seats)</span></h2>

    @if (error) { <div class="alert alert-error">{{ error }}</div> }
    @if (message) { <div class="alert alert-ok">{{ message }}</div> }

    <div class="two-col">
      <div class="card">
        <div class="screen-bar"></div>
        <div class="screen-label">SCREEN</div>

        @if (seats.length === 0) { <div class="empty">No seats yet. Use the generator on the right.</div> }

        <div class="seat-map">
          @for (row of rows; track row.name) {
            <div class="seat-row">
              <span class="row-name">{{ row.name }}</span>
              @for (s of row.seats; track s.seatId) {
                <button type="button" class="seat" [class.picked]="picked?.seatId === s.seatId"
                        [title]="s.rowName + s.seatNumber + ' · ' + s.seatType" (click)="pick(s)">{{ s.seatNumber }}</button>
              }
            </div>
          }
        </div>
        <p class="muted small" style="text-align:center">Click a seat to edit or delete it.</p>

        @if (picked) {
          <div class="card" style="background:var(--panel-2); margin-top:1rem">
            <h3>Seat {{ picked.rowName }}{{ picked.seatNumber }}</h3>
            <div class="field"><label>Seat type</label>
              <input name="pickedType" [(ngModel)]="pickedType" maxlength="30" list="seatTypes"></div>
            <div class="row">
              <button class="btn btn-sm" (click)="updatePicked()" [disabled]="!pickedType.trim()">Save type</button>
              <button class="btn btn-danger btn-sm" (click)="deletePicked()">Delete seat</button>
              <button class="btn btn-outline btn-sm" (click)="picked = null">Close</button>
            </div>
          </div>
        }
      </div>

      <div class="card">
        <h3>Add seats</h3>
        <p class="muted small">Creates rows of seats in one go (existing seats are skipped).</p>
        <form (ngSubmit)="generate()" #f="ngForm">
          <div class="field"><label>First row letter</label>
            <input name="startRow" [(ngModel)]="startRow" required maxlength="1" style="text-transform:uppercase"></div>
          <div class="field"><label>Number of rows</label>
            <input name="rowCount" type="number" min="1" max="26" [(ngModel)]="rowCount" required></div>
          <div class="field"><label>First seat number</label>
            <input name="startNumber" type="number" min="1" [(ngModel)]="startNumber" required></div>
          <div class="field"><label>Seats per row</label>
            <input name="perRow" type="number" min="1" max="50" [(ngModel)]="seatsPerRow" required></div>
          <div class="field"><label>Seat type</label>
            <input name="seatType" [(ngModel)]="seatType" required maxlength="30" list="seatTypes"></div>
          <datalist id="seatTypes"><option value="Regular"></option><option value="Premium"></option><option value="Recliner"></option></datalist>
          <button class="btn btn-block" type="submit" [disabled]="f.invalid || saving">
            {{ saving ? 'Creating...' : 'Create seats' }}
          </button>
        </form>
      </div>
    </div>
  `
})
export class AdminSeatsComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private screenApi = inject(ScreenService);
  private seatApi = inject(SeatService);

  screenId = 0;
  screen?: Screen;
  seats: Seat[] = [];
  rows: SeatRow[] = [];

  picked: Seat | null = null;
  pickedType = '';

  startRow = 'A';
  rowCount = 5;
  startNumber = 1;
  seatsPerRow = 10;
  seatType = 'Regular';

  saving = false;
  error = '';
  message = '';

  ngOnInit(): void {
    this.screenId = Number(this.route.snapshot.paramMap.get('id'));
    this.screenApi.get(this.screenId).subscribe({
      next: (s) => (this.screen = s),
      error: (err) => (this.error = errorMessage(err))
    });
    this.load();
  }

  load(): void {
    this.seatApi.getByScreen(this.screenId).subscribe({
      next: (list) => {
        this.seats = list;
        const map = new Map<string, Seat[]>();
        for (const s of list) map.set(s.rowName, [...(map.get(s.rowName) ?? []), s]);
        this.rows = [...map.entries()].map(([name, seats]) => ({
          name,
          seats: seats.sort((a, b) => a.seatNumber - b.seatNumber)
        }));
      },
      error: (err) => (this.error = errorMessage(err))
    });
  }

  pick(seat: Seat): void { this.picked = seat; this.pickedType = seat.seatType; }

  generate(): void {
    this.error = ''; this.message = '';
    const first = (this.startRow || '').trim().toUpperCase().charCodeAt(0);
    if (!(first >= 65 && first <= 90)) { this.error = 'First row must be a letter A-Z.'; return; }
    if (first + this.rowCount - 1 > 90) { this.error = 'Rows cannot go past Z. Reduce the number of rows.'; return; }

    const existing = new Set(this.seats.map((s) => `${s.rowName}-${s.seatNumber}`));
    const requests: CreateSeatRequest[] = [];
    for (let r = 0; r < this.rowCount; r++) {
      const rowName = String.fromCharCode(first + r);
      for (let n = 0; n < this.seatsPerRow; n++) {
        const seatNumber = this.startNumber + n;
        if (existing.has(`${rowName}-${seatNumber}`)) continue;
        requests.push({ screenId: this.screenId, rowName, seatNumber, seatType: this.seatType.trim() });
      }
    }
    if (requests.length === 0) { this.error = 'All those seats already exist.'; return; }

    this.saving = true;
    this.seatApi.createBulk(requests).subscribe({
      next: (created) => { this.message = `${created.length} seat(s) created.`; this.saving = false; this.load(); },
      error: (err) => { this.error = errorMessage(err); this.saving = false; }
    });
  }

  updatePicked(): void {
    if (!this.picked) return;
    this.error = ''; this.message = '';
    this.seatApi.update(this.picked.seatId, {
      rowName: this.picked.rowName,
      seatNumber: this.picked.seatNumber,
      seatType: this.pickedType.trim()
    }).subscribe({
      next: () => { this.message = 'Seat updated.'; this.picked = null; this.load(); },
      error: (err) => (this.error = errorMessage(err))
    });
  }

  deletePicked(): void {
    if (!this.picked || !confirm(`Delete seat ${this.picked.rowName}${this.picked.seatNumber}?`)) return;
    this.error = ''; this.message = '';
    this.seatApi.delete(this.picked.seatId).subscribe({
      next: () => { this.message = 'Seat deleted.'; this.picked = null; this.load(); },
      error: (err) => (this.error = errorMessage(err))
    });
  }
}
