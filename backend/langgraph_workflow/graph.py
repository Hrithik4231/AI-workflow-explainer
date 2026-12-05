"""LangGraph workflow -> execution events (node transitions + state snapshots)."""
from typing import Iterator

from langgraph.graph import END, START, StateGraph

from services.event_stream import make_event

from . import nodes
from .state import WeatherState

NODE_INFO = {
    "analyze_query": ("Analyze Query node", "Extracts the city from the question.",
                      ["query"], ["city"]),
    "weather_tool": ("Weather Tool node", "Calls the weather API for the city.",
                     ["city", "attempts"], ["weather_data"]),
    "validate_weather": ("Weather Validation node", "Checks the data is usable and sets is_valid.",
                         ["weather_data"], ["is_valid"]),
    "handle_error": ("Retry / Handle Error node", "Clears bad data; the edge then loops back to the tool.",
                     ["attempts"], ["weather_data"]),
    "generate_answer": ("Generate Answer node", "Writes the final answer from valid weather data.",
                        ["weather_data"], ["final_answer"]),
    "give_up": ("Give Up node", "Retries exhausted; returns a fallback message.",
                ["attempts"], ["final_answer"]),
}


def build_graph():
    g = StateGraph(WeatherState)
    for name in NODE_INFO:
        g.add_node(name, getattr(nodes, name))
    g.add_edge(START, "analyze_query")
    g.add_edge("analyze_query", "weather_tool")
    g.add_edge("weather_tool", "validate_weather")
    g.add_conditional_edges("validate_weather", nodes.route_after_validation,
                            {"generate_answer": "generate_answer", "handle_error": "handle_error", "give_up": "give_up"})
    g.add_edge("handle_error", "weather_tool")
    g.add_edge("generate_answer", END)
    g.add_edge("give_up", END)
    return g.compile()


def run_langgraph(prompt: str, simulate_failure: bool = False) -> Iterator[dict]:
    graph = build_graph()
    state: WeatherState = {
        "query": prompt, "city": None, "weather_data": None, "is_valid": False,
        "attempts": 0, "simulate_failure": simulate_failure, "final_answer": None,
    }
    step = 1
    yield make_event(step, "graph_started", "start", "START", "The user's question is placed into the initial shared state.",
                     input=prompt, output=None, state=dict(state))

    for update in graph.stream(state, stream_mode="updates"):
        for node_name, delta in update.items():
            before = dict(state)
            state.update(delta)  # mirror LangGraph's state merge
            title, desc, reads, _ = NODE_INFO[node_name]
            node_input = {k: before.get(k) for k in reads}
            step += 1
            extra = {"state_changes": delta}
            if node_name == "validate_weather":
                extra["route"] = nodes.route_after_validation(state)
            yield make_event(step, "node_executed", node_name, title, desc,
                             input=node_input, output=delta, state=dict(state), **extra)

    step += 1
    yield make_event(step, "graph_finished", "end", "END", "Execution finished; the final state is returned.",
                     input=None, output=state["final_answer"], state=dict(state))
