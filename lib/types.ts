export type HabitType = "checkbox" | "number";

export interface Habit {
  id: string;
  name: string;
  emoji: string;
  color: string; // tailwind color key e.g. "purple", "blue", "orange", "green", "pink"
  type: HabitType;
  unit?: string; // only for number type, e.g. "mins", "steps"
  createdAt: string; // ISO date string
}

/** One habit's entry for a single day */
export interface HabitEntry {
  habitId: string;
  /** For checkbox habits: 1 = done, 0 = not done */
  value: number;
}

/** All habit entries for a given day. Keyed as "log:YYYY-MM-DD" in storage. */
export interface DailyLog {
  date: string; // "YYYY-MM-DD"
  entries: HabitEntry[];
}
