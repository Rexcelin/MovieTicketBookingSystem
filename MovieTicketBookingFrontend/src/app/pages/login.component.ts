import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { errorMessage } from '../core/http-error';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <div class="card auth-card">
      <h1>Welcome back</h1>
      <p class="muted">Log in to book your tickets.</p>

      @if (error) { <div class="alert alert-error">{{ error }}</div> }

      <form (ngSubmit)="submit()" #f="ngForm">
        <div class="field">
          <label for="email">Email</label>
          <input id="email" name="email" type="email" [(ngModel)]="email" required email autocomplete="username">
        </div>
        <div class="field">
          <label for="password">Password</label>
          <input id="password" name="password" type="password" [(ngModel)]="password" required autocomplete="current-password">
        </div>
        <button class="btn btn-block" type="submit" [disabled]="f.invalid || loading">
          {{ loading ? 'Logging in...' : 'Login' }}
        </button>
      </form>

      <p class="muted small" style="margin-top:1rem">
        New here? <a routerLink="/register" style="color:var(--accent-2)">Create an account</a>
      </p>
    </div>
  `
})
export class LoginComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  email = '';
  password = '';
  loading = false;
  error = '';

  submit(): void {
    this.loading = true;
    this.error = '';
    this.auth.login({ email: this.email, password: this.password }).subscribe({
      next: () => {
        const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
        this.router.navigateByUrl(returnUrl || (this.auth.isAdmin ? '/admin' : '/movies'));
      },
      error: (err) => {
        this.error = errorMessage(err);
        this.loading = false;
      }
    });
  }
}
