import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { TheatreService } from '../../core/api';
import { errorMessage } from '../../core/http-error';
import { Theatre } from '../../core/models';

@Component({
  selector: 'app-admin-theatres',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <div class="row between">
      <h2>Theatres</h2>
      <button class="btn" (click)="openForm()">+ Add theatre</button>
    </div>

    @if (error) { <div class="alert alert-error">{{ error }}</div> }
    @if (message) { <div class="alert alert-ok">{{ message }}</div> }

    @if (showForm) {
      <div class="card" style="margin-bottom:1rem">
        <h3>{{ editingId ? 'Edit theatre' : 'New theatre' }}</h3>
        <form (ngSubmit)="save()" #f="ngForm">
          <div class="form-grid">
            <div class="field"><label>Name</label>
              <input name="name" [(ngModel)]="name" required maxlength="150"></div>
            <div class="field"><label>Location</label>
              <input name="location" [(ngModel)]="location" required maxlength="200"></div>
          </div>
          <div class="row">
            <button class="btn" type="submit" [disabled]="f.invalid || saving">Save</button>
            <button class="btn btn-outline" type="button" (click)="showForm = false">Cancel</button>
          </div>
        </form>
      </div>
    }

    <div class="card table-wrap">
      <table>
        <thead><tr><th>ID</th><th>Name</th><th>Location</th><th></th></tr></thead>
        <tbody>
          @for (t of theatres; track t.theatreId) {
            <tr>
              <td>{{ t.theatreId }}</td><td>{{ t.name }}</td><td>{{ t.location }}</td>
              <td class="actions">
                <a class="btn btn-sm" [routerLink]="['/admin/theatres', t.theatreId, 'screens']">Screens</a>
                <button class="btn btn-outline btn-sm" (click)="edit(t)">Edit</button>
                <button class="btn btn-danger btn-sm" (click)="remove(t)">Delete</button>
              </td>
            </tr>
          } @empty {
            <tr><td colspan="4" class="empty">No theatres yet.</td></tr>
          }
        </tbody>
      </table>
    </div>
  `
})
export class AdminTheatresComponent implements OnInit {
  private api = inject(TheatreService);

  theatres: Theatre[] = [];
  showForm = false;
  editingId: number | null = null;
  name = '';
  location = '';
  saving = false;
  error = '';
  message = '';

  ngOnInit(): void { this.load(); }

  load(): void {
    this.api.getAll().subscribe({
      next: (list) => (this.theatres = list),
      error: (err) => (this.error = errorMessage(err))
    });
  }

  openForm(): void {
    this.editingId = null; this.name = ''; this.location = '';
    this.showForm = true; this.clear();
  }

  edit(t: Theatre): void {
    this.editingId = t.theatreId; this.name = t.name; this.location = t.location;
    this.showForm = true; this.clear();
  }

  save(): void {
    this.saving = true;
    this.clear();
    const body = { name: this.name, location: this.location };
    const request = this.editingId
      ? this.api.update(this.editingId, body)
      : this.api.create(body);

    request.subscribe({
      next: () => {
        this.message = this.editingId ? 'Theatre updated.' : 'Theatre created.';
        this.showForm = false; this.saving = false; this.load();
      },
      error: (err) => { this.error = errorMessage(err); this.saving = false; }
    });
  }

  remove(t: Theatre): void {
    if (!confirm(`Delete theatre "${t.name}"?`)) return;
    this.clear();
    this.api.delete(t.theatreId).subscribe({
      next: () => { this.message = 'Theatre deleted.'; this.load(); },
      error: (err) => (this.error = errorMessage(err))
    });
  }

  private clear(): void { this.error = ''; this.message = ''; }
}
