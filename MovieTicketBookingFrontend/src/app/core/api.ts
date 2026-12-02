import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL } from './api-config';
import {
  Booking, CreateBookingRequest, CreateSeatRequest, MessageResponse, Movie, MovieRequest,
  PagedMovies, Screen, ScreenRequest, Seat, Show, ShowRequest, ShowSeat, Theatre,
  TheatreRequest, UpdateSeatRequest
} from './models';

@Injectable({ providedIn: 'root' })
export class MovieService {
  private http = inject(HttpClient);
  private url = `${API_URL}/movies`;

  getMovies(pageNumber: number, pageSize: number, title = ''): Observable<PagedMovies> {
    let params = new HttpParams().set('pageNumber', pageNumber).set('pageSize', pageSize);
    if (title.trim()) params = params.set('title', title.trim());
    return this.http.get<PagedMovies>(this.url, { params });
  }
  getMovie(id: number): Observable<Movie> { return this.http.get<Movie>(`${this.url}/${id}`); }
  create(body: MovieRequest): Observable<Movie> { return this.http.post<Movie>(this.url, body); }
  update(id: number, body: MovieRequest): Observable<Movie> { return this.http.put<Movie>(`${this.url}/${id}`, body); }
  delete(id: number): Observable<void> { return this.http.delete<void>(`${this.url}/${id}`); }
}

@Injectable({ providedIn: 'root' })
export class TheatreService {
  private http = inject(HttpClient);
  private url = `${API_URL}/theatres`;

  getAll(): Observable<Theatre[]> { return this.http.get<Theatre[]>(this.url); }
  get(id: number): Observable<Theatre> { return this.http.get<Theatre>(`${this.url}/${id}`); }
  create(body: TheatreRequest): Observable<Theatre> { return this.http.post<Theatre>(this.url, body); }
  update(id: number, body: TheatreRequest): Observable<Theatre> { return this.http.put<Theatre>(`${this.url}/${id}`, body); }
  delete(id: number): Observable<void> { return this.http.delete<void>(`${this.url}/${id}`); }
}

@Injectable({ providedIn: 'root' })
export class ScreenService {
  private http = inject(HttpClient);
  private url = `${API_URL}/screens`;

  getAll(): Observable<Screen[]> { return this.http.get<Screen[]>(this.url); }
  get(id: number): Observable<Screen> { return this.http.get<Screen>(`${this.url}/${id}`); }
  getByTheatre(theatreId: number): Observable<Screen[]> { return this.http.get<Screen[]>(`${this.url}/theatre/${theatreId}`); }
  create(body: ScreenRequest): Observable<Screen> { return this.http.post<Screen>(this.url, body); }
  update(id: number, body: ScreenRequest): Observable<Screen> { return this.http.put<Screen>(`${this.url}/${id}`, body); }
  delete(id: number): Observable<void> { return this.http.delete<void>(`${this.url}/${id}`); }
}

@Injectable({ providedIn: 'root' })
export class SeatService {
  private http = inject(HttpClient);
  private url = `${API_URL}/seats`;

  getByScreen(screenId: number): Observable<Seat[]> { return this.http.get<Seat[]>(`${this.url}/screen/${screenId}`); }
  createBulk(body: CreateSeatRequest[]): Observable<Seat[]> { return this.http.post<Seat[]>(`${this.url}/bulk`, body); }
  update(id: number, body: UpdateSeatRequest): Observable<Seat> { return this.http.put<Seat>(`${this.url}/${id}`, body); }
  delete(id: number): Observable<void> { return this.http.delete<void>(`${this.url}/${id}`); }
}

@Injectable({ providedIn: 'root' })
export class ShowService {
  private http = inject(HttpClient);
  private url = `${API_URL}/shows`;

  getAll(): Observable<Show[]> { return this.http.get<Show[]>(this.url); }
  get(id: number): Observable<Show> { return this.http.get<Show>(`${this.url}/${id}`); }
  getByMovie(movieId: number): Observable<Show[]> { return this.http.get<Show[]>(`${this.url}/movie/${movieId}`); }
  getSeats(showId: number): Observable<ShowSeat[]> { return this.http.get<ShowSeat[]>(`${this.url}/${showId}/seats`); }
  create(body: ShowRequest): Observable<Show> { return this.http.post<Show>(this.url, body); }
  update(id: number, body: ShowRequest): Observable<Show> { return this.http.put<Show>(`${this.url}/${id}`, body); }
  delete(id: number): Observable<void> { return this.http.delete<void>(`${this.url}/${id}`); }
}

@Injectable({ providedIn: 'root' })
export class BookingService {
  private http = inject(HttpClient);
  private url = `${API_URL}/bookings`;

  /** Customer: own bookings. Admin: all bookings (decided by the backend). */
  getAll(): Observable<Booking[]> { return this.http.get<Booking[]>(this.url); }
  get(id: number): Observable<Booking> { return this.http.get<Booking>(`${this.url}/${id}`); }
  create(body: CreateBookingRequest): Observable<Booking> { return this.http.post<Booking>(this.url, body); }
  cancel(id: number): Observable<MessageResponse> { return this.http.put<MessageResponse>(`${this.url}/${id}/cancel`, {}); }
}
