"""Run the multi-agent team from plain Python.

Usage (from this folder):
    python run.py

Watch the event authors: content_lead -> researcher -> content_lead ->
copywriter -> content_lead. That is the handoff between agents.
"""
import asyncio
import sys

from google.adk.runners import Runner
from google.adk.sessions import InMemorySessionService
from google.genai import types

from agent import root_agent

APP_NAME = "content_demo"
USER_ID = "learner"
SESSION_ID = "s1"

TURNS = [
    "Research the benefits of AI agents for small businesses.",
    "Now write a short LinkedIn post from that research.",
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
            author = getattr(event, "author", "?")
            content = getattr(event, "content", None)
            for part in (getattr(content, "parts", None) or []):
                if part.function_call is not None:
                    print(f"  [{author}] call {part.function_call.name} {dict(part.function_call.args or {})}")
                elif part.text and content.role == "model":
                    print(f"[{author}] {part.text}")

    session = await sessions.get_session(app_name=APP_NAME, user_id=USER_ID, session_id=SESSION_ID)
    state = session.state or {}
    print("\n--- FINAL STATE ---")
    print("research notes:", len(state.get("research", [])))
    print("drafts:", len(state.get("drafts", [])))


if __name__ == "__main__":
    asyncio.run(main())
