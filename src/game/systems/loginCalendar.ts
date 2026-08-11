/**
 * 14-day login calendar — retention ladder (D1→D14)
 */
export type CalendarDay = {
  day: number;
  coins: number;
  gems: number;
  special?: string;
};

export const LOGIN_CALENDAR: CalendarDay[] = [
  { day: 1, coins: 60, gems: 8, special: "Welcome pack" },
  { day: 2, coins: 70, gems: 8 },
  { day: 3, coins: 120, gems: 15, special: "Day-3 chest" },
  { day: 4, coins: 80, gems: 10 },
  { day: 5, coins: 100, gems: 12, special: "Mid-week boost" },
  { day: 6, coins: 110, gems: 12 },
  { day: 7, coins: 200, gems: 35, special: "Week mega" },
  { day: 8, coins: 90, gems: 10 },
  { day: 9, coins: 100, gems: 12 },
  { day: 10, coins: 130, gems: 15, special: "Day-10 crate" },
  { day: 11, coins: 110, gems: 12 },
  { day: 12, coins: 130, gems: 15 },
  { day: 13, coins: 150, gems: 18 },
  { day: 14, coins: 280, gems: 50, special: "Fortnight vault" },
];

export function calendarDayIndex(loginDayCount: number): number {
  const n = Math.max(1, loginDayCount);
  return ((n - 1) % 14) + 1;
}

export function rewardForCalendarDay(day: number): CalendarDay {
  return LOGIN_CALENDAR.find((d) => d.day === day) ?? LOGIN_CALENDAR[0]!;
}
