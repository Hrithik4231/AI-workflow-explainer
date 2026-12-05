from typing import Optional, TypedDict


class WeatherState(TypedDict):
    query: str
    city: Optional[str]
    weather_data: Optional[dict]
    is_valid: bool
    attempts: int
    simulate_failure: bool
    final_answer: Optional[str]
