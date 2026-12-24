# ADK Cheatsheet (v2.17.1, as installed here)

## CLI commands

```powershell
adk web .        # browser dev UI (chat + agent graph); LOCAL ONLY, no auth
adk run .        # terminal chat against the folder's root_agent
adk create ...   # scaffold a new app/agent folder
adk eval ...     # evaluate an agent against eval sets
adk test ...     # run pytest on agent test JSON files
adk deploy ...   # deploy to Google hosted environments
adk --version    # installed version
```

An agent folder needs `agent.py` defining **`root_agent`**, plus (for `adk web/run`
discovery) `__init__.py`. API key goes in that folder's `.env` as `GOOGLE_API_KEY=...`.

## Minimal agent

```python
from google.adk.agents import LlmAgent

root_agent = LlmAgent(
    name="my_agent",                 # unique ID
    model="gemini-2.5-flash",        # string or provider model object
    description="One line: this agent's job (teammates read this).",
    instruction="System prompt: personality + rules. Advice, NOT enforcement.",
    tools=[...],                     # optional Python functions
    sub_agents=[...],                # optional specialists (enables transfer_to_agent)
    before_tool_callback=my_gate,    # optional guardrail
)
```

## Tool function template

```python
def add_expense(amount: float, category: str, note: str, tool_context: ToolContext) -> dict:
    """Add an expense. Args: amount (rupees), category, note."""
    items = list(tool_context.state.get("expenses", []))
    items.append({"amount": amount, "category": category, "note": note})
    tool_context.state["expenses"] = items          # write back = persists for the session
    return {"ok": True, "count": len(items)}        # dict = result the model sees
```

ADK builds the tool schema from: function name + type hints + docstring.

## Guardrail callback

```python
def policy_gate(tool: BaseTool, args: dict, tool_context: ToolContext) -> dict | None:
    if tool.name == "dangerous_tool" and not user_confirmed(tool_context):
        return {"error": "Policy denied: ..."}     # skip tool, model gets this dict
    return None                                     # allow tool to run
```

- Check confirmations against `tool_context.user_content` (the user's real
  message) or database records — **never** against a boolean the model fills in.
- Log every call (allowed and denied) — your future audit trail.

## Runner (your own harness)

```python
from google.adk.runners import Runner
from google.adk.sessions import InMemorySessionService
from google.genai import types

sessions = InMemorySessionService()   # demo only; use DB-backed service in prod
await sessions.create_session(app_name="myapp", user_id="u1", session_id="s1")
runner = Runner(agent=root_agent, app_name="myapp", session_service=sessions)

msg = types.Content(role="user", parts=[types.Part(text="hello")])
async for event in runner.run_async(user_id="u1", session_id="s1", new_message=msg):
    part = event.content.parts[0]
    part.function_call     # model chose a tool (name, args)
    part.function_response # tool result (name, response) — or guardrail error dict
    part.text              # model words (event.author says which agent spoke)
```

Session identity = `(app_name, user_id, session_id)`. Same triple = same memory.

## Multi-agent transfer

- Lead: `LlmAgent(..., sub_agents=[researcher, copywriter])` → ADK auto-adds
  `transfer_to_agent(agent_name=...)` to the lead's tools.
- Specialists usually transfer back: `transfer_to_agent(agent_name='content_lead')`.
- All agents share one session state. Keep tool lists per-specialist minimal.
- `disallow_transfer_to_parent` / `disallow_transfer_to_peers`: restrict routing if needed.

## Errors you will actually see

| Symptom | Meaning | Fix |
|---|---|---|
| `429 RESOURCE_EXHAUSTED` | Free-tier quota (~15 req/min/model; one turn can use 2–4) | Wait ~15–60 s, retry; slow down demo scripts |
| `503 UNAVAILABLE` | Gemini overloaded | Wait and retry; don't hammer |
| Model name not found / 404 | Wrong `model=` string | Use a model your key can access, e.g. `gemini-2.5-flash` |
| `ModuleNotFoundError: google.adk...` | Wrong Python env | Activate the venv or call its `python.exe`/`adk.exe` directly |
| Agent answers but state is empty | Model talked instead of calling a tool | Sharpen instruction ("always use add_expense…") and tool docstrings |
| Numbers in reply ≠ state panel | Model paraphrased wrongly | Normal — trust tools/state; tell model "quote tool results exactly" |

## Windows/PowerShell notes

- If `npx.ps1`/`Activate.ps1` is blocked: use `npx.cmd`, or bypass activation with
  the full path `C:\Users\dhiva\adk-demo\.venv\Scripts\python.exe your_script.py`.
- Console `UnicodeEncodeError` on ₹/emoji: set `$env:PYTHONUTF8='1'`, or
  `sys.stdout.reconfigure(encoding="utf-8", errors="replace")` in your script.
- Restart a stuck server on port 8017: kill the process listening on 8017, then
  `.\.venv\Scripts\python.exe -m uvicorn web:app --host 127.0.0.1 --port 8017`.
