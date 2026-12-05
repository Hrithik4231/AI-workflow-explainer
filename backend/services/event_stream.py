"""Helpers for building execution events and encoding them as SSE."""
import json
import time
from typing import Any, Optional


def make_event(
    step: int,
    event_type: str,
    node: str,
    title: str,
    description: str,
    input: Any = None,
    output: Any = None,
    state: Optional[dict] = None,
    **extra: Any,
) -> dict:
    """One execution event. `node` matches a node id in /api/workflows."""
    event = {
        "step": step,
        "type": event_type,
        "node": node,
        "title": title,
        "description": description,
        "input": input,
        "output": output,
        "state": state,  # shared-state snapshot (LangGraph only)
        "timestamp": time.time(),
    }
    event.update(extra)
    return event


def to_sse(event: dict, event_name: str = "execution") -> str:
    return f"event: {event_name}\ndata: {json.dumps(event, default=str)}\n\n"
