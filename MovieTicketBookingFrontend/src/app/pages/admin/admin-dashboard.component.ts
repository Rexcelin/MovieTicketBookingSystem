import { Component, OnInit, inject } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { forkJoin } from 'rxjs';
import { BookingService, MovieService, ScreenService, ShowService, TheatreService } from '../../core/api';
import { errorMessage } from '../../core/http-error';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CurrencyPipe],
  template: `
    @if (error) { <div class="alert alert-error">{{ error }}</div> }
    @if (loading) { <p class="muted">Loading...</p> }
    @if (!loading && !error) {
      <div class="stats">
        <div class="card stat"><div class="muted small">Movies</div><div class="num">{{ movies }}</div></div>
        <div class="card stat"><div class="muted small">Theatres</div><div class="num">{{ theatres }}</div></div>
        <div class="card stat"><div class="muted small">Screens</div><div class="num">{{ screens }}</div></div>
        <div class="card stat"><div class="muted small">Shows</div><div class="num">{{ shows }}</div></div>
        <div class="card stat"><div class="muted small">Confirmed bookings</div><div class="num">{{ confirmed }}</div></div>
        <div class="card stat"><div class="muted small">Revenue</div><div class="num">{{ revenue | currency:'INR':'symbol':'1.0-0' }}</div></div>
      </div>
    }
  `
})
export class AdminDashboardComponent implements OnInit {
  private movieApi = inject(MovieService);
  private theatreApi = inject(TheatreService);
  private screenApi = inject(ScreenService);
  private showApi = inject(ShowService);
  private bookingApi = inject(BookingService);

  movies = 0; theatres = 0; screens = 0; shows = 0; confirmed = 0; revenue = 0;
  loading = true;
  error = '';

  ngOnInit(): void {
    forkJoin({
      movies: this.movieApi.getMovies(1, 1),
      theatres: this.theatreApi.getAll(),
      screens: this.screenApi.getAll(),
      shows: this.showApi.getAll(),
      bookings: this.bookingApi.getAll()
    }).subscribe({
      next: (r) => {
        this.movies = r.movies.totalCount;
        this.theatres = r.theatres.length;
        this.screens = r.screens.length;
        this.shows = r.shows.length;
        const ok = r.bookings.filter((b) => b.status === 'Confirmed');
        this.confirmed = ok.length;
        this.revenue = ok.reduce((sum, b) => sum + b.totalAmount, 0);
        this.loading = false;
      },
      error: (err) => { this.error = errorMessage(err); this.loading = false; }
    });
  }
}
