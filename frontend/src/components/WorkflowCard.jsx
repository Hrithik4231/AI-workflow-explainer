import { useEffect, useState } from "react";
import { CheckCircle2, Clock } from "lucide-react";
import WorkflowCanvas from "./WorkflowCanvas";
import { StepInfo, NodeInfo } from "./ExecutionPanel";
import StateViewer from "./StateViewer";
import { FW, NODE_TEXT } from "../content";

export default function WorkflowCard({ fw, meta, events, count }) {
  const cfg = FW[fw];
  const [selected, setSelected] = useState(null);
  const [tab, setTab] = useState("step");

  const shown = Math.min(count, events.length);
  const event = shown > 0 ? events[shown - 1] : null;
  const finished = events.length > 0 && shown === events.length;
  const node = meta.nodes.find((n) => n.id === selected) || null;

  useEffect(() => { setSelected(null); setTab("step"); }, [events]);
  useEffect(() => { setTab("step"); }, [count]);

  const pick = (id) => { setSelected(id); setTab("node"); };

  const tabBtn = (id, label) => (
    <button
      onClick={() => setTab(id)}
      className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
        tab === id ? `${cfg.solid} text-white` : "text-slate-600 hover:bg-slate-100"
      }`}
    >
      {label}
    </button>
  );

  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      <header className={`rounded-t-2xl border-b border-slate-100 ${cfg.soft} px-5 py-4`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className={`text-xl font-extrabold ${cfg.text}`}>{cfg.name}</h2>
          <span className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-600 shadow-sm">
            {finished ? (
              <><CheckCircle2 size={14} className="text-emerald-500" /> Finished</>
            ) : shown === 0 ? (
              <><Clock size={14} /> Waiting to start</>
            ) : (
              <>Step {shown} of {events.length}</>
            )}
          </span>
        </div>
        <p className="mt-1 font-semibold text-slate-800">{cfg.tagline}</p>
        <p className="text-sm text-slate-600">{cfg.analogy}</p>
      </header>

      <div className="space-y-4 p-4">
        <WorkflowCanvas fw={fw} meta={meta} events={events} count={shown} selectedId={selected} onSelect={pick} />

        <div className="rounded-xl border border-slate-200 p-4">
          <div className="mb-3 flex gap-2">
            {tabBtn("step", "What's happening now")}
            {tabBtn("node", node ? `About: ${NODE_TEXT[fw][node.id].friendly}` : "About a box")}
          </div>
          {tab === "step" ? <StepInfo fw={fw} event={event} cfg={cfg} /> : <NodeInfo fw={fw} node={node} />}
        </div>

        {fw === "langgraph" && <StateViewer state={event?.state} changes={event?.state_changes} />}
      </div>
    </section>
  );
}
