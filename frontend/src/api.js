const BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

async function parse(res) {
  if (!res.ok) throw new Error(`The server answered with an error (${res.status}).`);
  return res.json();
}

export const getWorkflows = () => fetch(`${BASE}/api/workflows`).then(parse);

export const runWorkflow = (framework, prompt, simulateFailure) =>
  fetch(`${BASE}/api/run/${framework}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt, simulate_failure: simulateFailure }),
  }).then(parse);
