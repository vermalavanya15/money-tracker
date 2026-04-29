const dayMs = 24 * 60 * 60 * 1000;

export function startOfDay(timestamp = Date.now()) {
  const date = new Date(timestamp);
  date.setHours(0, 0, 0, 0);
  return date.getTime();
}

export function isSameDay(a: number, b: number) {
  return startOfDay(a) === startOfDay(b);
}

export function daysAgo(days: number) {
  return startOfDay() - days * dayMs;
}

export function timeBucket(timestamp: number) {
  const hour = new Date(timestamp).getHours();
  if (hour < 11) return "morning";
  if (hour < 17) return "afternoon";
  if (hour < 22) return "evening";
  return "late night";
}

export function dayKey(timestamp: number) {
  return new Date(startOfDay(timestamp)).toISOString().slice(0, 10);
}

export function startOfWeek(timestamp = Date.now()) {
  const date = new Date(startOfDay(timestamp));
  const day = date.getDay();
  const mondayOffset = day === 0 ? -6 : 1 - day;
  date.setDate(date.getDate() + mondayOffset);
  return date.getTime();
}

export function dayName(timestamp: number) {
  return new Intl.DateTimeFormat(undefined, { weekday: "long" }).format(new Date(timestamp));
}
