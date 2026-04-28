"use client";

import { useState, useEffect, useCallback } from "react";
import type { Habit } from "@/lib/types";
import { loadData, saveData } from "@/lib/storage";
import HabitCard from "./HabitCard";
import HabitFormModal from "./HabitFormModal";
import DeleteConfirmModal from "./DeleteConfirmModal";
import TodayView from "./TodayView";
import HistoryView from "./HistoryView";

const HABITS_KEY = "habits";

type Tab = "today" | "history" | "manage";

type ModalState =
  | { kind: "none" }
  | { kind: "create" }
  | { kind: "edit"; habit: Habit }
  | { kind: "delete"; habit: Habit };

export default function HabitsManager() {
  const [tab, setTab]           = useState<Tab>("today");
  const [habits, setHabits]     = useState<Habit[]>([]);
  const [loading, setLoading]   = useState(true);
  const [saving, setSaving]     = useState(false);
  const [modal, setModal]       = useState<ModalState>({ kind: "none" });

  // ── Load from persistent storage ──────────────────────────────────────────
  useEffect(() => {
    loadData<Habit[]>(HABITS_KEY)
      .then((data) => setHabits(data ?? []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  // ── Persist whenever habits change ────────────────────────────────────────
  const persist = useCallback(async (next: Habit[]) => {
    setSaving(true);
    try {
      await saveData(HABITS_KEY, next);
    } catch (err) {
      console.error("Failed to save habits:", err);
    } finally {
      setSaving(false);
    }
  }, []);

  // ── CRUD handlers ──────────────────────────────────────────────────────────
  function handleSave(habit: Habit) {
    setHabits((prev) => {
      const exists = prev.some((h) => h.id === habit.id);
      const next = exists
        ? prev.map((h) => (h.id === habit.id ? habit : h))
        : [...prev, habit];
      persist(next);
      return next;
    });
    setModal({ kind: "none" });
  }

  function handleDeleteConfirm() {
    if (modal.kind !== "delete") return;
    const id = modal.habit.id;
    setHabits((prev) => {
      const next = prev.filter((h) => h.id !== id);
      persist(next);
      return next;
    });
    setModal({ kind: "none" });
  }

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <>
      {/* ── Tab content ── */}
      {tab === "today" && (
        <TodayView onAddHabit={() => { setTab("manage"); setModal({ kind: "create" }); }} />
      )}

      {tab === "history" && <HistoryView />}

      {tab === "manage" && (
        <>
          {/* ── Manage Habits Header ── */}
          <div
            className="px-6 pt-8 pb-10 relative overflow-hidden"
            style={{ background: "linear-gradient(135deg, #7c3aed 0%, #a855f7 50%, #c084fc 100%)" }}
          >
            <div className="absolute -top-6 -right-6 w-28 h-28 bg-yellow-300 rounded-full opacity-30 pointer-events-none" />
            <div className="absolute top-4 right-10 w-10 h-10 bg-pink-300 rounded-full opacity-40 pointer-events-none" />
            <div className="absolute -bottom-4 -left-4 w-20 h-20 bg-purple-300 rounded-full opacity-20 pointer-events-none" />

            <p className="text-purple-200 text-sm font-bold tracking-widest uppercase">
              Manage
            </p>
            <h1 className="text-white text-4xl font-black mt-1 leading-tight">
              My Habits 🎯
            </h1>
            <p className="text-purple-200 font-bold mt-1">
              {loading
                ? "Loading…"
                : `${habits.length} habit${habits.length !== 1 ? "s" : ""} tracked`}
              {saving && " · Saving…"}
            </p>
          </div>

          {/* ── Habit list ── */}
          <div className="max-w-md mx-auto px-4 -mt-4 space-y-3 pb-24">
            {loading ? (
              [1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="bg-white rounded-3xl shadow-lg p-4 flex items-center gap-4 border-2 border-gray-100 animate-pulse"
                >
                  <div className="w-14 h-14 rounded-2xl bg-gray-200 flex-shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-200 rounded-full w-3/4" />
                    <div className="h-3 bg-gray-100 rounded-full w-1/2" />
                  </div>
                </div>
              ))
            ) : habits.length === 0 ? (
              <div className="text-center py-16">
                <div className="text-6xl mb-4">🌱</div>
                <p className="font-black text-gray-600 text-xl mb-1">No habits yet!</p>
                <p className="text-gray-400 font-bold">Add your first one below 👇</p>
              </div>
            ) : (
              habits.map((h) => (
                <HabitCard
                  key={h.id}
                  habit={h}
                  onEdit={(habit) => setModal({ kind: "edit", habit })}
                  onDelete={(id) => {
                    const habit = habits.find((h) => h.id === id);
                    if (habit) setModal({ kind: "delete", habit });
                  }}
                />
              ))
            )}

            {!loading && (
              <button
                onClick={() => setModal({ kind: "create" })}
                className="w-full py-4 rounded-3xl font-black text-purple-400 text-base hover:bg-purple-50 transition flex items-center justify-center gap-2"
                style={{ border: "3px dashed #d8b4fe", background: "rgba(255,255,255,0.7)" }}
              >
                <span className="text-2xl">＋</span> Add a new habit
              </button>
            )}
          </div>
        </>
      )}

      {/* ── Bottom nav ── */}
      <nav
        className="fixed bottom-0 inset-x-0 z-40 flex border-t border-purple-100 shadow-lg"
        style={{ background: "white" }}
      >
        <button
          onClick={() => setTab("today")}
          className={`flex-1 flex flex-col items-center justify-center py-3 gap-0.5 font-black text-xs transition ${
            tab === "today" ? "text-purple-600" : "text-gray-400"
          }`}
        >
          <span className="text-xl">🌟</span>
          Today
          {tab === "today" && (
            <span className="w-1 h-1 rounded-full bg-purple-500 mt-0.5" />
          )}
        </button>

        <button
          onClick={() => setTab("history")}
          className={`flex-1 flex flex-col items-center justify-center py-3 gap-0.5 font-black text-xs transition ${
            tab === "history" ? "text-purple-600" : "text-gray-400"
          }`}
        >
          <span className="text-xl">📊</span>
          History
          {tab === "history" && (
            <span className="w-1 h-1 rounded-full bg-purple-500 mt-0.5" />
          )}
        </button>

        <button
          onClick={() => setTab("manage")}
          className={`flex-1 flex flex-col items-center justify-center py-3 gap-0.5 font-black text-xs transition ${
            tab === "manage" ? "text-purple-600" : "text-gray-400"
          }`}
        >
          <span className="text-xl">🎯</span>
          Habits
          {tab === "manage" && (
            <span className="w-1 h-1 rounded-full bg-purple-500 mt-0.5" />
          )}
        </button>
      </nav>

      {/* ── Modals ── */}
      {(modal.kind === "create" || modal.kind === "edit") && (
        <HabitFormModal
          habit={modal.kind === "edit" ? modal.habit : null}
          onSave={handleSave}
          onClose={() => setModal({ kind: "none" })}
        />
      )}

      {modal.kind === "delete" && (
        <DeleteConfirmModal
          habitName={modal.habit.name}
          onConfirm={handleDeleteConfirm}
          onCancel={() => setModal({ kind: "none" })}
        />
      )}
    </>
  );
}
