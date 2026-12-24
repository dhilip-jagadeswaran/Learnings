# Lesson 3 — Tools, state and a guardrail that can't be fooled (`examples\expense_agent`)

This is the most important lesson. If you understand this file, you understand
80% of building real agents.

## Run it

```powershell
cd C:\Dhilip\Learnings\adk\examples\expense_agent
python run.py
```

Watch the scripted conversation: set budget → add expense → summary →
try to clear everything (**blocked by the guardrail**) → type `DELETE ALL`
(**allowed — because *you* typed the confirmation**) → summary is empty.

## Idea 1 — Tools are just Python functions

```python
def add_expense(amount: float, category: str, note: str, tool_context: ToolContext) -> dict:
    """Add an expense to the current session. Args: amount ... category ... note ..."""
    ...
    return {"ok": True, "count": len(expenses), "total": ...}
```

ADK reads three things to build the tool the model sees:

1. The **function name** → `add_expense`
2. The **type hints** → `amount: float` becomes a number field the model must fill
3. The **docstring** → becomes the tool's description ("Add an expense...")

Rules that make tools work well:

- Every tool **returns a dict**. That dict is sent back to the model as the result.
- Write the docstring *for the model* — it decides when to call the tool based on it.
- Keep tools small: one job each (`add_`, `get_`, `set_`, `clear_`).

The model never runs your function directly. It *requests* a call; ADK runs it.

## Idea 2 — State is memory you own

```python
expenses = list(tool_context.state.get("expenses", []))
expenses.append({...})
tool_context.state["expenses"] = expenses
```

`tool_context.state` is a dictionary tied to the session. It survives across
turns (the Runner saves it after each turn) but not across sessions.
This is where the *truth* lives:

- The model might say "you spent Rs. 15,000" in prose.
- `state["expenses"]` and `get_summary()` still say 250.
- **Trust state and tool results. Never trust the model's paraphrase of numbers.**

In a real app you'd also save to a database; state is the working notebook.

## Idea 3 — The guardrail (`before_tool_callback`)

```python
def policy_gate(tool, args, tool_context) -> dict | None:
    if tool.name == "clear_all_expenses" and CONFIRM_PHRASE not in user_text:
        return {"error": "Policy denied: ... type DELETE ALL ..."}   # BLOCK
    return None                                                      # ALLOW
```

- Return **`None`** → the tool runs.
- Return a **dict** → the tool is skipped and the model receives that dict
  as the tool result (which is why the agent can then ask you to confirm).

### The trap we deliberately avoided

A first version checked a `confirmed: bool` argument the *model* filled in.
The model simply set `confirmed=true` on its own — the guard is worthless if
the model controls the key. So the final version checks the **user's actual
message** (`tool_context.user_content`) for the exact phrase `DELETE ALL`.
The model cannot forge your message. That principle — *verify with data the
model doesn't control* — is the heart of agent security.

Same pattern in the showcase Support Desk: refunds above Rs. 2000 need
`supervisor_approved=true`, and the instruction tells the model to set it
only when the user explicitly says a supervisor approved.

## The audit log

`policy_gate` also appends every call to `state["audit_log"]`. In production
this becomes a real log/database row: who called what, when, allowed or denied.
If something goes wrong with an agent, the audit log is your first stop.

## Reading `run.py` output

Each turn prints `[call]`, `[result]` and `AGENT >` lines. That is the raw
event stream from `run_async`. Our web showcase renders exactly these events
as the "Live trace" panel — same data, prettier.

## Exercises

1. Add a `remove_expense(index)` tool. (Hint: copy `add_expense`, pop from the list.)
2. Change the confirmation phrase to `YES I AM SURE`. Update the gate *and* the instruction.
3. Ask the agent in `adk web .` to "delete everything" without the phrase,
   then with it. Watch state in the UI.
