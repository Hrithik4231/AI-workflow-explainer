"""Static description of both workflows: powers the diagram + click-to-explain panels."""

def _n(id, label, kind, what, why, inp, out, code=None):
    return {"id": id, "label": label, "kind": kind, "what": what, "why": why,
            "input": inp, "output": out, "code": code}

LANGCHAIN = {
    "framework": "langchain",
    "title": "LangChain – tool-calling agent",
    "nodes": [
        _n("prompt", "User Prompt", "input", "The user's question enters the agent.",
           "Every run starts with a message.", "Raw text", "HumanMessage",
           'agent.invoke({"messages": [{"role": "user", "content": prompt}]})'),
        _n("agent", "Agent / LLM", "llm", "The model decides if a tool is needed.",
           "LLMs cannot know live weather, so they must request a tool.", "Messages + tool schemas",
           "AIMessage with tool_calls",
           'agent = create_agent(model, tools=[get_weather], system_prompt=SYSTEM_PROMPT)'),
        _n("tool_call", "Tool Calling", "tool", "A structured request such as get_weather(city='Hyderabad').",
           "Structured calls are reliable for code to execute.", "AIMessage.tool_calls", "Tool name + args",
           '{"name": "get_weather", "args": {"city": "Hyderabad"}}'),
        _n("weather_api", "Weather API", "external", "The tool runs and returns data (mocked here).",
           "Gives the model real-world facts.", "city", "Weather dict / ToolMessage",
           '@tool\ndef get_weather(city: str) -> dict:\n    """Get today\'s weather for a city."""'),
        _n("agent_interpret", "Agent / LLM", "llm", "The model reads the tool result.",
           "The loop calls the model again with the new information.", "ToolMessage", "AIMessage (text)", None),
        _n("final_answer", "Final Answer", "output", "Weather summary and umbrella advice.",
           "The loop ends when no more tool calls are requested.", "AIMessage", "Answer text", None),
    ],
    "edges": [
        {"source": "prompt", "target": "agent"},
        {"source": "agent", "target": "tool_call"},
        {"source": "tool_call", "target": "weather_api"},
        {"source": "weather_api", "target": "agent_interpret"},
        {"source": "agent_interpret", "target": "final_answer"},
    ],
}

LANGGRAPH = {
    "framework": "langgraph",
    "title": "LangGraph – stateful graph",
    "state_schema": {"query": "str", "city": "str | None", "weather_data": "dict | None",
                     "is_valid": "bool", "attempts": "int", "final_answer": "str | None"},
    "nodes": [
        _n("start", "START", "control", "Entry point.", "Defines where execution begins.", "User prompt", "Initial state", None),
        _n("analyze_query", "Analyze Query", "node", "Extracts the city.", "Decides what info is needed.",
           "state.query", "state.city", "def analyze_query(state): return {'city': extract_city(state['query'])}"),
        _n("weather_tool", "Weather Tool", "node", "Calls the weather API.", "Fetches external data.",
           "state.city", "state.weather_data", None),
        _n("validate_weather", "Weather Validation", "node", "Checks the data.", "Never trust external data blindly.",
           "state.weather_data", "state.is_valid", None),
        _n("handle_error", "Retry / Handle Error", "node", "Resets and loops back.", "Makes the workflow resilient.",
           "state.attempts", "state.weather_data = None", None),
        _n("generate_answer", "Generate Answer", "node", "Writes the answer.", "Turns data into a response.",
           "state.weather_data", "state.final_answer", None),
        _n("give_up", "Give Up", "node", "Fallback after max retries.", "Prevents infinite loops.",
           "state.attempts", "state.final_answer", None),
        _n("end", "END", "control", "Returns the final state.", "Marks completion.", "Final state", "Response", None),
    ],
    "edges": [
        {"source": "start", "target": "analyze_query"},
        {"source": "analyze_query", "target": "weather_tool"},
        {"source": "weather_tool", "target": "validate_weather"},
        {"source": "validate_weather", "target": "generate_answer", "label": "valid", "conditional": True},
        {"source": "validate_weather", "target": "handle_error", "label": "invalid", "conditional": True},
        {"source": "validate_weather", "target": "give_up", "label": "invalid + retries exhausted", "conditional": True},
        {"source": "handle_error", "target": "weather_tool", "label": "retry"},
        {"source": "generate_answer", "target": "end"},
        {"source": "give_up", "target": "end"},
    ],
}

WORKFLOWS = {"langchain": LANGCHAIN, "langgraph": LANGGRAPH}
