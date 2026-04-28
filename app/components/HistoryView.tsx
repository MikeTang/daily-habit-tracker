"use client";

import { useState, useEffect } from "react";
import type { Habit, DailyLog } from "@/lib/types";
import { loadData } from "@/lib/storage";

// ── Constants ─────────────────────────────────────────────────────────────────
const HABITS_KEY = "habits";
/** How many past days to display (not counting today) */
const HISTORY_DAYS = 14;

// ── Helpers ───────────────────────────────────────────────────────────────────

function todayDateString(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const dy = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${dy}`;
}

/** Returns the last `n` days in descending order: [today, yesterday, …] */
function recentDateStrings(n: number): string[] {
  const result: string[] = [];
  const base = new Date(todayDateString() + "T00:00:00");
  for (let i = 0; i < n; i++) {
    const d = new Date(base);
    d.setDate(base.getDate() - i);
    result.push(d.toISOString().slice(0, 10));
  }
  return result;
}

/** Abbreviate date to short weekday + day number, e.g. "Mo 5" */
function shortLabel(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  const days = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
  return `${days[date.getDay()]}\n${date.getDate()}`;
}

/** Full display date, e.g. "Thursday · June 12" */
function displayDate(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const months = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];
  return `${days[date.getDay()]} · ${months[date.getMonth()]} ${date.getDate()}`;
}

/**
 * Compute streak: consecutive days (ending today/yesterday) where the habit
 * was logged with value > 0.
 */
function computeStreak(
  habitId: string,
  logs: Map<string, DailyLog>,
  todayStr: string
): number {
  let streak = 0;
  const d = new Date(todayStr + "T00:00:00");
  for (let i = 0; i < 365; i++) {
    const ds = d.toISOString().slice(0, 10);
    const log = logs.get(ds);
    const entry = log?.entries.find((e) => e.habitId === habitId);
    if (entry && entry.value > 0) {
      streak++;
      d.setDate(d.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

// ── Color palette (mirrors TodayView) ─────────────────────────────────────────
const COLOR_MAP: Record<string, { dot: string; dotEmpty: string; text: string; badge: string }> = {
  purple: { dot: "bg-purple-500",  dotEmpty: "bg-purple-100",  text: "text-purple-600",  badge: "bg-purple-100 text-purple-700" },
  blue:   { dot: "bg-blue-500",    dotEmpty: "bg-blue-100",    text: "text-blue-600",    badge: "bg-blue-100 text-blue-700" },
  green:  { dot: "bg-green-500",   dotEmpty: "bg-green-100",   text: "text-green-600",   badge: "bg-green-100 text-green-700" },
  orange: { dot: "bg-orange-400",  dotEmpty: "bg-orange-100",  text: "text-orange-600",  badge: "bg-orange-100 text-orange-700" },
  pink:   { dot: "bg-pink-500",    dotEmpty: "bg-pink-100",    text: "text-pink-600",    badge: "bg-pink-100 text-pink-700" },
  yellow: { dot: "bg-yellow-400",  dotEmpty: "bg-yellow-100",  text: "text-yellow-600",  badge: "bg-yellow-100 text-yellow-700" },
};
function colFor(key: string) {
  return COLOR_MAP[key] ?? COLOR_MAP["purple"];
}

// ── Sub-components ────────────────────────────────────────────────────────────

interface HabitHistoryCardProps {
  habit: Habit;
  dates: string[];   // descending: [today, yesterday, …]
  logs: Map<string, DailyLog>;
  streak: number;
  todayStr: string;
}

function HabitHistoryCard({ habit, dates, logs, streak, todayStr }: HabitHistoryCardProps) {
  const col = colFor(habit.color);

  // Best (max) value across history, used to normalise number habits
  const maxValue = dates.reduce((mx, d) => {
    const val = logs.get(d)?.entries.find((e) => e.habitId === habit.id)?.value ?? 0;
    return Math.max(mx, val);
  }, 1);

  return (
    <div className="card-bounce bg-white rounded-3xl shadow-lg p-4 border-2 border-purple-100">
      {/* Header row */}
      <div className="flex items-center gap-3 mb-3">
        <div
          className={`w-11 h-11 rounded-2xl ${col.badge} flex items-center justify-center text-2xl flex-shrink-0`}
        >
          {habit.emoji}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-black text-gray-800 text-base leading-tight truncate">{habit.name}</p>
          {habit.unit && (
            <p className="text-xs font-bold text-gray-400">{habit.unit}</p>
          )}
        </div>
        {/* Streak badge */}
        {streak > 0 ? (
          <div
            className="flex-shrink-0 flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-black text-white"
            style={{
              background: "linear-gradient(135deg, #fbbf24, #f59e0b)",
              boxShadow: "0 2px 8px rgba(245,158,11,0.4)",
            }}
          >
            🔥 {streak}
          </div>
        ) : (
          <div className="flex-shrink-0 px-2.5 py-1 rounded-full text-xs font-black text-gray-300 bg-gray-100">
            No streak
          </div>
        )}
      </div>

      {/* Day-dot row (oldest → newest, left to right) */}
      <div className="flex items-end gap-1 overflow-x-auto pb-1">
        {[...dates].reverse().map((dateStr) => {
          const val = logs.get(dateStr)?.entries.find((e) => e.habitId === habit.id)?.value ?? 0;
          const done = val > 0;
          const isToday = dateStr === todayStr;
          const [weekday, dayNum] = shortLabel(dateStr).split("\n");

          if (habit.type === "checkbox") {
            return (
              <div
                key={dateStr}
                className="flex flex-col items-center gap-1 min-w-[2rem]"
                title={`${displayDate(dateStr)}: ${done ? "done" : "missed"}`}
              >
                <div
                  className={`w-7 h-7 rounded-full transition-all ${
                    done ? col.dot : col.dotEmpty
                  } ${isToday ? "ring-2 ring-offset-1 ring-purple-400" : ""}`}
                />
                <span className="text-[9px] font-black text-gray-400 leading-none">{weekday}</span>
                <span className={`text-[9px] font-bold leading-none ${isToday ? "text-purple-600" : "text-gray-400"}`}>
                  {dayNum}
                </span>
              </div>
            );
          }

          // Number habit — small bar
          const barPct = maxValue > 0 ? Math.round((val / maxValue) * 100) : 0;
          return (
            <div
              key={dateStr}
              className="flex flex-col items-center gap-1 min-w-[2rem]"
              title={`${displayDate(dateStr)}: ${val}${habit.unit ? " " + habit.unit : ""}`}
            >
              {/* Bar */}
              <div className="w-5 h-10 rounded-full bg-gray-100 flex items-end overflow-hidden">
                <div
                  className={`w-full rounded-full transition-all ${done ? col.dot : ""}`}
                  style={{ height: `${barPct}%`, minHeight: done ? "4px" : "0" }}
                />
              </div>
              <span className="text-[9px] font-black text-gray-400 leading-none">{weekday}</span>
              <span className={`text-[9px] font-bold leading-none ${isToday ? "text-purple-600" : "text-gray-400"}`}>
                {dayNum}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Main HistoryView ──────────────────────────────────────────────────────────
export default function HistoryView() {
  const todayStr = todayDateString();
  const dates = recentDateStrings(HISTORY_DAYS); // [today, …, 13 days ago]

  const [habits, setHabits] = useState<Habit[]>([]);
  const [logs, setLogs] = useState<Map<string, DailyLog>>(new Map());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [habitData, ...logResults] = await Promise.all([
          loadData<Habit[]>(HABITS_KEY),
          ...dates.map((d) => loadData<DailyLog>(`log:${d}`).catch(() => null)),
        ]);

        setHabits(habitData ?? []);

        const logMap = new Map<string, DailyLog>();
        dates.forEach((d, i) => {
          const log = logResults[i] as DailyLog | null;
          if (log) logMap.set(d, log);
        });
        setLogs(logMap);
      } catch (err) {
        console.error("HistoryView load error:", err);
      } finally {
        setLoading(false);
      }
    }
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      {/* ── Header ── */}
      <div
        className="px-6 pt-8 pb-10 relative overflow-hidden"
        style={{ background: "linear-gradient(135deg, #7c3aed 0%, #a855f7 50%, #c084fc 100%)" }}
      >
        <div className="absolute -top-6 -right-6 w-28 h-28 bg-yellow-300 rounded-full opacity-30 pointer-events-none" />
        <div className="absolute top-4 right-10 w-10 h-10 bg-pink-300 rounded-full opacity-40 pointer-events-none" />
        <div className="absolute -bottom-4 -left-4 w-20 h-20 bg-purple-300 rounded-full opacity-20 pointer-events-none" />

        <p className="text-purple-200 text-sm font-bold tracking-widest uppercase">
          History
        </p>
        <h1 className="text-white text-4xl font-black mt-1 leading-tight">
          Your Streaks 🔥
        </h1>
        <p className="text-purple-200 font-bold mt-1">
          {loading ? "Loading…" : `Last ${HISTORY_DAYS} days`}
        </p>
      </div>

      {/* ── Cards ── */}
      <div className="max-w-md mx-auto px-4 -mt-4 space-y-3 pb-24">
        {loading ? (
          [1, 2, 3].map((i) => (
            <div
              key={i}
              className="bg-white rounded-3xl shadow-lg p-4 border-2 border-gray-100 animate-pulse"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="w-11 h-11 rounded-2xl bg-gray-200 flex-shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-200 rounded-full w-3/4" />
                  <div className="h-3 bg-gray-100 rounded-full w-1/2" />
                </div>
                <div className="w-16 h-6 bg-gray-200 rounded-full" />
              </div>
              <div className="flex gap-1">
                {Array.from({ length: HISTORY_DAYS }).map((_, j) => (
                  <div key={j} className="flex-1 h-7 rounded-full bg-gray-100" />
                ))}
              </div>
            </div>
          ))
        ) : habits.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">📊</div>
            <p className="font-black text-gray-600 text-xl mb-1">No habits yet!</p>
            <p className="text-gray-400 font-bold">Add habits on the Today tab to see history here.</p>
          </div>
        ) : (
          habits.map((h) => {
            const streak = computeStreak(h.id, logs, todayStr);
            return (
              <HabitHistoryCard
                key={h.id}
                habit={h}
                dates={dates}
                logs={logs}
                streak={streak}
                todayStr={todayStr}
              />
            );
          })
        )}

        {/* Legend */}
        {!loading && habits.length > 0 && (
          <div className="flex items-center justify-center gap-4 pt-2 pb-2 text-xs font-bold text-gray-400">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-purple-500 inline-block" />
              Done
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-purple-100 inline-block" />
              Missed
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full ring-2 ring-purple-400 inline-block" />
              Today
            </span>
          </div>
        )}
      </div>
    </>
  );
}
