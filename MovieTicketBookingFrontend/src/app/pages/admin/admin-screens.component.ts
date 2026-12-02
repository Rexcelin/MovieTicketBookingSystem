import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ScreenService, TheatreService } from '../../core/api';
import { errorMessage } from '../../core/http-error';
import { Screen, Theatre } from '../../core/models';

@Component({
  selector: 'app-admin-screens',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <a routerLink="/admin/theatres" class="muted small">&larr; All theatres</a>
    <div class="spacer"></div>

    <div class="row between">
      <h2>Screens @if (theatre) { <span class="muted">– {{ theatre.name }}</span> }</h2>
      <button class="btn" (click)="openForm()">+ Add screen</button>
    </div>

    @if (error) { <div class="alert alert-error">{{ error }}</div> }
    @if (message) { <div class="alert alert-ok">{{ message }}</div> }

    @if (showForm) {
      <div class="card" style="margin-bottom:1rem">
        <h3>{{ editingId ? 'Rename screen' : 'New screen' }}</h3>
        <form (ngSubmit)="save()" #f="ngForm">
          <div class="field"><label>Screen name</label>
            <input name="screenName" [(ngModel)]="screenName" required maxlength="50" placeholder="e.g. Screen 1"></div>
          <div class="row">
            <button class="btn" type="submit" [disabled]="f.invalid || saving">Save</button>
            <button class="btn btn-outline" type="button" (click)="showForm = false">Cancel</button>
          </div>
        </form>
      </div>
    }

    <div class="card table-wrap">
      <table>
        <thead><tr><th>ID</th><th>Name</th><th></th></tr></thead>
        <tbody>
          @for (s of screens; track s.screenId) {
            <tr>
              <td>{{ s.screenId }}</td><td>{{ s.screenName }}</td>
              <td class="actions">
                <a class="btn btn-sm" [routerLink]="['/admin/screens', s.screenId, 'seats']">Manage seats</a>
                <button class="btn btn-outline btn-sm" (click)="edit(s)">Rename</button>
                <button class="btn btn-danger btn-sm" (click)="remove(s)">Delete</button>
              </td>
            </tr>
          } @empty {
            <tr><td colspan="3" class="empty">This theatre has no screens yet.</td></tr>
          }
        </tbody>
      </table>
    </div>
  `
})
export class AdminScreensComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private screenApi = inject(ScreenService);
  private theatreApi = inject(TheatreService);

  theatreId = 0;
  theatre?: Theatre;
  screens: Screen[] = [];
  showForm = false;
  editingId: number | null = null;
  screenName = '';
  saving = false;
  error = '';
  message = '';

  ngOnInit(): void {
    this.theatreId = Number(this.route.snapshot.paramMap.get('id'));
    this.theatreApi.get(this.theatreId).subscribe({
      next: (t) => (this.theatre = t),
      error: (err) => (this.error = errorMessage(err))
    });
    this.load();
  }

  load(): void {
    this.screenApi.getByTheatre(this.theatreId).subscribe({
      next: (list) => (this.screens = list),
      error: (err) => (this.error = errorMessage(err))
    });
  }

  openForm(): void { this.editingId = null; this.screenName = ''; this.showForm = true; this.clear(); }

  edit(s: Screen): void { this.editingId = s.screenId; this.screenName = s.screenName; this.showForm = true; this.clear(); }

  save(): void {
    this.saving = true;
    this.clear();
    const body = { theatreId: this.theatreId, screenName: this.screenName };
    const request = this.editingId
      ? this.screenApi.update(this.editingId, body)
      : this.screenApi.create(body);

    request.subscribe({
      next: () => {
        this.message = this.editingId ? 'Screen updated.' : 'Screen created.';
        this.showForm = false; this.saving = false; this.load();
      },
      error: (err) => { this.error = errorMessage(err); this.saving = false; }
    });
  }

  remove(s: Screen): void {
    if (!confirm(`Delete "${s.screenName}"?`)) return;
    this.clear();
    this.screenApi.delete(s.screenId).subscribe({
      next: () => { this.message = 'Screen deleted.'; this.load(); },
      error: (err) => (this.error = errorMessage(err))
    });
  }

  private clear(): void { this.error = ''; this.message = ''; }
}
