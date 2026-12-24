"""Run hello_agent from plain Python (no ADK CLI, no server).

Usage (from this folder):
    python run.py
"""
import asyncio
import sys

from google.adk.runners import Runner
from google.adk.sessions import InMemorySessionService
from google.genai import types

from agent import root_agent

APP_NAME = "hello_demo"
USER_ID = "learner"
SESSION_ID = "s1"


async def main() -> None:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    # 1. Session service stores conversation history + state (here, in memory).
    sessions = InMemorySessionService()
    await sessions.create_session(app_name=APP_NAME, user_id=USER_ID, session_id=SESSION_ID)

    # 2. Runner is the engine that executes the agent loop.
    runner = Runner(agent=root_agent, app_name=APP_NAME, session_service=sessions)

    for text in ["Explain what Google ADK is in two sentences.", "Give me a joke."]:
        print(f"\nUSER  > {text}")
        message = types.Content(role="user", parts=[types.Part(text=text)])
        # 3. run_async yields events: model text, tool calls, tool results...
        async for event in runner.run_async(
            user_id=USER_ID, session_id=SESSION_ID, new_message=message
        ):
            content = getattr(event, "content", None)
            for part in (getattr(content, "parts", None) or []):
                if part.text and content.role == "model":
                    print(f"AGENT > {part.text}")


if __name__ == "__main__":
    asyncio.run(main())
