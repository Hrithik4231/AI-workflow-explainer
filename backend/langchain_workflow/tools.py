"""Mock weather tool shared by both workflows (predictable demo data)."""
from langchain_core.tools import tool

MOCK_WEATHER = {
    "hyderabad": {"temp_c": 29, "condition": "Light rain", "rain_probability": 80, "humidity": 84},
    "delhi": {"temp_c": 24, "condition": "Hazy sunshine", "rain_probability": 5, "humidity": 45},
    "mumbai": {"temp_c": 31, "condition": "Cloudy", "rain_probability": 60, "humidity": 78},
}
DEFAULT_WEATHER = {"temp_c": 27, "condition": "Partly cloudy", "rain_probability": 30, "humidity": 60}


def lookup_weather(city: str) -> dict:
    """Plain function so LangGraph nodes can call it directly."""
    data = MOCK_WEATHER.get(city.strip().lower(), DEFAULT_WEATHER)
    return {"city": city.strip().title(), **data}


@tool
def get_weather(city: str) -> dict:
    """Get today's weather for a city."""
    return lookup_weather(city)
