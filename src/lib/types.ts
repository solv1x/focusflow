export type SessionType = "focus" | "short" | "long";

export interface Session {
  id: string;
  type: SessionType;
  label: string;
  durationMinutes: number;
  completedSeconds: number;
  startedAt: string;
  endedAt: string;
  completed: boolean;
}

export interface Settings {
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  longBreakEvery: number;
  autoStartBreaks: boolean;
  autoStartFocus: boolean;
  soundEnabled: boolean;
  dailyGoalMinutes: number;
  theme: "dark" | "light" | "system";
}

export interface DayStat {
  date: string; // YYYY-MM-DD
  focusMinutes: number;
  sessions: number;
}

export const DEFAULT_SETTINGS: Settings = {
  focusMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
  longBreakEvery: 4,
  autoStartBreaks: false,
  autoStartFocus: false,
  soundEnabled: true,
  dailyGoalMinutes: 120,
  theme: "dark",
};
