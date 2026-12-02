import { Component, OnInit, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MovieService } from '../../core/api';
import { errorMessage } from '../../core/http-error';
import { Movie } from '../../core/models';

interface MovieForm {
  title: string; description: string; durationMinutes: number;
  releaseDate: string; language: string; genre: string;
}
const emptyForm = (): MovieForm => ({
  title: '', description: '', durationMinutes: 120,
  releaseDate: new Date().toISOString().substring(0, 10), language: '', genre: ''
});

@Component({
  selector: 'app-admin-movies',
  standalone: true,
  imports: [FormsModule, DatePipe],
  template: `
    <div class="row between">
      <h2>Movies ({{ totalCount }})</h2>
      <button class="btn" (click)="openForm()">+ Add movie</button>
    </div>

    @if (error) { <div class="alert alert-error">{{ error }}</div> }
    @if (message) { <div class="alert alert-ok">{{ message }}</div> }

    @if (showForm) {
      <div class="card" style="margin-bottom:1rem">
        <h3>{{ editingId ? 'Edit movie' : 'New movie' }}</h3>
        <form (ngSubmit)="save()" #f="ngForm">
          <div class="form-grid">
            <div class="field"><label>Title</label>
              <input name="title" [(ngModel)]="form.title" required maxlength="150"></div>
            <div class="field"><label>Genre</label>
              <input name="genre" [(ngModel)]="form.genre" required maxlength="50"></div>
            <div class="field"><label>Language</label>
              <input name="language" [(ngModel)]="form.language" required maxlength="50"></div>
            <div class="field"><label>Duration (minutes)</label>
              <input name="duration" type="number" min="1" [(ngModel)]="form.durationMinutes" required></div>
            <div class="field"><label>Release date</label>
              <input name="release" type="date" [(ngModel)]="form.releaseDate" required></div>
          </div>
          <div class="field"><label>Description (max 500 characters)</label>
            <textarea name="description" rows="3" maxlength="500" [(ngModel)]="form.description"></textarea></div>
          <div class="row">
            <button class="btn" type="submit" [disabled]="f.invalid || saving">{{ saving ? 'Saving...' : 'Save' }}</button>
            <button class="btn btn-outline" type="button" (click)="showForm = false">Cancel</button>
          </div>
        </form>
      </div>
    }

    <div class="card table-wrap">
      <table>
        <thead><tr><th>ID</th><th>Title</th><th>Genre</th><th>Language</th><th>Duration</th><th>Release</th><th></th></tr></thead>
        <tbody>
          @for (m of movies; track m.movieId) {
            <tr>
              <td>{{ m.movieId }}</td><td>{{ m.title }}</td><td>{{ m.genre }}</td><td>{{ m.language }}</td>
              <td>{{ m.durationMinutes }} min</td><td>{{ m.releaseDate | date:'d MMM y' }}</td>
              <td class="actions">
                <button class="btn btn-outline btn-sm" (click)="edit(m)">Edit</button>
                <button class="btn btn-danger btn-sm" (click)="remove(m)">Delete</button>
              </td>
            </tr>
          } @empty {
            <tr><td colspan="7" class="empty">No movies yet.</td></tr>
          }
        </tbody>
      </table>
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
export class AdminMoviesComponent implements OnInit {
  private api = inject(MovieService);

  movies: Movie[] = [];
  page = 1;
  totalPages = 1;
  totalCount = 0;
  showForm = false;
  editingId: number | null = null;
  form: MovieForm = emptyForm();
  saving = false;
  error = '';
  message = '';

  ngOnInit(): void { this.load(); }

  load(): void {
    this.api.getMovies(this.page, 10).subscribe({
      next: (res) => {
        this.movies = res.movies;
        this.totalCount = res.totalCount;
        this.totalPages = Math.max(res.totalPages, 1);
      },
      error: (err) => (this.error = errorMessage(err))
    });
  }

  go(page: number): void { this.page = page; this.load(); }

  openForm(): void {
    this.editingId = null;
    this.form = emptyForm();
    this.showForm = true;
    this.clear();
  }

  edit(m: Movie): void {
    this.editingId = m.movieId;
    this.form = {
      title: m.title,
      description: m.description ?? '',
      durationMinutes: m.durationMinutes,
      releaseDate: m.releaseDate.substring(0, 10),
      language: m.language,
      genre: m.genre
    };
    this.showForm = true;
    this.clear();
  }

  save(): void {
    this.saving = true;
    this.clear();
    const body = { ...this.form, description: this.form.description.trim() || null };
    const request = this.editingId
      ? this.api.update(this.editingId, body)
      : this.api.create(body);

    request.subscribe({
      next: () => {
        this.message = this.editingId ? 'Movie updated.' : 'Movie created.';
        this.showForm = false;
        this.saving = false;
        this.load();
      },
      error: (err) => { this.error = errorMessage(err); this.saving = false; }
    });
  }

  remove(m: Movie): void {
    if (!confirm(`Delete "${m.title}"?`)) return;
    this.clear();
    this.api.delete(m.movieId).subscribe({
      next: () => { this.message = 'Movie deleted.'; this.load(); },
      error: (err) => (this.error = errorMessage(err))
    });
  }

  private clear(): void { this.error = ''; this.message = ''; }
}
