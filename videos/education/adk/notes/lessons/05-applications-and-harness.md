# Lesson 5 — Five applications, and how to build your own

All five live in `C:\Users\dhiva\adk-demo` behind one small harness
(the FastAPI server `web.py` + the page `static\index.html`).
Open **http://127.0.0.1:8017** while the server runs:

```powershell
cd C:\Users\dhiva\adk-demo
.\.venv\Scripts\python.exe -m uvicorn web:app --host 127.0.0.1 --port 8017
```

| App | What it teaches | Signature moment to try |
|---|---|---|
| **Expense Tracker** | Tools + state + confirm-before-delete guardrail | Say "clear all expenses" → blocked. Type `DELETE ALL` → allowed. |
| **Study Coach** | Building data (flashcards), then using it (quiz + score) | "Make flashcards: …" then "quiz me" |
| **Travel Planner** | Structured plans + running totals against a budget | Plan a trip; watch remaining budget update per activity |
| **Support Desk** | Business tools + amount-based policy (refunds > Rs. 2000 need supervisor approval) | Refund Rs. 2500 → denied; say a supervisor approved → allowed |
| **Content Studio** | Multi-agent team with shared state (Lesson 4) | Research, then ask for a LinkedIn draft; watch HANDOFF rows in the trace |

Every app uses the same pattern: a Python file in `apps\` defining tools and a
`root_agent`, registered once in `web.py`. The UI is generic — it renders
whatever tools/state the selected app produces. That is a *harness* doing its job.

## The harness checklist (what ADK does NOT give you)

ADK gives you agent + runner + session. Everything below is your harness:

1. **Transport** — how messages arrive: this website, WhatsApp/Telegram bot,
   Slack, voice, a scheduled job. (Here: FastAPI `/api/chat`.)
2. **Identity** — who is talking. Our demo uses one fake `web_user`.
   Real apps: login/OAuth, then `user_id` = the real account.
3. **Durable storage** — swap `InMemorySessionService` for a database service
   so memory survives restarts and servers can scale. Keep state in your DB
   as the source of truth, not in chat text.
4. **Guardrails & permissions** — callbacks like Lesson 3's gate, per-user
   limits ("only refund your *own* orders"), rate limits, spending caps.
5. **Audit trail** — log every tool call (allowed *and* denied). The demo's
   `audit_log` in state is the toy version.
6. **Error handling** — provider 429/503s are routine on free tiers. The demo
   server converts them into a friendly "wait a few seconds" message instead
   of a crash page. Do the same; never leak raw provider errors to users.
7. **Testing/eval** — ADK ships `adk eval`/`adk test` for checking an agent
   against example conversations before you ship changes.
8. **Deployment** — `adk deploy` targets Google hosting (Cloud Run / Agent
   Engine); or just containerise your FastAPI harness anywhere. Never deploy
   `adk web` publicly — it is unauthenticated by design.

## Recipe: build your own app in an evening

1. **Pick one job** the agent does end-to-end ("track my book orders").
2. **List its verbs** → those become tools: `lookup_book`, `place_order`, `get_status`.
3. **Decide what must be remembered** → state keys: `orders`, `cart`, `budget`.
4. **Decide what must never happen** → guardrail rules, checked with data the
   model doesn't control (user message, database record, amount threshold).
5. Copy `examples\expense_agent` as your template; rename; adjust.
6. Test with `adk web .` first, then wrap it in your harness (copy `web.py`'s
   `/api/chat` pattern) when it behaves.

## Common real-world applications of this exact pattern

Customer-support triage (Lesson: Support Desk), internal IT helpdesks,
expense/leave approval assistants, tutoring, trip & event planners,
research→report pipelines, document/data entry from chat, sales follow-up
drafters, and ops alert triage. The technology differs per case; the shape —
model suggests, tools act, harness enforces — never changes.

Next steps: keep `cheatsheets\adk-cheatsheet.md` open, build the recipe above,
and re-open `diagrams\` whenever something feels fuzzy.
