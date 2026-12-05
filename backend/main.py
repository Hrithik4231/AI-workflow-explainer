"""AI Workflow Explainer – FastAPI backend (Phase 1: mock LLM + mock weather tool)."""
import time
from typing import Iterator, Literal

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

from langchain_workflow.agent import run_langchain
from langgraph_workflow.graph import run_langgraph
from services.event_stream import to_sse
from workflow_metadata import WORKFLOWS

DEFAULT_PROMPT = "What is the weather in Hyderabad today? Should I carry an umbrella?"

app = FastAPI(title="AI Workflow Explainer")
app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
                   allow_methods=["*"], allow_headers=["*"])

Framework = Literal["langchain", "langgraph"]


class RunRequest(BaseModel):
    prompt: str = DEFAULT_PROMPT
    simulate_failure: bool = False  # LangGraph only: first tool call fails -> shows retry route


def _events(framework: str, req: RunRequest) -> Iterator[dict]:
    if framework == "langchain":
        return run_langchain(req.prompt)
    return run_langgraph(req.prompt, req.simulate_failure)


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.get("/api/workflows")
def workflows():
    """Diagram structure + explanations for both frameworks."""
    return WORKFLOWS


@app.get("/api/workflows/{framework}")
def workflow(framework: Framework):
    return WORKFLOWS[framework]


@app.post("/api/run/{framework}")
def run(framework: Framework, req: RunRequest):
    """Runs the workflow and returns all events at once.
    Best for step-by-step mode: the frontend steps through the list on each 'Next' click."""
    return {"framework": framework, "prompt": req.prompt, "events": list(_events(framework, req))}


@app.get("/api/stream/{framework}")
def stream(framework: Framework, prompt: str = DEFAULT_PROMPT, simulate_failure: bool = False, delay_ms: int = 0):
    """Same events as Server-Sent Events (use EventSource); delay_ms paces the stream."""
    req = RunRequest(prompt=prompt, simulate_failure=simulate_failure)

    def gen():
        for event in _events(framework, req):
            yield to_sse(event)
            if delay_ms:
                time.sleep(delay_ms / 1000)
        yield to_sse({"done": True}, event_name="done")

    return StreamingResponse(gen(), media_type="text/event-stream",
                             headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"})
