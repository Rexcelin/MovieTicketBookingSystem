import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../core/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <header class="navbar">
      <a routerLink="/movies" class="brand">🎬 MovieTicket</a>

      <nav>
        @if (auth.isLoggedIn) {
          <a routerLink="/movies" routerLinkActive="active">Movies</a>
          <a routerLink="/bookings" routerLinkActive="active">My Bookings</a>
          @if (auth.isAdmin) {
            <a routerLink="/admin" routerLinkActive="active">Admin</a>
          }
        }
      </nav>

      <div class="nav-right">
        @if (auth.isLoggedIn) {
          <span>{{ auth.user()?.fullName }}</span>
          @if (auth.isAdmin) { <span class="badge badge-admin">Admin</span> }
          <button class="btn btn-outline btn-sm" (click)="logout()">Logout</button>
        } @else {
          <a routerLink="/login" class="btn btn-outline btn-sm">Login</a>
          <a routerLink="/register" class="btn btn-sm">Register</a>
        }
      </div>
    </header>
  `
})
export class NavbarComponent {
  auth = inject(AuthService);
  private router = inject(Router);

  logout(): void {
    this.auth.logout().subscribe(() => this.router.navigate(['/login']));
  }
}
