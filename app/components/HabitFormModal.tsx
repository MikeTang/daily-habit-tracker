"use client";

import { useState, useEffect } from "react";
import type { Habit, HabitType } from "@/lib/types";

// ── Palette options ──────────────────────────────────────────────────────────
const COLOR_OPTIONS: { key: string; label: string; bg: string; ring: string; text: string }[] = [
  { key: "purple", label: "Purple", bg: "bg-purple-100", ring: "ring-purple-400", text: "text-purple-600" },
  { key: "blue",   label: "Blue",   bg: "bg-blue-100",   ring: "ring-blue-400",   text: "text-blue-600" },
  { key: "green",  label: "Green",  bg: "bg-green-100",  ring: "ring-green-400",  text: "text-green-600" },
  { key: "orange", label: "Orange", bg: "bg-orange-100", ring: "ring-orange-400", text: "text-orange-500" },
  { key: "pink",   label: "Pink",   bg: "bg-pink-100",   ring: "ring-pink-400",   text: "text-pink-500" },
  { key: "yellow", label: "Yellow", bg: "bg-yellow-100", ring: "ring-yellow-400", text: "text-yellow-600" },
];

// ── Quick-pick emoji palette ─────────────────────────────────────────────────
const EMOJI_PRESETS = [
  "🏃", "🧘", "📚", "💧", "🍎", "💪", "😴", "🎯", "✍️", "🎸",
  "🧹", "🥗", "☕", "🌿", "🚴", "🏋️", "🧠", "🙏", "🎨", "👟",
  "💊", "📝", "🌅", "🎵", "🧃", "🛁", "🦷", "🐕", "🌙", "⭐",
];

// ── Helpers ──────────────────────────────────────────────────────────────────
function colorFor(key: string) {
  return COLOR_OPTIONS.find((c) => c.key === key) ?? COLOR_OPTIONS[0];
}

// ── Props ────────────────────────────────────────────────────────────────────
interface Props {
  /** Pass an existing habit to edit it, or null to create a new one */
  habit: Habit | null;
  onSave: (habit: Habit) => void;
  onClose: () => void;
}

// ── Component ────────────────────────────────────────────────────────────────
export default function HabitFormModal({ habit, onSave, onClose }: Props) {
  const isEdit = habit !== null;

  const [name, setName]       = useState(habit?.name ?? "");
  const [emoji, setEmoji]     = useState(habit?.emoji ?? "🎯");
  const [color, setColor]     = useState(habit?.color ?? "purple");
  const [type, setType]       = useState<HabitType>(habit?.type ?? "checkbox");
  const [unit, setUnit]       = useState(habit?.unit ?? "");
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [customEmoji, setCustomEmoji] = useState("");
  const [error, setError]     = useState("");

  // Reset state when modal is (re)opened for a different habit
  useEffect(() => {
    setName(habit?.name ?? "");
    setEmoji(habit?.emoji ?? "🎯");
    setColor(habit?.color ?? "purple");
    setType(habit?.type ?? "checkbox");
    setUnit(habit?.unit ?? "");
    setError("");
  }, [habit]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) { setError("Give your habit a name!"); return; }
    const saved: Habit = {
      id: habit?.id ?? crypto.randomUUID(),
      name: name.trim(),
      emoji,
      color,
      type,
      unit: type === "number" ? (unit.trim() || undefined) : undefined,
      createdAt: habit?.createdAt ?? new Date().toISOString(),
    };
    onSave(saved);
  }

  const col = colorFor(color);

  return (
    /* Backdrop */
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-sm"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      {/* Sheet */}
      <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl p-6 pb-8 animate-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-black text-gray-800">
            {isEdit ? "Edit Habit ✏️" : "New Habit ✨"}
          </h2>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200 transition font-black text-lg"
            aria-label="Close"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Emoji + Name row */}
          <div className="flex gap-3 items-start">
            {/* Emoji picker trigger */}
            <div className="flex-shrink-0">
              <button
                type="button"
                onClick={() => setEmojiOpen((o) => !o)}
                className={`w-14 h-14 rounded-2xl ${col.bg} flex items-center justify-center text-3xl ring-2 ${emojiOpen ? col.ring : "ring-transparent"} transition`}
                aria-label="Pick emoji"
              >
                {emoji}
              </button>
              <p className="text-center text-xs text-gray-400 mt-1 font-bold">icon</p>
            </div>

            {/* Name */}
            <div className="flex-1">
              <label className="block text-xs font-black text-gray-500 uppercase tracking-wider mb-1">
                Habit name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => { setName(e.target.value); setError(""); }}
                placeholder="e.g. Morning Run"
                maxLength={40}
                className="w-full rounded-2xl border-2 border-gray-200 px-4 py-2.5 font-bold text-gray-800 placeholder-gray-300 focus:outline-none focus:border-purple-400 transition"
              />
              {error && <p className="text-red-500 text-xs font-bold mt-1">{error}</p>}
            </div>
          </div>

          {/* Emoji picker panel */}
          {emojiOpen && (
            <div className="rounded-2xl border-2 border-purple-100 bg-purple-50 p-3">
              <div className="grid grid-cols-10 gap-1 mb-2">
                {EMOJI_PRESETS.map((e) => (
                  <button
                    key={e}
                    type="button"
                    onClick={() => { setEmoji(e); setEmojiOpen(false); }}
                    className={`w-8 h-8 rounded-xl text-xl flex items-center justify-center hover:bg-purple-200 transition ${emoji === e ? "bg-purple-200 ring-2 ring-purple-400" : ""}`}
                  >
                    {e}
                  </button>
                ))}
              </div>
              {/* Custom emoji input */}
              <div className="flex gap-2 mt-1">
                <input
                  type="text"
                  value={customEmoji}
                  onChange={(e) => setCustomEmoji(e.target.value)}
                  placeholder="Paste any emoji…"
                  className="flex-1 rounded-xl border-2 border-purple-200 px-3 py-1.5 text-sm font-bold focus:outline-none focus:border-purple-400"
                  maxLength={4}
                />
                <button
                  type="button"
                  onClick={() => { if (customEmoji.trim()) { setEmoji(customEmoji.trim()); setEmojiOpen(false); setCustomEmoji(""); } }}
                  className="px-3 py-1.5 rounded-xl bg-purple-500 text-white text-sm font-black hover:bg-purple-600 transition"
                >
                  Use
                </button>
              </div>
            </div>
          )}

          {/* Color */}
          <div>
            <label className="block text-xs font-black text-gray-500 uppercase tracking-wider mb-2">
              Color
            </label>
            <div className="flex gap-2 flex-wrap">
              {COLOR_OPTIONS.map((c) => (
                <button
                  key={c.key}
                  type="button"
                  onClick={() => setColor(c.key)}
                  className={`w-9 h-9 rounded-full ${c.bg} ring-2 transition ${color === c.key ? `${c.ring} scale-110` : "ring-transparent"}`}
                  aria-label={c.label}
                >
                  {color === c.key && (
                    <span className={`text-sm font-black ${c.text} flex items-center justify-center h-full`}>✓</span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Type */}
          <div>
            <label className="block text-xs font-black text-gray-500 uppercase tracking-wider mb-2">
              Tracking type
            </label>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setType("checkbox")}
                className={`flex-1 py-2.5 rounded-2xl border-2 font-black text-sm transition ${
                  type === "checkbox"
                    ? "border-purple-400 bg-purple-50 text-purple-700"
                    : "border-gray-200 text-gray-400 hover:border-purple-200"
                }`}
              >
                ✅ Did it / didn't
              </button>
              <button
                type="button"
                onClick={() => setType("number")}
                className={`flex-1 py-2.5 rounded-2xl border-2 font-black text-sm transition ${
                  type === "number"
                    ? "border-blue-400 bg-blue-50 text-blue-700"
                    : "border-gray-200 text-gray-400 hover:border-blue-200"
                }`}
              >
                🔢 Count / amount
              </button>
            </div>
          </div>

          {/* Unit (number only) */}
          {type === "number" && (
            <div>
              <label className="block text-xs font-black text-gray-500 uppercase tracking-wider mb-1">
                Unit <span className="normal-case font-bold text-gray-400">(optional — e.g. mins, steps, pages)</span>
              </label>
              <input
                type="text"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="e.g. mins"
                maxLength={20}
                className="w-full rounded-2xl border-2 border-gray-200 px-4 py-2.5 font-bold text-gray-800 placeholder-gray-300 focus:outline-none focus:border-blue-400 transition"
              />
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            className="w-full py-3.5 rounded-2xl font-black text-white text-base transition hover:opacity-90 active:scale-95"
            style={{ background: "linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)" }}
          >
            {isEdit ? "Save changes 💾" : "Add habit 🎉"}
          </button>
        </form>
      </div>
    </div>
  );
}
