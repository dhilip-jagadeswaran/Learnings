# Lesson 2 — Your first agent (`examples\hello_agent`)

Goal: the smallest useful ADK agent — it can only talk. No tools yet.
That is deliberate: first see the skeleton, then add powers one at a time.

## Run it

```powershell
C:\Users\dhiva\adk-demo\.venv\Scripts\Activate.ps1   # or use the full python.exe path
cd C:\Dhilip\Learnings\adk\examples\hello_agent
python run.py
```

Expected output (wording may vary — it is a live model):

```
USER  > Explain what Google ADK is in two sentences.
AGENT > Google ADK (Agent Development Kit) is an open-source framework...
USER  > Give me a joke.
AGENT > Why do programmers prefer dark mode? Because light attracts bugs!
```

## The whole agent is this (`agent.py`)

```python
root_agent = LlmAgent(
    name="hello_agent",
    model="gemini-2.5-flash",
    description="A friendly tutor for Google ADK (Agent Development Kit).",
    instruction=(
        "You are a friendly tutor ... Explain ideas in simple language ..."
    ),
)
```

- **`name`** — the agent's ID. Multi-agent teams need unique names.
- **`model`** — which brain. `"gemini-2.5-flash"` is a string ADK sends to Google.
  You could also pass a model object for other providers (OpenAI, Anthropic, local).
- **`description`** — a one-line summary of this agent's job. Other agents read
  this to decide whether to hand work to it (Lesson 4 uses this heavily).
- **`instruction`** — the system prompt: personality + rules. This is *advice to
  the model*, not enforcement. Never put a security rule only in here.
- **`root_agent`** — the variable name ADK looks for. `adk run .` and `adk web .`
  load the agent named `root_agent` from `agent.py` in the folder.

That is an entire agent. Five lines of real configuration.

## The runner (`run.py`) — the engine you drive yourself

`adk run .` / `adk web .` drive the runner for you. When you write your own app
(website, bot, script) you drive it like this:

```python
sessions = InMemorySessionService()                     # memory store
await sessions.create_session(app_name=..., user_id=..., session_id="s1")
runner = Runner(agent=root_agent, app_name=..., session_service=sessions)

async for event in runner.run_async(user_id=..., session_id="s1", new_message=message):
    ...  # events stream back: model text, tool calls, tool results
```

Three things to notice:

1. **`app_name` + `user_id` + `session_id`** together identify one conversation.
   Same session_id on the next turn = same memory. New session_id = fresh start.
2. **`run_async` is a stream** — it yields many *events* per turn, not one answer.
   In Lesson 3 you'll see every tool call pass by here. This stream is how our
   web UI shows the "Live trace".
3. **`InMemorySessionService`** forgets everything when the program exits.
   Real apps swap in a database-backed service so memory survives restarts
   (see Lesson 5). The API stays the same.

## Try breaking it (5 minutes)

1. Change the instruction to "You are a pirate. Answer everything like a pirate."
   Run again. Notice: same model, completely different behaviour. *The instruction is the job.*
2. Ask it to add 247 + 389. It will probably get it right — but ask it to do the
   same sum 10 times in one long chat. Sooner or later it slips. That is exactly
   why Lesson 3 gives the agent a calculator *tool* instead of trusting its head.
3. Change `model=` to a nonsense name like `"gemini-does-not-exist"` and run.
   Read the error. Errors from the provider are normal while learning — read the
   last lines, they tell you what went wrong (bad key, quota, wrong model name).

## What this agent cannot do

It has no hands (no tools), no notebook (it relies on chat history only) and
no guardrails. Lesson 3 fixes all three.
