import { useCallback, useEffect, useRef, useState } from "react";
import { Workflow } from "lucide-react";
import { getWorkflows, runWorkflow } from "./api";
import { EXAMPLES } from "./content";
import Intro from "./components/Intro";
import PromptInput from "./components/PromptInput";
import Controls from "./components/Controls";
import WorkflowCard from "./components/WorkflowCard";
import Summary from "./components/Summary";

export default function App() {
  const [meta, setMeta] = useState(null);
  const [prompt, setPrompt] = useState(EXAMPLES[0]);
  const [fail, setFail] = useState(false);
  const [runs, setRuns] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const resultsRef = useRef(null);

  const total = runs ? Math.max(runs.langchain.length, runs.langgraph.length) : 0;

  useEffect(() => { getWorkflows().then(setMeta).catch(() => {}); }, []);

  async function handleRun() {
    setLoading(true); setError(null); setPlaying(false);
    try {
      const [m, a, b] = await Promise.all([
        meta ? Promise.resolve(meta) : getWorkflows(),
        runWorkflow("langchain", prompt, fail),
        runWorkflow("langgraph", prompt, fail),
      ]);
      setMeta(m);
      setRuns({ langchain: a.events, langgraph: b.events });
      setStep(0);
      setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 100);
    } catch (e) {
      setError(e.message.includes("fetch") ? "Could not reach the backend." : e.message);
    } finally {
      setLoading(false);
    }
  }

  const next = useCallback(() => setStep((s) => Math.min(s + 1, total)), [total]);
  const back = useCallback(() => setStep((s) => Math.max(s - 1, 0)), []);

  useEffect(() => {
    if (!playing) return;
    if (step >= total) { setPlaying(false); return; }
    const t = setTimeout(() => setStep((s) => s + 1), 1800);
    return () => clearTimeout(t);
  }, [playing, step, total]);

  useEffect(() => {
    if (!runs) return;
    const onKey = (e) => {
      if (e.target.tagName === "INPUT") return;
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") back();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [runs, next, back]);

  const finished = runs && step >= total;
  const last = (events) => events[events.length - 1]?.output;

  return (
    <div className="min-h-screen pb-16">
      <header className="bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 text-white">
        <div className="mx-auto max-w-[1500px] px-4 py-10">
          <div className="flex items-center gap-3">
            <Workflow size={34} />
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">AI Workflow Explainer</h1>
          </div>
          <p className="mt-2 max-w-2xl text-lg text-blue-100">
            See how AI apps think, act and make decisions — one step at a time.
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-[1500px] space-y-5 px-4 pt-6">
        <Intro />
        <PromptInput prompt={prompt} setPrompt={setPrompt} fail={fail} setFail={setFail}
          onRun={handleRun} loading={loading} error={error} />
      </main>

      {runs && meta && (
        <div ref={resultsRef} className="mt-6 scroll-mt-2">
          <Controls step={step} total={total} playing={playing} onNext={next} onBack={back}
            onReset={() => { setStep(0); setPlaying(false); }}
            onTogglePlay={() => setPlaying((p) => !p)} />
          <div className="mx-auto mt-5 max-w-[1500px] space-y-5 px-4">
            <div className="grid items-start gap-5 lg:grid-cols-2">
              <WorkflowCard fw="langchain" meta={meta.langchain} events={runs.langchain} count={step} />
              <WorkflowCard fw="langgraph" meta={meta.langgraph} events={runs.langgraph} count={step} />
            </div>
            {finished && <Summary answers={{ langchain: last(runs.langchain), langgraph: last(runs.langgraph) }} />}
          </div>
        </div>
      )}
    </div>
  );
}
