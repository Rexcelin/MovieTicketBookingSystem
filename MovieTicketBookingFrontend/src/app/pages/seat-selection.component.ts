import { Component, OnInit, inject } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { BookingService, ScreenService, ShowService, TheatreService } from '../core/api';
import { AuthService } from '../core/auth.service';
import { errorMessage } from '../core/http-error';
import { Show, ShowSeat } from '../core/models';

interface SeatRow { name: string; seats: ShowSeat[]; }

const MAX_SEATS = 10;

@Component({
  selector: 'app-seat-selection',
  standalone: true,
  imports: [FormsModule, DatePipe, CurrencyPipe, RouterLink],
  template: `
    @if (show) {
      <a [routerLink]="['/movies', show.movieId]" class="muted small">&larr; Back to showtimes</a>
      <div class="spacer"></div>
      <h1>{{ show.movieTitle }}</h1>
      <p class="muted">
        {{ theatreName }} · {{ show.screenName }} ·
        {{ show.startTime | date:'EEE, d MMM y, h:mm a' }} ·
        {{ show.ticketPrice | currency:'INR':'symbol':'1.0-2' }} per seat
      </p>
    }

    @if (error) { <div class="alert alert-error">{{ error }}</div> }
    @if (loading) { <p class="muted">Loading seats...</p> }

    @if (show && !loading) {
      <div class="two-col">
        <div class="card">
          <div class="screen-bar"></div>
          <div class="screen-label">SCREEN</div>

          <div class="seat-map">
            @for (row of rows; track row.name) {
              <div class="seat-row">
                <span class="row-name">{{ row.name }}</span>
                @for (s of row.seats; track s.seatId) {
                  <button type="button" class="seat"
                          [class.booked]="s.status !== 'Available'"
                          [class.selected]="isSelected(s)"
                          [disabled]="s.status !== 'Available'"
                          [title]="s.rowName + s.seatNumber + ' · ' + s.seatType"
                          (click)="toggle(s)">{{ s.seatNumber }}</button>
                }
              </div>
            }
          </div>

          <div class="legend">
            <span><span class="seat"></span>Available</span>
            <span><span class="seat selected"></span>Selected</span>
            <span><span class="seat booked"></span>Booked</span>
          </div>
        </div>

        <div class="card">
          <h2>Your booking</h2>
          @if (selectedIds.length === 0) {
            <p class="muted">Pick up to {{ maxSeats }} seats on the left.</p>
          } @else {
            <p><strong>Seats:</strong> {{ selectedLabels }}</p>
            <p><strong>Total:</strong> {{ total | currency:'INR':'symbol':'1.0-2' }}</p>
          }

          <form (ngSubmit)="book()" #f="ngForm">
            <div class="field">
              <label for="cname">Name</label>
              <input id="cname" name="cname" [(ngModel)]="customerName" required maxlength="100">
            </div>
            <div class="field">
              <label for="cemail">Email</label>
              <input id="cemail" name="cemail" type="email" [(ngModel)]="customerEmail" required email maxlength="150">
            </div>
            <div class="field">
              <label for="cphone">Phone</label>
              <input id="cphone" name="cphone" type="tel" [(ngModel)]="customerPhone" required maxlength="15">
            </div>
            <button class="btn btn-block" type="submit"
                    [disabled]="f.invalid || selectedIds.length === 0 || submitting">
              {{ submitting ? 'Booking...' : 'Confirm booking' }}
            </button>
          </form>
        </div>
      </div>
    }
  `
})
export class SeatSelectionComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private auth = inject(AuthService);
  private showApi = inject(ShowService);
  private screenApi = inject(ScreenService);
  private theatreApi = inject(TheatreService);
  private bookingApi = inject(BookingService);

  readonly maxSeats = MAX_SEATS;
  showId = 0;
  show?: Show;
  theatreName = '';
  seats: ShowSeat[] = [];
  rows: SeatRow[] = [];
  selectedIds: number[] = [];

  customerName = this.auth.user()?.fullName ?? '';
  customerEmail = this.auth.user()?.email ?? '';
  customerPhone = '';

  loading = true;
  submitting = false;
  error = '';

  get selectedSeats(): ShowSeat[] { return this.seats.filter((s) => this.selectedIds.includes(s.seatId)); }
  get selectedLabels(): string { return this.selectedSeats.map((s) => s.rowName + s.seatNumber).join(', '); }
  get total(): number { return (this.show?.ticketPrice ?? 0) * this.selectedIds.length; }

  ngOnInit(): void {
    this.showId = Number(this.route.snapshot.paramMap.get('id'));

    forkJoin({
      show: this.showApi.get(this.showId),
      seats: this.showApi.getSeats(this.showId),
      screens: this.screenApi.getAll(),
      theatres: this.theatreApi.getAll()
    }).subscribe({
      next: ({ show, seats, screens, theatres }) => {
        this.show = show;
        const screen = screens.find((s) => s.screenId === show.screenId);
        this.theatreName = theatres.find((t) => t.theatreId === screen?.theatreId)?.name ?? '';
        this.setSeats(seats);
        this.loading = false;
      },
      error: (err) => { this.error = errorMessage(err); this.loading = false; }
    });
  }

  isSelected(seat: ShowSeat): boolean { return this.selectedIds.includes(seat.seatId); }

  toggle(seat: ShowSeat): void {
    if (seat.status !== 'Available') return;
    if (this.isSelected(seat)) {
      this.selectedIds = this.selectedIds.filter((id) => id !== seat.seatId);
    } else if (this.selectedIds.length < MAX_SEATS) {
      this.selectedIds = [...this.selectedIds, seat.seatId];
    }
  }

  book(): void {
    if (this.selectedIds.length === 0) return;
    this.submitting = true;
    this.error = '';

    this.bookingApi.create({
      showId: this.showId,
      customerName: this.customerName,
      customerEmail: this.customerEmail,
      customerPhone: this.customerPhone,
      seatIds: this.selectedIds
    }).subscribe({
      next: (booking) => this.router.navigate(['/bookings', booking.bookingId], { queryParams: { new: 1 } }),
      error: (err) => {
        this.error = errorMessage(err);
        this.submitting = false;
        // Someone may have taken a seat meanwhile: refresh the map.
        this.showApi.getSeats(this.showId).subscribe((seats) => {
          this.setSeats(seats);
          this.selectedIds = this.selectedIds.filter((id) =>
            seats.some((s) => s.seatId === id && s.status === 'Available'));
        });
      }
    });
  }

  private setSeats(seats: ShowSeat[]): void {
    this.seats = seats;
    const map = new Map<string, ShowSeat[]>();
    for (const s of seats) {
      map.set(s.rowName, [...(map.get(s.rowName) ?? []), s]);
    }
    this.rows = [...map.entries()].map(([name, list]) => ({
      name,
      seats: list.sort((a, b) => a.seatNumber - b.seatNumber)
    }));
  }
}
