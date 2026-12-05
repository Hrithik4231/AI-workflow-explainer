"""LangGraph nodes: each takes the state and returns a partial state update."""
from langchain_workflow.fake_model import compose_answer, extract_city
from langchain_workflow.tools import lookup_weather

from .state import WeatherState

MAX_ATTEMPTS = 2


def analyze_query(state: WeatherState) -> dict:
    return {"city": extract_city(state["query"])}


def weather_tool(state: WeatherState) -> dict:
    attempt = state["attempts"] + 1
    if state["simulate_failure"] and attempt == 1:
        return {"attempts": attempt, "weather_data": None}  # simulated API outage
    return {"attempts": attempt, "weather_data": lookup_weather(state["city"] or "Hyderabad")}


def validate_weather(state: WeatherState) -> dict:
    data = state["weather_data"]
    ok = bool(data) and all(k in data for k in ("temp_c", "condition", "rain_probability"))
    return {"is_valid": ok}


def route_after_validation(state: WeatherState) -> str:
    """Conditional edge: decides the next node from the state."""
    if state["is_valid"]:
        return "generate_answer"
    return "handle_error" if state["attempts"] < MAX_ATTEMPTS else "give_up"


def handle_error(state: WeatherState) -> dict:
    return {"weather_data": None}  # reset, then edge loops back to weather_tool


def generate_answer(state: WeatherState) -> dict:
    weather = state["weather_data"]
    if weather is None:
        return {"final_answer": "No weather data was available."}
    return {"final_answer": compose_answer(weather)}


def give_up(state: WeatherState) -> dict:
    return {"final_answer": "Sorry, the weather service is unavailable right now."}
