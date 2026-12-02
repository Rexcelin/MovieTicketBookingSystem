import { Routes } from '@angular/router';
import { adminGuard, authGuard, guestGuard } from './core/guards';

import { LoginComponent } from './pages/login.component';
import { RegisterComponent } from './pages/register.component';
import { MoviesComponent } from './pages/movies.component';
import { MovieDetailComponent } from './pages/movie-detail.component';
import { SeatSelectionComponent } from './pages/seat-selection.component';
import { MyBookingsComponent } from './pages/my-bookings.component';
import { BookingDetailComponent } from './pages/booking-detail.component';

import { AdminLayoutComponent } from './pages/admin/admin-layout.component';
import { AdminDashboardComponent } from './pages/admin/admin-dashboard.component';
import { AdminMoviesComponent } from './pages/admin/admin-movies.component';
import { AdminTheatresComponent } from './pages/admin/admin-theatres.component';
import { AdminScreensComponent } from './pages/admin/admin-screens.component';
import { AdminSeatsComponent } from './pages/admin/admin-seats.component';
import { AdminShowsComponent } from './pages/admin/admin-shows.component';
import { AdminBookingsComponent } from './pages/admin/admin-bookings.component';

export const routes: Routes = [
  { path: '', redirectTo: 'movies', pathMatch: 'full' },

  { path: 'login', component: LoginComponent, canActivate: [guestGuard] },
  { path: 'register', component: RegisterComponent, canActivate: [guestGuard] },

  { path: 'movies', component: MoviesComponent, canActivate: [authGuard] },
  { path: 'movies/:id', component: MovieDetailComponent, canActivate: [authGuard] },
  { path: 'shows/:id/seats', component: SeatSelectionComponent, canActivate: [authGuard] },
  { path: 'bookings', component: MyBookingsComponent, canActivate: [authGuard] },
  { path: 'bookings/:id', component: BookingDetailComponent, canActivate: [authGuard] },

  {
    path: 'admin',
    component: AdminLayoutComponent,
    canActivate: [adminGuard],
    children: [
      { path: '', component: AdminDashboardComponent },
      { path: 'movies', component: AdminMoviesComponent },
      { path: 'theatres', component: AdminTheatresComponent },
      { path: 'theatres/:id/screens', component: AdminScreensComponent },
      { path: 'screens/:id/seats', component: AdminSeatsComponent },
      { path: 'shows', component: AdminShowsComponent },
      { path: 'bookings', component: AdminBookingsComponent }
    ]
  },

  { path: '**', redirectTo: 'movies' }
];
