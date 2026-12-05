import { Loader2, Play, AlertTriangle } from "lucide-react";
import { EXAMPLES } from "../content";

export default function PromptInput({ prompt, setPrompt, fail, setFail, onRun, loading, error }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <label className="mb-2 block text-sm font-semibold text-slate-700">1. Ask the AI a question</label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && !loading && onRun()}
          className="flex-1 rounded-xl border border-slate-300 px-4 py-3 text-[15px] outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
          placeholder="Ask about the weather in a city…"
        />
        <button onClick={onRun} disabled={loading || !prompt.trim()}
          className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50">
          {loading ? <Loader2 className="animate-spin" size={18} /> : <Play size={18} />} Start
        </button>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="text-xs text-slate-500">Try:</span>
        {EXAMPLES.map((ex) => (
          <button key={ex} onClick={() => setPrompt(ex)}
            className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 hover:bg-slate-200">
            {ex.match(/in (\w+)/)[1]}
          </button>
        ))}
      </div>
      <label className="mt-4 flex cursor-pointer items-start gap-2 text-sm text-slate-600">
        <input type="checkbox" checked={fail} onChange={(e) => setFail(e.target.checked)} className="mt-1" />
        <span>
          <b>Make the weather service fail once</b>, to watch LangGraph notice the problem and try again.
          <span className="block text-xs text-slate-400">Press Start again after changing this.</span>
        </span>
      </label>
      {error && (
        <div className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertTriangle size={16} className="mt-0.5 shrink-0" />
          <div>
            {error}
            <div className="mt-1 text-xs text-red-600">
              Make sure the backend is running: <code>uvicorn main:app --reload --port 8000</code>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
