// These interfaces mirror the DTOs of the MovieTicketBookingSystem backend.
// ASP.NET Core sends JSON in camelCase, so BookingId in C# becomes bookingId here.

// ---------- Auth ----------
export interface RegisterRequest { fullName: string; email: string; phoneNumber: string; password: string; }
export interface LoginRequest { email: string; password: string; }
export interface TokenResponse {
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresAt: string;
  refreshTokenExpiresAt: string;
}
export interface AuthResponse {
  message: string;
  userId: string;
  fullName: string;
  email: string;
  tokens: TokenResponse | null;
}
export interface RefreshResponse { message: string; tokens: TokenResponse; }
export interface MeResponse { userId: string; fullName: string; email: string; roles: string[]; }
export interface CurrentUser { userId: string; fullName: string; email: string; roles: string[]; }

// ---------- Movies ----------
export interface Movie {
  movieId: number;
  title: string;
  description: string | null;
  durationMinutes: number;
  releaseDate: string;
  language: string;
  genre: string;
}
export interface MovieRequest {
  title: string;
  description: string | null;
  durationMinutes: number;
  releaseDate: string;
  language: string;
  genre: string;
}
export interface PagedMovies {
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  movies: Movie[];
}

// ---------- Theatres / Screens / Seats ----------
export interface Theatre { theatreId: number; name: string; location: string; }
export interface TheatreRequest { name: string; location: string; }

export interface Screen { screenId: number; theatreId: number; screenName: string; }
export interface ScreenRequest { theatreId: number; screenName: string; }

export interface Seat { seatId: number; screenId: number; rowName: string; seatNumber: number; seatType: string; }
export interface CreateSeatRequest { screenId: number; rowName: string; seatNumber: number; seatType: string; }
export interface UpdateSeatRequest { rowName: string; seatNumber: number; seatType: string; }

// ---------- Shows ----------
export interface Show {
  showId: number;
  movieId: number;
  movieTitle: string;
  screenId: number;
  screenName: string;
  startTime: string;
  endTime: string;
  ticketPrice: number;
}
export interface ShowRequest {
  movieId: number;
  screenId: number;
  startTime: string;
  endTime: string;
  ticketPrice: number;
}
export interface ShowSeat {
  showSeatId: number;
  showId: number;
  seatId: number;
  rowName: string;
  seatNumber: number;
  seatType: string;
  status: string; // "Available" | "Booked"
}

// ---------- Bookings ----------
export interface CreateBookingRequest {
  showId: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  seatIds: number[];
}
export interface BookingSeat {
  bookingSeatId: number;
  seatId: number;
  rowName: string;
  seatNumber: number;
  seatType: string;
  price: number;
}
export interface Booking {
  bookingId: number;
  bookingReference: string;
  showId: number;
  movieTitle: string;
  theatreName: string;
  screenName: string;
  startTime: string;
  endTime: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  bookingDate: string;
  totalAmount: number;
  status: string; // "Confirmed" | "Cancelled"
  seats: BookingSeat[];
}
export interface MessageResponse { message: string; }
