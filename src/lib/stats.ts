import type { DayStat, Session } from "./types";
import { dateISO } from "./utils";

export function focusMinutesForDay(sessions: Session[], day: string): number {
  return sessions
    .filter((s) => s.type === "focus" && s.startedAt.slice(0, 10) === day)
    .reduce((acc, s) => acc + s.completedSeconds / 60, 0);
}

export function sessionsCountForDay(sessions: Session[], day: string): number {
  return sessions.filter((s) => s.type === "focus" && s.startedAt.slice(0, 10) === day && s.completed)
    .length;
}

export function lastNDays(n: number): string[] {
  const days: string[] = [];
  const now = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    days.push(dateISO(d));
  }
  return days;
}

export function buildWeekStats(sessions: Session[]): DayStat[] {
  return lastNDays(7).map((date) => ({
    date,
    focusMinutes: Math.round(focusMinutesForDay(sessions, date)),
    sessions: sessionsCountForDay(sessions, date),
  }));
}

export function calcStreak(sessions: Session[]): number {
  const daysWithFocus = new Set(
    sessions
      .filter((s) => s.type === "focus" && s.completedSeconds >= 60)
      .map((s) => s.startedAt.slice(0, 10)),
  );
  let streak = 0;
  const cursor = new Date();
  // allow today to be not finished yet: if today has no focus, start from yesterday
  const today = dateISO(cursor);
  if (!daysWithFocus.has(today)) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (true) {
    const key = dateISO(cursor);
    if (!daysWithFocus.has(key)) break;
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function totalFocusMinutes(sessions: Session[]): number {
  return Math.round(
    sessions.filter((s) => s.type === "focus").reduce((acc, s) => acc + s.completedSeconds / 60, 0),
  );
}
