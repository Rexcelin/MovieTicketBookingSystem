import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <h1>Admin panel</h1>
    <nav class="admin-nav">
      <a routerLink="/admin" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">Dashboard</a>
      <a routerLink="/admin/movies" routerLinkActive="active">Movies</a>
      <a routerLink="/admin/theatres" routerLinkActive="active">Theatres &amp; Screens</a>
      <a routerLink="/admin/shows" routerLinkActive="active">Shows</a>
      <a routerLink="/admin/bookings" routerLinkActive="active">Bookings</a>
    </nav>
    <router-outlet />
  `
})
export class AdminLayoutComponent {}
