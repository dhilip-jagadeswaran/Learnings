"""Lesson 1: the smallest useful ADK agent.

Run from this folder:
    adk run .                       # interactive CLI
    adk web .                       # browser dev UI
    python run.py                   # plain Python runner
"""
from pathlib import Path

from dotenv import load_dotenv
from google.adk.agents import LlmAgent

load_dotenv(Path(__file__).resolve().parent / ".env")

root_agent = LlmAgent(
    name="hello_agent",
    model="gemini-2.5-flash",
    description="A friendly tutor for Google ADK (Agent Development Kit).",
    instruction=(
        "You are a friendly tutor for Google ADK (Agent Development Kit), Google's open-source "
        "framework for building AI agents, and for general programming topics. Explain ideas in "
        "simple language with one short example. If the user asks for a joke, tell one clean, short joke."
    ),
)
