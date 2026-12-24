# The Complete Guide to Google ADK

**ADK = Agent Development Kit** — Google's free, open-source framework (Python-first)
for building AI agents that don't just chat, but *act*: call your functions, remember
state, follow your rules, and hand work to other agents.

- Version covered: **ADK 2.17.1** (the version installed in `C:\Users\dhiva\adk-demo\.venv`)
- Docs: https://google.github.io/adk-docs/
- This folder: lessons (`lessons\`), runnable examples (`examples\`), diagrams (`diagrams\`), cheatsheets (`cheatsheets\`)

---

## Table of contents

1. [What is ADK, really?](#1-what-is-adk-really)
2. [What is it for — and what is it NOT for?](#2-what-is-it-for--and-what-is-it-not-for)
3. [The mental model (7 words)](#3-the-mental-model-7-words)
4. [Architecture: who does what](#4-architecture-who-does-what)
5. [Installation & setup](#5-installation--setup)
6. [Quickstart: your first agent (3 ways to run it)](#6-quickstart-your-first-agent-3-ways-to-run-it)
7. [The LlmAgent, field by field](#7-the-llmagent-field-by-field)
8. [Tools — giving the agent hands](#8-tools--giving-the-agent-hands)
9. [Built-in tools & toolkits](#9-built-in-tools--toolkits)
10. [State, sessions & memory](#10-state-sessions--memory)
11. [Callbacks & guardrails — your rules, enforced](#11-callbacks--guardrails--your-rules-enforced)
12. [Workflow agents: Sequential, Parallel, Loop](#12-workflow-agents-sequential-parallel-loop)
13. [Multi-agent systems & transfers](#13-multi-agent-systems--transfers)
14. [Structured output](#14-structured-output)
15. [The Runner & the event stream](#15-the-runner--the-event-stream)
16. [Building your harness (FastAPI website/API)](#16-building-your-harness-fastapi-websiteapi)
17. [Evaluation, testing & deployment](#17-evaluation-testing--deployment)
18. [Applications catalogue](#18-applications-catalogue)
19. [Best practices, security, cost & quota](#19-best-practices-security-cost--quota)
20. [Troubleshooting](#20-troubleshooting)
21. [FAQ](#21-faq)
22. [Learning path using this folder](#22-learning-path-using-this-folder)

---

## 1. What is ADK, really?

A plain chatbot (Gemini alone in a chat window) can only **talk**. It cannot look up
your order, add up your expenses reliably, remember anything you don't retype, or
follow a hard policy like "never refund above Rs. 2000 without approval".

An **agent** fixes that: a model wrapped in (a) instructions, (b) tools — real Python
functions it may call, (c) memory of the conversation, and (d) callbacks — your code
that checks every step.

**ADK is the toolkit that wires all of that together.** You describe the agent in a
short Python file; ADK runs the loop:

```
user message
  → Runner sends history + instructions to the model
    → model replies with TEXT, or a TOOL CALL (e.g. add_expense(amount=250))
      → your callback checks policy → your Python function runs, updates state
        → result goes back to the model → model writes the final answer
```

Without ADK you would write that loop, retry logic, session handling and tool-schema
generation yourself. With ADK it's a few lines — see `examples\hello_agent\agent.py`.

ADK is **model-agnostic in design** (Gemini is the first-class, zero-config path;
other providers plug in via model objects/LiteLLM-style adapters), **open source**,
and ships developer tooling: a browser dev UI (`adk web`), a terminal runner
(`adk run`), evaluation (`adk eval`/`adk test`) and deployment (`adk deploy`).

## 2. What is it for — and what is it NOT for?

**Use ADK when your AI must DO something reliably:**
- Look up / create / update records (orders, tickets, bookings, expenses)
- Follow business rules that must never be broken (approval thresholds, confirmations)
- Remember structured data across a conversation (cart, itinerary, flashcard deck)
- Run a multi-step process (research → write → review)
- Work as a team of specialists (coordinator + researcher + writer)

**Do NOT use an agent (just call the model/API directly) when:**
- It's a one-shot text task: summarise this, translate that, classify this email.
  No tools, no memory, no rules → ADK adds nothing.
- The steps are fully fixed and must be 100% deterministic → write plain code;
  let a *small* agent (or none) handle only the language parts.
- Latency/cost must be minimal and the model adds no value beyond a regex/rule.

Rule of thumb: **if correctness must live in your code, you need tools + state +
callbacks — that is exactly the ADK shape.**

## 3. The mental model (7 words)

| Word | One-line meaning |
|---|---|
| **Model** | The brain (e.g. `gemini-2.5-flash`). Decides what to say/call. No hands. |
| **Agent** | Model + instruction + tools + callbacks. One job. |
| **Tool** | A Python function the model may call. ADK builds its schema from name + type hints + docstring. |
| **Session / State** | Memory of one conversation (`tool_context.state`). Your source of truth. |
| **Runner** | The engine executing the loop and streaming events. |
| **Callback** | Your hook before/after model/tool/agent steps. Can block. |
| **Harness** | Your product around the agent: UI/API, auth, DB, deployment. ADK doesn't provide this — you build it. |

![Who does what in an ADK app](images/1-architecture-who-does-what.png)

*Figure 1 — Who does what (the 7 words, as a picture). Read it left to right:
browser → FastAPI harness → ADK Runner → model (Gemini) suggests a tool →
guardrail checks → Python tool runs and updates state → result back to the
model → reply. Look for the guardrail box between the model and the tools.
Interactive version: `diagrams/adk-architecture.html`.*

The sentence to memorise: **the model suggests, ADK orchestrates, your harness enforces.**

## 4. Architecture: who does what

```
┌─────────────── YOUR HARNESS (you build this) ───────────────┐
│  Browser UI / WhatsApp / Slack / API clients                 │
│  FastAPI server (web.py) · auth · rate limits · audit log    │
└──────────────────────────┬───────────────────────────────────┘
                           │  messages in / events out
┌──────────────────────────▼───────────────────────────────────┐
│  ADK: Runner ── SessionService (state) ── workflow agents    │
│       LlmAgent ── before_tool_callback (guardrail)            │
│            │              │                                   │
│            ▼              ▼                                   │
│       Model (Gemini)   Your Python tools ── your DB/APIs      │
└───────────────────────────────────────────────────────────────┘
```

Open `diagrams\adk-architecture.html` for the interactive version and
`diagrams\adk-sequence.html` for one full turn, message by message.

## 5. Installation & setup

```powershell
# Option A: use the environment already installed for this folder's project
C:\Users\dhiva\adk-demo\.venv\Scripts\Activate.ps1

# Option B: fresh project anywhere
mkdir my_agent_project && cd my_agent_project
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install google-adk python-dotenv
```

Every agent needs an API key. Get one at https://aistudio.google.com/app/apikey and
put it in a `.env` **in the agent's folder** (never commit this file):

```
GOOGLE_API_KEY=your_key_here
GEMINI_MODEL=gemini-2.5-flash        # optional if your code reads it
```

Verify: `adk --version` → `2.17.1` here. If PowerShell blocks `Activate.ps1`/`npx.ps1`,
use the full `.venv\Scripts\python.exe` / `adk.exe` paths, or `npx.cmd`.

## 6. Quickstart: your first agent (3 ways to run it)

The smallest agent (`examples\hello_agent\agent.py`):

```python
from google.adk.agents import LlmAgent

root_agent = LlmAgent(
    name="hello_agent",
    model="gemini-2.5-flash",
    description="A friendly tutor for Google ADK.",
    instruction="You are a friendly tutor. Explain simply, with one short example.",
)
```

An agent folder needs `agent.py` defining **`root_agent`** and an `__init__.py`.

**Way 1 — ADK dev UI (best while learning):**
```powershell
cd examples\hello_agent
adk web .     # browser UI with chat + agent graph; LOCAL ONLY — it has no auth
```

**Way 2 — terminal chat:**
```powershell
adk run .
```

**Way 3 — your own Python (what real apps do):**
```python
import asyncio
from google.adk.runners import Runner
from google.adk.sessions import InMemorySessionService
from google.genai import types

async def main():
    sessions = InMemorySessionService()
    await sessions.create_session(app_name="demo", user_id="learner", session_id="s1")
    runner = Runner(agent=root_agent, app_name="demo", session_service=sessions)
    msg = types.Content(role="user", parts=[types.Part(text="Explain ADK in 2 sentences")])
    async for event in runner.run_async(user_id="learner", session_id="s1", new_message=msg):
        for part in event.content.parts or []:
            if part.text and event.content.role == "model":
                print(part.text)

asyncio.run(main())
```

## 7. The LlmAgent, field by field

Verified from the installed 2.17.1 (`LlmAgent.model_fields`):

| Field | Purpose | Beginner tip |
|---|---|---|
| `name` | Unique ID of the agent | Required-ish; teammates refer to it |
| `model` | Brain: string (`"gemini-2.5-flash"`) or model object | Start with gemini-2.5-flash |
| `description` | One-line job summary | Other agents read this to route work — write it like a job ad |
| `instruction` | System prompt | Advice to the model, **not** enforcement |
| `tools` | List of functions / toolsets the agent may call | §8 |
| `sub_agents` | Specialists under this lead | Enables `transfer_to_agent` (§13) |
| `output_key` | Save final answer into `state[output_key]` | Handy in workflow pipelines (§14) |
| `output_schema` | Force structured (JSON/Pydantic) reply | §14 |
| `before_tool_callback` / `after_tool_callback` / `on_tool_error_callback` | Guardrails & logging around tools | §11 |
| `before_model_callback` / `after_model_callback` / `on_model_error_callback` | Intercept model calls/errors | Logging, fallback models |
| `before_agent_callback` / `after_agent_callback` | Around the whole agent run | Setup/cleanup, metrics |
| `disallow_transfer_to_parent/peers` | Restrict handoffs | One-way routing when needed |
| `generate_content_config`, `planner`, `code_executor`, `mode`, `include_contents` | Advanced generation/planning/code-execution behaviour | Learn later; defaults are fine |

## 8. Tools — giving the agent hands

A tool is an ordinary Python function. ADK turns it into a callable schema using:

1. **function name** → tool name
2. **type hints** → argument types the model must supply
3. **docstring** → description the model reads to decide *when* to call it

```python
def add_expense(amount: float, category: str, note: str, tool_context: ToolContext) -> dict:
    """Add an expense to this session. Args: amount (rupees), category, note."""
    expenses = list(tool_context.state.get("expenses", []))
    expenses.append({"amount": amount, "category": category, "note": note})
    tool_context.state["expenses"] = expenses
    return {"ok": True, "count": len(expenses)}
```

Rules: **always return a dict** (it becomes the tool result the model sees); one job
per tool; write the docstring *for the model*; validate inputs inside the tool
(amount > 0, order exists…) and return `{"error": "..."}` instead of raising —
the model can then explain and recover.

## 9. Built-in tools & toolkits

Beyond your functions, ADK 2.17.1 ships (selected, verified in `google.adk.tools`):

- `google_search`, `url_context`, `google_maps_grounding` — search/web/maps grounding tools
- `MCPToolset` / `RemoteMcpServer` — connect to **MCP** servers (Model Context Protocol:
  standard way to expose external tools/data; ADK can consume them as tools)
- `AgentTool` — use one agent *as a tool* of another (instead of a transfer handoff)
- `exit_loop` — for LoopAgent (§12)
- Enterprise search toolsets (`VertexAiSearchTool`, `DiscoveryEngineSearchTool`, APIHub)

Start with plain Python functions; reach for these when you need web search or an
existing MCP/tool catalogue.

## 10. State, sessions & memory

- A **session** = one conversation: `(app_name, user_id, session_id)`.
- **State** = a dict on the session, written via `tool_context.state[...]`.
  It persists across turns in that session. **This is your source of truth** —
  never trust numbers paraphrased by the model.
- **Session services** (verified): `InMemorySessionService` (RAM; perfect for demos,
  forgets on exit), `DatabaseSessionService` (SQL-backed; use in real apps),
  `VertexAiSessionService` (Google Cloud). Swap the service, keep the same API.
- Related (advanced): ADK also has dedicated **memory** services (long-term recall
  across sessions) and **artifact** services (files per session) — introduce them
  only when in-memory state is no longer enough.

## 11. Callbacks & guardrails — your rules, enforced

```python
def policy_gate(tool, args, tool_context):
    if tool.name == "clear_all_expenses" and "DELETE ALL" not in user_text(tool_context):
        return {"error": "Policy denied: type DELETE ALL to confirm."}
    return None
```

- Return **`None`** → allow. Return a **dict** → skip the tool; model receives it.
- **Golden rule:** verify with data the model does *not* control — the user's actual
  message (`tool_context.user_content`), a DB record, an amount threshold.
  Never check a boolean the model fills in (it will just set it true).
- Log every call (allowed *and* denied) → your audit trail.
- Full callback family: `before/after_agent`, `before/after_model`,
  `on_model_error`, `before/after_tool`, `on_tool_error` (§7).

## 12. Workflow agents: Sequential, Parallel, Loop

For fixed processes (no model decision needed about *what happens next*), compose
agents deterministically — all verified in 2.17.1:

```python
from google.adk.agents import SequentialAgent, ParallelAgent, LoopAgent

pipeline = SequentialAgent(name="pipeline", sub_agents=[researcher, writer, reviewer])
fan_out  = ParallelAgent(name="fan", sub_agents=[agent_a, agent_b])   # run concurrently
refiner  = LoopAgent(name="refine", sub_agents=[drafter, critic], max_iterations=3)
```

- **SequentialAgent** — A then B then C; pass data via state (`output_key`).
- **ParallelAgent** — A and B at once (e.g. research 3 topics simultaneously).
- **LoopAgent** — repeat until a tool like `exit_loop` fires or `max_iterations`.
- The lead still needs its own `root_agent` wrapper if exposed to `adk web/run`.

## 13. Multi-agent systems & transfers

Two patterns:

1. **Transfer (handoff):** lead has `sub_agents=[...]` → ADK auto-gives it a
   `transfer_to_agent(agent_name=...)` tool. The chosen specialist *becomes* the
   speaker for that turn and usually transfers back. Routing is driven by each
   specialist's `description`. All agents share one session/state.
   → See `examples\multi_agent` (lead → researcher → copywriter) and demo App 5.
2. **Agent-as-tool:** wrap an agent with `AgentTool` so the lead calls it like a
   function and keeps control. Use when the lead should stay in charge.

Use teams when jobs are genuinely different or one tool list gets long/confusing;
otherwise one agent + tools is simpler, cheaper and easier to debug.

## 14. Structured output

When code (not a human) consumes the reply, force a schema:

```python
root_agent = LlmAgent(
    ...,
    output_schema=ExpenseReport,   # a Pydantic model → reply is validated JSON
    output_key="last_report",      # also stored into state
)
```

Caveat (ADK rule): structured output works best on agents **without** function
tools; for tool-using agents, prefer reading the tool results/state directly —
here the tools already return clean dicts.

## 15. The Runner & the event stream

`runner.run_async(...)` is an async stream of **events** — typically many per turn:

- `part.function_call` — model chose a tool (`name`, `args`, `event.author` = which agent)
- `part.function_response` — tool result (`name`, `response`) — or your guardrail's error dict
- `part.text` with `content.role == "model"` — words for the user (may arrive in chunks)

Your harness consumes this stream to show live traces, progress and handoffs —
exactly what the demo UI at http://127.0.0.1:8017 does. Handle provider errors
(429 quota / 503 overload) here and convert them to friendly messages.

![One chat turn as a sequence of events](images/2-one-chat-turn-sequence.png)

*Figure 2 — One turn, step by step (what the event stream really is). Turn 1:
an expense is added — model calls a tool, tool answers, then the model replies.
Turn 2: a delete request is stopped by the guardrail before the tool runs.
Interactive version: `diagrams/adk-sequence.html`.*

## 16. Building your harness (FastAPI website/API)

ADK gives you agent+runner+session. Your harness adds transport, identity,
storage, limits and deployment. Minimal FastAPI shape (pattern from `adk-demo\web.py`):

```python
from fastapi import FastAPI
from google.adk.runners import Runner
from google.adk.sessions import InMemorySessionService

sessions = InMemorySessionService()
runner = Runner(agent=root_agent, app_name="my_app", session_service=sessions)
app = FastAPI()

@app.post("/api/chat")
async def chat(session_id: str, message: str):
    msg = types.Content(role="user", parts=[types.Part(text=message)])
    trace, reply = [], ""
    async for event in runner.run_async(user_id="u1", session_id=session_id, new_message=msg):
        ...  # collect function_call / function_response / text into trace + reply
    return {"reply": reply, "trace": trace}
```

Production upgrades: real login → `user_id`; `DatabaseSessionService`;
per-user permission checks inside tools; rate/cost caps; audit logging;
graceful 429/503 handling; containerised deployment.

## 17. Evaluation, testing & deployment

- `adk web .` — dev UI + agent graph (never expose publicly; no auth).
- `adk run .` — terminal chat.
- `adk eval ...` / `adk test ...` — check the agent against saved example
  conversations / pytest suites before shipping prompt or tool changes.
- `adk deploy ...` — deploy to Google hosted environments (Cloud Run / Agent Engine);
  or containerise your own FastAPI harness anywhere.
- `adk create ...` — scaffold a new agent/app folder.

## 18. Applications catalogue

Live in this folder's showcase (`C:\Users\dhiva\adk-demo`, http://127.0.0.1:8017):

| App | Pattern taught |
|---|---|
| Expense Tracker | Tools + state + confirm-before-delete guardrail |
| Study Coach | Create data (flashcards) → use it (quiz + scoring) |
| Travel Planner | Structured plan + running budget totals |
| Support Desk | Business tools + amount-based refund policy |
| Content Studio | Multi-agent team with shared state |

![Five applications in one studio](images/3-app-studio-home.png)

*Figure 3 — The five demo applications in one studio: one harness, five agents;
the tabs switch between them.*

![Support Desk live demo with guardrail](images/4-support-desk-live-demo.png)

*Figure 4 — Support Desk, live. Left: the conversation (a Rs. 2,500 refund was
denied, then allowed after supervisor approval). Top-right: the Live Trace of
every tool call. Bottom-right: session state with the recorded tickets and
refunds. If the model's words and the state disagree, trust the state.*

Same shape, other domains: customer-support triage, IT helpdesk, leave/expense
approvals, tutoring, trip/event planning, research→report pipelines, chat-based
data entry, sales follow-up drafting, ops alert triage, internal search assistants.

## 19. Best practices, security, cost & quota

- **State is truth; prose is not.** Tools compute, model explains.
- **Guardrails in callbacks**, verified with model-proof data (§11).
- **Least-privilege tools:** give each agent only the tools its job needs.
- **Validate in tools**; return `{"error": ...}` dicts, don't crash the turn.
- **Audit everything:** who called what, args, allowed/denied.
- **Secrets:** `.env` only, git-ignored; rotate any key ever pasted in chat.
- **Quota reality:** Gemini free tier ≈ 15 requests/min/model, and one tool-using
  turn can spend 2–4. Expect occasional 429/503s; retry/backoff politely.
- **Cost discipline:** short instructions, small tool lists, right-size the model
  (`gemini-2.5-flash` class for demos), avoid needless multi-agent fan-out.
- **Prompt hygiene:** instructions guide behaviour; they are not a security boundary.

## 20. Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| `429 RESOURCE_EXHAUSTED` | Free-tier minute quota | Wait 15–60 s; slow scripts; fewer turns/min |
| `503 UNAVAILABLE` | Model overloaded | Wait & retry |
| Wrong-model / 404 errors | Bad `model=` string | Use a model your key can call, e.g. `gemini-2.5-flash` |
| `ModuleNotFoundError: google.adk` | Wrong env/interpreter | Activate venv or use its full `python.exe`/`adk.exe` path |
| Agent talks, tools never called | Vague instruction/docstrings | "Always use X tool for Y"; sharpen docstrings |
| Reply numbers ≠ state | Model paraphrase error | Quote tool results verbatim; trust state |
| Guardrail "not working" | Checking model-filled args | Check user message / DB instead (§11) |
| `UnicodeEncodeError` (₹, emoji) on Windows | Console encoding | `$env:PYTHONUTF8='1'` |
| Port 8017 busy | Old server still running | Kill listener on 8017, restart uvicorn |

## 21. FAQ

**Is ADK the model?** No — Gemini is the model; ADK is the framework around it.
**Do I need a website?** No — `adk run .`, `adk web .`, or a plain Python script all work.
**Is `adk web` production-ready?** No — development only, unauthenticated.
**Python only?** ADK is Python-first (official). Other languages exist via A2A/REST
surfaces, but start in Python.
**Gemini only?** No — Gemini is the zero-config default; other providers plug in
via model objects/adapters. The agent/tool/state design is unchanged.
**Chatbot vs agent?** Chatbot = talks. Agent = talks + tools + memory + rules (§2).

## 22. Learning path using this folder

1. Read `lessons\01-what-is-adk.md`, open both files in `diagrams\`.
2. Run `examples\hello_agent` → `lessons\02-hello-agent.md`.
3. Run `examples\expense_agent` → `lessons\03-tools-state-guardrails.md` (the key lesson).
4. Run `examples\multi_agent` → `lessons\04-multi-agent.md`.
5. Explore the 5-app showcase → `lessons\05-applications-and-harness.md`.
6. Keep `cheatsheets\adk-cheatsheet.md` + `cheatsheets\glossary.md` open while building your own.
7. Build yours: copy `expense_agent`, rename the verbs, add one guardrail from §11.

Exercises that cement it: add a `remove_expense` tool; change the confirmation
phrase; make the Support Desk deny refunds over Rs. 5000; turn Content Studio's
steps into a `SequentialAgent`; add a database session service to your harness.
