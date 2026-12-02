import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { errorMessage } from '../core/http-error';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <div class="card auth-card">
      <h1>Create account</h1>
      <p class="muted">Register as a customer to start booking.</p>

      @if (error) { <div class="alert alert-error">{{ error }}</div> }

      <form (ngSubmit)="submit()" #f="ngForm">
        <div class="field">
          <label for="fullName">Full name</label>
          <input id="fullName" name="fullName" [(ngModel)]="fullName" required minlength="3" maxlength="100">
        </div>
        <div class="field">
          <label for="email">Email</label>
          <input id="email" name="email" type="email" [(ngModel)]="email" required email maxlength="150">
        </div>
        <div class="field">
          <label for="phone">Phone number</label>
          <input id="phone" name="phone" type="tel" [(ngModel)]="phoneNumber" required maxlength="15">
        </div>
        <div class="field">
          <label for="password">Password</label>
          <input id="password" name="password" type="password" [(ngModel)]="password" required minlength="8" maxlength="100" autocomplete="new-password">
          <span class="muted small">Min 8 characters with an uppercase letter, a lowercase letter, a number and a symbol.</span>
        </div>
        <div class="field">
          <label for="confirm">Confirm password</label>
          <input id="confirm" name="confirm" type="password" [(ngModel)]="confirm" required autocomplete="new-password">
        </div>
        <button class="btn btn-block" type="submit" [disabled]="f.invalid || loading">
          {{ loading ? 'Creating account...' : 'Register' }}
        </button>
      </form>

      <p class="muted small" style="margin-top:1rem">
        Already registered? <a routerLink="/login" style="color:var(--accent-2)">Login</a>
      </p>
    </div>
  `
})
export class RegisterComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  fullName = '';
  email = '';
  phoneNumber = '';
  password = '';
  confirm = '';
  loading = false;
  error = '';

  submit(): void {
    if (this.password !== this.confirm) {
      this.error = 'Passwords do not match.';
      return;
    }
    this.loading = true;
    this.error = '';
    this.auth.register({
      fullName: this.fullName,
      email: this.email,
      phoneNumber: this.phoneNumber,
      password: this.password
    }).subscribe({
      next: () => this.router.navigate(['/movies']),
      error: (err) => {
        this.error = errorMessage(err);
        this.loading = false;
      }
    });
  }
}
