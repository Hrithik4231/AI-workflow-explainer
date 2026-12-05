import { motion } from "framer-motion";
import { PartyPopper } from "lucide-react";

const ROWS = [
  ["Who decides the next step?", "The AI decides on its own", "You design the map in advance"],
  ["Memory", "The conversation so far", "A clear shared notepad (state)"],
  ["Safety checks and retries", "Possible, but you add them yourself", "Built into the map (checks, retry, give up)"],
  ["Best for", "Quick, flexible assistants", "Reliable, multi-step workflows"],
];

export default function Summary({ answers }) {
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-6">
      <div className="mb-4 flex items-center gap-2 text-lg font-extrabold text-emerald-800">
        <PartyPopper size={20} /> Same question, same answer — different journeys
      </div>
      <div className="mb-5 grid gap-3 md:grid-cols-2">
        {[["LangChain", answers.langchain, "text-blue-700"], ["LangGraph", answers.langgraph, "text-violet-700"]].map(([n, a, c]) => (
          <div key={n} className="rounded-xl bg-white p-4 shadow-sm">
            <div className={`text-xs font-bold uppercase tracking-wide ${c}`}>{n} answered</div>
            <div className="mt-1 text-[15px] text-slate-800">{a}</div>
          </div>
        ))}
      </div>
      <div className="overflow-x-auto rounded-xl bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-100 text-slate-500">
              <th className="px-4 py-2 font-semibold"></th>
              <th className="px-4 py-2 font-bold text-blue-700">LangChain</th>
              <th className="px-4 py-2 font-bold text-violet-700">LangGraph</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map(([q, a, b]) => (
              <tr key={q} className="border-b border-slate-50 last:border-0">
                <td className="px-4 py-2.5 font-semibold text-slate-700">{q}</td>
                <td className="px-4 py-2.5 text-slate-600">{a}</td>
                <td className="px-4 py-2.5 text-slate-600">{b}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}
