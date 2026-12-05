"""LangChain tool-calling agent -> execution events."""
import json
from typing import Iterator

from langchain.agents import create_agent
from langchain_core.messages import AIMessage, ToolMessage

from services.event_stream import make_event

from .fake_model import FakeToolCallingModel
from .tools import get_weather

SYSTEM_PROMPT = "You are a helpful assistant. Use the get_weather tool for weather questions."


def build_agent():
    return create_agent(FakeToolCallingModel(), tools=[get_weather], system_prompt=SYSTEM_PROMPT)


def run_langchain(prompt: str) -> Iterator[dict]:
    agent = build_agent()
    step = 1
    yield make_event(step, "prompt_received", "prompt", "User prompt received",
                     "The user's question enters the agent as a HumanMessage.",
                     input=prompt, output={"messages": [{"role": "human", "content": prompt}]})
    step += 1
    yield make_event(step, "agent_started", "agent", "LLM analysing the request",
                     "The model reads the prompt and the available tools, then decides whether a tool is needed.",
                     input=prompt, output=None)

    tool_result = None
    for update in agent.stream({"messages": [{"role": "user", "content": prompt}]}, stream_mode="updates"):
        for node_name, payload in update.items():
            for msg in payload.get("messages", []):
                if isinstance(msg, AIMessage) and msg.tool_calls:
                    call = msg.tool_calls[0]
                    step += 1
                    yield make_event(step, "tool_selected", "tool_call", "Weather tool selected",
                                     "The model emitted a structured tool call instead of text.",
                                     input=prompt, output={"tool": call["name"], "args": call["args"]})
                elif isinstance(msg, ToolMessage):
                    content = msg.content if isinstance(msg.content, str) else json.dumps(msg.content)
                    tool_result = json.loads(content)
                    
                    step += 1
                    yield make_event(step, "tool_executed", "weather_api", "Weather API returned data",
                                     "The agent runtime executed the tool and wrapped the result in a ToolMessage.",
                                     input={"city": tool_result["city"]}, output=tool_result)
                    step += 1
                    yield make_event(step, "agent_interpreting", "agent_interpret", "LLM interpreting tool result",
                                     "The ToolMessage is appended to the conversation and the model is called again.",
                                     input=tool_result, output=None)
                elif isinstance(msg, AIMessage):
                    step += 1
                    yield make_event(step, "response_generated", "final_answer", "Final answer generated",
                                     "No more tool calls requested, so the agent loop ends with this text.",
                                     input=tool_result, output=msg.content)
