"use client";

interface Props {
  habitName: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function DeleteConfirmModal({ habitName, onConfirm, onCancel }: Props) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4"
      onClick={(e) => { if (e.target === e.currentTarget) onCancel(); }}
    >
      <div className="w-full max-w-sm bg-white rounded-3xl shadow-2xl p-6 text-center">
        <div className="text-5xl mb-3">🗑️</div>
        <h2 className="text-xl font-black text-gray-800 mb-2">Delete habit?</h2>
        <p className="text-gray-500 font-bold mb-6">
          <span className="text-gray-800">&ldquo;{habitName}&rdquo;</span> will be gone forever — including its history.
        </p>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 py-3 rounded-2xl border-2 border-gray-200 font-black text-gray-500 hover:border-gray-300 transition"
          >
            Keep it
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 py-3 rounded-2xl font-black text-white transition hover:opacity-90"
            style={{ background: "linear-gradient(135deg, #ef4444, #dc2626)" }}
          >
            Delete 🗑️
          </button>
        </div>
      </div>
    </div>
  );
}
