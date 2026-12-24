# Lesson 4 — A team of agents (`examples\multi_agent`)

One agent with ten tools gets confused. Instead, build a small **team**:
a coordinator with no tools, and specialists with focused jobs.

```
user ──► content_lead (coordinator)
            │  transfer_to_agent
            ├──► researcher  → saves findings to shared state
            └──► copywriter  → reads findings, saves a draft
```

## Run it

```powershell
cd C:\Dhilip\Learnings\adk\examples\multi_agent
python run.py
```

Watch the `[author]` labels: `content_lead → researcher → content_lead →
copywriter → content_lead`. Those authors are the handoffs. Turn 1 asks for
research; Turn 2 asks for writing. The copywriter can only write well because
the researcher saved findings into the **same shared session state**.

## How transfers actually work

Putting `sub_agents=[researcher, copywriter]` on the lead automatically gives
the lead a built-in tool called **`transfer_to_agent`** with an `agent_name`
argument. The lead's model calls it when the request matches a specialist's
`description` — which is why descriptions are written like job ads:

```python
description="Research specialist. Use when the user asks for research, facts..."
```

Control rules worth knowing:

- A transfer is a **handoff of the whole turn**, not a phone call. The
  specialist answers, then typically transfers back with
  `transfer_to_agent(agent_name='content_lead')`.
- ADK also supports `disallow_transfer_to_parent` / `disallow_transfer_to_peers`
  on `LlmAgent` if you need one-way routing. Defaults allow returning.
- All agents share **one session**, so state is the team's shared notebook.
  Give each specialist only the tools it needs (researcher cannot save drafts).

## When NOT to use multiple agents

Multi-agent setups cost more requests (note the FREE-tier quota warning in the
README) and are harder to debug. Use them when:

- tasks are clearly different jobs (research vs writing vs billing),
- one agent's tool list would be long and confusing,
- different specialists need different instructions/models.

If one agent + tools can do it cleanly, keep it simple. Our showcase's
Expense/Study/Travel/Support agents are each single agents for this reason;
only Content Studio is a team, to teach this pattern.

## Try it in the dev UI

```powershell
cd C:\Dhilip\Learnings\adk\examples\multi_agent
adk web .
```

The ADK web UI draws the agent graph (lead → researcher/copywriter) and shows
which agent is speaking each turn — the fastest way to *see* a transfer happen.
