import { Component, OnInit, inject } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { BookingService } from '../core/api';
import { AuthService } from '../core/auth.service';
import { errorMessage } from '../core/http-error';
import { Booking } from '../core/models';

@Component({
  selector: 'app-my-bookings',
  standalone: true,
  imports: [DatePipe, CurrencyPipe, RouterLink],
  template: `
    <h1>{{ auth.isAdmin ? 'All bookings' : 'My bookings' }}</h1>

    @if (error) { <div class="alert alert-error">{{ error }}</div> }
    @if (message) { <div class="alert alert-ok">{{ message }}</div> }
    @if (loading) { <p class="muted">Loading...</p> }

    @if (!loading && bookings.length === 0 && !error) {
      <div class="card empty">
        You have no bookings yet. <a routerLink="/movies" style="color:var(--accent-2)">Browse movies</a>
      </div>
    }

    @for (b of bookings; track b.bookingId) {
      <div class="card booking-card">
        <div>
          <h3>{{ b.movieTitle }}
            <span class="badge" [class.badge-ok]="b.status === 'Confirmed'" [class.badge-bad]="b.status === 'Cancelled'">{{ b.status }}</span>
          </h3>
          <div class="muted small">{{ b.theatreName }} · {{ b.screenName }}</div>
          <div class="small">{{ b.startTime | date:'EEE, d MMM y, h:mm a' }}</div>
          <div class="small">Seats: {{ seatLabels(b) }}</div>
          <div class="muted small">Ref: {{ b.bookingReference }}</div>
        </div>
        <div style="text-align:right">
          <div><strong>{{ b.totalAmount | currency:'INR':'symbol':'1.0-2' }}</strong></div>
          <div class="row" style="justify-content:flex-end; margin-top:.6rem">
            <a class="btn btn-outline btn-sm" [routerLink]="['/bookings', b.bookingId]">View ticket</a>
            @if (b.status === 'Confirmed') {
              <button class="btn btn-danger btn-sm" (click)="cancel(b)">Cancel</button>
            }
          </div>
        </div>
      </div>
    }
  `
})
export class MyBookingsComponent implements OnInit {
  auth = inject(AuthService);
  private api = inject(BookingService);

  bookings: Booking[] = [];
  loading = true;
  error = '';
  message = '';

  ngOnInit(): void { this.load(); }

  load(): void {
    this.api.getAll().subscribe({
      next: (list) => { this.bookings = list; this.loading = false; },
      error: (err) => { this.error = errorMessage(err); this.loading = false; }
    });
  }

  seatLabels(b: Booking): string { return b.seats.map((s) => s.rowName + s.seatNumber).join(', '); }

  cancel(b: Booking): void {
    if (!confirm(`Cancel booking ${b.bookingReference}?`)) return;
    this.error = '';
    this.message = '';
    this.api.cancel(b.bookingId).subscribe({
      next: (res) => { this.message = res.message; this.load(); },
      error: (err) => (this.error = errorMessage(err))
    });
  }
}
