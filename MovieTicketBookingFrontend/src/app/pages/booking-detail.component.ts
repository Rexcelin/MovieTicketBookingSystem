import { Component, OnInit, inject } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { BookingService } from '../core/api';
import { errorMessage } from '../core/http-error';
import { Booking } from '../core/models';

@Component({
  selector: 'app-booking-detail',
  standalone: true,
  imports: [DatePipe, CurrencyPipe, RouterLink],
  template: `
    @if (isNew && booking?.status === 'Confirmed') {
      <div class="alert alert-ok no-print">🎉 Booking confirmed! Your ticket is below.</div>
    }
    @if (error) { <div class="alert alert-error">{{ error }}</div> }
    @if (message) { <div class="alert alert-ok">{{ message }}</div> }
    @if (loading) { <p class="muted">Loading...</p> }

    @if (booking) {
      <div class="card ticket">
        <div class="row between">
          <h1>{{ booking.movieTitle }}</h1>
          <span class="badge" [class.badge-ok]="booking.status === 'Confirmed'" [class.badge-bad]="booking.status === 'Cancelled'">{{ booking.status }}</span>
        </div>
        <div class="ref">{{ booking.bookingReference }}</div>

        <dl class="kv">
          <dt>Theatre</dt><dd>{{ booking.theatreName }}</dd>
          <dt>Screen</dt><dd>{{ booking.screenName }}</dd>
          <dt>Show time</dt><dd>{{ booking.startTime | date:'EEE, d MMM y, h:mm a' }} – {{ booking.endTime | date:'h:mm a' }}</dd>
          <dt>Seats</dt><dd>{{ seatLabels }}</dd>
          <dt>Customer</dt><dd>{{ booking.customerName }}<br><span class="muted small">{{ booking.customerEmail }} · {{ booking.customerPhone }}</span></dd>
          <dt>Booked on</dt><dd>{{ booking.bookingDate | date:'d MMM y, h:mm a' }}</dd>
          <dt>Total paid</dt><dd><strong>{{ booking.totalAmount | currency:'INR':'symbol':'1.0-2' }}</strong></dd>
        </dl>

        <div class="row no-print">
          <button class="btn btn-outline" (click)="print()">Print ticket</button>
          @if (booking.status === 'Confirmed') {
            <button class="btn btn-danger" (click)="cancel()">Cancel booking</button>
          }
          <a routerLink="/bookings" class="btn btn-outline">All bookings</a>
        </div>
      </div>
    }
  `
})
export class BookingDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private api = inject(BookingService);

  booking?: Booking;
  isNew = false;
  loading = true;
  error = '';
  message = '';

  get seatLabels(): string {
    return this.booking?.seats.map((s) => `${s.rowName}${s.seatNumber} (${s.seatType})`).join(', ') ?? '';
  }

  ngOnInit(): void {
    this.isNew = this.route.snapshot.queryParamMap.has('new');
    this.load();
  }

  load(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.api.get(id).subscribe({
      next: (b) => { this.booking = b; this.loading = false; },
      error: (err) => { this.error = errorMessage(err); this.loading = false; }
    });
  }

  print(): void { window.print(); }

  cancel(): void {
    if (!this.booking || !confirm('Cancel this booking?')) return;
    this.error = '';
    this.api.cancel(this.booking.bookingId).subscribe({
      next: (res) => { this.message = res.message; this.isNew = false; this.load(); },
      error: (err) => (this.error = errorMessage(err))
    });
  }
}
