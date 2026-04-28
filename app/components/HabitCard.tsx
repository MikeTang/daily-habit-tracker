"use client";

import type { Habit } from "@/lib/types";

const COLOR_MAP: Record<string, { bg: string; border: string; text: string }> = {
  purple: { bg: "bg-purple-100",  border: "border-purple-100",  text: "text-purple-600" },
  blue:   { bg: "bg-blue-100",    border: "border-blue-100",    text: "text-blue-500" },
  green:  { bg: "bg-green-100",   border: "border-green-100",   text: "text-green-600" },
  orange: { bg: "bg-orange-100",  border: "border-orange-100",  text: "text-orange-500" },
  pink:   { bg: "bg-pink-100",    border: "border-pink-100",    text: "text-pink-500" },
  yellow: { bg: "bg-yellow-100",  border: "border-yellow-100",  text: "text-yellow-600" },
};

function colFor(key: string) {
  return COLOR_MAP[key] ?? COLOR_MAP["purple"];
}

interface Props {
  habit: Habit;
  onEdit: (habit: Habit) => void;
  onDelete: (id: string) => void;
}

export default function HabitCard({ habit, onEdit, onDelete }: Props) {
  const col = colFor(habit.color);

  return (
    <div
      className={`card-bounce bg-white rounded-3xl shadow-lg p-4 flex items-center gap-4 border-2 ${col.border}`}
    >
      {/* Icon */}
      <div
        className={`w-14 h-14 rounded-2xl ${col.bg} flex items-center justify-center text-3xl flex-shrink-0`}
      >
        {habit.emoji}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="font-black text-gray-800 text-lg leading-tight truncate">{habit.name}</p>
        <p className="text-xs font-bold text-gray-400 mt-0.5">
          {habit.type === "checkbox" ? "✅ Checkbox" : `🔢 Number${habit.unit ? ` · ${habit.unit}` : ""}`}
        </p>
      </div>

      {/* Actions */}
      <div className="flex gap-2 flex-shrink-0">
        <button
          onClick={() => onEdit(habit)}
          className="w-9 h-9 rounded-xl bg-gray-100 hover:bg-purple-100 flex items-center justify-center text-base transition"
          aria-label={`Edit ${habit.name}`}
        >
          ✏️
        </button>
        <button
          onClick={() => onDelete(habit.id)}
          className="w-9 h-9 rounded-xl bg-gray-100 hover:bg-red-100 flex items-center justify-center text-base transition"
          aria-label={`Delete ${habit.name}`}
        >
          🗑️
        </button>
      </div>
    </div>
  );
}
