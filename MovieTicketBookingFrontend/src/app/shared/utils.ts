/** Colourful placeholder "poster" (the backend has no image field for movies). */
export function posterGradient(id: number): string {
  const hue = (id * 67) % 360;
  return `linear-gradient(135deg, hsl(${hue} 60% 38%), hsl(${(hue + 55) % 360} 60% 18%))`;
}

/** Date -> "YYYY-MM-DDTHH:mm" in LOCAL time (for <input type="datetime-local">). */
export function toLocalInput(date: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}T${p(date.getHours())}:${p(date.getMinutes())}`;
}
