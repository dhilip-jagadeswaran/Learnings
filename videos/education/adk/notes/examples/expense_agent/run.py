"""Run expense_agent from plain Python, printing every tool call and the state.

Usage (from this folder):
    python run.py
"""
import asyncio
import sys

from google.adk.runners import Runner
from google.adk.sessions import InMemorySessionService
from google.genai import types

from agent import root_agent

APP_NAME = "expense_demo"
USER_ID = "learner"
SESSION_ID = "s1"

TURNS = [
    "Set budget to 5000",
    "I spent 250 on food",
    "summary",
    "clear all expenses",  # model tries; policy_gate sees no DELETE ALL -> denied
    "summary",
    "DELETE ALL",  # the user types the confirmation phrase -> gate allows
    "summary",
]


async def main() -> None:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")

    sessions = InMemorySessionService()
    await sessions.create_session(app_name=APP_NAME, user_id=USER_ID, session_id=SESSION_ID)
    runner = Runner(agent=root_agent, app_name=APP_NAME, session_service=sessions)

    for turn in TURNS:
        print(f"\nUSER  > {turn}")
        message = types.Content(role="user", parts=[types.Part(text=turn)])
        async for event in runner.run_async(
            user_id=USER_ID, session_id=SESSION_ID, new_message=message
        ):
            content = getattr(event, "content", None)
            for part in (getattr(content, "parts", None) or []):
                if part.function_call is not None:
                    print(f"  [call]   {part.function_call.name} {dict(part.function_call.args or {})}")
                elif part.function_response is not None:
                    print(f"  [result] {part.function_response.name} -> {dict(part.function_response.response or {})}")
                elif part.text and content.role == "model":
                    print(f"AGENT > {part.text}")

    session = await sessions.get_session(app_name=APP_NAME, user_id=USER_ID, session_id=SESSION_ID)
    print("\n--- FINAL STATE (session.state) ---")
    for key, value in (session.state or {}).items():
        print(f"{key}: {value}")


if __name__ == "__main__":
    asyncio.run(main())
