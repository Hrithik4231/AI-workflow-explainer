import { motion } from "framer-motion";
import { ArrowRight, ArrowDownToLine, ArrowUpFromLine, MousePointerClick } from "lucide-react";
import ValueView from "./ValueView";
import { NODE_TEXT } from "../content";

function DataBox({ icon: Icon, title, value }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3 text-sm">
      <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
        <Icon size={13} /> {title}
      </div>
      <ValueView value={value} />
    </div>
  );
}

export function StepInfo({ fw, event, cfg }) {
  if (!event) {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-dashed border-slate-300 p-5 text-slate-500">
        <ArrowRight className={cfg.text} />
        <p className="text-sm">Nothing has happened yet. Press <b>Next step</b> to begin.</p>
      </div>
    );
  }
  const t = NODE_TEXT[fw][event.node];
  return (
    <motion.div key={event.step} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
      <div className="flex items-center gap-2">
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${cfg.chip}`}>Step {event.step}</span>
        <h3 className="text-lg font-bold">{t.friendly}</h3>
      </div>
      <p className="text-[15px] leading-relaxed text-slate-700">{t.plain}</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <DataBox icon={ArrowDownToLine} title="What went in" value={event.input} />
        <DataBox icon={ArrowUpFromLine} title="What came out" value={event.output} />
      </div>
      <p className="text-xs text-slate-400">Technical note: {event.description}</p>
    </motion.div>
  );
}

export function NodeInfo({ fw, node }) {
  if (!node) {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-dashed border-slate-300 p-5 text-slate-500">
        <MousePointerClick size={18} />
        <p className="text-sm">Click any box in the diagram to learn what it does.</p>
      </div>
    );
  }
  const t = NODE_TEXT[fw][node.id];
  return (
    <motion.div key={node.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-3 text-sm">
      <h3 className="text-lg font-bold">{t.friendly} <span className="text-sm font-normal text-slate-400">({node.label})</span></h3>
      <p className="text-[15px] leading-relaxed text-slate-700">{t.plain}</p>
      <dl className="space-y-2">
        <div><dt className="font-semibold text-slate-600">Why is it needed?</dt><dd className="text-slate-700">{node.why}</dd></div>
        <div><dt className="font-semibold text-slate-600">What goes in</dt><dd className="text-slate-700">{node.input}</dd></div>
        <div><dt className="font-semibold text-slate-600">What comes out</dt><dd className="text-slate-700">{node.output}</dd></div>
      </dl>
      {node.code && (
        <div>
          <div className="mb-1 font-semibold text-slate-600">Simplified code</div>
          <pre className="overflow-x-auto rounded-lg bg-slate-900 p-3 text-xs leading-relaxed text-slate-100">{node.code}</pre>
        </div>
      )}
    </motion.div>
  );
}
