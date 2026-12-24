"""Lesson 3: a multi-agent team (coordinator + two specialists).

How the transfer works:
  1. The user talks to the coordinator (root_agent = content_lead).
  2. The coordinator has sub_agents; ADK automatically gives it a
     transfer_to_agent tool so the LLM can hand the turn to a specialist.
  3. All three agents share the same session, so notes saved by the
     researcher are visible to the copywriter.

Run from this folder:
    adk run .
    adk web .        # the UI also draws the agent graph
    python run.py
"""
from pathlib import Path

from dotenv import load_dotenv
from google.adk.agents import LlmAgent
from google.adk.tools import ToolContext

load_dotenv(Path(__file__).resolve().parent / ".env")


def save_finding(topic: str, finding: str, tool_context: ToolContext) -> dict:
    """Save one research finding for the current piece.

    Args:
        topic: Topic being researched.
        finding: One concise factual finding.
    """
    notes = list(tool_context.state.get("research", []))
    notes.append({"topic": topic, "finding": finding})
    tool_context.state["research"] = notes
    return {"ok": True, "notes": len(notes)}


def get_findings(tool_context: ToolContext) -> dict:
    """Return every saved research finding."""
    return {"research": list(tool_context.state.get("research", []))}


def save_draft(title: str, platform: str, body: str, tool_context: ToolContext) -> dict:
    """Save a finished draft for a platform such as LinkedIn or a blog.

    Args:
        title: Title of the draft.
        platform: Where it will be published, e.g. LinkedIn.
        body: The full draft text.
    """
    drafts = list(tool_context.state.get("drafts", []))
    drafts.append({"title": title, "platform": platform, "body": body})
    tool_context.state["drafts"] = drafts
    return {"ok": True, "drafts": len(drafts)}


researcher = LlmAgent(
    name="researcher",
    model="gemini-2.5-flash",
    description="Research specialist. Use when the user asks for research, facts or findings on a topic.",
    instruction=(
        "You are a research specialist. Gather 3 short factual findings and save each with save_finding. "
        "Then summarize them briefly and hand control back by calling transfer_to_agent with "
        "agent_name 'content_lead'."
    ),
    tools=[save_finding, get_findings],
)

copywriter = LlmAgent(
    name="copywriter",
    model="gemini-2.5-flash",
    description="Copywriter. Use when the user wants a post or article written from saved research.",
    instruction=(
        "You are a copywriter. Read the findings with get_findings first, then write a concise draft for the "
        "requested platform and save it with save_draft. Show the draft, then hand control back by calling "
        "transfer_to_agent with agent_name 'content_lead'."
    ),
    tools=[get_findings, save_draft],
)

root_agent = LlmAgent(
    name="content_lead",
    model="gemini-2.5-flash",
    description="Coordinator that routes work to a researcher or a copywriter.",
    instruction=(
        "You coordinate a small content team. For research or fact-finding requests, transfer to 'researcher' "
        "by calling transfer_to_agent. For writing or drafting requests, transfer to 'copywriter'. "
        "Do not do the research or writing yourself. When a teammate hands control back, give the user a "
        "short final summary."
    ),
    sub_agents=[researcher, copywriter],
)
