import { FIELD_LABELS } from "../content";

export default function ValueView({ value }) {
  if (value === null || value === undefined) return <span className="text-slate-400">—</span>;
  if (typeof value === "boolean") return <span>{value ? "Yes" : "No"}</span>;
  if (typeof value !== "object") return <span>{String(value)}</span>;
  if (Array.isArray(value)) return <span>{JSON.stringify(value)}</span>;
  if (Array.isArray(value.messages)) {
    return (
      <span>
        {value.messages.map((m, i) => (
          <span key={i} className="block">{m.role === "human" ? "You" : m.role}: {m.content}</span>
        ))}
      </span>
    );
  }
  return (
    <dl className="space-y-0.5">
      {Object.entries(value).map(([k, v]) => (
        <div key={k} className="flex flex-wrap gap-x-2">
          <dt className="font-medium text-slate-500">{FIELD_LABELS[k] || k}:</dt>
          <dd className="min-w-0 break-words"><ValueView value={v} /></dd>
        </div>
      ))}
    </dl>
  );
}
