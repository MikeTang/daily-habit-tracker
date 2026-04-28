"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import type { Habit, DailyLog, HabitEntry } from "@/lib/types";
import { loadData, saveData } from "@/lib/storage";

// ── Constants ─────────────────────────────────────────────────────────────────
const HABITS_KEY = "habits";

function todayKey(): string {
  return `log:${todayDateString()}`;
}

function todayDateString(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const dy = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${dy}`;
}

function formatDisplayDate(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const months = ["January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"];
  return `${days[date.getDay()]} · ${months[date.getMonth()]} ${date.getDate()}`;
}

// ── Color palette ─────────────────────────────────────────────────────────────
const COLOR_MAP: Record<string, { bg: string; border: string; text: string; doneBg: string; doneBorder: string }> = {
  purple: { bg: "bg-purple-100",  border: "border-purple-200",  text: "text-purple-600",  doneBg: "bg-purple-50",  doneBorder: "border-purple-300" },
  blue:   { bg: "bg-blue-100",    border: "border-blue-200",    text: "text-blue-500",    doneBg: "bg-blue-50",    doneBorder: "border-blue-300" },
  green:  { bg: "bg-green-100",   border: "border-green-200",   text: "text-green-600",   doneBg: "bg-green-50",   doneBorder: "border-green-300" },
  orange: { bg: "bg-orange-100",  border: "border-orange-200",  text: "text-orange-500",  doneBg: "bg-orange-50",  doneBorder: "border-orange-300" },
  pink:   { bg: "bg-pink-100",    border: "border-pink-200",    text: "text-pink-500",    doneBg: "bg-pink-50",    doneBorder: "border-pink-300" },
  yellow: { bg: "bg-yellow-100",  border: "border-yellow-200",  text: "text-yellow-600",  doneBg: "bg-yellow-50",  doneBorder: "border-yellow-300" },
};

function colFor(key: string) {
  return COLOR_MAP[key] ?? COLOR_MAP["purple"];
}

// ── Sub-components ────────────────────────────────────────────────────────────

interface CheckboxCardProps {
  habit: Habit;
  done: boolean;
  streak: number;
  onToggle: () => void;
}

function CheckboxCard({ habit, done, streak, onToggle }: CheckboxCardProps) {
  const col = colFor(habit.color);
  const [popping, setPopping] = useState(false);

  function handleToggle() {
    if (!done) {
      // Animate the pop only when checking
      setPopping(true);
      setTimeout(() => setPopping(false), 400);
    }
    onToggle();
  }

  return (
    <div
      className={`card-bounce rounded-3xl shadow-lg p-4 flex items-center gap-4 border-2 transition-colors duration-300 ${
        done
          ? `${col.doneBg} ${col.doneBorder}`
          : `bg-white ${col.border}`
      }`}
    >
      {/* Check button */}
      <button
        onClick={handleToggle}
        aria-label={done ? `Uncheck ${habit.name}` : `Check ${habit.name}`}
        className={`w-14 h-14 rounded-full flex-shrink-0 flex items-center justify-center text-2xl transition-all duration-200 ${
          popping ? "scale-125" : "scale-100"
        }`}
        style={
          done
            ? {
                background: "linear-gradient(135deg, #a855f7, #7c3aed)",
                boxShadow: "0 4px 15px rgba(168,85,247,0.5)",
              }
            : {
                background: "white",
                border: "3px solid #e9d5ff",
              }
        }
      >
        {done ? (
          <span className="text-white text-xl font-black">✓</span>
        ) : (
          <span className="text-purple-300 text-xl"></span>
        )}
      </button>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{habit.emoji}</span>
          <p
            className={`font-black text-lg leading-tight truncate transition-all duration-200 ${
              done ? "line-through text-gray-400" : "text-gray-800"
            }`}
          >
            {habit.name}
          </p>
        </div>
        {done && (
          <p className="text-xs font-bold text-purple-400 mt-0.5">Nice work! 🎉</p>
        )}
      </div>

      {/* Streak badge */}
      {streak > 0 && (
        <div
          className="flex-shrink-0 flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-black text-white"
          style={{
            background: "linear-gradient(135deg, #fbbf24, #f59e0b)",
            boxShadow: "0 2px 8px rgba(245,158,11,0.4)",
          }}
        >
          🔥 {streak}
        </div>
      )}
    </div>
  );
}

interface NumberCardProps {
  habit: Habit;
  value: number;
  streak: number;
  onChange: (value: number) => void;
}

function NumberCard({ habit, value, streak, onChange }: NumberCardProps) {
  const col = colFor(habit.color);
  const done = value > 0;

  function decrement() {
    onChange(Math.max(0, value - 1));
  }
  function increment() {
    onChange(value + 1);
  }
  function handleInput(e: React.ChangeEvent<HTMLInputElement>) {
    const n = parseInt(e.target.value, 10);
    if (!isNaN(n) && n >= 0) onChange(n);
    else if (e.target.value === "") onChange(0);
  }

  return (
    <div
      className={`card-bounce rounded-3xl shadow-lg p-4 flex items-center gap-4 border-2 transition-colors duration-300 ${
        done
          ? `${col.doneBg} ${col.doneBorder}`
          : `bg-white ${col.border}`
      }`}
    >
      {/* Emoji icon */}
      <div
        className={`w-14 h-14 rounded-2xl ${col.bg} flex items-center justify-center text-3xl flex-shrink-0`}
      >
        {habit.emoji}
      </div>

      {/* Info + stepper */}
      <div className="flex-1 min-w-0">
        <p className={`font-black text-lg leading-tight truncate ${done ? "text-gray-700" : "text-gray-800"}`}>
          {habit.name}
        </p>
        {habit.unit && (
          <p className="text-xs font-bold text-gray-400 mt-0.5">{habit.unit}</p>
        )}
      </div>

      {/* Stepper */}
      <div className="flex items-center gap-2 flex-shrink-0">
        <button
          onClick={decrement}
          aria-label="Decrease"
          className="w-9 h-9 rounded-xl bg-gray-100 hover:bg-gray-200 font-black text-gray-600 text-lg flex items-center justify-center transition"
        >
          −
        </button>
        <input
          type="number"
          min={0}
          value={value}
          onChange={handleInput}
          className="w-14 text-center font-black text-xl text-gray-800 bg-transparent border-none outline-none"
          aria-label={`${habit.name} value`}
        />
        <button
          onClick={increment}
          aria-label="Increase"
          className="w-9 h-9 rounded-xl flex items-center justify-center font-black text-white text-lg transition"
          style={{ background: "linear-gradient(135deg, #a855f7, #7c3aed)" }}
        >
          ＋
        </button>
      </div>

      {/* Streak badge */}
      {streak > 0 && (
        <div
          className="flex-shrink-0 flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-black text-white"
          style={{
            background: "linear-gradient(135deg, #fbbf24, #f59e0b)",
            boxShadow: "0 2px 8px rgba(245,158,11,0.4)",
          }}
        >
          🔥 {streak}
        </div>
      )}
    </div>
  );
}

// ── Confetti celebration ───────────────────────────────────────────────────────
// Lightweight CSS-only confetti burst using absolutely-positioned spans.
const CONFETTI_COLORS = ["#f9e04b", "#c084fc", "#fb923c", "#34d399", "#f472b6", "#60a5fa"];
const CONFETTI_COUNT = 28;

function Confetti() {
  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {Array.from({ length: CONFETTI_COUNT }).map((_, i) => {
        const color = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
        const left = `${Math.random() * 100}%`;
        const delay = `${(Math.random() * 0.6).toFixed(2)}s`;
        const size = `${6 + Math.random() * 8}px`;
        const duration = `${0.9 + Math.random() * 0.6}s`;
        const rotate = `${Math.random() * 360}deg`;
        return (
          <span
            key={i}
            style={{
              position: "absolute",
              top: "-16px",
              left,
              width: size,
              height: size,
              background: color,
              borderRadius: Math.random() > 0.5 ? "50%" : "2px",
              animation: `confetti-fall ${duration} ${delay} ease-in forwards`,
              transform: `rotate(${rotate})`,
            }}
          />
        );
      })}
    </div>
  );
}

// ── Celebration banner ────────────────────────────────────────────────────────
function CelebrationBanner() {
  return (
    <div
      className="rounded-3xl p-5 text-center shadow-lg border-2 border-yellow-300 animate-bounce-once"
      style={{ background: "linear-gradient(135deg, #fbbf24, #f59e0b)" }}
    >
      <p className="text-4xl mb-1">🏆</p>
      <p className="font-black text-white text-xl leading-tight">All done for today!</p>
      <p className="font-bold text-yellow-100 mt-1">You're absolutely crushing it! 🎉</p>
    </div>
  );
}

// ── Streak computation ────────────────────────────────────────────────────────
// Compute streak for a habit from historical logs (map of date → value).
// Streak = how many consecutive days ending yesterday (or today) the habit was done.
function computeStreak(
  habitId: string,
  logs: Map<string, DailyLog>,
  todayStr: string
): number {
  let streak = 0;
  const d = new Date(todayStr + "T00:00:00");
  // Start counting from today itself (if done) or yesterday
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

// ── Main TodayView ────────────────────────────────────────────────────────────
export default function TodayView({
  onAddHabit,
}: {
  onAddHabit: () => void;
}) {
  const todayStr = todayDateString();
  const logKey = todayKey();

  const [habits, setHabits] = useState<Habit[]>([]);
  const [entries, setEntries] = useState<Map<string, number>>(new Map());
  // historical logs for streak computation: date → DailyLog
  const [historicalLogs, setHistoricalLogs] = useState<Map<string, DailyLog>>(new Map());
  const [loading, setLoading] = useState(true);
  const [showCelebration, setShowCelebration] = useState(false);
  const [confetti, setConfetti] = useState(false);

  // Track whether we already triggered celebration this session
  const celebratedRef = useRef(false);

  // ── Load habits + today's log + recent logs for streaks ──────────────────
  useEffect(() => {
    async function load() {
      try {
        const [habitData, logData] = await Promise.all([
          loadData<Habit[]>(HABITS_KEY),
          loadData<DailyLog>(logKey),
        ]);

        const loadedHabits = habitData ?? [];
        setHabits(loadedHabits);

        // Build initial entries map from today's saved log
        const map = new Map<string, number>();
        if (logData?.entries) {
          for (const e of logData.entries) {
            map.set(e.habitId, e.value);
          }
        }
        // Default missing entries to 0
        for (const h of loadedHabits) {
          if (!map.has(h.id)) map.set(h.id, 0);
        }
        setEntries(map);

        // Load last 7 days of logs for streak calculation
        const logMap = new Map<string, DailyLog>();
        if (logData) logMap.set(todayStr, logData);

        const recentDates: string[] = [];
        const base = new Date(todayStr + "T00:00:00");
        for (let i = 1; i <= 30; i++) {
          const d = new Date(base);
          d.setDate(base.getDate() - i);
          recentDates.push(d.toISOString().slice(0, 10));
        }
        const recentLogs = await Promise.all(
          recentDates.map((dt) => loadData<DailyLog>(`log:${dt}`).catch(() => null))
        );
        recentDates.forEach((dt, idx) => {
          const log = recentLogs[idx];
          if (log) logMap.set(dt, log);
        });
        setHistoricalLogs(logMap);
      } catch (err) {
        console.error("TodayView load error:", err);
      } finally {
        setLoading(false);
      }
    }
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [logKey]);

  // ── Persist log on entries change ────────────────────────────────────────
  const persistLog = useCallback(
    async (newEntries: Map<string, number>, habitsList: Habit[]) => {
      const log: DailyLog = {
        date: todayStr,
        entries: habitsList.map((h) => ({
          habitId: h.id,
          value: newEntries.get(h.id) ?? 0,
        })),
      };
      // Also update the historical log map so streaks are current
      setHistoricalLogs((prev) => new Map(prev).set(todayStr, log));
      try {
        await saveData(logKey, log);
      } catch (err) {
        console.error("Failed to save log:", err);
      }
    },
    [todayStr, logKey]
  );

  // ── Update an entry ───────────────────────────────────────────────────────
  function updateEntry(habitId: string, value: number) {
    setEntries((prev) => {
      const next = new Map(prev);
      next.set(habitId, value);
      persistLog(next, habits);
      return next;
    });
  }

  // ── Toggle checkbox ───────────────────────────────────────────────────────
  function toggleCheckbox(habitId: string) {
    setEntries((prev) => {
      const current = prev.get(habitId) ?? 0;
      const next = new Map(prev);
      next.set(habitId, current > 0 ? 0 : 1);
      persistLog(next, habits);
      return next;
    });
  }

  // ── Check for celebration ────────────────────────────────────────────────
  useEffect(() => {
    if (loading || habits.length === 0) return;
    const allDone =
      habits.length > 0 &&
      habits.every((h) => (entries.get(h.id) ?? 0) > 0);

    if (allDone && !celebratedRef.current) {
      celebratedRef.current = true;
      setConfetti(true);
      setShowCelebration(true);
      setTimeout(() => setConfetti(false), 2500);
    } else if (!allDone) {
      // Reset so re-completing triggers again
      celebratedRef.current = false;
      setShowCelebration(false);
    }
  }, [entries, habits, loading]);

  // ── Progress ──────────────────────────────────────────────────────────────
  const doneCount = habits.filter((h) => (entries.get(h.id) ?? 0) > 0).length;
  const total = habits.length;
  const pct = total > 0 ? Math.round((doneCount / total) * 100) : 0;

  // ── Progress message ─────────────────────────────────────────────────────
  function progressMsg() {
    if (total === 0) return "Add some habits below 👇";
    if (doneCount === 0) return "Let's get started! 💪";
    if (doneCount === total) return "All done! You're a legend! 🏆";
    return `${doneCount} of ${total} done · Keep going! 🚀`;
  }

  return (
    <>
      {confetti && <Confetti />}

      {/* ── Header ──────────────────────────────────────────────────────── */}
      <div
        className="px-6 pt-8 pb-10 relative overflow-hidden"
        style={{ background: "linear-gradient(135deg, #7c3aed 0%, #a855f7 50%, #c084fc 100%)" }}
      >
        {/* Decorative blobs */}
        <div className="absolute -top-6 -right-6 w-28 h-28 bg-yellow-300 rounded-full opacity-30 pointer-events-none" />
        <div className="absolute top-4 right-10 w-10 h-10 bg-pink-300 rounded-full opacity-40 pointer-events-none" />
        <div className="absolute -bottom-4 -left-4 w-20 h-20 bg-purple-300 rounded-full opacity-20 pointer-events-none" />

        <p className="text-purple-200 text-sm font-bold tracking-widest uppercase">
          {formatDisplayDate(todayStr)}
        </p>
        <h1 className="text-white text-4xl font-black mt-1 leading-tight">
          Today&apos;s Habits 🌟
        </h1>
        <p className="text-purple-200 font-bold mt-1">{progressMsg()}</p>

        {/* Progress bar */}
        <div className="mt-4 rounded-full h-3 w-full overflow-hidden" style={{ background: "rgba(88,28,135,0.4)" }}>
          <div
            className="h-3 rounded-full transition-all duration-500"
            style={{
              width: `${pct}%`,
              background: "linear-gradient(90deg, #fbbf24, #f59e0b)",
            }}
          />
        </div>
      </div>

      {/* ── Habit list ─────────────────────────────────────────────────────── */}
      <div className="max-w-md mx-auto px-4 -mt-4 space-y-3 pb-24">
        {loading ? (
          /* Skeleton */
          [1, 2, 3].map((i) => (
            <div
              key={i}
              className="bg-white rounded-3xl shadow-lg p-4 flex items-center gap-4 border-2 border-gray-100 animate-pulse"
            >
              <div className="w-14 h-14 rounded-full bg-gray-200 flex-shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-gray-200 rounded-full w-3/4" />
                <div className="h-3 bg-gray-100 rounded-full w-1/2" />
              </div>
            </div>
          ))
        ) : habits.length === 0 ? (
          /* Empty state */
          <div className="text-center py-16">
            <div className="text-6xl mb-4">🌱</div>
            <p className="font-black text-gray-600 text-xl mb-1">No habits yet!</p>
            <p className="text-gray-400 font-bold">Add your first one below 👇</p>
          </div>
        ) : (
          <>
            {habits.map((h) => {
              const streak = computeStreak(h.id, historicalLogs, todayStr);
              if (h.type === "checkbox") {
                return (
                  <CheckboxCard
                    key={h.id}
                    habit={h}
                    done={(entries.get(h.id) ?? 0) > 0}
                    streak={streak}
                    onToggle={() => toggleCheckbox(h.id)}
                  />
                );
              }
              return (
                <NumberCard
                  key={h.id}
                  habit={h}
                  value={entries.get(h.id) ?? 0}
                  streak={streak}
                  onChange={(v) => updateEntry(h.id, v)}
                />
              );
            })}

            {/* Celebration banner */}
            {showCelebration && <CelebrationBanner />}
          </>
        )}

        {/* Add habit button */}
        {!loading && (
          <button
            onClick={onAddHabit}
            className="w-full py-4 rounded-3xl font-black text-purple-400 text-base hover:bg-purple-50 transition flex items-center justify-center gap-2"
            style={{ border: "3px dashed #d8b4fe", background: "rgba(255,255,255,0.7)" }}
          >
            <span className="text-2xl">＋</span> Add a new habit
          </button>
        )}
      </div>
    </>
  );
}
