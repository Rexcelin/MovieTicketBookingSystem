# MovieTicketBookingFrontend (Angular)

Angular frontend for the **MovieTicketBookingSystem** ASP.NET Core API.

## 1. Replace your old frontend

1. Close VS Code. Rename your old folder to `MovieTicketBookingFrontend_old` (keep it as a backup).
2. Extract this zip. You will get a new `MovieTicketBookingFrontend` folder.
3. Open that folder in VS Code (File > Open Folder).

## 2. Requirements

- Node.js 20.19+ or 22.12+ (check with `node -v`)
- Backend running from Visual Studio using the **https** profile (https://localhost:7276)

## 3. Run

In the VS Code terminal (inside the `MovieTicketBookingFrontend` folder):

```
npm install
npm start
```

The app opens at http://localhost:4200.

## How it talks to the backend (no CORS changes needed)

Your `Program.cs` has no CORS policy, so the browser would block calls from localhost:4200.
To avoid touching the backend, `proxy.conf.json` forwards every `/api/...` request to
`https://localhost:7276`. If your backend port is different, edit `proxy.conf.json`.
(For a real deployment you would add CORS in Program.cs and set the full URL in `src/app/core/api-config.ts`.)

## Pages

| Route | Who | What |
|---|---|---|
| /login, /register | everyone | Auth (JWT + refresh token, auto-refresh on 401) |
| /movies | logged in | Movie list with search and paging |
| /movies/:id | logged in | Movie details and upcoming shows |
| /shows/:id/seats | logged in | Seat map, booking form |
| /bookings, /bookings/:id | logged in | Your bookings, ticket view, cancel, print |
| /admin | Admin | Dashboard |
| /admin/movies | Admin | Movie CRUD |
| /admin/theatres, /admin/theatres/:id/screens, /admin/screens/:id/seats | Admin | Theatres, screens, seats (bulk generator) |
| /admin/shows | Admin | Show CRUD |
| /admin/bookings | Admin | All bookings, search, cancel |

Log in as the admin with the account whose email is in your User Secrets (`Admin:Email`).

## Project structure

```
src/app/
  core/      models.ts (DTO interfaces), api.ts (HTTP services), auth.service.ts,
             auth.interceptor.ts, guards.ts, http-error.ts
  shared/    navbar.component.ts, utils.ts
  pages/     customer pages
  pages/admin/  admin pages
```
