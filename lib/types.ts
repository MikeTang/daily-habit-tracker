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
