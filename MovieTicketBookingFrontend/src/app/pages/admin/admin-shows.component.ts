import { Component, OnInit, inject } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { MovieService, ScreenService, ShowService, TheatreService } from '../../core/api';
import { errorMessage } from '../../core/http-error';
import { Movie, Screen, Show, Theatre } from '../../core/models';
import { toLocalInput } from '../../shared/utils';

@Component({
  selector: 'app-admin-shows',
  standalone: true,
  imports: [FormsModule, DatePipe, CurrencyPipe],
  template: `
    <div class="row between">
      <h2>Shows ({{ shows.length }})</h2>
      <button class="btn" (click)="openForm()">+ Add show</button>
    </div>

    @if (error) { <div class="alert alert-error">{{ error }}</div> }
    @if (message) { <div class="alert alert-ok">{{ message }}</div> }

    @if (showForm) {
      <div class="card" style="margin-bottom:1rem">
        <h3>{{ editingId ? 'Edit show' : 'New show' }}</h3>
        <p class="muted small">Seats for the show are created automatically from the screen's seats. A show that already has bookings cannot be edited.</p>
        <form (ngSubmit)="save()" #f="ngForm">
          <div class="form-grid">
            <div class="field"><label>Movie</label>
              <select name="movieId" [ngModel]="movieId" (ngModelChange)="movieId = $event; recalcEnd()" required>
                <option [ngValue]="null">Select movie</option>
                @for (m of movies; track m.movieId) { <option [ngValue]="m.movieId">{{ m.title }}</option> }
              </select></div>
            <div class="field"><label>Theatre</label>
              <select name="theatreId" [ngModel]="theatreId" (ngModelChange)="theatreId = $event; screenId = null" required>
                <option [ngValue]="null">Select theatre</option>
                @for (t of theatres; track t.theatreId) { <option [ngValue]="t.theatreId">{{ t.name }}</option> }
              </select></div>
            <div class="field"><label>Screen</label>
              <select name="screenId" [(ngModel)]="screenId" required>
                <option [ngValue]="null">Select screen</option>
                @for (s of screensOfTheatre; track s.screenId) { <option [ngValue]="s.screenId">{{ s.screenName }}</option> }
              </select></div>
            <div class="field"><label>Start time</label>
              <input name="start" type="datetime-local" [ngModel]="startTime" (ngModelChange)="startTime = $event; recalcEnd()" required></div>
            <div class="field"><label>End time (auto = start + movie duration)</label>
              <input name="end" type="datetime-local" [(ngModel)]="endTime" required></div>
            <div class="field"><label>Ticket price (₹)</label>
              <input name="price" type="number" min="0" step="0.01" [(ngModel)]="ticketPrice" required></div>
          </div>
          <div class="row">
            <button class="btn" type="submit" [disabled]="f.invalid || saving">{{ saving ? 'Saving...' : 'Save' }}</button>
            <button class="btn btn-outline" type="button" (click)="showForm = false">Cancel</button>
          </div>
        </form>
      </div>
    }

    <div class="card table-wrap">
      <table>
        <thead><tr><th>ID</th><th>Movie</th><th>Theatre / Screen</th><th>Start</th><th>End</th><th>Price</th><th></th></tr></thead>
        <tbody>
          @for (s of shows; track s.showId) {
            <tr>
              <td>{{ s.showId }}</td>
              <td>{{ s.movieTitle }}</td>
              <td>{{ theatreNameOf(s) }} · {{ s.screenName }}</td>
              <td>{{ s.startTime | date:'d MMM y, h:mm a' }}</td>
              <td>{{ s.endTime | date:'h:mm a' }}</td>
              <td>{{ s.ticketPrice | currency:'INR':'symbol':'1.0-2' }}</td>
              <td class="actions">
                <button class="btn btn-outline btn-sm" (click)="edit(s)">Edit</button>
                <button class="btn btn-danger btn-sm" (click)="remove(s)">Delete</button>
              </td>
            </tr>
          } @empty {
            <tr><td colspan="7" class="empty">No shows scheduled.</td></tr>
          }
        </tbody>
      </table>
    </div>
  `
})
export class AdminShowsComponent implements OnInit {
  private showApi = inject(ShowService);
  private movieApi = inject(MovieService);
  private screenApi = inject(ScreenService);
  private theatreApi = inject(TheatreService);

  shows: Show[] = [];
  movies: Movie[] = [];
  theatres: Theatre[] = [];
  screens: Screen[] = [];

  showForm = false;
  editingId: number | null = null;
  movieId: number | null = null;
  theatreId: number | null = null;
  screenId: number | null = null;
  startTime = '';
  endTime = '';
  ticketPrice = 150;

  saving = false;
  error = '';
  message = '';

  get screensOfTheatre(): Screen[] { return this.screens.filter((s) => s.theatreId === this.theatreId); }

  ngOnInit(): void {
    forkJoin({
      movies: this.movieApi.getMovies(1, 100),
      theatres: this.theatreApi.getAll(),
      screens: this.screenApi.getAll()
    }).subscribe({
      next: (r) => { this.movies = r.movies.movies; this.theatres = r.theatres; this.screens = r.screens; },
      error: (err) => (this.error = errorMessage(err))
    });
    this.load();
  }

  load(): void {
    this.showApi.getAll().subscribe({
      next: (list) => (this.shows = list),
      error: (err) => (this.error = errorMessage(err))
    });
  }

  theatreNameOf(show: Show): string {
    const screen = this.screens.find((s) => s.screenId === show.screenId);
    return this.theatres.find((t) => t.theatreId === screen?.theatreId)?.name ?? '';
  }

  openForm(): void {
    this.editingId = null;
    this.movieId = null; this.theatreId = null; this.screenId = null;
    this.startTime = ''; this.endTime = ''; this.ticketPrice = 150;
    this.showForm = true; this.clear();
  }

  edit(s: Show): void {
    const screen = this.screens.find((sc) => sc.screenId === s.screenId);
    this.editingId = s.showId;
    this.movieId = s.movieId;
    this.theatreId = screen?.theatreId ?? null;
    this.screenId = s.screenId;
    this.startTime = s.startTime.substring(0, 16);
    this.endTime = s.endTime.substring(0, 16);
    this.ticketPrice = s.ticketPrice;
    this.showForm = true; this.clear();
  }

  /** End time = start time + movie duration (you can still change it by hand). */
  recalcEnd(): void {
    const movie = this.movies.find((m) => m.movieId === this.movieId);
    if (!movie || !this.startTime) return;
    const start = new Date(this.startTime);
    if (isNaN(start.getTime())) return;
    this.endTime = toLocalInput(new Date(start.getTime() + movie.durationMinutes * 60000));
  }

  save(): void {
    if (this.movieId === null || this.screenId === null) return;
    this.saving = true;
    this.clear();
    const body = {
      movieId: this.movieId,
      screenId: this.screenId,
      startTime: this.startTime,
      endTime: this.endTime,
      ticketPrice: this.ticketPrice
    };
    const request = this.editingId
      ? this.showApi.update(this.editingId, body)
      : this.showApi.create(body);

    request.subscribe({
      next: () => {
        this.message = this.editingId ? 'Show updated.' : 'Show created with its seats.';
        this.showForm = false; this.saving = false; this.load();
      },
      error: (err) => { this.error = errorMessage(err); this.saving = false; }
    });
  }

  remove(s: Show): void {
    if (!confirm(`Delete the show of "${s.movieTitle}"?`)) return;
    this.clear();
    this.showApi.delete(s.showId).subscribe({
      next: () => { this.message = 'Show deleted.'; this.load(); },
      error: (err) => (this.error = errorMessage(err))
    });
  }

  private clear(): void { this.error = ''; this.message = ''; }
}
