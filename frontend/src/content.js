// All the friendly, non-technical wording and the diagram layout live here.
import {
  MessageSquare, Brain, Wrench, Cloud, Sparkles, Flag, Search,
  ShieldCheck, RefreshCw, OctagonX, FlagTriangleRight,
} from "lucide-react";

export const EXAMPLES = [
  "What is the weather in Hyderabad today? Should I carry an umbrella?",
  "What is the weather in Delhi today? Should I carry an umbrella?",
  "What is the weather in Mumbai today? Should I carry an umbrella?",
];

export const FW = {
  langchain: {
    name: "LangChain",
    tagline: "The AI decides what to do next",
    analogy: "Like a smart assistant who figures out the steps on their own.",
    hex: "#2563eb",
    text: "text-blue-700",
    soft: "bg-blue-50",
    border: "border-blue-500",
    ring: "ring-blue-200",
    solid: "bg-blue-600",
    chip: "bg-blue-100 text-blue-700",
  },
  langgraph: {
    name: "LangGraph",
    tagline: "You draw the map, the AI follows it",
    analogy: "Like a flowchart a team follows, with a shared notepad, safety checks and retries.",
    hex: "#7c3aed",
    text: "text-violet-700",
    soft: "bg-violet-50",
    border: "border-violet-500",
    ring: "ring-violet-200",
    solid: "bg-violet-600",
    chip: "bg-violet-100 text-violet-700",
  },
};

export const NODE_TEXT = {
  langchain: {
    prompt: { friendly: "Your question", icon: MessageSquare,
      plain: "Your question is handed to the AI app, just like sending a text message." },
    agent: { friendly: "AI brain (LLM)", icon: Brain,
      plain: "The AI reads your question and thinks: “I can't know today's weather by myself. I should ask a helper.”" },
    tool_call: { friendly: "Asks a helper", icon: Wrench,
      plain: "Instead of guessing, the AI fills out a neat request form: “get the weather for this city”. This is called a tool call." },
    weather_api: { friendly: "Weather service", icon: Cloud,
      plain: "The app sends the request to a weather service and gets real data back. (Here it is a pretend service, so the demo always gives the same answer.)" },
    agent_interpret: { friendly: "AI reads the result", icon: Brain,
      plain: "The AI reads the weather data and checks whether it needs anything else. It doesn't, so it is ready to answer." },
    final_answer: { friendly: "Final answer", icon: Sparkles,
      plain: "The AI turns the weather data into a friendly answer, including the umbrella advice." },
  },
  langgraph: {
    start: { friendly: "Start", icon: Flag,
      plain: "Your question is written on a shared notepad (called the “state”). Every step can read and update this notepad." },
    analyze_query: { friendly: "Understand the question", icon: Search,
      plain: "This step reads the question, finds the city, and writes it on the notepad." },
    weather_tool: { friendly: "Get the weather", icon: Cloud,
      plain: "This step asks the weather service about the city. It also counts how many tries we have made." },
    validate_weather: { friendly: "Check the data", icon: ShieldCheck,
      plain: "A safety check: did we really get usable weather data? The result decides which road the map takes next." },
    handle_error: { friendly: "Try again", icon: RefreshCw,
      plain: "Something went wrong. The notepad is cleaned up and the map sends us back to try again." },
    generate_answer: { friendly: "Write the answer", icon: Sparkles,
      plain: "With good data on the notepad, the final answer is written." },
    give_up: { friendly: "Give up politely", icon: OctagonX,
      plain: "Too many failed tries. Instead of looping forever, the app shows a polite fallback message." },
    end: { friendly: "Finish", icon: FlagTriangleRight,
      plain: "The journey is over and the final answer is returned to you." },
  },
};

export const EDGE_LABELS = {
  valid: "Data is good",
  invalid: "Data is bad",
  "invalid + retries exhausted": "Too many tries",
  retry: "Try again",
};

// Node positions (x, y) for the diagrams.
export const LAYOUT = {
  langchain: {
    prompt: { x: 0, y: 0 }, agent: { x: 0, y: 105 }, tool_call: { x: 0, y: 210 },
    weather_api: { x: 0, y: 315 }, agent_interpret: { x: 0, y: 420 }, final_answer: { x: 0, y: 525 },
  },
  langgraph: {
    start: { x: 270, y: 0 }, analyze_query: { x: 270, y: 100 }, weather_tool: { x: 270, y: 200 },
    validate_weather: { x: 270, y: 300 }, handle_error: { x: -20, y: 300 },
    generate_answer: { x: 270, y: 420 }, give_up: { x: 520, y: 420 }, end: { x: 270, y: 540 },
  },
};

// [sourceHandle, targetHandle] for edges that don't simply go bottom -> top.
export const EDGE_HANDLES = {
  "validate_weather->handle_error": ["ls", "rt"],
  "handle_error->weather_tool": ["ts", "lt"],
  "validate_weather->give_up": ["rs", "t"],
  "give_up->end": ["b", "rt"],
};

export const FIELD_LABELS = {
  query: "Question", city: "City", weather_data: "Weather data", is_valid: "Data is good?",
  attempts: "Tries so far", final_answer: "Final answer", temp_c: "Temperature (°C)",
  condition: "Condition", rain_probability: "Chance of rain (%)", humidity: "Humidity (%)",
  tool: "Helper used", args: "Details", messages: "Messages",
};

export const GLOSSARY = [
  ["LLM", "The AI “brain” that reads and writes text, like ChatGPT."],
  ["Tool", "An outside helper the AI can ask for something it doesn't know, like a weather service."],
  ["API", "A way for programs to talk to each other, like a waiter carrying orders to the kitchen."],
  ["State", "A shared notepad that every step can read and update."],
  ["Node", "One box in the flowchart: a single job."],
  ["Edge", "An arrow showing which job comes next."],
];
