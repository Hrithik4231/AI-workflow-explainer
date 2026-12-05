import { motion } from "framer-motion";
import { NotebookPen } from "lucide-react";

const ROWS = [
  ["query", "Question"], ["city", "City"], ["weather_data", "Weather data"],
  ["is_valid", "Data is good?"], ["attempts", "Tries so far"], ["final_answer", "Final answer"],
];

function fmt(key, v) {
  if (v === null || v === undefined) return null;
  if (key === "weather_data") return `${v.temp_c}°C · ${v.condition} · ${v.rain_probability}% chance of rain`;
  if (key === "is_valid") return v ? "Yes ✓" : "No ✗";
  return String(v);
}

export default function StateViewer({ state, changes }) {
  const changed = new Set(Object.keys(changes || {}));
  return (
    <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4">
      <div className="mb-1 flex items-center gap-2 text-sm font-semibold text-amber-800">
        <NotebookPen size={16} /> Shared notepad (the “state”)
      </div>
      <p className="mb-3 text-xs text-amber-900/70">
        Every step reads from this notepad and writes back to it. Rows flash yellow when they change.
      </p>
      <div className="divide-y divide-amber-100 overflow-hidden rounded-lg border border-amber-100 bg-white text-sm">
        {ROWS.map(([key, label]) => {
          const text = state ? fmt(key, state[key]) : null;
          const isChanged = changed.has(key);
          return (
            <motion.div
              key={`${key}-${text}`}
              initial={{ backgroundColor: isChanged ? "#fde68a" : "#ffffff" }}
              animate={{ backgroundColor: "#ffffff" }}
              transition={{ duration: 1.4 }}
              className="flex items-start justify-between gap-3 px-3 py-2"
            >
              <span className="text-slate-500">{label}</span>
              <span className={`text-right font-medium ${text ? "text-slate-900" : "text-slate-300"}`}>
                {text ?? "empty"}
              </span>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
