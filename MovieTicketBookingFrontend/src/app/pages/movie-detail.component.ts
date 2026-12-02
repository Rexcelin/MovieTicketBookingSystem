import { Component, OnInit, inject } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { MovieService, ScreenService, ShowService, TheatreService } from '../core/api';
import { errorMessage } from '../core/http-error';
import { Movie, Show } from '../core/models';
import { posterGradient } from '../shared/utils';

interface ShowView extends Show { theatreName: string; }
interface DayGroup { date: string; shows: ShowView[]; }

@Component({
  selector: 'app-movie-detail',
  standalone: true,
  imports: [DatePipe, CurrencyPipe, RouterLink],
  template: `
    <a routerLink="/movies" class="muted small">&larr; All movies</a>
    <div class="spacer"></div>

    @if (error) { <div class="alert alert-error">{{ error }}</div> }
    @if (loading) { <p class="muted">Loading...</p> }

    @if (movie) {
      <div class="detail">
        <div class="poster big" [style.background]="poster(movie.movieId)">{{ movie.title.charAt(0) }}</div>
        <div>
          <h1>{{ movie.title }}</h1>
          <div class="row" style="margin:.4rem 0 1rem">
            <span class="badge">{{ movie.genre }}</span>
            <span class="badge">{{ movie.language }}</span>
            <span class="badge">{{ movie.durationMinutes }} min</span>
            <span class="badge">Released {{ movie.releaseDate | date:'d MMM y' }}</span>
          </div>
          <p>{{ movie.description || 'No description available.' }}</p>
        </div>
      </div>

      <div class="spacer"></div>
      <h2>Showtimes</h2>

      @if (!loading && groups.length === 0) {
        <div class="card empty">No upcoming shows for this movie yet.</div>
      }

      @for (g of groups; track g.date) {
        <div class="card" style="margin-bottom:1rem">
          <h3>{{ g.shows[0].startTime | date:'EEEE, d MMMM y' }}</h3>
          <div class="chips">
            @for (s of g.shows; track s.showId) {
              <a class="show-chip" [routerLink]="['/shows', s.showId, 'seats']">
                <strong>{{ s.startTime | date:'h:mm a' }}</strong>
                <span class="small">{{ s.theatreName }}</span>
                <span class="muted small">{{ s.screenName }} · {{ s.ticketPrice | currency:'INR':'symbol':'1.0-2' }}</span>
              </a>
            }
          </div>
        </div>
      }
    }
  `
})
export class MovieDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private movieApi = inject(MovieService);
  private showApi = inject(ShowService);
  private screenApi = inject(ScreenService);
  private theatreApi = inject(TheatreService);

  movie?: Movie;
  groups: DayGroup[] = [];
  loading = true;
  error = '';

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    forkJoin({
      movie: this.movieApi.getMovie(id),
      shows: this.showApi.getByMovie(id),
      screens: this.screenApi.getAll(),
      theatres: this.theatreApi.getAll()
    }).subscribe({
      next: ({ movie, shows, screens, theatres }) => {
        this.movie = movie;

        const now = new Date();
        const views: ShowView[] = shows
          .filter((s) => new Date(s.startTime) > now)
          .map((s) => {
            const screen = screens.find((sc) => sc.screenId === s.screenId);
            const theatre = theatres.find((t) => t.theatreId === screen?.theatreId);
            return { ...s, theatreName: theatre?.name ?? 'Theatre' };
          });

        const map = new Map<string, ShowView[]>();
        for (const v of views) {
          const key = v.startTime.substring(0, 10);
          map.set(key, [...(map.get(key) ?? []), v]);
        }
        this.groups = [...map.entries()].map(([date, list]) => ({ date, shows: list }));
        this.loading = false;
      },
      error: (err) => { this.error = errorMessage(err); this.loading = false; }
    });
  }

  poster(id: number): string { return posterGradient(id); }
}
