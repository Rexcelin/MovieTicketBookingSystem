import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MovieService } from '../core/api';
import { errorMessage } from '../core/http-error';
import { Movie } from '../core/models';
import { posterGradient } from '../shared/utils';

@Component({
  selector: 'app-movies',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <div class="row between">
      <div>
        <h1>Now showing</h1>
        <p class="muted">{{ totalCount }} movie(s)</p>
      </div>
      <form class="row" (ngSubmit)="onSearch()">
        <input name="search" [(ngModel)]="search" placeholder="Search by title..." style="width:240px">
        <button class="btn" type="submit">Search</button>
      </form>
    </div>

    @if (error) { <div class="alert alert-error">{{ error }}</div> }
    @if (loading) { <p class="muted">Loading movies...</p> }

    @if (!loading && !error && movies.length === 0) {
      <div class="empty">No movies found.</div>
    }

    <div class="grid">
      @for (m of movies; track m.movieId) {
        <a class="movie-card" [routerLink]="['/movies', m.movieId]">
          <div class="poster" [style.background]="poster(m.movieId)">{{ m.title.charAt(0) }}</div>
          <div class="info">
            <h3>{{ m.title }}</h3>
            <div class="muted small">{{ m.genre }} · {{ m.language }}</div>
            <div class="muted small">{{ m.durationMinutes }} min</div>
          </div>
        </a>
      }
    </div>

    @if (totalPages > 1) {
      <div class="pager">
        <button class="btn btn-outline btn-sm" (click)="go(page - 1)" [disabled]="page <= 1">Previous</button>
        <span class="muted">Page {{ page }} of {{ totalPages }}</span>
        <button class="btn btn-outline btn-sm" (click)="go(page + 1)" [disabled]="page >= totalPages">Next</button>
      </div>
    }
  `
})
export class MoviesComponent implements OnInit {
  private api = inject(MovieService);

  movies: Movie[] = [];
  page = 1;
  pageSize = 8;
  totalPages = 1;
  totalCount = 0;
  search = '';
  loading = false;
  error = '';

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading = true;
    this.error = '';
    this.api.getMovies(this.page, this.pageSize, this.search).subscribe({
      next: (res) => {
        this.movies = res.movies;
        this.totalCount = res.totalCount;
        this.totalPages = Math.max(res.totalPages, 1);
        this.loading = false;
      },
      error: (err) => { this.error = errorMessage(err); this.loading = false; }
    });
  }

  onSearch(): void { this.page = 1; this.load(); }

  go(page: number): void {
    if (page < 1 || page > this.totalPages) return;
    this.page = page;
    this.load();
  }

  poster(id: number): string { return posterGradient(id); }
}
