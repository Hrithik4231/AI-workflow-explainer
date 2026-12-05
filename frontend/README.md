# AI Workflow Explainer – Frontend

React + Vite + Tailwind + React Flow + Framer Motion.

```bash
cd frontend
npm install
npm run dev          # opens on http://localhost:5173
```
The backend must be running on http://localhost:8000 (`uvicorn main:app --reload --port 8000`).
To use another backend address, create `.env` with `VITE_API_URL=http://localhost:8000`.

Keyboard: → next step, ← previous step.
Friendly wording and diagram layout live in `src/content.js`.
