"""Lesson 2: tools + session state + a guardrail callback.

Three new ideas compared with hello_agent:
  1. tools        - plain Python functions ADK exposes to the model
  2. state        - tool_context.state remembers data across turns
  3. guardrail    - before_tool_callback can allow or block a tool call

IMPORTANT: the guardrail never trusts a boolean filled in by the model.
It checks the real user message (tool_context.user_content) for the exact
phrase DELETE ALL. The model cannot fake the user's message.

Run from this folder:
    adk run .
    adk web .
    python run.py
"""
from pathlib import Path

from dotenv import load_dotenv
from google.adk.agents import LlmAgent
from google.adk.tools import ToolContext
from google.adk.tools.base_tool import BaseTool

load_dotenv(Path(__file__).resolve().parent / ".env")

CONFIRM_PHRASE = "DELETE ALL"


# ---------------------------------------------------------------------------
# Tools: ADK reads the function name, type hints and docstring to build a
# schema the model can call. Return a dict -> it becomes the tool result.
# ---------------------------------------------------------------------------
def add_expense(amount: float, category: str, note: str, tool_context: ToolContext) -> dict:
    """Add an expense to the current session.

    Args:
        amount: Amount spent, in rupees.
        category: food, transport, books, etc.
        note: Short description of the expense.
    """
    expenses = list(tool_context.state.get("expenses", []))
    expenses.append({"amount": amount, "category": category, "note": note})
    tool_context.state["expenses"] = expenses
    return {"ok": True, "count": len(expenses), "total": round(sum(e["amount"] for e in expenses), 2)}


def set_budget(amount: float, tool_context: ToolContext) -> dict:
    """Set the monthly budget for this session.

    Args:
        amount: Budget in rupees.
    """
    tool_context.state["budget"] = amount
    return {"ok": True, "budget": amount}


def get_summary(tool_context: ToolContext) -> dict:
    """Return total spent, budget, remaining amount and per-category totals."""
    expenses = list(tool_context.state.get("expenses", []))
    total = round(sum(e["amount"] for e in expenses), 2)
    budget = tool_context.state.get("budget")
    by_category: dict[str, float] = {}
    for expense in expenses:
        by_category[expense["category"]] = round(
            by_category.get(expense["category"], 0) + expense["amount"], 2
        )
    return {
        "count": len(expenses),
        "total": total,
        "budget": budget,
        "remaining": round(budget - total, 2) if budget is not None else None,
        "by_category": by_category,
    }


def clear_all_expenses(tool_context: ToolContext) -> dict:
    """Delete every expense in this session. The harness gate only allows this after the user types DELETE ALL."""
    count = len(list(tool_context.state.get("expenses", [])))
    tool_context.state["expenses"] = []
    return {"ok": True, "deleted": count}


# ---------------------------------------------------------------------------
# Guardrail: runs before EVERY tool call.
# Return None  -> allow the tool to run.
# Return dict  -> skip the tool and use this dict as the result.
# ---------------------------------------------------------------------------
def current_user_text(tool_context: ToolContext) -> str:
    """Read the user's real message for this turn from the invocation context."""
    content = getattr(tool_context, "user_content", None)
    return " ".join((part.text or "") for part in (getattr(content, "parts", None) or []) if part.text)


def policy_gate(tool: BaseTool, args: dict, tool_context: ToolContext) -> dict | None:
    """Log every tool call; block clear_all_expenses unless the USER typed DELETE ALL."""
    confirmed = CONFIRM_PHRASE in current_user_text(tool_context).upper()
    denied = tool.name == "clear_all_expenses" and not confirmed

    log = list(tool_context.state.get("audit_log", []))
    log.append(f"tool={tool.name} args={args}" + (" -> DENIED" if denied else ""))
    tool_context.state["audit_log"] = log

    if denied:
        return {
            "error": (
                "Policy denied: clearing all expenses needs explicit confirmation. "
                "Ask the user to type DELETE ALL exactly."
            )
        }
    return None


root_agent = LlmAgent(
    name="expense_agent",
    model="gemini-2.5-flash",
    description="Tracks personal expenses in session state.",
    instruction=(
        "You are a personal expense tracker. Use add_expense for new spending, set_budget for budgets, "
        "get_summary for totals. When the user asks to clear all expenses, call clear_all_expenses; the "
        "harness policy gate allows it only if the user's message contains DELETE ALL. If the tool returns "
        "a policy error, relay it and ask the user to type DELETE ALL to confirm. "
        "Always quote numbers exactly as the tools return them."
    ),
    tools=[add_expense, set_budget, get_summary, clear_all_expenses],
    before_tool_callback=policy_gate,
)
