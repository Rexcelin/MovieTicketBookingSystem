import { Component, OnInit, inject } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { BookingService } from '../../core/api';
import { errorMessage } from '../../core/http-error';
import { Booking } from '../../core/models';

@Component({
  selector: 'app-admin-bookings',
  standalone: true,
  imports: [FormsModule, DatePipe, CurrencyPipe, RouterLink],
  template: `
    <div class="row between">
      <h2>All bookings ({{ filtered.length }})</h2>
      <div class="row">
        <input name="q" [(ngModel)]="query" placeholder="Search reference, name, movie..." style="width:260px">
        <select name="status" [(ngModel)]="status" style="width:150px">
          <option value="">All statuses</option>
          <option value="Confirmed">Confirmed</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>
    </div>

    @if (error) { <div class="alert alert-error">{{ error }}</div> }
    @if (message) { <div class="alert alert-ok">{{ message }}</div> }

    <div class="card table-wrap">
      <table>
        <thead><tr><th>Reference</th><th>Customer</th><th>Movie</th><th>Show</th><th>Seats</th><th>Total</th><th>Status</th><th></th></tr></thead>
        <tbody>
          @for (b of filtered; track b.bookingId) {
            <tr>
              <td><a [routerLink]="['/bookings', b.bookingId]" style="color:var(--accent-2)">{{ b.bookingReference }}</a></td>
              <td>{{ b.customerName }}<br><span class="muted small">{{ b.customerEmail }}</span></td>
              <td>{{ b.movieTitle }}</td>
              <td>{{ b.theatreName }} · {{ b.screenName }}<br><span class="muted small">{{ b.startTime | date:'d MMM y, h:mm a' }}</span></td>
              <td>{{ seatLabels(b) }}</td>
              <td>{{ b.totalAmount | currency:'INR':'symbol':'1.0-2' }}</td>
              <td><span class="badge" [class.badge-ok]="b.status === 'Confirmed'" [class.badge-bad]="b.status === 'Cancelled'">{{ b.status }}</span></td>
              <td>
                @if (b.status === 'Confirmed') {
                  <button class="btn btn-danger btn-sm" (click)="cancel(b)">Cancel</button>
                }
              </td>
            </tr>
          } @empty {
            <tr><td colspan="8" class="empty">No bookings found.</td></tr>
          }
        </tbody>
      </table>
    </div>
  `
})
export class AdminBookingsComponent implements OnInit {
  private api = inject(BookingService);

  bookings: Booking[] = [];
  query = '';
  status = '';
  error = '';
  message = '';

  get filtered(): Booking[] {
    const q = this.query.trim().toLowerCase();
    return this.bookings.filter((b) =>
      (!this.status || b.status === this.status) &&
      (!q || [b.bookingReference, b.customerName, b.customerEmail, b.movieTitle]
        .some((v) => v.toLowerCase().includes(q))));
  }

  ngOnInit(): void { this.load(); }

  load(): void {
    this.api.getAll().subscribe({
      next: (list) => (this.bookings = list),
      error: (err) => (this.error = errorMessage(err))
    });
  }

  seatLabels(b: Booking): string { return b.seats.map((s) => s.rowName + s.seatNumber).join(', '); }

  cancel(b: Booking): void {
    if (!confirm(`Cancel booking ${b.bookingReference}? The seats will be released.`)) return;
    this.error = ''; this.message = '';
    this.api.cancel(b.bookingId).subscribe({
      next: (res) => { this.message = res.message; this.load(); },
      error: (err) => (this.error = errorMessage(err))
    });
  }
}
