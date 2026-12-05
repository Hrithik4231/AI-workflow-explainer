import { ChevronLeft, ChevronRight, Play, Pause, RotateCcw } from "lucide-react";

export default function Controls({ step, total, playing, onNext, onBack, onReset, onTogglePlay }) {
  const done = step >= total;
  return (
    <div className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-[1500px] flex-wrap items-center gap-3 px-4 py-3">
        <button onClick={onBack} disabled={step === 0}
          className="flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40">
          <ChevronLeft size={16} /> Back
        </button>
        <button onClick={onNext} disabled={done}
          className={`flex items-center gap-1 rounded-lg bg-slate-900 px-5 py-2 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-40 ${step === 0 ? "animate-pulse" : ""}`}>
          Next step <ChevronRight size={16} />
        </button>
        <button onClick={onTogglePlay} disabled={done}
          className="flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40">
          {playing ? <><Pause size={15} /> Pause</> : <><Play size={15} /> Auto-play</>}
        </button>
        <button onClick={onReset}
          className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-slate-500 hover:bg-slate-100">
          <RotateCcw size={15} /> Restart
        </button>
        <div className="ml-auto flex min-w-[180px] flex-1 items-center gap-3 sm:max-w-sm">
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
            <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${total ? (step / total) * 100 : 0}%` }} />
          </div>
          <span className="whitespace-nowrap text-sm font-semibold text-slate-600">
            {done ? "All done ✓" : `Step ${step} / ${total}`}
          </span>
        </div>
      </div>
    </div>
  );
}
