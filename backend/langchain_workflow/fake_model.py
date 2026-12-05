"""Scripted chat model so Phase 1 needs no API key.

It behaves like a tool-calling LLM: first turn -> requests the weather tool,
second turn (after a ToolMessage) -> writes the final answer. Phase 2 replaces
this class with a real model (e.g. ChatGoogleGenerativeAI).
"""
import json
import re
from typing import Any, List, Optional

from langchain_core.language_models.chat_models import BaseChatModel
from langchain_core.messages import AIMessage, BaseMessage, HumanMessage, ToolMessage
from langchain_core.outputs import ChatGeneration, ChatResult


def extract_city(text: str, default: str = "Hyderabad") -> str:
    m = re.search(r"\bin\s+([A-Z][a-zA-Z]+)", text)
    return m.group(1) if m else default


def compose_answer(weather: dict) -> str:
    rain = weather["rain_probability"]
    advice = "Yes, carry an umbrella." if rain >= 50 else "No umbrella needed."
    return (
        f"It's {weather['temp_c']}°C with {weather['condition'].lower()} in {weather['city']} today "
        f"({rain}% chance of rain). {advice}"
    )


class FakeToolCallingModel(BaseChatModel):
    @property
    def _llm_type(self) -> str:
        return "fake-tool-calling-model"

    def bind_tools(self, tools: Any, **kwargs: Any):
        return self  # tool schema is ignored; behaviour is scripted

    def _generate(
        self,
        messages: List[BaseMessage],
        stop: Optional[List[str]] = None,
        run_manager: Any = None,
        **kwargs: Any,
    ) -> ChatResult:
        last = messages[-1]
        if isinstance(last, ToolMessage):
            content = last.content if isinstance(last.content, str) else json.dumps(last.content)
            msg = AIMessage(content=compose_answer(json.loads(content)))
        else:
            human = next((m for m in reversed(messages) if isinstance(m, HumanMessage)), None)
            city = extract_city(str(human.content) if human else "")
            msg = AIMessage(
                content="",
                tool_calls=[{"name": "get_weather", "args": {"city": city}, "id": "call_weather_1"}],
            )
        return ChatResult(generations=[ChatGeneration(message=msg)])
