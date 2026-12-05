import { MessageSquare, MousePointerClick, GitCompare, BookOpen } from "lucide-react";
import { GLOSSARY } from "../content";

const STEPS = [
  [MessageSquare, "Ask a question", "Use the example or type your own."],
  [MousePointerClick, "Click “Next step”", "Watch each stage light up, one at a time."],
  [GitCompare, "Compare", "Same question, two different ways of building an AI app."],
];

export default function Intro() {
  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-3">
        {STEPS.map(([Icon, title, text], i) => (
          <div key={title} className="flex items-start gap-3 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-blue-100 text-blue-600"><Icon size={18} /></div>
            <div>
              <div className="text-sm font-bold">{i + 1}. {title}</div>
              <div className="text-sm text-slate-500">{text}</div>
            </div>
          </div>
        ))}
      </div>
      <details className="mt-3 rounded-xl bg-white p-4 text-sm shadow-sm ring-1 ring-slate-200">
        <summary className="flex cursor-pointer items-center gap-2 font-semibold text-slate-700">
          <BookOpen size={16} /> New to AI? Words you'll see
        </summary>
        <dl className="mt-3 grid gap-x-6 gap-y-2 sm:grid-cols-2">
          {GLOSSARY.map(([term, def]) => (
            <div key={term}><dt className="inline font-bold">{term}: </dt><dd className="inline text-slate-600">{def}</dd></div>
          ))}
        </dl>
      </details>
    </div>
  );
}
